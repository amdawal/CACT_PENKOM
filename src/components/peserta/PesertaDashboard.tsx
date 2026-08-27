import React, { useState, useEffect } from 'react';
import { 
  collection, 
  getDocs, 
  addDoc, 
  doc, 
  getDoc, 
  setDoc, 
  query, 
  where 
} from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { SesiUjian, SoalUjian, HasilUjian } from '../../types/cat';
import { DEFAULT_SOAL_LIST, DEFAULT_SESI } from '../../data/seedData';
import { siapkanSoalUjian, formatWaktu } from '../../utils/catEngine';
import { KonfirmasiUjianModal } from './KonfirmasiUjianModal';
import { 
  Award, 
  Clock, 
  FileText, 
  CheckCircle2, 
  XCircle, 
  Play, 
  RotateCcw, 
  Calendar, 
  Eye, 
  Key, 
  User, 
  Building2, 
  Sparkles,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

interface PesertaDashboardProps {
  onStartExamSession: (hasil: HasilUjian) => void;
  onViewResultDetail: (hasil: HasilUjian) => void;
}

export const PesertaDashboard: React.FC<PesertaDashboardProps> = ({
  onStartExamSession,
  onViewResultDetail,
}) => {
  const { userProfile } = useAuth();
  
  const [sesiList, setSesiList] = useState<SesiUjian[]>([]);
  const [bankSoal, setBankSoal] = useState<SoalUjian[]>([]);
  const [riwayatUjian, setRiwayatUjian] = useState<HasilUjian[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [startingLoading, setStartingLoading] = useState(false);
  
  // Modal state
  const [selectedSesiForStart, setSelectedSesiForStart] = useState<SesiUjian | null>(null);

  const [activeTab, setActiveTab] = useState<'tersedia' | 'riwayat'>('tersedia');

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Sesi Ujian
      let sData: SesiUjian[] = [];
      try {
        const sesiSnap = await getDocs(collection(db, 'sesiUjian'));
        sesiSnap.forEach((d) => sData.push({ ...d.data(), id: d.id } as SesiUjian));
      } catch (err) {
        console.warn('Gagal membaca sesi ujian dari Firestore, menggunakan data bawaan:', err);
      }
      if (sData.length === 0) {
        sData = [{
          ...DEFAULT_SESI,
          id: 'sesi-default-1',
          dibuatOleh: 'Panitia CAT',
          dibuatPada: new Date().toISOString(),
        }];
      }
      sData.sort((a, b) => new Date(b.tanggalMulai).getTime() - new Date(a.tanggalMulai).getTime());
      setSesiList(sData);

      // 2. Fetch Bank Soal (for building exam questions)
      let bData: SoalUjian[] = [];
      try {
        const soalSnap = await getDocs(collection(db, 'soal'));
        soalSnap.forEach((d) => bData.push({ ...d.data(), id: d.id } as SoalUjian));
      } catch (err) {
        console.warn('Gagal membaca soal dari Firestore, menggunakan data bawaan:', err);
      }
      if (bData.length === 0) {
        bData = DEFAULT_SOAL_LIST.map((s, idx) => ({
          ...s,
          id: `soal-default-${idx + 1}`,
          dibuatOleh: 'Sistem CAT Instansi',
          dibuatPada: new Date().toISOString(),
        }));
      }
      setBankSoal(bData);

      // 3. Fetch User's Attempts
      if (userProfile) {
        let hData: HasilUjian[] = [];
        try {
          const hasilSnap = await getDocs(
            query(collection(db, 'hasilUjian'), where('pesertaId', '==', userProfile.id))
          );
          hasilSnap.forEach((d) => hData.push({ ...d.data(), id: d.id } as HasilUjian));
        } catch (err) {
          console.warn('Gagal membaca hasil ujian dari Firestore:', err);
        }

        // Always check local storage backup for this user's attempts and merge
        const localKey = `cat_hasil_user_${userProfile.id}`;
        const localSaved = localStorage.getItem(localKey);
        if (localSaved) {
          try {
            const parsedLocal: HasilUjian[] = JSON.parse(localSaved);
            if (Array.isArray(parsedLocal)) {
              parsedLocal.forEach((lh) => {
                const existingIdx = hData.findIndex((h) => h.id === lh.id);
                if (existingIdx === -1) {
                  hData.push(lh);
                } else if (lh.status === 'selesai' && hData[existingIdx].status !== 'selesai') {
                  hData[existingIdx] = lh;
                }
              });
            }
          } catch (e) {
            // ignore
          }
        }

        hData.sort((a, b) => new Date(b.waktuMulai).getTime() - new Date(a.waktuMulai).getTime());
        setRiwayatUjian(hData);
      }
    } catch (err) {
      console.error('Error loading participant dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [userProfile]);

  // Handle Start / Resume Exam
  const handleStartExam = async (sesi: SesiUjian, tokenInput?: string) => {
    if (!userProfile) return;
    setStartingLoading(true);

    try {
      // Check if user already has an active attempt for this session
      const existingAttempt = riwayatUjian.find(
        (h) => h.sesiUjianId === sesi.id && h.status === 'berlangsung'
      );

      if (existingAttempt) {
        // Resume existing ongoing attempt
        setSelectedSesiForStart(null);
        onStartExamSession(existingAttempt);
        return;
      }

      // Check if there are questions in bank
      const availableQuestions = bankSoal.length > 0 ? bankSoal : DEFAULT_SOAL_LIST.map((s, idx) => ({
        ...s,
        id: `soal-default-${idx + 1}`,
        dibuatOleh: 'Sistem CAT Instansi',
        dibuatPada: new Date().toISOString(),
      }));

      // Randomize questions & options for this specific candidate
      const soalAcak = siapkanSoalUjian(availableQuestions, sesi);
      
      const now = new Date();
      const batasWaktu = new Date(now.getTime() + sesi.durasiMenit * 60 * 1000).toISOString();

      const newHasilPayload: Omit<HasilUjian, 'id'> = {
        sesiUjianId: sesi.id,
        namaSesi: sesi.namaSesi,
        pesertaId: userProfile.id,
        namaPeserta: userProfile.nama,
        emailPeserta: userProfile.email,
        nipPeserta: userProfile.nip || '-',
        instansi: userProfile.instansi || '-',
        urutanSoal: soalAcak,
        jawabanPeserta: {},
        raguRagu: {},
        waktuMulai: now.toISOString(),
        batasWaktu: batasWaktu,
        skor: 0,
        totalSoal: soalAcak.length,
        jumlahBenar: 0,
        jumlahSalah: 0,
        jumlahKosong: soalAcak.length,
        persentase: 0,
        nilaiAmbangBatas: sesi.nilaiAmbangBatas,
        lulus: false,
        status: 'berlangsung',
        terakhirDisimpan: now.toISOString(),
      };

      let hasilId = `hasil-${Date.now()}`;
      try {
        const docRef = await addDoc(collection(db, 'hasilUjian'), newHasilPayload);
        hasilId = docRef.id;
      } catch (saveErr) {
        console.warn('Gagal menyimpan hasil ujian ke Firestore, melanjutkan dengan sesi lokal:', saveErr);
      }

      const createdHasil: HasilUjian = { ...newHasilPayload, id: hasilId };

      setSelectedSesiForStart(null);
      onStartExamSession(createdHasil);
    } finally {
      setStartingLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 pb-16">
      
      {/* Candidate Profile Hero Banner */}
      <div className="bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            
            <div className="flex items-center space-x-4">
              <div className="w-14 h-14 rounded-xl bg-indigo-600 flex items-center justify-center text-white text-xl font-bold shadow-xs">
                {userProfile?.nama ? userProfile.nama.charAt(0).toUpperCase() : 'P'}
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                    {userProfile?.nama || 'Peserta Ujian'}
                  </h1>
                  <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold uppercase tracking-wider">
                    Peserta Ujian
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 mt-1">
                  {userProfile?.nip && (
                    <span className="font-mono flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-indigo-600" /> NIP: {userProfile.nip}
                    </span>
                  )}
                  <span className="flex items-center gap-1 text-slate-600">
                    <Building2 className="w-3.5 h-3.5 text-emerald-600" /> {userProfile?.instansi || 'Instansi Pemerintah'}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={loadData}
              disabled={loading}
              className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border border-slate-200 shadow-xs self-end sm:self-auto"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 ${loading ? 'animate-spin' : ''}`} />
              <span>Segarkan Jadwal</span>
            </button>

          </div>

          {/* Navigation Tabs */}
          <div className="flex space-x-2 mt-6 border-b border-slate-200 pb-px">
            <button
              id="peserta-tab-tersedia"
              onClick={() => setActiveTab('tersedia')}
              className={`py-2 px-4 rounded-t-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition ${
                activeTab === 'tersedia'
                  ? 'border-indigo-600 bg-slate-50 text-indigo-600 shadow-xs'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Calendar className="w-4 h-4" /> Sesi Ujian Aktif ({sesiList.filter((s) => s.status === 'aktif').length})
            </button>

            <button
              id="peserta-tab-riwayat"
              onClick={() => setActiveTab('riwayat')}
              className={`py-2 px-4 rounded-t-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition ${
                activeTab === 'riwayat'
                  ? 'border-indigo-600 bg-slate-50 text-indigo-600 shadow-xs'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Award className="w-4 h-4" /> Riwayat & Nilai Ujian ({riwayatUjian.length})
            </button>
          </div>

        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* TAB 1: SESI UJIAN TERSEDIA */}
        {activeTab === 'tersedia' && (
          <div className="space-y-4">
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Daftar Jadwal Ujian Tersedia</h3>
                <p className="text-xs text-slate-500">
                  Pilih sesi ujian sesuai jadwal dan instruksi panitia pelaksana.
                </p>
              </div>
            </div>

            {sesiList.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-xs">
                <Calendar className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">Belum Ada Sesi Ujian</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                  Panitia belum menjadwalkan sesi ujian CAT aktif. Silakan tanyakan kepada administrator atau muat ulang jadwal.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sesiList.map((sesi) => {
                  const userAttempt = riwayatUjian.find((h) => h.sesiUjianId === sesi.id);
                  const isCompleted = userAttempt && (userAttempt.status === 'selesai' || userAttempt.status === 'timeout');
                  const isOngoing = userAttempt && userAttempt.status === 'berlangsung';
                  const isAktif = sesi.status === 'aktif';

                  return (
                    <div
                      key={sesi.id}
                      className="bg-white border border-slate-200 hover:border-slate-300 p-5 rounded-xl shadow-xs transition flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        
                        {/* Header Status & Badges */}
                        <div className="flex items-center justify-between">
                          <span className={`px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider ${
                            isCompleted
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : isOngoing
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : isAktif
                              ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}>
                            {isCompleted
                              ? 'SUDAH DIKERJAKAN'
                              : isOngoing
                              ? 'SEDANG BERLANGSUNG'
                              : isAktif
                              ? 'TERBUKA / SIAP'
                              : 'DITUTUP'}
                          </span>

                          {sesi.tokenAkses && (
                            <span className="text-[11px] text-amber-800 font-mono font-semibold flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                              <Key className="w-3 h-3 text-amber-600" /> Memerlukan Token
                            </span>
                          )}
                        </div>

                        {/* Exam Title */}
                        <div>
                          <h4 className="text-base font-bold text-slate-900 leading-tight">
                            {sesi.namaSesi}
                          </h4>
                          {sesi.deskripsi && (
                            <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                              {sesi.deskripsi}
                            </p>
                          )}
                        </div>

                        {/* Specs Grid */}
                        <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-100">
                          <div className="text-center p-2 bg-slate-50 rounded-lg">
                            <span className="text-[10px] text-slate-500 block font-medium">Durasi</span>
                            <span className="text-xs font-bold text-slate-800 font-mono flex items-center justify-center gap-1 mt-0.5">
                              <Clock className="w-3 h-3 text-indigo-600" /> {sesi.durasiMenit} Menit
                            </span>
                          </div>

                          <div className="text-center p-2 bg-slate-50 rounded-lg">
                            <span className="text-[10px] text-slate-500 block font-medium">Jumlah Butir</span>
                            <span className="text-xs font-bold text-slate-800 font-mono mt-0.5 block">
                              {sesi.jumlahSoal} Soal
                            </span>
                          </div>

                          <div className="text-center p-2 bg-slate-50 rounded-lg">
                            <span className="text-[10px] text-slate-500 block font-medium">Ambang Batas</span>
                            <span className="text-xs font-bold text-amber-700 font-mono flex items-center justify-center gap-1 mt-0.5">
                              <Award className="w-3 h-3 text-amber-500" /> {sesi.nilaiAmbangBatas}
                            </span>
                          </div>
                        </div>

                        {/* Completed score strip if already finished */}
                        {isCompleted && userAttempt && (
                          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
                            <div>
                              <span className="text-[10px] text-slate-500 block font-medium">Skor yang Anda Peroleh:</span>
                              <span className="text-lg font-extrabold text-slate-900 font-mono">
                                {userAttempt.skor} / 100
                              </span>
                            </div>
                            <span className={`px-2.5 py-1 rounded text-xs font-bold uppercase ${
                              userAttempt.lulus ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                            }`}>
                              {userAttempt.lulus ? 'LULUS' : 'TIDAK LULUS'}
                            </span>
                          </div>
                        )}

                      </div>

                      {/* Action Button */}
                      <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
                        {isCompleted && userAttempt ? (
                          <button
                            id={`btn-lihat-hasil-${sesi.id}`}
                            onClick={() => onViewResultDetail(userAttempt)}
                            className="px-4 py-2 bg-white hover:bg-slate-50 text-indigo-700 rounded-lg text-xs font-bold flex items-center gap-1.5 transition border border-slate-200 shadow-xs"
                          >
                            <Eye className="w-4 h-4 text-indigo-600" />
                            <span>Lihat Lembar Hasil Ujian</span>
                          </button>
                        ) : isOngoing && userAttempt ? (
                          <button
                            id={`btn-resume-ujian-${sesi.id}`}
                            onClick={() => onStartExamSession(userAttempt)}
                            className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 transition"
                          >
                            <RotateCcw className="w-4 h-4" />
                            <span>Lanjutkan Ujian (Sisa Waktu)</span>
                          </button>
                        ) : isAktif ? (
                          <button
                            id={`btn-start-ujian-${sesi.id}`}
                            onClick={() => setSelectedSesiForStart(sesi)}
                            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 transition"
                          >
                            <Play className="w-4 h-4" />
                            <span>Ikuti Ujian Sekarang</span>
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400 italic py-2">
                            Sesi Ujian Ditutup
                          </span>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

        {/* TAB 2: RIWAYAT UJIAN SAYA */}
        {activeTab === 'riwayat' && (
          <div className="space-y-4">
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Riwayat Evaluasi & Penilaian Ujian</h3>
                <p className="text-xs text-slate-500">
                  Daftar seluruh ujian CAT yang telah Anda kerjakan beserta nilai dan status kelulusan.
                </p>
              </div>
            </div>

            {riwayatUjian.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-xs">
                <Award className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">Belum Ada Riwayat Ujian</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                  Anda belum menyelesaikan ujian apapun. Silakan ikuti sesi ujian yang tersedia pada tab jadwal.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {riwayatUjian.map((hasil, idx) => (
                  <div
                    key={hasil.id}
                    className="bg-white border border-slate-200 hover:border-slate-300 p-4 rounded-xl shadow-xs transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center space-x-2">
                        <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                          hasil.lulus
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                          {hasil.lulus ? 'LULUS' : 'TIDAK LULUS'}
                        </span>
                        <span className="text-xs text-slate-500 font-medium">
                          {hasil.waktuSelesai ? new Date(hasil.waktuSelesai).toLocaleDateString('id-ID', { dateStyle: 'medium' }) : '-'}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900">
                        {hasil.namaSesi}
                      </h4>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 pt-1">
                        <span>
                          Benar: <strong className="text-emerald-600">{hasil.jumlahBenar}</strong> / {hasil.totalSoal} Soal
                        </span>
                        <span>
                          Durasi: <strong className="text-slate-800 font-mono">{hasil.durasiPengerjaanDetik ? formatWaktu(hasil.durasiPengerjaanDetik) : '-'}</strong>
                        </span>
                        <span>
                          Passing Grade: <strong className="text-amber-700">{hasil.nilaiAmbangBatas}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 self-end sm:self-center">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-500 block font-medium">Skor Akhir</span>
                        <span className="text-2xl font-black text-slate-900 font-mono">
                          {hasil.skor}
                        </span>
                      </div>

                      <button
                        onClick={() => onViewResultDetail(hasil)}
                        className="px-4 py-2 bg-white hover:bg-slate-50 text-indigo-700 rounded-lg text-xs font-bold flex items-center gap-1.5 transition border border-slate-200 shadow-xs"
                      >
                        <Eye className="w-4 h-4 text-indigo-600" />
                        <span>Lihat Rincian</span>
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}

          </div>
        )}

      </div>

      {/* Confirmation Pre-Exam Modal */}
      <KonfirmasiUjianModal
        isOpen={!!selectedSesiForStart}
        onClose={() => setSelectedSesiForStart(null)}
        sesi={selectedSesiForStart}
        user={userProfile}
        onStartExam={handleStartExam}
        loading={startingLoading}
      />

    </div>
  );
};
