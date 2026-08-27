import React, { useEffect, useState } from 'react';
import { HasilUjian } from '../../types/cat';
import confetti from 'canvas-confetti';
import { 
  Award, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ArrowLeft, 
  HelpCircle, 
  FileText, 
  BarChart3,
  Building2,
  User,
  ShieldCheck
} from 'lucide-react';
import { formatWaktu } from '../../utils/catEngine';

interface HasilUjianViewProps {
  hasil: HasilUjian;
  onBackToDashboard: () => void;
}

export const HasilUjianView: React.FC<HasilUjianViewProps> = ({
  hasil,
  onBackToDashboard,
}) => {
  const [showReview, setShowReview] = useState(false);
  const [filterKategori, setFilterKategori] = useState<string>('Semua');

  useEffect(() => {
    if (hasil.lulus) {
      // Trigger festive celebratory confetti
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [hasil.lulus]);

  const kategoriList = ['Semua', ...Array.from(new Set(hasil.urutanSoal.map((s) => s.kategori)))];

  const filteredSoal = filterKategori === 'Semua'
    ? hasil.urutanSoal
    : hasil.urutanSoal.filter((s) => s.kategori === filterKategori);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Back Button */}
        <button
          id="btn-back-from-hasil"
          onClick={onBackToDashboard}
          className="px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1.5 border border-slate-200 shadow-xs transition"
        >
          <ArrowLeft className="w-4 h-4 text-indigo-600" />
          <span>Kembali ke Beranda Ujian</span>
        </button>

        {/* Hero Score Result Card */}
        <div className={`p-6 sm:p-8 rounded-xl border shadow-xs relative overflow-hidden text-center bg-white ${
          hasil.lulus
            ? 'border-emerald-200 bg-emerald-50/20'
            : 'border-rose-200 bg-rose-50/20'
        }`}>

          <div className="relative z-10 space-y-4">
            
            {/* Pass / Fail Badge */}
            <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider bg-white border border-slate-200 shadow-xs">
              <ShieldCheck className={`w-4 h-4 ${hasil.lulus ? 'text-emerald-600' : 'text-rose-600'}`} />
              <span className={hasil.lulus ? 'text-emerald-700' : 'text-rose-700'}>
                {hasil.lulus ? 'LULUS (MEMENUHI SYARAT KELULUSAN)' : 'BELUM MEMENUHI AMBANG BATAS'}
              </span>
            </div>

            {/* Exam Title */}
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {hasil.namaSesi}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Lembar Hasil Evaluasi Ujian Berbasis Komputer (CAT)
              </p>
            </div>

            {/* Huge Score Number */}
            <div className="py-2">
              <span className="text-[11px] text-slate-500 uppercase tracking-widest font-semibold block">
                Skor Perolehan Akhir
              </span>
              <div className="text-6xl sm:text-7xl font-black tracking-tight text-slate-900 font-mono my-1">
                {hasil.skor}
                <span className="text-2xl text-slate-400 font-normal"> / 100</span>
              </div>
              <div className="inline-block px-3 py-1 bg-white rounded-full text-xs text-slate-700 border border-slate-200 shadow-xs">
                Nilai Ambang Batas (Passing Grade): <strong className="text-amber-700 font-mono">{hasil.nilaiAmbangBatas}</strong>
              </div>
            </div>

            {/* Candidate Metadata Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-4 border-t border-slate-200 text-xs text-left">
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-500 block text-[10px] font-medium">Peserta</span>
                <span className="font-bold text-slate-900 truncate block">{hasil.namaPeserta}</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-500 block text-[10px] font-medium">NIP / Identitas</span>
                <span className="font-semibold text-slate-800 font-mono block">{hasil.nipPeserta || '-'}</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-500 block text-[10px] font-medium">Instansi</span>
                <span className="font-semibold text-slate-800 truncate block">{hasil.instansi || '-'}</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <span className="text-slate-500 block text-[10px] font-medium">Waktu Selesai</span>
                <span className="font-semibold text-slate-800 font-mono block">
                  {hasil.waktuSelesai ? new Date(hasil.waktuSelesai).toLocaleTimeString('id-ID') : '-'}
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* Detailed Breakdown Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white border border-slate-200 p-4 rounded-xl text-center shadow-xs">
            <span className="text-xs text-emerald-700 font-semibold block flex items-center justify-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Jawaban Benar
            </span>
            <span className="text-3xl font-extrabold text-emerald-600 mt-1 block font-mono">
              {hasil.jumlahBenar}
            </span>
            <span className="text-[11px] text-slate-500 mt-1 block font-medium">
              dari {hasil.totalSoal} butir
            </span>
          </div>

          <div className="bg-white border border-slate-200 p-4 rounded-xl text-center shadow-xs">
            <span className="text-xs text-rose-700 font-semibold block flex items-center justify-center gap-1">
              <XCircle className="w-4 h-4 text-rose-600" /> Jawaban Salah
            </span>
            <span className="text-3xl font-extrabold text-rose-600 mt-1 block font-mono">
              {hasil.jumlahSalah}
            </span>
            <span className="text-[11px] text-slate-500 mt-1 block font-medium">
              butir salah
            </span>
          </div>

          <div className="bg-white border border-slate-200 p-4 rounded-xl text-center shadow-xs">
            <span className="text-xs text-slate-600 font-semibold block">Tidak Dijawab</span>
            <span className="text-3xl font-extrabold text-slate-700 mt-1 block font-mono">
              {hasil.jumlahKosong}
            </span>
            <span className="text-[11px] text-slate-500 mt-1 block font-medium">
              butir kosong
            </span>
          </div>

          <div className="bg-white border border-slate-200 p-4 rounded-xl text-center shadow-xs">
            <span className="text-xs text-indigo-700 font-semibold block flex items-center justify-center gap-1">
              <Clock className="w-4 h-4 text-indigo-600" /> Durasi Pengerjaan
            </span>
            <span className="text-2xl font-extrabold text-slate-900 mt-1.5 block font-mono">
              {hasil.durasiPengerjaanDetik ? formatWaktu(hasil.durasiPengerjaanDetik) : '-'}
            </span>
            <span className="text-[11px] text-slate-500 mt-1 block font-medium">
              Waktu terpakai
            </span>
          </div>
        </div>

        {/* Category breakdown */}
        {hasil.skorPerKategori && Object.keys(hasil.skorPerKategori).length > 0 && (
          <div className="bg-white border border-slate-200 p-5 rounded-xl space-y-4 shadow-xs">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-indigo-600" />
              Capaian Nilai per Kategori Ujian
            </h3>
            
            <div className="space-y-3">
              {Object.entries(hasil.skorPerKategori).map(([kat, stat]) => {
                const typedStat = stat as { benar: number; total: number; skor: number };
                return (
                  <div key={kat} className="space-y-1.5 bg-slate-50 p-3 rounded-lg border border-slate-200">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-900 font-semibold">{kat}</span>
                      <span className="text-slate-600 font-mono">
                        {typedStat.benar} / {typedStat.total} Butir Benar ({typedStat.skor}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          typedStat.skor >= hasil.nilaiAmbangBatas ? 'bg-emerald-500' : 'bg-amber-500'
                        }`}
                        style={{ width: `${typedStat.skor}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Review Questions Section Toggle */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                Ulasan & Pembahasan Butir Soal
              </h3>
              <p className="text-xs text-slate-500">
                Tinjau butir pertanyaan, pilihan Anda, serta kunci jawaban resmi.
              </p>
            </div>

            <button
              id="btn-toggle-review"
              onClick={() => setShowReview(!showReview)}
              className="px-4 py-2 bg-white hover:bg-slate-50 text-indigo-700 rounded-lg text-xs font-bold border border-slate-200 shadow-xs transition"
            >
              {showReview ? 'Sembunyikan Ulasan' : 'Lihat Lembar Pembahasan'}
            </button>
          </div>

          {showReview && (
            <div className="pt-4 border-t border-slate-100 space-y-4">
              
              {/* Category Filter */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs">
                <span className="text-slate-500 font-medium">Filter Kategori:</span>
                {kategoriList.map((kat) => (
                  <button
                    key={kat}
                    onClick={() => setFilterKategori(kat)}
                    className={`px-3 py-1 rounded-lg font-medium whitespace-nowrap transition border ${
                      filterKategori === kat
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {kat}
                  </button>
                ))}
              </div>

              {/* Questions List */}
              <div className="space-y-4">
                {filteredSoal.map((soal, idx) => {
                  const jawabanP = hasil.jawabanPeserta[soal.id];
                  const kunci = soal.jawabanBenar;
                  const isBenar = jawabanP && jawabanP === kunci;
                  const isKosong = !jawabanP;

                  return (
                    <div
                      key={soal.id}
                      className={`p-4 rounded-xl border transition ${
                        isBenar
                          ? 'bg-emerald-50/30 border-emerald-200'
                          : isKosong
                          ? 'bg-slate-50 border-slate-200'
                          : 'bg-rose-50/30 border-rose-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span className="w-6 h-6 rounded-md bg-white text-xs font-bold text-slate-700 flex items-center justify-center border border-slate-200 shadow-xs">
                            {idx + 1}
                          </span>
                          <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                            {soal.kategori}
                          </span>
                        </div>

                        <div>
                          {isBenar ? (
                            <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Benar (+1)
                            </span>
                          ) : isKosong ? (
                            <span className="text-xs text-slate-500 font-medium">
                              Tidak Dijawab (0)
                            </span>
                          ) : (
                            <span className="text-xs text-rose-700 font-bold flex items-center gap-1">
                              <XCircle className="w-4 h-4 text-rose-600" /> Salah (0)
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="text-sm text-slate-900 leading-relaxed mb-3 font-normal">
                        {soal.pertanyaan}
                      </p>

                      <div className="space-y-1.5">
                        {soal.opsiJawaban.map((op) => {
                          const isChosen = jawabanP === op.id;
                          const isKey = kunci === op.id;

                          let bgStyle = 'bg-white border-slate-200 text-slate-700';
                          if (isKey) {
                            bgStyle = 'bg-emerald-50 border-emerald-300 text-emerald-950 font-semibold ring-1 ring-emerald-400';
                          } else if (isChosen && !isKey) {
                            bgStyle = 'bg-rose-50 border-rose-300 text-rose-950 ring-1 ring-rose-400';
                          }

                          return (
                            <div
                              key={op.id}
                              className={`px-3 py-2 rounded-lg border text-xs flex items-center justify-between ${bgStyle}`}
                            >
                              <div className="flex items-center space-x-2">
                                <span className="w-5 h-5 rounded flex items-center justify-center font-bold text-[11px] bg-slate-100 border border-slate-200 text-slate-700">
                                  {op.id}
                                </span>
                                <span>{op.teks}</span>
                              </div>

                              <div className="flex items-center space-x-1.5 text-[10px] font-bold uppercase tracking-wider">
                                {isChosen && (
                                  <span className="px-1.5 py-0.5 rounded bg-indigo-600 text-white shadow-xs">
                                    Pilihan Anda
                                  </span>
                                )}
                                {isKey && (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white shadow-xs">
                                    Kunci Jawaban
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {soal.pembahasan && (
                        <div className="mt-3 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
                          <span className="font-semibold text-slate-800 flex items-center gap-1 mb-0.5">
                            <HelpCircle className="w-3.5 h-3.5 text-indigo-600" /> Pembahasan:
                          </span>
                          {soal.pembahasan}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

            </div>
          )}
        </div>

        {/* Back to dashboard button */}
        <div className="text-center pt-4">
          <button
            onClick={onBackToDashboard}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-xs transition"
          >
            Kembali ke Dashboard Peserta
          </button>
        </div>

      </div>
    </div>
  );
};
