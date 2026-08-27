import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { AuthModal } from './components/auth/AuthModal';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { PesertaDashboard } from './components/peserta/PesertaDashboard';
import { RuangUjianCAT } from './components/peserta/RuangUjianCAT';
import { HasilUjianView } from './components/peserta/HasilUjianView';
import { HasilUjian } from './types/cat';
import { ShieldCheck, Loader2 } from 'lucide-react';

const MainAppContent: React.FC = () => {
  const { currentUser, userProfile, loading } = useAuth();
  
  // Active Exam state
  const [activeExamHasil, setActiveExamHasil] = useState<HasilUjian | null>(null);
  
  // Viewing Specific Finished Result Detail state
  const [viewingHasilDetail, setViewingHasilDetail] = useState<HasilUjian | null>(null);

  // Loading Screen
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center text-slate-700">
        <div className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center text-white mb-4 shadow-md ring-4 ring-indigo-500/10">
          <ShieldCheck className="w-7 h-7 animate-pulse" />
        </div>
        <div className="flex items-center space-x-2 text-sm font-semibold text-slate-600">
          <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
          <span>Memuat Sistem CAT Instansi...</span>
        </div>
      </div>
    );
  }

  // Not logged in
  if (!userProfile) {
    return <AuthModal />;
  }

  // Live Exam Room (Fullscreen interface)
  if (activeExamHasil) {
    return (
      <RuangUjianCAT
        hasil={activeExamHasil}
        onFinishExam={(finalHasil) => {
          setActiveExamHasil(null);
          setViewingHasilDetail(finalHasil);
        }}
      />
    );
  }

  // Exam Result Summary View
  if (viewingHasilDetail) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col">
        <Navbar isExamMode={false} />
        <HasilUjianView
          hasil={viewingHasilDetail}
          onBackToDashboard={() => setViewingHasilDetail(null)}
        />
      </div>
    );
  }

  // Admin or Peserta Hub
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans selection:bg-indigo-500 selection:text-white text-slate-800">
      <Navbar />
      <main className="flex-1">
        {userProfile.role === 'admin' ? (
          <AdminDashboard />
        ) : (
          <PesertaDashboard
            onStartExamSession={(hasil) => setActiveExamHasil(hasil)}
            onViewResultDetail={(hasil) => setViewingHasilDetail(hasil)}
          />
        )}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
