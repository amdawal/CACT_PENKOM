import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  ShieldCheck, 
  LogOut, 
  User, 
  Layers, 
  Building2, 
  Clock, 
  Award,
  RefreshCw,
  Sliders
} from 'lucide-react';

interface NavbarProps {
  onSelectRoleSwitch?: (role: 'admin' | 'peserta') => void;
  activeExamTitle?: string;
  isExamMode?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  onSelectRoleSwitch, 
  activeExamTitle,
  isExamMode = false 
}) => {
  const { userProfile, logout, loginDemo } = useAuth();

  return (
    <header className="bg-white text-slate-800 border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-base sm:text-lg tracking-tight text-slate-900">
                  CAT ONLINE INSTANSI
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                  Resmi
                </span>
              </div>
              <p className="text-xs text-slate-500 font-normal truncate max-w-[200px] sm:max-w-sm">
                {activeExamTitle || 'Sistem Ujian Terkomputerisasi Internal Pegawai'}
              </p>
            </div>
          </div>

          {/* Right side controls */}
          {userProfile && (
            <div className="flex items-center space-x-3">
              
              {/* Quick Role Switcher (Admin <-> Peserta) for fast testing if not in live exam */}
              {!isExamMode && (
                <div className="hidden md:flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
                  <span className="px-2 text-slate-500 flex items-center gap-1 font-medium text-[11px]">
                    <Sliders className="w-3 h-3" /> Mode:
                  </span>
                  <button
                    id="role-switch-admin"
                    onClick={() => {
                      if (userProfile.role !== 'admin') {
                        loginDemo('admin');
                      }
                    }}
                    className={`px-2.5 py-1 rounded-md transition font-semibold text-xs ${
                      userProfile.role === 'admin'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Admin
                  </button>
                  <button
                    id="role-switch-peserta"
                    onClick={() => {
                      if (userProfile.role !== 'peserta') {
                        loginDemo('peserta');
                      }
                    }}
                    className={`px-2.5 py-1 rounded-md transition font-semibold text-xs ${
                      userProfile.role === 'peserta'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Peserta
                  </button>
                </div>
              )}

              {/* User Profile Capsule */}
              <div className="flex items-center space-x-2.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                  userProfile.role === 'admin' ? 'bg-indigo-600' : 'bg-slate-700'
                }`}>
                  {userProfile.nama ? userProfile.nama.charAt(0).toUpperCase() : 'U'}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-xs font-semibold text-slate-800 truncate max-w-[140px]">
                    {userProfile.nama}
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${
                      userProfile.role === 'admin'
                        ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                        : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}>
                      {userProfile.role === 'admin' ? 'ADMIN / PANITIA' : 'PESERTA UJIAN'}
                    </span>
                    {userProfile.nip && (
                      <span className="text-[10px] text-slate-500 font-mono hidden lg:inline">
                        NIP: {userProfile.nip}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Logout Button */}
              {!isExamMode && (
                <button
                  id="navbar-logout-btn"
                  onClick={logout}
                  title="Keluar dari Sistem"
                  className="p-2 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          )}

        </div>
      </div>
    </header>
  );
};
