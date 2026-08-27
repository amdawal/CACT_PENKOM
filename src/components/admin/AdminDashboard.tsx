import React, { useState, useEffect } from 'react';
import { 
  collection, 
  getDocs, 
  addDoc, 
  setDoc, 
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  where 
} from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { SoalUjian, SesiUjian, HasilUjian, UserProfile, StatistikSesi, PesertaSesi } from '../../types/cat';
import { DEFAULT_SOAL_LIST, DEFAULT_SESI, KATEGORI_LIST } from '../../data/seedData';
import { exportHasilToCSV, exportPesertaToCSV, formatWaktu } from '../../utils/catEngine';
import { SoalModal } from './SoalModal';
import { SesiModal } from './SesiModal';
import { DetailHasilModal } from './DetailHasilModal';
import { InjectBankSoalModal } from './InjectBankSoalModal';
import { InjectPesertaSesiModal } from './InjectPesertaSesiModal';
import { 
  BookOpen, 
  Calendar, 
  FileSpreadsheet, 
  Users, 
  Plus, 
  Download, 
  Trash2, 
  Edit, 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Search, 
  Eye, 
  Clock, 
  Award, 
  BarChart3, 
  TrendingUp, 
  Shuffle, 
  Key,
  ShieldCheck,
  Building2,
  RefreshCw,
  HelpCircle,
  Database,
  UserPlus,
  UserCheck,
  IdCard,
  Copy,
  ExternalLink,
  LogIn,
  Filter
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const { userProfile, loginAsUser } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'bankSoal' | 'sesi' | 'laporan' | 'peserta'>('bankSoal');

  // State Collections
  const [soalList, setSoalList] = useState<SoalUjian[]>([]);
  const [sesiList, setSesiList] = useState<SesiUjian[]>([]);
  const [hasilList, setHasilList] = useState<HasilUjian[]>([]);
  const [penggunaList, setPenggunaList] = useState<UserProfile[]>([]);
  const [pesertaSesiList, setPesertaSesiList] = useState<PesertaSesi[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'info' | 'error' } | null>(null);

  // Filters
  const [filterKategori, setFilterKategori] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSesiId, setSelectedSesiId] = useState<string>('all');
  
  // Peserta Tab Filters
  const [pesertaSubTab, setPesertaSubTab] = useState<'sesi' | 'global'>('sesi');
  const [filterPesertaSesiId, setFilterPesertaSesiId] = useState<string>('all');
  const [searchPesertaQuery, setSearchPesertaQuery] = useState<string>('');

  // Modals state
  const [isSoalModalOpen, setIsSoalModalOpen] = useState(false);
  const [editingSoal, setEditingSoal] = useState<SoalUjian | null>(null);

  const [isSesiModalOpen, setIsSesiModalOpen] = useState(false);
  const [editingSesi, setEditingSesi] = useState<SesiUjian | null>(null);

  const [selectedHasilForDetail, setSelectedHasilForDetail] = useState<HasilUjian | null>(null);
  const [isInjectModalOpen, setIsInjectModalOpen] = useState(false);
  const [isInjectPesertaModalOpen, setIsInjectPesertaModalOpen] = useState(false);
  const [injectPesertaTargetSesiId, setInjectPesertaTargetSesiId] = useState<string>('');

  const showToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 4000);
  };

  // Load Data
  const loadAllData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Soal
      const soalSnap = await getDocs(collection(db, 'soal'));
      const sData: SoalUjian[] = [];
      soalSnap.forEach((d) => sData.push({ ...d.data(), id: d.id } as SoalUjian));
      setSoalList(sData);

      // 2. Fetch Sesi
      const sesiSnap = await getDocs(collection(db, 'sesiUjian'));
      const sesData: SesiUjian[] = [];
      sesiSnap.forEach((d) => sesData.push({ ...d.data(), id: d.id } as SesiUjian));
      // Sort by tanggalMulai desc
      sesData.sort((a, b) => new Date(b.tanggalMulai).getTime() - new Date(a.tanggalMulai).getTime());
      setSesiList(sesData);

      // 3. Fetch Hasil
      const hasilSnap = await getDocs(collection(db, 'hasilUjian'));
      const hData: HasilUjian[] = [];
      hasilSnap.forEach((d) => hData.push({ ...d.data(), id: d.id } as HasilUjian));
      // Sort by waktuMulai desc
      hData.sort((a, b) => new Date(b.waktuMulai).getTime() - new Date(a.waktuMulai).getTime());
      setHasilList(hData);

      // 4. Fetch Pengguna
      const userSnap = await getDocs(collection(db, 'pengguna'));
      const uData: UserProfile[] = [];
      userSnap.forEach((d) => uData.push({ ...d.data(), id: d.id } as UserProfile));
      setPenggunaList(uData);

      // 5. Fetch Peserta Sesi
      const pesertaSnap = await getDocs(collection(db, 'pesertaSesi'));
      const pData: PesertaSesi[] = [];
      pesertaSnap.forEach((d) => pData.push({ ...d.data(), id: d.id } as PesertaSesi));
      setPesertaSesiList(pData);

    } catch (err) {
      console.error('Error loading admin data from Firestore:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Execute participant injection from modal
  const handleExecuteInjectPeserta = async (
    targetSesiId: string,
    pesertaList: Omit<PesertaSesi, 'id' | 'dibuatPada'>[],
    mode: 'append' | 'replace',
    syncUserAccounts: boolean
  ) => {
    setActionLoading(true);
    try {
      if (mode === 'replace') {
        // Delete previous peserta for this session
        const currentSnap = await getDocs(
          query(collection(db, 'pesertaSesi'), where('sesiUjianId', '==', targetSesiId))
        );
        for (const d of currentSnap.docs) {
          try {
            await deleteDoc(doc(db, 'pesertaSesi', d.id));
          } catch (delErr) {
            console.warn('Gagal menghapus peserta lama:', delErr);
          }
        }
      }

      const now = new Date().toISOString();

      // Write each candidate
      for (const p of pesertaList) {
        try {
          const pesertaRef = await addDoc(collection(db, 'pesertaSesi'), {
            ...p,
            dibuatPada: now,
          });

          // Sync user accounts in 'pengguna' collection if requested
          if (syncUserAccounts && p.email) {
            const cleanId = `peserta_${p.nomorPeserta.replace(/[^a-zA-Z0-9]/g, '_')}`;
            await setDoc(doc(db, 'pengguna', cleanId), {
              id: cleanId,
              nama: p.nama,
              email: p.email,
              nip: p.nip || '-',
              nomorPeserta: p.nomorPeserta,
              instansi: p.instansi || '-',
              jabatan: p.jabatan || '-',
              role: 'peserta',
              dibuatPada: now,
            }, { merge: true });
          }
        } catch (addErr) {
          console.warn('Gagal menulis peserta ke Firestore:', addErr);
        }
      }

      // Update totalPesertaTerdaftar in session document
      try {
        const totalCount = mode === 'replace'
          ? pesertaList.length
          : pesertaSesiList.filter((ps) => ps.sesiUjianId === targetSesiId).length + pesertaList.length;

        await updateDoc(doc(db, 'sesiUjian', targetSesiId), {
          totalPesertaTerdaftar: totalCount,
        });
      } catch (updErr) {
        console.warn('Gagal mengupdate kuota sesi:', updErr);
      }

      await loadAllData();
      showToast(`Injeksi peserta berhasil! ${pesertaList.length} peserta telah didaftarkan ke sesi.`, 'success');
    } catch (err: any) {
      console.error('Error executing peserta injection:', err);
      showToast(err.message || 'Terjadi kendala saat menginjek data peserta.', 'error');
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  // Delete individual peserta from session
  const handleDeletePesertaSesi = async (pesertaId: string) => {
    if (!confirm('Yakin ingin menghapus peserta ini dari daftar sesi ujian?')) return;
    try {
      await deleteDoc(doc(db, 'pesertaSesi', pesertaId));
      showToast('Peserta berhasil dihapus dari sesi.', 'info');
      await loadAllData();
    } catch (err: any) {
      showToast(err.message || 'Gagal menghapus peserta.', 'error');
    }
  };

  // Clear all peserta for a session
  const handleClearAllPesertaSesi = async (sesiId: string) => {
    const sesi = sesiList.find((s) => s.id === sesiId);
    if (!confirm(`Hapus seluruh daftar peserta pada sesi "${sesi?.namaSesi || 'Ujian'}"? Tindakan ini tidak dapat dibatalkan.`)) return;

    try {
      const snap = await getDocs(query(collection(db, 'pesertaSesi'), where('sesiUjianId', '==', sesiId)));
      for (const d of snap.docs) {
        await deleteDoc(doc(db, 'pesertaSesi', d.id));
      }
      showToast(`Seluruh peserta pada sesi telah dibersihkan.`, 'info');
      await loadAllData();
    } catch (err: any) {
      showToast(err.message || 'Gagal membersihkan peserta sesi.', 'error');
    }
  };

  // Simulate login as candidate
  const handleSimulateLoginAsPeserta = async (p: PesertaSesi) => {
    const simProfile: UserProfile = {
      id: `sim_${p.nomorPeserta.replace(/[^a-zA-Z0-9]/g, '_')}`,
      nama: p.nama,
      email: p.email,
      nip: p.nip || '-',
      nomorPeserta: p.nomorPeserta,
      instansi: p.instansi || '-',
      jabatan: p.jabatan || '-',
      role: 'peserta',
      dibuatPada: new Date().toISOString(),
    };

    await loginAsUser(simProfile);
    showToast(`Beralih simulasi login sebagai ${p.nama} (${p.nomorPeserta})`, 'success');
  };

  // Execute question injection from modal
  const handleExecuteInject = async (
    itemsToInject: Omit<SoalUjian, 'id' | 'dibuatOleh' | 'dibuatPada'>[],
    mode: 'append' | 'replace',
    sesiToCreate?: Omit<SesiUjian, 'id' | 'dibuatOleh' | 'dibuatPada'> | null
  ) => {
    setActionLoading(true);
    try {
      if (mode === 'replace') {
        // 1. Delete existing questions from Firestore
        const currentSnap = await getDocs(collection(db, 'soal'));
        for (const d of currentSnap.docs) {
          try {
            await deleteDoc(doc(db, 'soal', d.id));
          } catch (delErr) {
            console.warn('Gagal menghapus butir soal lama:', delErr);
          }
        }
      }

      // 2. Add each question
      for (const item of itemsToInject) {
        try {
          await addDoc(collection(db, 'soal'), {
            ...item,
            dibuatOleh: userProfile?.nama || 'Administrator Instansi',
            dibuatPada: new Date().toISOString(),
          });
        } catch (addErr) {
          console.warn('Gagal menulis soal ke Firestore:', addErr);
        }
      }

      // 3. Create session if provided
      if (sesiToCreate) {
        try {
          await addDoc(collection(db, 'sesiUjian'), {
            ...sesiToCreate,
            dibuatOleh: userProfile?.nama || 'Administrator Instansi',
            dibuatPada: new Date().toISOString(),
          });
        } catch (sesiErr) {
          console.warn('Gagal menulis sesi ujian ke Firestore:', sesiErr);
        }
      }

      await loadAllData();
      showToast(`Injeksi berhasil! ${itemsToInject.length} butir soal telah tersimpan di bank soal.`, 'success');
    } catch (err: any) {
      console.error('Error executing injection:', err);
      showToast(err.message || 'Terjadi kendala saat menginjek data.', 'error');
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  // Seed sample question bank and initial session
  const handleSeedData = async () => {
    setIsInjectModalOpen(true);
  };

  // Save / Update Question
  const handleSaveSoal = async (soalData: Omit<SoalUjian, 'id' | 'dibuatPada'>, id?: string) => {
    if (id) {
      await updateDoc(doc(db, 'soal', id), {
        ...soalData,
        diperbaruiPada: new Date().toISOString(),
      });
      showToast('Butir soal berhasil diperbarui.', 'success');
    } else {
      await addDoc(collection(db, 'soal'), {
        ...soalData,
        dibuatOleh: userProfile?.nama || 'Admin',
        dibuatPada: new Date().toISOString(),
      });
      showToast('Butir soal baru berhasil disimpan ke bank soal.', 'success');
    }
    await loadAllData();
  };

  // Delete Question
  const handleDeleteSoal = async (id: string) => {
    if (!confirm('Yakin ingin menghapus butir soal ini dari bank soal?')) return;
    try {
      await deleteDoc(doc(db, 'soal', id));
      showToast('Soal berhasil dihapus.', 'info');
      await loadAllData();
    } catch (err: any) {
      showToast(err.message || 'Gagal menghapus.', 'error');
    }
  };

  // Save / Update Session
  const handleSaveSesi = async (sesiData: Omit<SesiUjian, 'id' | 'dibuatPada'>, id?: string) => {
    if (id) {
      await updateDoc(doc(db, 'sesiUjian', id), {
        ...sesiData,
        diperbaruiPada: new Date().toISOString(),
      });
      showToast('Sesi ujian berhasil diperbarui.', 'success');
    } else {
      await addDoc(collection(db, 'sesiUjian'), {
        ...sesiData,
        dibuatOleh: userProfile?.nama || 'Admin',
        dibuatPada: new Date().toISOString(),
      });
      showToast('Sesi ujian baru berhasil dibuat dan dijadwalkan.', 'success');
    }
    await loadAllData();
  };

  // Delete Session
  const handleDeleteSesi = async (id: string) => {
    if (!confirm('Yakin ingin menghapus sesi ujian ini? Data hasil peserta pada sesi ini tidak otomatis terhapus.')) return;
    try {
      await deleteDoc(doc(db, 'sesiUjian', id));
      showToast('Sesi ujian berhasil dihapus.', 'info');
      await loadAllData();
    } catch (err: any) {
      showToast(err.message || 'Gagal menghapus.', 'error');
    }
  };

  // Filtered Questions
  const filteredSoal = soalList.filter((s) => {
    const matchKat = filterKategori === 'Semua' || s.kategori === filterKategori;
    const matchSearch = searchQuery === '' || 
      s.pertanyaan.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.kategori.toLowerCase().includes(searchQuery.toLowerCase());
    return matchKat && matchSearch;
  });

  // Filtered Results for Reports
  const filteredHasil = selectedSesiId === 'all'
    ? hasilList
    : hasilList.filter((h) => h.sesiUjianId === selectedSesiId);

  // Calculate Aggregated Statistics for selected session
  const totalPesertaSesi = filteredHasil.length;
  const sudahSelesai = filteredHasil.filter((h) => h.status === 'selesai' || h.status === 'timeout').length;
  const jumlahLulus = filteredHasil.filter((h) => h.lulus).length;
  const jumlahGagal = sudahSelesai - jumlahLulus;
  const rataRataSkor = sudahSelesai > 0
    ? Math.round(filteredHasil.reduce((acc, h) => acc + h.skor, 0) / sudahSelesai)
    : 0;
  const skorTertinggi = sudahSelesai > 0
    ? Math.max(...filteredHasil.map((h) => h.skor))
    : 0;
  const skorTerendah = sudahSelesai > 0
    ? Math.min(...filteredHasil.map((h) => h.skor))
    : 0;
  const persentaseLulus = sudahSelesai > 0
    ? Math.round((jumlahLulus / sudahSelesai) * 100)
    : 0;

  // Item Analysis: Find questions answered wrong most often across all results
  const wrongCountPerSoal: Record<string, { pertanyaan: string; kategori: string; totalSalah: number; totalMuncul: number }> = {};
  filteredHasil.forEach((h) => {
    h.urutanSoal.forEach((s) => {
      if (!wrongCountPerSoal[s.id]) {
        wrongCountPerSoal[s.id] = {
          pertanyaan: s.pertanyaan,
          kategori: s.kategori,
          totalSalah: 0,
          totalMuncul: 0,
        };
      }
      wrongCountPerSoal[s.id].totalMuncul += 1;
      const jawaban = h.jawabanPeserta[s.id];
      if (!jawaban || (s.jawabanBenar && jawaban !== s.jawabanBenar)) {
        wrongCountPerSoal[s.id].totalSalah += 1;
      }
    });
  });

  const soalTersulitList = Object.entries(wrongCountPerSoal)
    .map(([id, info]) => ({
      soalId: id,
      pertanyaan: info.pertanyaan,
      kategori: info.kategori,
      totalSalah: info.totalSalah,
      totalMuncul: info.totalMuncul,
      persenSalah: info.totalMuncul > 0 ? Math.round((info.totalSalah / info.totalMuncul) * 100) : 0,
    }))
    .filter((item) => item.totalMuncul > 0)
    .sort((a, b) => b.persenSalah - a.persenSalah)
    .slice(0, 5);

  const selectedSesiObj = sesiList.find((s) => s.id === selectedSesiId);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 pb-16">
      
      {/* Toast Notification */}
      {toastMsg && (
        <div className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-xl border text-xs font-semibold flex items-center gap-2 animate-in slide-in-from-bottom duration-200 ${
          toastMsg.type === 'success'
            ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
            : toastMsg.type === 'error'
            ? 'bg-rose-50 text-rose-900 border-rose-300'
            : 'bg-white text-slate-800 border-slate-200 shadow-xs'
        }`}>
          {toastMsg.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          {toastMsg.type === 'error' && <XCircle className="w-4 h-4 text-rose-600" />}
          <span>{toastMsg.text}</span>
        </div>
      )}

      {/* Admin Top Dashboard Bar */}
      <div className="bg-white border-b border-slate-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Portal Administrator CAT
                </span>
                <span className="text-xs text-slate-500 font-medium">
                  {userProfile?.instansi || 'Pemerintah Instansi'}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
                Pusat Kendali & Asesmen Ujian
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Kelola bank soal, jadwalkan sesi ujian pegawai, pantau penilaian instan, dan unduh laporan hasil.
              </p>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                id="btn-refresh-data"
                onClick={loadAllData}
                disabled={loading}
                className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border border-slate-200 shadow-xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''} text-slate-500`} />
                <span>Segarkan Data</span>
              </button>

              <button
                id="btn-open-inject-peserta-top"
                onClick={() => {
                  setInjectPesertaTargetSesiId(selectedSesiId !== 'all' ? selectedSesiId : (sesiList[0]?.id || ''));
                  setIsInjectPesertaModalOpen(true);
                }}
                disabled={actionLoading || sesiList.length === 0}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Injek Data Peserta</span>
              </button>

              <button
                id="btn-open-inject-modal"
                onClick={() => setIsInjectModalOpen(true)}
                disabled={actionLoading}
                className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-200" />
                <span>Injek File Excel Soal</span>
              </button>

              <button
                id="btn-open-soal-modal"
                onClick={() => {
                  setEditingSoal(null);
                  setIsSoalModalOpen(true);
                }}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Soal</span>
              </button>

              <button
                id="btn-open-sesi-modal"
                onClick={() => {
                  setEditingSesi(null);
                  setIsSesiModalOpen(true);
                }}
                className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
              >
                <Calendar className="w-4 h-4" />
                <span>Jadwalkan Sesi</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl shadow-xs">
              <span className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-indigo-600" /> Bank Soal Aktif
              </span>
              <span className="text-2xl font-extrabold text-slate-900 mt-1 block">
                {soalList.length} <span className="text-xs font-normal text-slate-500">butir</span>
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl shadow-xs">
              <span className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-indigo-600" /> Sesi Ujian
              </span>
              <span className="text-2xl font-extrabold text-slate-900 mt-1 block">
                {sesiList.length} <span className="text-xs font-normal text-slate-500">sesi</span>
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl shadow-xs">
              <span className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-600" /> Peserta Terdaftar
              </span>
              <span className="text-2xl font-extrabold text-slate-900 mt-1 block">
                {pesertaSesiList.length} <span className="text-xs font-normal text-slate-500">peserta</span>
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl shadow-xs">
              <span className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-amber-600" /> Rata-rata Skor
              </span>
              <span className="text-2xl font-extrabold text-slate-900 mt-1 block">
                {rataRataSkor} <span className="text-xs font-normal text-slate-500">/ 100</span>
              </span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex space-x-2 mt-6 border-b border-slate-200 pb-px overflow-x-auto">
            <button
              id="admin-tab-bank-soal"
              onClick={() => setActiveTab('bankSoal')}
              className={`py-2 px-4 rounded-t-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                activeTab === 'bankSoal'
                  ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 shadow-2xs'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <BookOpen className="w-4 h-4" /> Bank Soal ({soalList.length})
            </button>

            <button
              id="admin-tab-sesi"
              onClick={() => setActiveTab('sesi')}
              className={`py-2 px-4 rounded-t-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                activeTab === 'sesi'
                  ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 shadow-2xs'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Calendar className="w-4 h-4" /> Sesi & Jadwal Ujian ({sesiList.length})
            </button>

            <button
              id="admin-tab-laporan"
              onClick={() => setActiveTab('laporan')}
              className={`py-2 px-4 rounded-t-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                activeTab === 'laporan'
                  ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 shadow-2xs'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" /> Rekap & Laporan Hasil ({hasilList.length})
            </button>

            <button
              id="admin-tab-peserta"
              onClick={() => setActiveTab('peserta')}
              className={`py-2 px-4 rounded-t-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition whitespace-nowrap ${
                activeTab === 'peserta'
                  ? 'border-indigo-600 bg-indigo-50/50 text-indigo-700 shadow-2xs'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Users className="w-4 h-4" /> Data Peserta & Akun ({pesertaSesiList.length})
            </button>
          </div>

        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* TAB 1: BANK SOAL */}
        {activeTab === 'bankSoal' && (
          <div className="space-y-4">
            
            {/* Filter Bar */}
            <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col sm:flex-row gap-3 items-center justify-between shadow-xs">
              
              {/* Search Bar */}
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari kata kunci butir soal..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Right Controls: Category & Quick Add */}
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <div className="flex items-center space-x-2">
                  <span className="text-xs text-slate-500 font-medium whitespace-nowrap">Kategori:</span>
                  <select
                    value={filterKategori}
                    onChange={(e) => setFilterKategori(e.target.value)}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Semua">Semua Kategori ({soalList.length})</option>
                    {KATEGORI_LIST.map((k) => (
                      <option key={k} value={k}>
                        {k} ({soalList.filter((s) => s.kategori === k).length})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2 pl-2 sm:border-l sm:border-slate-200">
                  <button
                    id="btn-tab-inject-soal"
                    onClick={() => setIsInjectModalOpen(true)}
                    disabled={actionLoading}
                    className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg text-xs font-bold flex items-center gap-1.5 transition"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Injek File Excel</span>
                  </button>

                  <button
                    id="btn-tab-add-soal"
                    onClick={() => {
                      setEditingSoal(null);
                      setIsSoalModalOpen(true);
                    }}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah</span>
                  </button>
                </div>
              </div>

            </div>

            {/* Questions List */}
            {filteredSoal.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-xs">
                <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-900">Belum Ada Butir Soal</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-5">
                  Bank soal masih kosong atau tidak cocok dengan filter pencarian. Anda bisa menginjek puluhan butir soal sekaligus via template file Excel (.xlsx) atau menambahkan butir soal manual.
                </p>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => setIsInjectModalOpen(true)}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-200" /> Injek File Excel (.xlsx)
                  </button>
                  <button
                    onClick={() => {
                      setEditingSoal(null);
                      setIsSoalModalOpen(true);
                    }}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Tambah Soal Manual
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredSoal.map((soal, idx) => (
                  <div
                    key={soal.id}
                    className="bg-white border border-slate-200 hover:border-slate-300 p-4 rounded-xl shadow-xs transition"
                  >
                    <div className="flex items-start justify-between gap-4">
                      
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="w-6 h-6 rounded-md bg-slate-100 text-xs font-bold text-slate-700 flex items-center justify-center border border-slate-200">
                            {idx + 1}
                          </span>
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                            {soal.kategori}
                          </span>
                          {soal.tingkatKesulitan && (
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                              soal.tingkatKesulitan === 'Mudah'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : soal.tingkatKesulitan === 'Sedang'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}>
                              {soal.tingkatKesulitan}
                            </span>
                          )}
                        </div>

                        <p className="text-sm text-slate-900 leading-relaxed font-medium">
                          {soal.pertanyaan}
                        </p>

                        {/* Options preview */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          {soal.opsiJawaban.map((op) => (
                            <div
                              key={op.id}
                              className={`px-3 py-1.5 rounded-lg border text-xs flex items-center space-x-2 ${
                                op.id === soal.jawabanBenar
                                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold'
                                  : 'bg-slate-50 border-slate-200 text-slate-600'
                              }`}
                            >
                              <span className={`w-5 h-5 rounded flex items-center justify-center font-bold text-[11px] ${
                                op.id === soal.jawabanBenar
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-slate-200 text-slate-700'
                              }`}>
                                {op.id}
                              </span>
                              <span className="truncate">{op.teks}</span>
                            </div>
                          ))}
                        </div>

                        {soal.pembahasan && (
                          <div className="text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                            <strong className="text-slate-900 font-semibold">Pembahasan:</strong> {soal.pembahasan}
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center space-x-1 shrink-0">
                        <button
                          onClick={() => {
                            setEditingSoal(soal);
                            setIsSoalModalOpen(true);
                          }}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition"
                          title="Edit Butir Soal"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteSoal(soal.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition"
                          title="Hapus Soal"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        )}

        {/* TAB 2: SESI & JADWAL UJIAN */}
        {activeTab === 'sesi' && (
          <div className="space-y-4">
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">Jadwal & Sesi Ujian Aktif</h3>
                <p className="text-xs text-slate-500">
                  Peserta hanya dapat mengakses ujian pada jadwal yang dibuka dan berstatus aktif.
                </p>
              </div>

              <button
                onClick={() => {
                  setEditingSesi(null);
                  setIsSesiModalOpen(true);
                }}
                className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
              >
                <Plus className="w-4 h-4" />
                <span>Buat Sesi Ujian Baru</span>
              </button>
            </div>

            {sesiList.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center shadow-xs">
                <Calendar className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-900">Belum Ada Sesi Ujian</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-5">
                  Buat jadwal sesi ujian baru untuk menentukan durasi, ambang batas skor, dan kategori soal yang diujikan kepada peserta.
                </p>
                <button
                  onClick={() => {
                    setEditingSesi(null);
                    setIsSesiModalOpen(true);
                  }}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs flex items-center gap-1.5 mx-auto"
                >
                  <Plus className="w-4 h-4" /> Buat Sesi Sekarang
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {sesiList.map((sesi) => {
                  const pesertaCount = hasilList.filter((h) => h.sesiUjianId === sesi.id).length;
                  const isAktif = sesi.status === 'aktif';
                  const isSelesai = sesi.status === 'selesai';

                  return (
                    <div
                      key={sesi.id}
                      className="bg-white border border-slate-200 hover:border-slate-300 p-5 rounded-xl shadow-xs transition flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        
                        {/* Header status */}
                        <div className="flex items-start justify-between">
                          <span className={`px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wider border ${
                            isAktif
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : isSelesai
                              ? 'bg-slate-100 text-slate-600 border-slate-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            {sesi.status.toUpperCase()}
                          </span>

                          <div className="flex items-center space-x-1">
                            <button
                              onClick={() => {
                                setEditingSesi(sesi);
                                setIsSesiModalOpen(true);
                              }}
                              className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition"
                              title="Edit Sesi"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteSesi(sesi.id)}
                              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition"
                              title="Hapus Sesi"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Title */}
                        <div>
                          <h4 className="text-base font-bold text-slate-900 leading-tight">
                            {sesi.namaSesi}
                          </h4>
                          {sesi.deskripsi && (
                            <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                              {sesi.deskripsi}
                            </p>
                          )}
                        </div>

                        {/* Config Pills Grid */}
                        <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-100">
                          <div className="text-center p-2 bg-slate-50 rounded-lg border border-slate-200">
                            <span className="text-[10px] text-slate-500 block font-medium">Durasi</span>
                            <span className="text-xs font-bold text-emerald-700 font-mono flex items-center justify-center gap-1 mt-0.5">
                              <Clock className="w-3 h-3 text-emerald-600" /> {sesi.durasiMenit} Menit
                            </span>
                          </div>

                          <div className="text-center p-2 bg-slate-50 rounded-lg border border-slate-200">
                            <span className="text-[10px] text-slate-500 block font-medium">Jumlah Soal</span>
                            <span className="text-xs font-bold text-indigo-700 font-mono mt-0.5 block">
                              {sesi.jumlahSoal} Butir
                            </span>
                          </div>

                          <div className="text-center p-2 bg-slate-50 rounded-lg border border-slate-200">
                            <span className="text-[10px] text-slate-500 block font-medium">Passing Grade</span>
                            <span className="text-xs font-bold text-amber-700 font-mono flex items-center justify-center gap-1 mt-0.5">
                              <Award className="w-3 h-3 text-amber-600" /> {sesi.nilaiAmbangBatas}
                            </span>
                          </div>
                        </div>

                        {/* Additional rules info */}
                        <div className="space-y-1 text-[11px] text-slate-500">
                          <div className="flex items-center justify-between">
                            <span>Jadwal Akses:</span>
                            <span className="text-slate-800 font-medium">
                              {new Date(sesi.tanggalMulai).toLocaleDateString('id-ID')} s/d {new Date(sesi.tanggalSelesai).toLocaleDateString('id-ID')}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Pengacakan:</span>
                            <span className="text-slate-800 font-medium">
                              {sesi.acakSoal ? 'Acak Soal' : 'Urut'}, {sesi.acakOpsi ? 'Acak Opsi' : 'Opsi Tetap'}
                            </span>
                          </div>
                          {sesi.tokenAkses && (
                            <div className="flex items-center justify-between">
                              <span className="flex items-center gap-1 text-amber-800 font-medium">
                                <Key className="w-3 h-3 text-amber-600" /> Token Akses:
                              </span>
                              <span className="text-amber-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 font-mono font-bold">
                                {sesi.tokenAkses}
                              </span>
                            </div>
                          )}
                        </div>

                      </div>

                      {/* Footer Info */}
                      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500 font-medium">
                            Terdaftar: <strong className="text-indigo-700 font-mono font-bold">{pesertaSesiList.filter((p) => p.sesiUjianId === sesi.id).length} org</strong>
                          </span>
                          <span className="text-slate-300">•</span>
                          <span className="text-slate-500 font-medium">
                            Mengerjakan: <strong className="text-slate-900 font-mono">{pesertaCount} org</strong>
                          </span>
                        </div>

                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => {
                              setInjectPesertaTargetSesiId(sesi.id);
                              setIsInjectPesertaModalOpen(true);
                            }}
                            className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition flex items-center gap-1 border border-indigo-200"
                            title="Injek data peserta ke sesi ini"
                          >
                            <UserPlus className="w-3.5 h-3.5" /> Injek Peserta
                          </button>

                          <button
                            onClick={() => {
                              setFilterPesertaSesiId(sesi.id);
                              setPesertaSubTab('sesi');
                              setActiveTab('peserta');
                            }}
                            className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold transition border border-slate-200 flex items-center gap-1"
                            title="Lihat daftar peserta pada sesi ini"
                          >
                            <Users className="w-3.5 h-3.5 text-slate-500" /> Peserta ({pesertaSesiList.filter((p) => p.sesiUjianId === sesi.id).length})
                          </button>

                          <button
                            onClick={() => {
                              setSelectedSesiId(sesi.id);
                              setActiveTab('laporan');
                            }}
                            className="text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1 transition px-1"
                          >
                            <Eye className="w-3.5 h-3.5" /> Rekap
                          </button>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

        {/* TAB 3: REKAP & LAPORAN HASIL */}
        {activeTab === 'laporan' && (
          <div className="space-y-6">
            
            {/* Header & Sesi Selector */}
            <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Pilih Sesi Ujian untuk Rekapitulasi:
                </label>
                <select
                  value={selectedSesiId}
                  onChange={(e) => setSelectedSesiId(e.target.value)}
                  className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium min-w-[280px]"
                >
                  <option value="all">Semua Sesi Ujian ({hasilList.length} Peserta)</option>
                  {sesiList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.namaSesi} ({hasilList.filter((h) => h.sesiUjianId === s.id).length} Peserta)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  id="btn-export-csv"
                  onClick={() => exportHasilToCSV(filteredHasil, selectedSesiObj?.namaSesi || 'Semua_Sesi')}
                  disabled={filteredHasil.length === 0}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  <span>Ekspor ke Excel / CSV</span>
                </button>
              </div>
            </div>

            {/* Aggregated Statistical Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="bg-white border border-slate-200 p-3.5 rounded-xl text-center shadow-xs">
                <span className="text-[11px] text-slate-500 font-medium block">Total Peserta</span>
                <span className="text-2xl font-extrabold text-slate-900 mt-1 block">
                  {totalPesertaSesi}
                </span>
                <span className="text-[10px] text-slate-400">Mulai Ujian</span>
              </div>

              <div className="bg-white border border-slate-200 p-3.5 rounded-xl text-center shadow-xs">
                <span className="text-[11px] text-slate-500 font-medium block">Sudah Selesai</span>
                <span className="text-2xl font-extrabold text-indigo-700 mt-1 block">
                  {sudahSelesai}
                </span>
                <span className="text-[10px] text-slate-400">Tersubmit</span>
              </div>

              <div className="bg-white border border-slate-200 p-3.5 rounded-xl text-center shadow-xs">
                <span className="text-[11px] text-emerald-700 font-medium block flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Lulus
                </span>
                <span className="text-2xl font-extrabold text-emerald-600 mt-1 block">
                  {jumlahLulus}
                </span>
                <span className="text-[10px] text-slate-400">{persentaseLulus}% kelulusan</span>
              </div>

              <div className="bg-white border border-slate-200 p-3.5 rounded-xl text-center shadow-xs">
                <span className="text-[11px] text-rose-700 font-medium block flex items-center justify-center gap-1">
                  <XCircle className="w-3.5 h-3.5 text-rose-600" /> Tidak Lulus
                </span>
                <span className="text-2xl font-extrabold text-rose-600 mt-1 block">
                  {jumlahGagal}
                </span>
                <span className="text-[10px] text-slate-400">Di bawah ambang</span>
              </div>

              <div className="bg-white border border-slate-200 p-3.5 rounded-xl text-center shadow-xs">
                <span className="text-[11px] text-amber-700 font-medium block">Rata-rata Skor</span>
                <span className="text-2xl font-extrabold text-amber-700 mt-1 block font-mono">
                  {rataRataSkor}
                </span>
                <span className="text-[10px] text-slate-400">Skala 100</span>
              </div>

              <div className="bg-white border border-slate-200 p-3.5 rounded-xl text-center shadow-xs">
                <span className="text-[11px] text-indigo-700 font-medium block">Tertinggi / Terendah</span>
                <span className="text-lg font-bold text-slate-900 mt-1 block font-mono">
                  {skorTertinggi} <span className="text-xs text-slate-400">/</span> {skorTerendah}
                </span>
                <span className="text-[10px] text-slate-400">Min - Max</span>
              </div>
            </div>

            {/* Evaluasi Kualitas Soal (Analisis Butir Soal Salah Terbanyak) */}
            {soalTersulitList.length > 0 && (
              <div className="bg-white border border-slate-200 p-5 rounded-xl shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      Analisis Butir Soal (Tingkat Kesalahan Tertinggi)
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Evaluasi butir soal yang paling banyak dijawab salah oleh peserta untuk ditinjau ulang kualitasnya.
                    </p>
                  </div>
                  <span className="text-xs text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 font-bold">
                    Top {soalTersulitList.length} Soal Tersulit
                  </span>
                </div>

                <div className="space-y-2.5">
                  {soalTersulitList.map((item, idx) => (
                    <div
                      key={item.soalId}
                      className="bg-slate-50 border border-slate-200 p-3 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                            #{idx + 1} Terbanyak Salah
                          </span>
                          <span className="text-[10px] text-slate-500 font-medium">
                            {item.kategori}
                          </span>
                        </div>
                        <p className="text-xs text-slate-800 line-clamp-2 font-normal">
                          {item.pertanyaan}
                        </p>
                      </div>

                      <div className="flex items-center space-x-4 shrink-0">
                        <div className="text-right">
                          <span className="text-xs font-bold text-rose-600 font-mono block">
                            {item.totalSalah} dari {item.totalMuncul} Peserta Salah
                          </span>
                          <div className="w-24 bg-slate-200 rounded-full h-1.5 mt-1 overflow-hidden">
                            <div
                              className="bg-rose-500 h-full rounded-full"
                              style={{ width: `${item.persenSalah}%` }}
                            />
                          </div>
                        </div>
                        <span className="text-sm font-extrabold text-rose-600 font-mono">
                          {item.persenSalah}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Participants Results Table */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900">
                  Daftar Rekap Nilai Peserta Ujian ({filteredHasil.length})
                </h4>
              </div>

              {filteredHasil.length === 0 ? (
                <div className="p-12 text-center text-slate-500 text-xs">
                  Belum ada data pengerjaan ujian untuk sesi ini.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-semibold border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4">No</th>
                        <th className="py-3 px-4">Nama Peserta & NIP</th>
                        <th className="py-3 px-4">Instansi</th>
                        <th className="py-3 px-4">Waktu Pengerjaan</th>
                        <th className="py-3 px-4 text-center">B / S / K</th>
                        <th className="py-3 px-4 text-center">Skor Akhir</th>
                        <th className="py-3 px-4 text-center">Status Kelulusan</th>
                        <th className="py-3 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                      {filteredHasil.map((hasil, idx) => (
                        <tr key={hasil.id} className="hover:bg-slate-50/80 transition">
                          <td className="py-3 px-4 font-mono text-slate-500">
                            {idx + 1}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-bold text-slate-900">{hasil.namaPeserta}</div>
                            <div className="text-[11px] text-slate-500 font-mono">
                              {hasil.nipPeserta || hasil.emailPeserta}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-600">
                            {hasil.instansi || '-'}
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-slate-800">
                              {hasil.waktuMulai ? new Date(hasil.waktuMulai).toLocaleTimeString('id-ID') : '-'}
                            </div>
                            <div className="text-[10px] text-slate-500 font-mono">
                              Durasi: {hasil.durasiPengerjaanDetik ? formatWaktu(hasil.durasiPengerjaanDetik) : '-'}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center font-mono">
                            <span className="text-emerald-600 font-bold">{hasil.jumlahBenar}</span> /{' '}
                            <span className="text-rose-600">{hasil.jumlahSalah}</span> /{' '}
                            <span className="text-slate-400">{hasil.jumlahKosong}</span>
                          </td>
                          <td className="py-3 px-4 text-center font-mono">
                            <span className="text-base font-extrabold text-slate-900">
                              {hasil.skor}
                            </span>
                            <span className="text-[10px] text-slate-500 block">
                              Ambang: {hasil.nilaiAmbangBatas}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className={`px-2.5 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider border ${
                              hasil.lulus
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}>
                              {hasil.lulus ? 'LULUS' : 'TIDAK LULUS'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              onClick={() => setSelectedHasilForDetail(hasil)}
                              className="px-2.5 py-1 bg-white hover:bg-slate-50 text-indigo-700 rounded-lg text-xs font-semibold transition border border-slate-200 shadow-xs flex items-center gap-1 ml-auto"
                            >
                              <Eye className="w-3 h-3 text-indigo-600" /> Lembar Jawaban
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 4: DAFTAR PESERTA & AKUN */}
        {activeTab === 'peserta' && (
          <div className="space-y-4">
            
            {/* Header & Sub-Tab Switch */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Manajemen Data Peserta & Akun</h3>
                <p className="text-xs text-slate-500">
                  Kelola rombongan peserta yang terdaftar per sesi ujian atau lihat seluruh akun pengguna sistem.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPesertaSubTab('sesi')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                    pesertaSubTab === 'sesi'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>Peserta per Sesi ({pesertaSesiList.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPesertaSubTab('global')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                    pesertaSubTab === 'global'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Semua Akun Pengguna ({penggunaList.length})</span>
                </button>
              </div>
            </div>

            {/* SUB-VIEW 1: PESERTA PER SESI */}
            {pesertaSubTab === 'sesi' && (() => {
              // Filter logic for Peserta Sesi
              const filteredPesertaSesi = pesertaSesiList.filter((p) => {
                const matchSesi = filterPesertaSesiId === 'all' || p.sesiUjianId === filterPesertaSesiId;
                const q = searchPesertaQuery.toLowerCase();
                const matchQuery = !searchPesertaQuery || 
                  p.nama.toLowerCase().includes(q) ||
                  (p.nip && p.nip.toLowerCase().includes(q)) ||
                  p.nomorPeserta.toLowerCase().includes(q) ||
                  p.email.toLowerCase().includes(q) ||
                  (p.instansi && p.instansi.toLowerCase().includes(q)) ||
                  (p.jabatan && p.jabatan.toLowerCase().includes(q));
                return matchSesi && matchQuery;
              });

              const currentSesiObj = sesiList.find((s) => s.id === filterPesertaSesiId);

              return (
                <div className="space-y-4">
                  {/* Action & Filter Bar */}
                  <div className="bg-white border border-slate-200 p-4 rounded-xl flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-xs">
                    
                    {/* Left: Filter Sesi & Search */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                          <Filter className="w-3.5 h-3.5 text-indigo-600" /> Sesi:
                        </span>
                        <select
                          value={filterPesertaSesiId}
                          onChange={(e) => setFilterPesertaSesiId(e.target.value)}
                          className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 max-w-[260px]"
                        >
                          <option value="all">Semua Sesi Ujian ({pesertaSesiList.length} Peserta)</option>
                          {sesiList.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.namaSesi} ({pesertaSesiList.filter((p) => p.sesiUjianId === s.id).length} Peserta)
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="relative">
                        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Cari nama, NIP, no peserta..."
                          value={searchPesertaQuery}
                          onChange={(e) => setSearchPesertaQuery(e.target.value)}
                          className="pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-56 sm:w-64"
                        />
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        id="btn-inject-peserta-tab"
                        onClick={() => {
                          setInjectPesertaTargetSesiId(filterPesertaSesiId !== 'all' ? filterPesertaSesiId : (sesiList[0]?.id || ''));
                          setIsInjectPesertaModalOpen(true);
                        }}
                        disabled={actionLoading || sesiList.length === 0}
                        className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Injek Peserta Baru</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => exportPesertaToCSV(filteredPesertaSesi, currentSesiObj?.namaSesi || 'Semua_Sesi')}
                        disabled={filteredPesertaSesi.length === 0}
                        className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border border-slate-200 shadow-xs disabled:opacity-50"
                      >
                        <Download className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Ekspor Excel / CSV</span>
                      </button>

                      {filterPesertaSesiId !== 'all' && filteredPesertaSesi.length > 0 && (
                        <button
                          type="button"
                          onClick={() => handleClearAllPesertaSesi(filterPesertaSesiId)}
                          className="px-3 py-2 bg-white hover:bg-rose-50 text-rose-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition border border-rose-200"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                          <span>Bersihkan Sesi</span>
                        </button>
                      )}
                    </div>

                  </div>

                  {/* Peserta Sesi Table */}
                  <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                    {filteredPesertaSesi.length === 0 ? (
                      <div className="p-12 text-center text-slate-500 text-xs">
                        <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                        <p className="font-bold text-slate-800">Belum Ada Data Peserta Terinjeksi</p>
                        <p className="text-slate-400 mt-1 max-w-sm mx-auto">
                          Gunakan tombol "Injek Peserta Baru" untuk mengunggah file Excel, memilih paket simulasi instansi, atau memasukkan data peserta.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setInjectPesertaTargetSesiId(filterPesertaSesiId !== 'all' ? filterPesertaSesiId : (sesiList[0]?.id || ''));
                            setIsInjectPesertaModalOpen(true);
                          }}
                          className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
                        >
                          <UserPlus className="w-4 h-4" /> Injek Peserta Sekarang
                        </button>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-semibold border-b border-slate-200">
                            <tr>
                              <th className="py-3 px-3.5">No</th>
                              <th className="py-3 px-3.5">No. Peserta</th>
                              <th className="py-3 px-3.5">Nama Lengkap & NIP</th>
                              <th className="py-3 px-3.5">Sesi Ujian</th>
                              <th className="py-3 px-3.5">Instansi & Jabatan</th>
                              <th className="py-3 px-3.5 text-center">PIN Akses</th>
                              <th className="py-3 px-3.5 text-center">Status Ujian</th>
                              <th className="py-3 px-3.5 text-right">Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                            {filteredPesertaSesi.map((p, idx) => {
                              // Check if participant has taken or is taking exam
                              const candidateHasil = hasilList.find(
                                (h) => (h.pesertaId === p.email || h.emailPeserta === p.email || (p.nip && h.nipPeserta === p.nip)) && h.sesiUjianId === p.sesiUjianId
                              );

                              return (
                                <tr key={p.id} className="hover:bg-slate-50/80 transition">
                                  <td className="py-3 px-3.5 text-slate-400 font-mono text-[11px]">
                                    {idx + 1}
                                  </td>
                                  <td className="py-3 px-3.5">
                                    <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded font-mono font-bold text-[11px]">
                                      {p.nomorPeserta}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3.5">
                                    <div className="font-bold text-slate-900">{p.nama}</div>
                                    <div className="text-[10px] text-slate-500 font-mono">
                                      {p.nip ? `NIP: ${p.nip}` : p.email}
                                    </div>
                                  </td>
                                  <td className="py-3 px-3.5">
                                    <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded text-[11px] font-semibold border border-slate-200">
                                      {p.namaSesi || sesiList.find((s) => s.id === p.sesiUjianId)?.namaSesi || 'Sesi Ujian'}
                                    </span>
                                  </td>
                                  <td className="py-3 px-3.5">
                                    <div className="text-slate-800 font-medium">{p.instansi || '-'}</div>
                                    <div className="text-[10px] text-indigo-600 font-semibold">{p.jabatan || '-'}</div>
                                  </td>
                                  <td className="py-3 px-3.5 text-center">
                                    <div className="inline-flex items-center gap-1 bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded font-mono font-bold text-xs">
                                      <span>{p.pinAkses || '-'}</span>
                                      {p.pinAkses && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            navigator.clipboard.writeText(`No. Peserta: ${p.nomorPeserta} | PIN: ${p.pinAkses}`);
                                            showToast(`Kredensial ${p.nama} disalin ke clipboard!`, 'info');
                                          }}
                                          className="text-amber-700 hover:text-amber-900 transition ml-0.5"
                                          title="Salin No. Peserta & PIN"
                                        >
                                          <Copy className="w-3 h-3" />
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                  <td className="py-3 px-3.5 text-center">
                                    {candidateHasil ? (
                                      candidateHasil.status === 'selesai' || candidateHasil.status === 'timeout' ? (
                                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                                          candidateHasil.lulus
                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                            : 'bg-rose-50 text-rose-700 border-rose-200'
                                        }`}>
                                          <CheckCircle2 className="w-3 h-3" /> Skor: {candidateHasil.skor} ({candidateHasil.lulus ? 'LULUS' : 'GAGAL'})
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded text-[10px] font-bold">
                                          <Clock className="w-3 h-3 text-blue-600" /> Sedang Ujian
                                        </span>
                                      )
                                    ) : (
                                      <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-semibold border border-slate-200">
                                        Belum Memulai
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-3 px-3.5 text-right">
                                    <div className="flex items-center justify-end space-x-1.5">
                                      <button
                                        type="button"
                                        onClick={() => handleSimulateLoginAsPeserta(p)}
                                        className="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded text-[11px] font-bold transition flex items-center gap-1 border border-indigo-200"
                                        title="Simulasi login sebagai peserta ini untuk mencoba lembar ujian"
                                      >
                                        <LogIn className="w-3 h-3" /> Simulasi
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => handleDeletePesertaSesi(p.id)}
                                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded transition"
                                        title="Hapus peserta dari sesi"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* SUB-VIEW 2: SEMUA AKUN PENGGUNA GLOBAL */}
            {pesertaSubTab === 'global' && (
              <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                {penggunaList.length === 0 ? (
                  <div className="p-12 text-center text-slate-500 text-xs">
                    Belum ada profil pengguna tersimpan.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider font-semibold border-b border-slate-200">
                        <tr>
                          <th className="py-3 px-4">Nama Lengkap</th>
                          <th className="py-3 px-4">Alamat Email</th>
                          <th className="py-3 px-4">NIP / Identitas</th>
                          <th className="py-3 px-4">Instansi</th>
                          <th className="py-3 px-4">Peran (Role)</th>
                          <th className="py-3 px-4 text-right">Terdaftar Pada</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                        {penggunaList.map((user) => (
                          <tr key={user.id} className="hover:bg-slate-50/80 transition">
                            <td className="py-3 px-4 font-bold text-slate-900">
                              {user.nama}
                            </td>
                            <td className="py-3 px-4 text-slate-700">
                              {user.email}
                            </td>
                            <td className="py-3 px-4 font-mono text-slate-600">
                              {user.nip || '-'}
                            </td>
                            <td className="py-3 px-4 text-slate-600">
                              {user.instansi || '-'}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                                user.role === 'admin'
                                  ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                  : 'bg-slate-100 text-slate-700 border-slate-200'
                              }`}>
                                {user.role === 'admin' ? 'ADMIN' : 'PESERTA'}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right text-slate-500 font-mono text-[11px]">
                              {user.dibuatPada ? new Date(user.dibuatPada).toLocaleDateString('id-ID') : '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

          </div>
        )}

      </div>

      {/* Modals */}
      <SoalModal
        isOpen={isSoalModalOpen}
        onClose={() => {
          setIsSoalModalOpen(false);
          setEditingSoal(null);
        }}
        onSave={handleSaveSoal}
        initialData={editingSoal}
      />

      <SesiModal
        isOpen={isSesiModalOpen}
        onClose={() => {
          setIsSesiModalOpen(false);
          setEditingSesi(null);
        }}
        onSave={handleSaveSesi}
        initialData={editingSesi}
        totalSoalTersedia={soalList.length}
      />

      <DetailHasilModal
        isOpen={!!selectedHasilForDetail}
        onClose={() => setSelectedHasilForDetail(null)}
        hasil={selectedHasilForDetail}
      />

      <InjectBankSoalModal
        isOpen={isInjectModalOpen}
        onClose={() => setIsInjectModalOpen(false)}
        onInjectSuccess={(msg) => showToast(msg, 'success')}
        currentSoalCount={soalList.length}
        onExecuteInject={handleExecuteInject}
      />

      <InjectPesertaSesiModal
        isOpen={isInjectPesertaModalOpen}
        onClose={() => setIsInjectPesertaModalOpen(false)}
        sesiList={sesiList}
        defaultSelectedSesiId={injectPesertaTargetSesiId}
        onInjectSuccess={(msg) => showToast(msg, 'success')}
        onExecuteInject={handleExecuteInjectPeserta}
      />

    </div>
  );
};
