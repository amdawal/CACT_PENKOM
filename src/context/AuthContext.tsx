import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  signInAnonymously,
  signInWithPopup
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase';
import { UserProfile, UserRole } from '../types/cat';

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (
    email: string, 
    pass: string, 
    nama: string, 
    role: UserRole, 
    nip?: string, 
    instansi?: string
  ) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginDemo: (role: UserRole) => Promise<void>;
  loginAsUser: (profile: UserProfile) => Promise<void>;
  logout: () => Promise<void>;
  updateUserRole: (userId: string, newRole: UserRole) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_STORAGE_KEY = 'cat_demo_profile_active';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Sync profile from Firestore
  const fetchProfile = async (uid: string, fallbackEmail?: string | null, displayName?: string | null): Promise<UserProfile> => {
    try {
      const userRef = doc(db, 'pengguna', uid);
      const snapshot = await getDoc(userRef);

      if (snapshot.exists()) {
        const data = snapshot.data() as UserProfile;
        const prof = { ...data, id: uid };
        setUserProfile(prof);
        return prof;
      } else {
        // Auto-assign default role (admin if email matches or first demo admin)
        const emailLower = (fallbackEmail || '').toLowerCase();
        const isAdmin = emailLower.includes('admin') || emailLower === 'amd.awal@gmail.com';
        const role: UserRole = isAdmin ? 'admin' : 'peserta';
        
        const newProf: UserProfile = {
          id: uid,
          nama: displayName || (isAdmin ? 'Administrator Instansi' : 'Peserta Ujian ASN'),
          email: fallbackEmail || (isAdmin ? 'admin@instansi.go.id' : 'peserta@instansi.go.id'),
          role,
          nip: isAdmin ? '198501012010011001' : '199203152019022003',
          instansi: 'Badan Kepegawaian & Pengembangan SDM',
          dibuatPada: new Date().toISOString(),
        };

        try {
          await setDoc(userRef, newProf, { merge: true });
        } catch (setErr) {
          console.warn('Gagal menyimpan profil awal ke Firestore:', setErr);
        }
        setUserProfile(newProf);
        return newProf;
      }
    } catch (err) {
      console.warn('Gagal memuat profil pengguna dari Firestore, menggunakan fallback memori:', err);
      const fallbackProf: UserProfile = {
        id: uid,
        nama: displayName || ((fallbackEmail || '').includes('admin') ? 'Administrator Instansi' : 'Peserta Ujian'),
        email: fallbackEmail || 'user@instansi.go.id',
        role: (fallbackEmail || '').includes('admin') || (fallbackEmail || '') === 'amd.awal@gmail.com' ? 'admin' : 'peserta',
        instansi: 'Instansi Pemerintah',
        dibuatPada: new Date().toISOString(),
      };
      setUserProfile(fallbackProf);
      return fallbackProf;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        // Clear local demo cache since authentic user logged in
        localStorage.removeItem(DEMO_STORAGE_KEY);
        await fetchProfile(user.uid, user.email, user.displayName);
      } else {
        // Check for active demo session in localStorage
        const cachedDemo = localStorage.getItem(DEMO_STORAGE_KEY);
        if (cachedDemo) {
          try {
            const parsed = JSON.parse(cachedDemo) as UserProfile;
            setUserProfile(parsed);
          } catch (e) {
            setUserProfile(null);
          }
        } else {
          setUserProfile(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, pass);
      localStorage.removeItem(DEMO_STORAGE_KEY);
      await fetchProfile(cred.user.uid, cred.user.email, cred.user.displayName);
    } finally {
      setLoading(false);
    }
  };

  const registerWithEmail = async (
    email: string,
    pass: string,
    nama: string,
    role: UserRole,
    nip?: string,
    instansi?: string
  ) => {
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      localStorage.removeItem(DEMO_STORAGE_KEY);
      const newProf: UserProfile = {
        id: cred.user.uid,
        nama,
        email,
        role,
        nip: nip || '-',
        instansi: instansi || 'Instansi Pusat / Daerah',
        dibuatPada: new Date().toISOString(),
      };
      try {
        await setDoc(doc(db, 'pengguna', cred.user.uid), newProf);
      } catch (err) {
        console.warn('Gagal menyimpan pengguna baru ke Firestore:', err);
      }
      setUserProfile(newProf);
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      localStorage.removeItem(DEMO_STORAGE_KEY);
      await fetchProfile(cred.user.uid, cred.user.email, cred.user.displayName);
    } finally {
      setLoading(false);
    }
  };

  const loginDemo = async (role: UserRole) => {
    setLoading(true);
    try {
      const isAdm = role === 'admin';
      const demoEmail = isAdm ? 'admin.demo@instansi.go.id' : 'peserta.demo@instansi.go.id';
      const demoNama = isAdm ? 'Drs. Hendrawan, M.Si (Admin BKN)' : 'Rahmat Hidayat, S.Kom';
      
      let uid = `demo-${role}-${Date.now()}`;

      // Try anonymous auth if permitted by Firebase project, but handle smoothly if restricted
      try {
        const cred = await signInAnonymously(auth);
        if (cred?.user?.uid) {
          uid = cred.user.uid;
        }
      } catch (anonErr) {
        // Expected when Anonymous Auth is disabled in Firebase Console
        console.info('Menggunakan sesi demo lokal (Anonymous auth Firebase tidak aktif).');
      }

      const demoProf: UserProfile = {
        id: uid,
        nama: demoNama,
        email: demoEmail,
        role,
        nip: isAdm ? '197905142003121002' : '199508242022031005',
        instansi: 'Pemerintah Provinsi / Instansi Pusat',
        dibuatPada: new Date().toISOString(),
      };
      
      // Save locally to persist session across reloads
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(demoProf));

      // Attempt to save in Firestore if possible
      try {
        await setDoc(doc(db, 'pengguna', uid), demoProf, { merge: true });
      } catch (e) {
        // Silently continue with memory profile
      }

      setUserProfile(demoProf);
    } finally {
      setLoading(false);
    }
  };

  const loginAsUser = async (profile: UserProfile) => {
    setLoading(true);
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(profile));
      setUserProfile(profile);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    localStorage.removeItem(DEMO_STORAGE_KEY);
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('Logout warning:', e);
    }
    setUserProfile(null);
    setCurrentUser(null);
  };

  const updateUserRole = async (userId: string, newRole: UserRole) => {
    try {
      await updateDoc(doc(db, 'pengguna', userId), { role: newRole });
      if (userProfile && userProfile.id === userId) {
        const updated = { ...userProfile, role: newRole };
        setUserProfile(updated);
        if (localStorage.getItem(DEMO_STORAGE_KEY)) {
          localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(updated));
        }
      }
    } catch (e) {
      console.error('Gagal update role:', e);
      if (userProfile && userProfile.id === userId) {
        const updated = { ...userProfile, role: newRole };
        setUserProfile(updated);
        if (localStorage.getItem(DEMO_STORAGE_KEY)) {
          localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(updated));
        }
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        loginDemo,
        loginAsUser,
        logout,
        updateUserRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
