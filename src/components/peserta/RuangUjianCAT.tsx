import React, { useState, useEffect, useRef } from 'react';
import { HasilUjian, SoalDalamUjian } from '../../types/cat';
import { doc, setDoc, updateDoc, collection, addDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { hitungSkorUjian, formatWaktu } from '../../utils/catEngine';
import { 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle, 
  Maximize2, 
  Minimize2, 
  Save, 
  Send, 
  ShieldAlert, 
  Layers, 
  User, 
  Building2,
  Check
} from 'lucide-react';

interface RuangUjianCATProps {
  hasil: HasilUjian;
  onFinishExam: (finalHasil: HasilUjian) => void;
}

export const RuangUjianCAT: React.FC<RuangUjianCATProps> = ({
  hasil: initialHasil,
  onFinishExam,
}) => {
  const [hasil, setHasil] = useState<HasilUjian>(initialHasil);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  
  // Answers & Doubtful states
  const [jawaban, setJawaban] = useState<Record<string, string>>(initialHasil.jawabanPeserta || {});
  const [raguRagu, setRaguRagu] = useState<Record<string, boolean>>(initialHasil.raguRagu || {});
  
  // Timer state (seconds left)
  const [sisaDetik, setSisaDetik] = useState<number>(() => {
    const endMs = new Date(initialHasil.batasWaktu).getTime();
    const diff = Math.floor((endMs - Date.now()) / 1000);
    return Math.max(0, diff);
  });

  // UI States
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSavingFirestore, setIsSavingFirestore] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<Date>(new Date());
  
  // Confirm Finish Modal
  const [showConfirmFinish, setShowConfirmFinish] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Tab switch warning counter
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [showTabWarning, setShowTabWarning] = useState(false);

  const localBackupKey = `cat_backup_${hasil.id}`;
  const autoSaveIntervalRef = useRef<any>(null);

  // Load from local storage backup on mount if newer
  useEffect(() => {
    try {
      const backup = localStorage.getItem(localBackupKey);
      if (backup) {
        const parsed = JSON.parse(backup);
        if (parsed.jawaban) setJawaban(parsed.jawaban);
        if (parsed.raguRagu) setRaguRagu(parsed.raguRagu);
      }
    } catch (e) {
      console.warn('Gagal membaca cache lokal:', e);
    }
  }, [localBackupKey]);

  // Sync to local storage on every state change (instant 0 latency)
  useEffect(() => {
    try {
      localStorage.setItem(
        localBackupKey,
        JSON.stringify({
          jawaban,
          raguRagu,
          lastUpdated: new Date().toISOString(),
        })
      );
    } catch (e) {
      console.warn('Gagal menyimpan cache lokal:', e);
    }
  }, [jawaban, raguRagu, localBackupKey]);

  // Helper to remove any undefined values so Firestore doesn't reject documents
  const sanitizeForFirestore = (data: any): any => {
    if (data === undefined) return null;
    if (data === null || typeof data !== 'object') return data;
    if (Array.isArray(data)) return data.map(sanitizeForFirestore);
    const clean: Record<string, any> = {};
    for (const [key, val] of Object.entries(data)) {
      if (val !== undefined) {
        clean[key] = sanitizeForFirestore(val);
      }
    }
    return clean;
  };

  // Firestore Sync Helper (Batched / periodic to preserve Spark quota)
  const syncToFirestore = async (currentJwb = jawaban, currentRagu = raguRagu) => {
    if (isSubmitting) return;
    setIsSavingFirestore(true);
    try {
      const docRef = doc(db, 'hasilUjian', hasil.id);
      await setDoc(docRef, sanitizeForFirestore({
        sesiUjianId: hasil.sesiUjianId || '',
        namaSesi: hasil.namaSesi || '',
        pesertaId: hasil.pesertaId || '',
        namaPeserta: hasil.namaPeserta || '',
        emailPeserta: hasil.emailPeserta || '',
        nipPeserta: hasil.nipPeserta || '-',
        instansi: hasil.instansi || '-',
        jawabanPeserta: currentJwb,
        raguRagu: currentRagu,
        terakhirDisimpan: new Date().toISOString(),
      }), { merge: true });
      setLastSavedTime(new Date());
    } catch (e) {
      console.warn('Gagal sync periodik ke Firestore (akan disinkronkan saat submit):', e);
    } finally {
      setIsSavingFirestore(false);
    }
  };

  // Periodic Auto-Save to Firestore (Every 30 seconds)
  useEffect(() => {
    autoSaveIntervalRef.current = setInterval(() => {
      syncToFirestore();
    }, 30000);

    return () => {
      if (autoSaveIntervalRef.current) {
        clearInterval(autoSaveIntervalRef.current);
      }
    };
  }, [jawaban, raguRagu, hasil.id]);

  // Timer Tick & Auto-Submit Countdown
  useEffect(() => {
    const timer = setInterval(() => {
      const endMs = new Date(hasil.batasWaktu).getTime();
      const currentDiff = Math.floor((endMs - Date.now()) / 1000);

      if (currentDiff <= 0) {
        setSisaDetik(0);
        clearInterval(timer);
        // Trigger auto submit on timeout
        handleFinalSubmit(true);
      } else {
        setSisaDetik(currentDiff);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [hasil.batasWaktu]);

  // Tab switch / focus loss detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchCount((prev) => {
          const next = prev + 1;
          setShowTabWarning(true);
          return next;
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Keyboard navigation & option selection shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showConfirmFinish || isSubmitting) return;

      const currentSoal = hasil.urutanSoal[currentIndex];
      if (!currentSoal) return;

      // Option shortcut A-E or 1-5
      const keyUpper = e.key.toUpperCase();
      const validLetters = ['A', 'B', 'C', 'D', 'E'];
      if (validLetters.includes(keyUpper)) {
        const optionExists = currentSoal.opsiJawaban.some((o) => o.id === keyUpper);
        if (optionExists) {
          handleSelectOption(currentSoal.id, keyUpper);
        }
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        if (currentIndex < hasil.urutanSoal.length - 1) {
          handleNavSoal(currentIndex + 1);
        }
      } else if (e.key === 'ArrowLeft') {
        if (currentIndex > 0) {
          handleNavSoal(currentIndex - 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, hasil.urutanSoal, showConfirmFinish, isSubmitting, jawaban]);

  // Handlers
  const handleSelectOption = (soalId: string, opsiId: string) => {
    const updated = { ...jawaban, [soalId]: opsiId };
    setJawaban(updated);
  };

  const handleToggleRagu = (soalId: string) => {
    const updated = { ...raguRagu, [soalId]: !raguRagu[soalId] };
    setRaguRagu(updated);
  };

  const handleNavSoal = (newIndex: number) => {
    // Optionally trigger async sync when switching questions
    syncToFirestore();
    setCurrentIndex(newIndex);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Final Submit Handler (Manual or Auto-Submit Timeout)
  const handleFinalSubmit = async (isTimeout = false) => {
    setIsSubmitting(true);
    try {
      const now = new Date();
      const waktuMulaiDate = new Date(hasil.waktuMulai || now.toISOString());
      const durasiDetik = Math.max(1, Math.floor((now.getTime() - waktuMulaiDate.getTime()) / 1000));

      // Calculate score & statistics
      const skorResult = hitungSkorUjian(
        hasil.urutanSoal,
        jawaban,
        hasil.nilaiAmbangBatas
      );

      const finalHasilData: HasilUjian = {
        ...hasil,
        jawabanPeserta: jawaban,
        raguRagu: raguRagu,
        waktuSelesai: now.toISOString(),
        durasiPengerjaanDetik: durasiDetik,
        skor: skorResult.skor,
        totalSoal: skorResult.totalSoal,
        jumlahBenar: skorResult.jumlahBenar,
        jumlahSalah: skorResult.jumlahSalah,
        jumlahKosong: skorResult.jumlahKosong,
        persentase: skorResult.persentase,
        lulus: skorResult.lulus,
        status: isTimeout ? 'timeout' : 'selesai',
        skorPerKategori: skorResult.skorPerKategori,
        terakhirDisimpan: now.toISOString(),
      };

      // 1. Instant local persistence backup for the user
      try {
        const userHistoryKey = `cat_hasil_user_${hasil.pesertaId}`;
        const existingLocal = localStorage.getItem(userHistoryKey);
        let listLocal: HasilUjian[] = existingLocal ? JSON.parse(existingLocal) : [];
        listLocal = listLocal.filter((h) => h.id !== hasil.id);
        listLocal.unshift(finalHasilData);
        localStorage.setItem(userHistoryKey, JSON.stringify(listLocal));
        localStorage.setItem(`cat_completed_${hasil.id}`, JSON.stringify(finalHasilData));
        localStorage.removeItem(localBackupKey);
      } catch (localErr) {
        console.warn('Gagal menyimpan backup lokal hasil ujian:', localErr);
      }

      // 2. Persist to Firestore with setDoc + merge (creates if missing, updates if exists)
      const sanitizedPayload = sanitizeForFirestore({
        sesiUjianId: finalHasilData.sesiUjianId || '',
        namaSesi: finalHasilData.namaSesi || '',
        pesertaId: finalHasilData.pesertaId || '',
        namaPeserta: finalHasilData.namaPeserta || '',
        emailPeserta: finalHasilData.emailPeserta || '',
        nipPeserta: finalHasilData.nipPeserta || '-',
        instansi: finalHasilData.instansi || '-',
        urutanSoal: finalHasilData.urutanSoal || [],
        jawabanPeserta: finalHasilData.jawabanPeserta || {},
        raguRagu: finalHasilData.raguRagu || {},
        waktuMulai: finalHasilData.waktuMulai || now.toISOString(),
        batasWaktu: finalHasilData.batasWaktu || now.toISOString(),
        waktuSelesai: finalHasilData.waktuSelesai,
        durasiPengerjaanDetik: finalHasilData.durasiPengerjaanDetik,
        skor: finalHasilData.skor,
        totalSoal: finalHasilData.totalSoal,
        jumlahBenar: finalHasilData.jumlahBenar,
        jumlahSalah: finalHasilData.jumlahSalah,
        jumlahKosong: finalHasilData.jumlahKosong,
        persentase: finalHasilData.persentase,
        nilaiAmbangBatas: finalHasilData.nilaiAmbangBatas,
        lulus: finalHasilData.lulus,
        status: finalHasilData.status,
        skorPerKategori: finalHasilData.skorPerKategori || {},
        terakhirDisimpan: finalHasilData.terakhirDisimpan,
      });

      try {
        const docRef = doc(db, 'hasilUjian', hasil.id);
        await setDoc(docRef, sanitizedPayload, { merge: true });
      } catch (firestoreErr) {
        console.warn('Percobaan update doc gagal, mencoba simpan dokumen baru:', firestoreErr);
        try {
          await addDoc(collection(db, 'hasilUjian'), sanitizedPayload);
        } catch (addErr) {
          console.warn('Gagal menulis ke Firestore, hasil tersimpan di perangkat lokal:', addErr);
        }
      }

      // 3. Complete and navigate to results view
      onFinishExam(finalHasilData);
    } catch (err: any) {
      console.error('Error saat submit ujian:', err);
      // Even in case of unexpected error, compute final score from state so user is never stuck
      try {
        const now = new Date();
        const skorResult = hitungSkorUjian(
          hasil.urutanSoal,
          jawaban,
          hasil.nilaiAmbangBatas
        );
        const fallbackHasil: HasilUjian = {
          ...hasil,
          jawabanPeserta: jawaban,
          raguRagu: raguRagu,
          waktuSelesai: now.toISOString(),
          durasiPengerjaanDetik: 60,
          skor: skorResult.skor,
          totalSoal: skorResult.totalSoal,
          jumlahBenar: skorResult.jumlahBenar,
          jumlahSalah: skorResult.jumlahSalah,
          jumlahKosong: skorResult.jumlahKosong,
          persentase: skorResult.persentase,
          lulus: skorResult.lulus,
          status: 'selesai',
          skorPerKategori: skorResult.skorPerKategori,
          terakhirDisimpan: now.toISOString(),
        };
        onFinishExam(fallbackHasil);
      } catch (fallbackErr) {
        alert('Terjadi kendala saat menyimpan. Mohon coba klik tombol Kumpulkan kembali.');
        setIsSubmitting(false);
      }
    }
  };

  // Current Question
  const totalSoal = hasil.urutanSoal.length;
  const currentSoal: SoalDalamUjian | undefined = hasil.urutanSoal[currentIndex];

  // Count Answered & Doubtful
  const jumlahTerjawab = Object.keys(jawaban).filter((k) => !!jawaban[k]).length;
  const jumlahRagu = Object.keys(raguRagu).filter((k) => raguRagu[k]).length;
  const jumlahBelum = totalSoal - jumlahTerjawab;

  // Timer Color Classes
  const isUrgent = sisaDetik < 300; // < 5 mins
  const isWarning = sisaDetik < 600 && !isUrgent; // < 10 mins

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col select-none">
      
      {/* EXAM HEADER BAR */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between">
          
          {/* Left: Candidate Info & Exam Title */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
              CAT
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight truncate max-w-[200px] sm:max-w-md">
                {hasil.namaSesi}
              </h2>
              <div className="flex items-center space-x-2 text-[11px] text-slate-500">
                <span className="font-semibold text-slate-800">{hasil.namaPeserta}</span>
                {hasil.nipPeserta && (
                  <span className="hidden sm:inline font-mono">({hasil.nipPeserta})</span>
                )}
              </div>
            </div>
          </div>

          {/* Center/Right: Timer & Controls */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            
            {/* Auto-save status badge */}
            <div className="hidden md:flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-slate-100 border border-slate-200 text-[10px] text-slate-600 font-medium">
              <span className={`w-2 h-2 rounded-full ${isSavingFirestore ? 'bg-amber-500 animate-ping' : 'bg-emerald-500'}`} />
              <span>{isSavingFirestore ? 'Menyinkronkan...' : 'Jawaban Tersimpan'}</span>
            </div>

            {/* COUNTDOWN TIMER DISPLAY */}
            <div className={`flex items-center space-x-2 px-3 sm:px-4 py-1.5 rounded-lg font-mono font-extrabold border transition ${
              isUrgent
                ? 'bg-rose-50 border-rose-400 text-rose-700 animate-pulse ring-2 ring-rose-300'
                : isWarning
                ? 'bg-amber-50 border-amber-400 text-amber-800'
                : 'bg-slate-50 border-slate-200 text-indigo-700'
            }`}>
              <Clock className="w-4 h-4 shrink-0" />
              <div className="text-right">
                <span className="text-xs text-slate-500 block -mb-1 text-[9px] uppercase tracking-wider font-semibold">
                  Sisa Waktu
                </span>
                <span className="text-base sm:text-lg tracking-wider">
                  {formatWaktu(sisaDetik)}
                </span>
              </div>
            </div>

            {/* Fullscreen Toggle */}
            <button
              onClick={toggleFullscreen}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition hidden sm:block border border-slate-200"
              title="Layar Penuh (Fullscreen)"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            {/* Finish Exam Button */}
            <button
              id="btn-selesai-ujian-header"
              onClick={() => setShowConfirmFinish(true)}
              className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold shadow-xs transition flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Selesai Ujian</span>
            </button>

          </div>

        </div>
      </header>

      {/* EXAM WORKSPACE (2-COLUMN: QUESTION AREA + NAVIGATION SIDEBAR) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex-1 w-full grid grid-cols-1 lg:grid-cols-4 gap-4">
        
        {/* LEFT / MAIN: QUESTION CARD & OPTIONS (3 COLS) */}
        <div className="lg:col-span-3 flex flex-col space-y-4">
          
          {currentSoal ? (
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 shadow-xs flex-1 flex flex-col justify-between">
              
              {/* Question Top Info Bar */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <span className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-xs font-extrabold shadow-xs">
                    Soal No. {currentIndex + 1}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                    {currentSoal.kategori}
                  </span>
                </div>

                {/* Text Size Control */}
                <div className="flex items-center space-x-1 text-xs text-slate-500">
                  <span className="text-[11px] mr-1 hidden sm:inline font-medium">Ukuran Teks:</span>
                  <button
                    onClick={() => setFontSize('normal')}
                    className={`px-2 py-0.5 rounded font-bold transition border ${
                      fontSize === 'normal' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    A
                  </button>
                  <button
                    onClick={() => setFontSize('large')}
                    className={`px-2 py-0.5 rounded font-bold transition border ${
                      fontSize === 'large' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    A+
                  </button>
                  <button
                    onClick={() => setFontSize('xlarge')}
                    className={`px-2 py-0.5 rounded font-bold transition border ${
                      fontSize === 'xlarge' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    A++
                  </button>
                </div>
              </div>

              {/* Question Text */}
              <div className="py-5">
                <p className={`text-slate-900 font-medium leading-relaxed ${
                  fontSize === 'normal' ? 'text-base sm:text-lg' : fontSize === 'large' ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'
                }`}>
                  {currentSoal.pertanyaan}
                </p>
              </div>

              {/* Options List (Radio choices) */}
              <div className="space-y-3 pt-2">
                {currentSoal.opsiJawaban.map((opsi) => {
                  const isSelected = jawaban[currentSoal.id] === opsi.id;

                  return (
                    <button
                      key={opsi.id}
                      id={`option-btn-${opsi.id}`}
                      type="button"
                      onClick={() => handleSelectOption(currentSoal.id, opsi.id)}
                      className={`w-full text-left p-3.5 sm:p-4 rounded-xl border transition flex items-start space-x-3.5 group cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-50/70 border-indigo-600 text-slate-900 shadow-xs ring-1 ring-indigo-500'
                          : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800 hover:border-slate-300'
                      }`}
                    >
                      {/* Option Letter Capsule */}
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 transition ${
                        isSelected
                          ? 'bg-indigo-600 text-white font-extrabold shadow-xs'
                          : 'bg-slate-100 text-slate-700 group-hover:bg-slate-200 border border-slate-200'
                      }`}>
                        {opsi.id}
                      </div>

                      {/* Option Text */}
                      <div className="flex-1 pt-0.5">
                        <p className={`${
                          fontSize === 'normal' ? 'text-sm sm:text-base' : fontSize === 'large' ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'
                        } leading-relaxed font-normal`}>
                          {opsi.teks}
                        </p>
                      </div>

                      {/* Check icon if selected */}
                      {isSelected && (
                        <div className="shrink-0 text-indigo-600 pt-1">
                          <Check className="w-5 h-5" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Question Navigation & Doubtful Bottom Controls */}
              <div className="pt-6 mt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                
                {/* Previous Button */}
                <button
                  id="btn-nav-prev"
                  onClick={() => handleNavSoal(currentIndex - 1)}
                  disabled={currentIndex === 0}
                  className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 disabled:opacity-40 disabled:hover:bg-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition border border-slate-200 shadow-xs"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Soal Sebelumnya</span>
                </button>

                {/* Doubtful Toggle (Ragu-ragu) */}
                <button
                  id="btn-toggle-ragu"
                  type="button"
                  onClick={() => handleToggleRagu(currentSoal.id)}
                  className={`px-4 py-2.5 rounded-lg text-xs font-bold flex items-center gap-2 border transition ${
                    raguRagu[currentSoal.id]
                      ? 'bg-amber-50 text-amber-900 border-amber-400 shadow-xs'
                      : 'bg-white text-slate-600 hover:text-amber-700 border-slate-200 hover:border-amber-300'
                  }`}
                >
                  <div className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center ${
                    raguRagu[currentSoal.id] ? 'bg-amber-500 border-amber-600 text-white' : 'border-slate-400'
                  }`}>
                    {raguRagu[currentSoal.id] && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span>Ragu - Ragu</span>
                </button>

                {/* Next or Finish Button */}
                {currentIndex < totalSoal - 1 ? (
                  <button
                    id="btn-nav-next"
                    onClick={() => handleNavSoal(currentIndex + 1)}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
                  >
                    <span>Soal Berikutnya</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    id="btn-nav-finish"
                    onClick={() => setShowConfirmFinish(true)}
                    className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs transition"
                  >
                    <Send className="w-4 h-4" />
                    <span>Selesai & Kumpulkan</span>
                  </button>
                )}

              </div>

            </div>
          ) : (
            <div className="p-12 text-center text-slate-500">
              Memuat soal ujian...
            </div>
          )}

        </div>

        {/* RIGHT: INTERACTIVE QUESTION GRID NAVIGATION SIDEBAR (1 COL) */}
        <div className="lg:col-span-1 space-y-4">
          
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
            
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600" /> Navigasi Nomor Soal
              </span>
              <span className="text-slate-500 text-[11px] font-mono font-semibold">
                {jumlahTerjawab}/{totalSoal} Terisi
              </span>
            </h3>

            {/* Question Numbers Grid */}
            <div className="grid grid-cols-5 gap-2 max-h-[50vh] overflow-y-auto pr-1 py-1">
              {hasil.urutanSoal.map((soal, idx) => {
                const isAktif = idx === currentIndex;
                const isAnswered = !!jawaban[soal.id];
                const isRagu = !!raguRagu[soal.id];

                let btnStyle = 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100';
                if (isRagu) {
                  btnStyle = 'bg-amber-50 text-amber-800 border-amber-300 font-bold';
                } else if (isAnswered) {
                  btnStyle = 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold';
                }

                if (isAktif) {
                  btnStyle += ' ring-2 ring-indigo-600 ring-offset-2 ring-offset-white font-bold scale-105';
                }

                return (
                  <button
                    key={soal.id}
                    id={`btn-nav-grid-${idx + 1}`}
                    onClick={() => handleNavSoal(idx)}
                    className={`h-9 rounded-lg border text-xs font-mono transition flex items-center justify-center relative ${btnStyle}`}
                  >
                    <span>{idx + 1}</span>
                    {/* Small answer indicator letter if answered */}
                    {isAnswered && (
                      <span className="absolute bottom-0.5 right-1 text-[8px] font-bold text-emerald-700">
                        {jawaban[soal.id]}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Status Legend */}
            <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between text-emerald-700">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Sudah Dijawab
                </span>
                <span className="font-bold font-mono">{jumlahTerjawab}</span>
              </div>

              <div className="flex items-center justify-between text-amber-700">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Ragu-Ragu
                </span>
                <span className="font-bold font-mono">{jumlahRagu}</span>
              </div>

              <div className="flex items-center justify-between text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" /> Belum Dijawab
                </span>
                <span className="font-bold font-mono">{jumlahBelum}</span>
              </div>
            </div>

          </div>

          {/* Quick Info Box */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600 space-y-1.5">
            <p className="flex items-center gap-1 text-slate-800 font-semibold">
              <ShieldAlert className="w-3.5 h-3.5 text-indigo-600" /> Tips Ujian CAT
            </p>
            <p className="text-[11px] leading-relaxed">
              Anda dapat menggunakan tombol keyboard <strong className="text-slate-900">A, B, C, D, E</strong> untuk memilih jawaban, dan tombol panah <strong className="text-slate-900">← / →</strong> untuk berpindah soal.
            </p>
          </div>

        </div>

      </div>

      {/* CONFIRM FINISH EXAM MODAL */}
      {showConfirmFinish && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md shadow-xl p-6 space-y-4 animate-in fade-in zoom-in duration-150">
            
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto shadow-xs">
                <Send className="w-6 h-6 ml-0.5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                Konfirmasi Selesai Ujian
              </h3>
              <p className="text-xs text-slate-500">
                Pastikan Anda telah memeriksa seluruh butir jawaban sebelum mengumpulkan lembar ujian.
              </p>
            </div>

            {/* Answer Summary Box */}
            <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200 text-center text-xs">
              <div>
                <span className="text-slate-500 block text-[10px] font-medium">Terjawab</span>
                <span className="text-base font-extrabold text-emerald-700 font-mono">
                  {jumlahTerjawab}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] font-medium">Ragu-Ragu</span>
                <span className="text-base font-extrabold text-amber-700 font-mono">
                  {jumlahRagu}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[10px] font-medium">Kosong</span>
                <span className="text-base font-extrabold text-slate-500 font-mono">
                  {jumlahBelum}
                </span>
              </div>
            </div>

            {jumlahBelum > 0 && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                <span>
                  Masih terdapat <strong>{jumlahBelum} butir soal</strong> yang belum Anda jawab!
                </span>
              </div>
            )}

            <div className="pt-2 flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowConfirmFinish(false)}
                disabled={isSubmitting}
                className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold border border-slate-200 transition"
              >
                Kembali ke Soal
              </button>
              <button
                id="btn-confirm-final-submit"
                type="button"
                onClick={() => handleFinalSubmit(false)}
                disabled={isSubmitting}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold shadow-xs transition flex items-center gap-1.5 disabled:opacity-50"
              >
                {isSubmitting ? 'Mengirim Lembar Ujian...' : 'Ya, Kumpulkan Ujian'}
              </button>
            </div>

          </div>
        </div>
      )}

      {/* TAB SWITCH WARNING ALERT MODAL */}
      {showTabWarning && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-amber-200 rounded-xl w-full max-w-sm shadow-xl p-5 text-center space-y-3">
            <div className="w-10 h-10 rounded-full bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h4 className="text-base font-bold text-slate-900">
              Peringatan Integritas Ujian CAT
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Anda terdeteksi meninggalkan layar ujian (kejadian ke-{tabSwitchCount}). Harap tetap berada di halaman ujian hingga selesai.
            </p>
            <button
              onClick={() => setShowTabWarning(false)}
              className="w-full py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition shadow-xs"
            >
              Saya Mengerti & Lanjutkan Ujian
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
