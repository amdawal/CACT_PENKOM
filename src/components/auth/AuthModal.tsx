import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types/cat';
import { 
  ShieldCheck, 
  LogIn, 
  UserPlus, 
  Building2, 
  User, 
  Lock, 
  Mail, 
  IdCard, 
  Sparkles,
  AlertCircle,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { loginWithEmail, registerWithEmail, loginWithGoogle, loginDemo, loading } = useAuth();
  
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [role, setRole] = useState<UserRole>('peserta');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nama, setNama] = useState('');
  const [nip, setNip] = useState('');
  const [instansi, setInstansi] = useState('Badan Kepegawaian Daerah / Kementerian');
  
  const [errorMsg, setErrorMsg] = useState('');
  const [emailAlreadyInUse, setEmailAlreadyInUse] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setEmailAlreadyInUse(false);

    if (password.length < 6) {
      setErrorMsg('Kata sandi harus minimal 6 karakter.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (tab === 'login') {
        await loginWithEmail(email, password);
      } else {
        if (!nama.trim()) {
          throw new Error('Nama lengkap wajib diisi.');
        }
        await registerWithEmail(email, password, nama, role, nip, instansi);
      }
    } catch (err: any) {
      console.error(err);
      let msg = err.message || 'Terjadi kesalahan autentikasi.';
      const code = err.code || '';

      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        msg = 'Email atau kata sandi tidak cocok. Silakan periksa kembali atau gunakan Akses Cepat Uji Coba (Demo).';
      } else if (code === 'auth/email-already-in-use') {
        setEmailAlreadyInUse(true);
        msg = 'Email ini sudah terdaftar sebelumnya.';
      } else if (code === 'auth/weak-password') {
        msg = 'Kata sandi terlalu pendek. Masukkan minimal 6 karakter.';
      } else if (code === 'auth/operation-not-allowed') {
        msg = 'Metode login ini belum diaktifkan di Firebase. Silakan gunakan Masuk dengan Google atau Akses Cepat Demo di atas.';
      } else if (code === 'auth/admin-restricted-operation') {
        msg = 'Operasi dibatasi oleh konfigurasi Firebase. Silakan gunakan Akses Cepat Uji Coba (Demo).';
      }
      setErrorMsg(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setEmailAlreadyInUse(false);
    setIsSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      console.error('Google login error:', err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setErrorMsg(err.message || 'Gagal masuk dengan Google. Silakan coba lagi atau gunakan Akses Cepat Demo.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemo = async (selectedRole: UserRole) => {
    setErrorMsg('');
    setEmailAlreadyInUse(false);
    setIsSubmitting(true);
    try {
      await loginDemo(selectedRole);
    } catch (err: any) {
      console.warn('Demo login warning:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      
      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        
        {/* Header Icon & Title */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-indigo-600 text-white shadow-sm ring-4 ring-indigo-500/10 mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            CAT ONLINE INSTANSI
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            Sistem Ujian Terkomputerisasi & Asesmen Pegawai
          </p>
        </div>

        {/* Demo Fast Access Buttons */}
        <div className="mt-6 bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Akses Cepat Uji Coba (1-Klik)
            </span>
            <span className="text-[11px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              Langsung Masuk
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              id="btn-demo-admin"
              type="button"
              onClick={() => handleDemo('admin')}
              disabled={isSubmitting || loading}
              className="flex flex-col items-center justify-center p-3 rounded-lg bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-200 text-indigo-900 transition group shadow-xs disabled:opacity-50"
            >
              <ShieldCheck className="w-5 h-5 text-indigo-600 mb-1 group-hover:scale-105 transition" />
              <span className="text-xs font-bold text-indigo-900">Masuk sbg Admin</span>
              <span className="text-[10px] text-indigo-600">Kelola Soal & Sesi</span>
            </button>

            <button
              id="btn-demo-peserta"
              type="button"
              onClick={() => handleDemo('peserta')}
              disabled={isSubmitting || loading}
              className="flex flex-col items-center justify-center p-3 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 transition group shadow-xs disabled:opacity-50"
            >
              <User className="w-5 h-5 text-slate-600 mb-1 group-hover:scale-105 transition" />
              <span className="text-xs font-bold text-slate-900">Masuk sbg Peserta</span>
              <span className="text-[10px] text-slate-500">Ikuti Simulasi Ujian</span>
            </button>
          </div>
        </div>

        {/* Main Auth Card */}
        <div className="mt-5 bg-white border border-slate-200 py-6 px-4 shadow-sm rounded-xl sm:px-8">
          
          {/* Google Sign-in Button */}
          <div className="mb-5">
            <button
              id="btn-google-login"
              type="button"
              onClick={handleGoogleLogin}
              disabled={isSubmitting || loading}
              className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-sm shadow-xs transition disabled:opacity-50"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Masuk dengan Akun Google</span>
            </button>

            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-slate-400 font-medium">atau masuk via email</span>
              </div>
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 mb-5">
            <button
              id="tab-login-btn"
              type="button"
              onClick={() => { setTab('login'); setErrorMsg(''); setEmailAlreadyInUse(false); }}
              className={`flex-1 text-center py-2 text-xs sm:text-sm font-bold rounded-md transition ${
                tab === 'login'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center justify-center gap-1.5">
                <LogIn className="w-4 h-4 text-indigo-600" /> Masuk Akun
              </span>
            </button>
            <button
              id="tab-register-btn"
              type="button"
              onClick={() => { setTab('register'); setErrorMsg(''); setEmailAlreadyInUse(false); }}
              className={`flex-1 text-center py-2 text-xs sm:text-sm font-bold rounded-md transition ${
                tab === 'register'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center justify-center gap-1.5">
                <UserPlus className="w-4 h-4 text-indigo-600" /> Daftar Akun Baru
              </span>
            </button>
          </div>

          {/* Error banner */}
          {errorMsg && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex flex-col gap-2">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span className="flex-1 font-medium">{errorMsg}</span>
              </div>
              {emailAlreadyInUse && (
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    setErrorMsg('');
                    setEmailAlreadyInUse(false);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:text-indigo-800 bg-white border border-indigo-200 py-1.5 px-2.5 rounded-md self-start transition"
                >
                  <span>Pindah ke Tab Masuk Akun</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {tab === 'register' && (
              <>
                {/* Role selection */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Peran Pengguna
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setRole('peserta')}
                      className={`py-2 px-3 text-xs font-semibold rounded-lg border text-center transition ${
                        role === 'peserta'
                          ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Peserta Ujian
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('admin')}
                      className={`py-2 px-3 text-xs font-semibold rounded-lg border text-center transition ${
                        role === 'admin'
                          ? 'bg-indigo-50 border-indigo-400 text-indigo-700'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      Admin / Panitia
                    </button>
                  </div>
                </div>

                {/* Nama Lengkap */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Lengkap & Gelar
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      id="input-reg-nama"
                      type="text"
                      required
                      placeholder="Contoh: Budi Santoso, S.STP"
                      value={nama}
                      onChange={(e) => setNama(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* NIP / NIK */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    NIP / NIK (Nomor Induk)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <IdCard className="w-4 h-4" />
                    </div>
                    <input
                      id="input-reg-nip"
                      type="text"
                      placeholder="199201012015031001"
                      value={nip}
                      onChange={(e) => setNip(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>

                {/* Instansi / Unit Kerja */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Instansi / Satuan Kerja
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <input
                      id="input-reg-instansi"
                      type="text"
                      placeholder="Dinas Komunikasi & Informatika"
                      value={instansi}
                      onChange={(e) => setInstansi(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Alamat Email
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  id="input-auth-email"
                  type="email"
                  required
                  placeholder="pegawai@instansi.go.id"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailAlreadyInUse) setEmailAlreadyInUse(false);
                  }}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Kata Sandi (Password)
                </label>
                <span className="text-[10px] text-slate-400">Min. 6 karakter</span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  id="input-auth-pass"
                  type="password"
                  required
                  minLength={6}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Submit button */}
            <button
              id="btn-auth-submit"
              type="submit"
              disabled={isSubmitting || loading}
              className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-xs transition disabled:opacity-50 mt-2"
            >
              {isSubmitting
                ? 'Memproses...'
                : tab === 'login'
                ? 'Masuk ke Sistem CAT'
                : 'Buat Akun & Masuk'}
            </button>
          </form>

          {/* Footer information */}
          <div className="mt-5 text-center text-xs text-slate-500 border-t border-slate-200 pt-4">
            <p className="font-medium">Standar Ujian Berbasis Komputer Instansi Terpadu</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Data terenkripsi dan tersimpan aman di Firestore Cloud.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};
