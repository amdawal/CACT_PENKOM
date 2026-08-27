import React, { useState } from 'react';
import { HasilUjian } from '../../types/cat';
import { 
  X, 
  Award, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  User, 
  Building2, 
  HelpCircle,
  BarChart2,
  FileText
} from 'lucide-react';
import { formatWaktu } from '../../utils/catEngine';

interface DetailHasilModalProps {
  isOpen: boolean;
  onClose: () => void;
  hasil: HasilUjian | null;
}

export const DetailHasilModal: React.FC<DetailHasilModalProps> = ({
  isOpen,
  onClose,
  hasil,
}) => {
  const [activeTab, setActiveTab] = useState<'ringkasan' | 'lembarJawaban'>('ringkasan');
  const [selectedKategori, setSelectedKategori] = useState<string>('Semua');

  if (!isOpen || !hasil) return null;

  const kategoriList = ['Semua', ...Array.from(new Set(hasil.urutanSoal.map((s) => s.kategori)))];

  const filteredSoal = selectedKategori === 'Semua'
    ? hasil.urutanSoal
    : hasil.urutanSoal.filter((s) => s.kategori === selectedKategori);

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-4xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white">
          <div>
            <div className="flex items-center space-x-2">
              <span className={`px-2.5 py-0.5 rounded text-xs font-bold uppercase tracking-wider ${
                hasil.lulus
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
                {hasil.lulus ? 'LULUS (MEMENUHI SYARAT)' : 'TIDAK LULUS'}
              </span>
              <span className="text-xs text-slate-500 font-mono">
                Skor: {hasil.skor} / 100 (Ambang: {hasil.nilaiAmbangBatas})
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mt-1">
              Lembar Hasil CAT: {hasil.namaPeserta}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 border-b border-slate-200 flex space-x-4 bg-slate-50/70">
          <button
            onClick={() => setActiveTab('ringkasan')}
            className={`py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'ringkasan'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <BarChart2 className="w-4 h-4" /> Ringkasan & Profil Peserta
          </button>
          <button
            onClick={() => setActiveTab('lembarJawaban')}
            className={`py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'lembarJawaban'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" /> Butir Soal & Jawaban ({hasil.urutanSoal.length})
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
          
          {activeTab === 'ringkasan' && (
            <>
              {/* Peserta Metadata Card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[11px] text-slate-500 block mb-1">Nama Peserta</span>
                  <span className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <span className="truncate">{hasil.namaPeserta}</span>
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[11px] text-slate-500 block mb-1">NIP / Identitas</span>
                  <span className="text-sm font-semibold text-slate-800 font-mono">
                    {hasil.nipPeserta || '-'}
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[11px] text-slate-500 block mb-1">Instansi / Unit</span>
                  <span className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{hasil.instansi || '-'}</span>
                  </span>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[11px] text-slate-500 block mb-1">Durasi Pengerjaan</span>
                  <span className="text-sm font-bold text-slate-900 flex items-center gap-1.5 font-mono">
                    <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    {hasil.durasiPengerjaanDetik ? formatWaktu(hasil.durasiPengerjaanDetik) : '-'}
                  </span>
                </div>
              </div>

              {/* Score & Statistics Summary Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-indigo-50/60 p-4 rounded-xl border border-indigo-200 text-center">
                  <span className="text-xs text-indigo-700 font-medium block">Skor Akhir</span>
                  <span className="text-3xl font-extrabold text-slate-900 mt-1 block">
                    {hasil.skor}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    Passing Grade: {hasil.nilaiAmbangBatas}
                  </span>
                </div>

                <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-200 text-center">
                  <span className="text-xs text-emerald-700 font-medium block flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Jawaban Benar
                  </span>
                  <span className="text-3xl font-extrabold text-emerald-700 mt-1 block">
                    {hasil.jumlahBenar}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    dari {hasil.totalSoal} soal
                  </span>
                </div>

                <div className="bg-rose-50/60 p-4 rounded-xl border border-rose-200 text-center">
                  <span className="text-xs text-rose-700 font-medium block flex items-center justify-center gap-1">
                    <XCircle className="w-3.5 h-3.5 text-rose-600" /> Jawaban Salah
                  </span>
                  <span className="text-3xl font-extrabold text-rose-700 mt-1 block">
                    {hasil.jumlahSalah}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    butir salah
                  </span>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center">
                  <span className="text-xs text-slate-600 font-medium block">Tidak Dijawab</span>
                  <span className="text-3xl font-extrabold text-slate-700 mt-1 block">
                    {hasil.jumlahKosong}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    butir kosong
                  </span>
                </div>
              </div>

              {/* Category Breakdown */}
              {hasil.skorPerKategori && Object.keys(hasil.skorPerKategori).length > 0 && (
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3">
                    Analisis Capaian Nilai per Kategori Ujian
                  </h4>
                  <div className="space-y-3">
                    {Object.entries(hasil.skorPerKategori).map(([kat, stat]) => {
                      const typedStat = stat as { benar: number; total: number; skor: number };
                      return (
                        <div key={kat} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-800 font-medium">{kat}</span>
                            <span className="text-slate-500 font-mono">
                              {typedStat.benar} / {typedStat.total} Benar ({typedStat.skor}%)
                            </span>
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                typedStat.skor >= hasil.nilaiAmbangBatas ? 'bg-emerald-500' : 'bg-amber-400'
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
            </>
          )}

          {activeTab === 'lembarJawaban' && (
            <div className="space-y-4">
              
              {/* Category Filter */}
              <div className="flex items-center space-x-2 overflow-x-auto pb-1 text-xs">
                <span className="text-slate-500 font-medium">Filter Kategori:</span>
                {kategoriList.map((kat) => (
                  <button
                    key={kat}
                    onClick={() => setSelectedKategori(kat)}
                    className={`px-3 py-1 rounded-lg font-medium whitespace-nowrap transition ${
                      selectedKategori === kat
                        ? 'bg-indigo-600 text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200'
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
                          ? 'bg-emerald-50/40 border-emerald-200'
                          : isKosong
                          ? 'bg-slate-50 border-slate-200'
                          : 'bg-rose-50/40 border-rose-200'
                      }`}
                    >
                      {/* Question Top Info */}
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span className="w-6 h-6 rounded-md bg-white text-xs font-bold text-slate-700 flex items-center justify-center border border-slate-200 shadow-2xs">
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

                      {/* Question text */}
                      <p className="text-sm text-slate-800 font-normal leading-relaxed mb-3">
                        {soal.pertanyaan}
                      </p>

                      {/* Options Grid */}
                      <div className="space-y-1.5">
                        {soal.opsiJawaban.map((op) => {
                          const isChosen = jawabanP === op.id;
                          const isKey = kunci === op.id;

                          let bgStyle = 'bg-white border-slate-200 text-slate-700';
                          if (isKey) {
                            bgStyle = 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold ring-1 ring-emerald-200';
                          } else if (isChosen && !isKey) {
                            bgStyle = 'bg-rose-50 border-rose-300 text-rose-900 ring-1 ring-rose-200';
                          }

                          return (
                            <div
                              key={op.id}
                              className={`px-3 py-2 rounded-lg border text-xs flex items-center justify-between ${bgStyle}`}
                            >
                              <div className="flex items-center space-x-2">
                                <span className="w-5 h-5 rounded flex items-center justify-center font-bold text-[11px] bg-white border border-slate-300 shadow-2xs">
                                  {op.id}
                                </span>
                                <span>{op.teks}</span>
                              </div>

                              <div className="flex items-center space-x-1.5 text-[10px] font-bold uppercase tracking-wider">
                                {isChosen && (
                                  <span className="px-1.5 py-0.5 rounded bg-blue-600 text-white">
                                    Pilihan Peserta
                                  </span>
                                )}
                                {isKey && (
                                  <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white">
                                    Kunci Jawaban
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Pembahasan */}
                      {soal.pembahasan && (
                        <div className="mt-3 p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-600">
                          <span className="font-semibold text-slate-800 flex items-center gap-1 mb-0.5">
                            <HelpCircle className="w-3 h-3 text-indigo-600" /> Pembahasan:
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

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-200 flex justify-end bg-slate-50">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold transition border border-slate-200 shadow-xs"
          >
            Tutup Lembar Hasil
          </button>
        </div>

      </div>
    </div>
  );
};
