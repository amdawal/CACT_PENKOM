import React, { useState } from 'react';
import { SesiUjian, UserProfile } from '../../types/cat';
import { 
  X, 
  ShieldCheck, 
  Clock, 
  FileText, 
  Award, 
  AlertTriangle, 
  CheckCircle2, 
  Key, 
  User, 
  Building2,
  Play
} from 'lucide-react';

interface KonfirmasiUjianModalProps {
  isOpen: boolean;
  onClose: () => void;
  sesi: SesiUjian | null;
  user: UserProfile | null;
  onStartExam: (sesi: SesiUjian, tokenInput?: string) => Promise<void>;
  loading: boolean;
}

export const KonfirmasiUjianModal: React.FC<KonfirmasiUjianModalProps> = ({
  isOpen,
  onClose,
  sesi,
  user,
  onStartExam,
  loading,
}) => {
  const [tokenInput, setTokenInput] = useState('');
  const [setujuTataTertib, setSetujuTataTertib] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen || !sesi || !user) return null;

  const handleStart = async () => {
    setErrorMsg('');
    if (!setujuTataTertib) {
      setErrorMsg('Anda wajib menyetujui tata tertib ujian sebelum memulai.');
      return;
    }

    if (sesi.tokenAkses && sesi.tokenAkses.trim() !== '') {
      if (tokenInput.trim().toUpperCase() !== sesi.tokenAkses.trim().toUpperCase()) {
        setErrorMsg('Token akses ujian salah. Silakan tanyakan kepada pengawas/panitia.');
        return;
      }
    }

    try {
      await onStartExam(sesi, tokenInput);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal memulai sesi ujian.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-150">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider block">
              Konfirmasi & Verifikasi Peserta Ujian
            </span>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">
              {sesi.namaSesi}
            </h3>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
          
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Data Peserta Preview */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-indigo-600" /> Identitas Peserta Ujian
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500 block">Nama Lengkap:</span>
                <span className="font-bold text-slate-900 text-sm">{user.nama}</span>
              </div>
              <div>
                <span className="text-slate-500 block">NIP / NIK:</span>
                <span className="font-semibold text-slate-800 font-mono">{user.nip || '-'}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Instansi / Unit Kerja:</span>
                <span className="font-semibold text-slate-800 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-emerald-600" /> {user.instansi || '-'}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Alamat Email:</span>
                <span className="font-semibold text-slate-700">{user.email}</span>
              </div>
            </div>
          </div>

          {/* Sesi Parameters */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-center">
              <Clock className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
              <span className="text-[10px] text-slate-500 block font-medium">Alokasi Waktu</span>
              <span className="text-base font-extrabold text-slate-900 font-mono">
                {sesi.durasiMenit} Menit
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-center">
              <FileText className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
              <span className="text-[10px] text-slate-500 block font-medium">Jumlah Butir</span>
              <span className="text-base font-extrabold text-slate-900 font-mono">
                {sesi.jumlahSoal} Soal
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl text-center">
              <Award className="w-4 h-4 text-amber-500 mx-auto mb-1" />
              <span className="text-[10px] text-slate-500 block font-medium">Passing Grade</span>
              <span className="text-base font-extrabold text-amber-700 font-mono">
                {sesi.nilaiAmbangBatas}
              </span>
            </div>
          </div>

          {/* Tata Tertib CAT */}
          <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-4 space-y-2">
            <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              Tata Tertib & Petunjuk Ujian CAT
            </h4>
            <ul className="text-xs text-slate-700 space-y-1.5 list-disc list-inside leading-relaxed">
              <li>Ujian akan berjalan dengan hitung mundur waktu otomatis sesuai durasi.</li>
              <li>Jika waktu habis, sistem akan <strong>otomatis mengumpulkan (auto-submit)</strong> seluruh jawaban Anda saat itu.</li>
              <li>Jawaban Anda tersimpan secara berkala dan terlindungi dari refresh/tutup peramban.</li>
              <li>Dilarang membuka tab lain, browser lain, atau meninggalkan layar ujian selama tes berlangsung.</li>
              <li>Pastikan koneksi internet stabil hingga proses pengumpulan ujian selesai.</li>
            </ul>
          </div>

          {/* Token Input (If required) */}
          {sesi.tokenAkses && (
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-amber-600" />
                Masukkan Token Akses Ujian dari Panitia <span className="text-rose-500">*</span>
              </label>
              <input
                id="input-token-peserta"
                type="text"
                required
                placeholder="Contoh: CAT2026"
                value={tokenInput}
                onChange={(e) => setTokenInput(e.target.value.toUpperCase())}
                className="w-full sm:w-64 px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 font-mono uppercase tracking-widest focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                (Untuk demo: Token adalah <strong className="text-amber-800 font-mono">{sesi.tokenAkses}</strong>)
              </p>
            </div>
          )}

          {/* Agreement checkbox */}
          <label className="flex items-start space-x-3 p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer select-none">
            <input
              id="checkbox-tata-tertib"
              type="checkbox"
              checked={setujuTataTertib}
              onChange={(e) => setSetujuTataTertib(e.target.checked)}
              className="mt-0.5 rounded bg-white border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span className="text-xs text-slate-700 leading-normal font-medium">
              Saya telah membaca, memahami, dan menyetujui seluruh tata tertib serta ketentuan pelaksanaan ujian CAT di atas dengan penuh kejujuran.
            </span>
          </label>

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between bg-slate-50">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200 transition"
          >
            Batal
          </button>

          <button
            id="btn-mulai-ujian-confirm"
            type="button"
            onClick={handleStart}
            disabled={loading || !setujuTataTertib}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition flex items-center gap-2 disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            <span>{loading ? 'Menyiapkan Soal...' : 'Mulai Kerjakan Ujian Sekarang'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};
