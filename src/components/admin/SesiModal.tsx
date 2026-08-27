import React, { useState, useEffect } from 'react';
import { SesiUjian } from '../../types/cat';
import { KATEGORI_LIST } from '../../data/seedData';
import { X, Calendar, Clock, Award, Shuffle, Key, Save, CheckSquare } from 'lucide-react';

interface SesiModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (sesi: Omit<SesiUjian, 'id' | 'dibuatPada'>, id?: string) => Promise<void>;
  initialData?: SesiUjian | null;
  totalSoalTersedia: number;
}

export const SesiModal: React.FC<SesiModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  totalSoalTersedia,
}) => {
  const [namaSesi, setNamaSesi] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [kategori, setKategori] = useState<string[]>([...KATEGORI_LIST]);
  const [durasiMenit, setDurasiMenit] = useState<number>(60);
  const [jumlahSoal, setJumlahSoal] = useState<number>(10);
  const [nilaiAmbangBatas, setNilaiAmbangBatas] = useState<number>(65);
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [tanggalSelesai, setTanggalSelesai] = useState('');
  const [acakSoal, setAcakSoal] = useState(true);
  const [acakOpsi, setAcakOpsi] = useState(true);
  const [tampilkanHasilLangsung, setTampilkanHasilLangsung] = useState(true);
  const [tampilkanPembahasan, setTampilkanPembahasan] = useState(true);
  const [tokenAkses, setTokenAkses] = useState('');
  const [status, setStatus] = useState<'aktif' | 'draft' | 'selesai'>('aktif');
  
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setNamaSesi(initialData.namaSesi);
      setDeskripsi(initialData.deskripsi || '');
      setKategori(initialData.kategori && initialData.kategori.length ? initialData.kategori : [...KATEGORI_LIST]);
      setDurasiMenit(initialData.durasiMenit || 60);
      setJumlahSoal(initialData.jumlahSoal || 10);
      setNilaiAmbangBatas(initialData.nilaiAmbangBatas || 65);
      
      const formatToDatetimeLocal = (isoStr: string) => {
        if (!isoStr) return '';
        const d = new Date(isoStr);
        return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      };

      setTanggalMulai(formatToDatetimeLocal(initialData.tanggalMulai));
      setTanggalSelesai(formatToDatetimeLocal(initialData.tanggalSelesai));
      setAcakSoal(initialData.acakSoal !== undefined ? initialData.acakSoal : true);
      setAcakOpsi(initialData.acakOpsi !== undefined ? initialData.acakOpsi : true);
      setTampilkanHasilLangsung(initialData.tampilkanHasilLangsung !== undefined ? initialData.tampilkanHasilLangsung : true);
      setTampilkanPembahasan(initialData.tampilkanPembahasan !== undefined ? initialData.tampilkanPembahasan : true);
      setTokenAkses(initialData.tokenAkses || '');
      setStatus(initialData.status || 'aktif');
    } else {
      const now = new Date();
      const in7Days = new Date(now.getTime() + 7 * 24 * 3600 * 1000);
      const formatToDatetimeLocal = (d: Date) => {
        return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      };

      setNamaSesi('Ujian Kompetensi Pegawai ' + new Date().getFullYear());
      setDeskripsi('Sesi evaluasi berkala capaian kompetensi dasar dan teknis instansi.');
      setKategori([...KATEGORI_LIST]);
      setDurasiMenit(60);
      setJumlahSoal(Math.min(10, Math.max(1, totalSoalTersedia)));
      setNilaiAmbangBatas(65);
      setTanggalMulai(formatToDatetimeLocal(now));
      setTanggalSelesai(formatToDatetimeLocal(in7Days));
      setAcakSoal(true);
      setAcakOpsi(true);
      setTampilkanHasilLangsung(true);
      setTampilkanPembahasan(true);
      setTokenAkses('CAT' + new Date().getFullYear());
      setStatus('aktif');
    }
    setError('');
  }, [initialData, isOpen, totalSoalTersedia]);

  if (!isOpen) return null;

  const toggleKategori = (kat: string) => {
    if (kategori.includes(kat)) {
      if (kategori.length === 1) return; // Keep at least one
      setKategori(kategori.filter((k) => k !== kat));
    } else {
      setKategori([...kategori, kat]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!namaSesi.trim()) {
      setError('Nama sesi ujian wajib diisi.');
      return;
    }

    if (durasiMenit < 1) {
      setError('Durasi ujian minimal 1 menit.');
      return;
    }

    if (jumlahSoal < 1) {
      setError('Jumlah butir soal minimal 1 soal.');
      return;
    }

    setIsSaving(true);
    try {
      await onSave(
        {
          namaSesi: namaSesi.trim(),
          deskripsi: deskripsi.trim(),
          kategori,
          durasiMenit: Number(durasiMenit),
          jumlahSoal: Number(jumlahSoal),
          nilaiAmbangBatas: Number(nilaiAmbangBatas),
          tanggalMulai: new Date(tanggalMulai).toISOString(),
          tanggalSelesai: new Date(tanggalSelesai).toISOString(),
          acakSoal,
          acakOpsi,
          tampilkanHasilLangsung,
          tampilkanPembahasan,
          tokenAkses: tokenAkses.trim() || undefined,
          status,
        },
        initialData?.id
      );
      onClose();
    } catch (err: any) {
      setError(err.message || 'Gagal menyimpan sesi.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-white">
          <div>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
              {initialData ? 'Pengaturan Sesi Ujian' : 'Buat Sesi / Jadwal Ujian Baru'}
            </h3>
            <p className="text-xs text-slate-500">
              Konfigurasi durasi, ambang batas kelulusan, dan aturan pengerjaan
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs font-medium">
              {error}
            </div>
          )}

          {/* Nama Sesi & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Sesi / Judul Ujian <span className="text-rose-500">*</span>
              </label>
              <input
                id="input-sesi-nama"
                type="text"
                required
                placeholder="Contoh: CAT Seleksi Mutasi Internal 2026"
                value={namaSesi}
                onChange={(e) => setNamaSesi(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status Sesi
              </label>
              <select
                id="select-sesi-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="aktif">Aktif (Dibuka)</option>
                <option value="draft">Draft (Disembunyikan)</option>
                <option value="selesai">Selesai (Ditutup)</option>
              </select>
            </div>
          </div>

          {/* Deskripsi / Petunjuk Sesi */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Deskripsi & Petunjuk Singkat
            </label>
            <textarea
              id="input-sesi-deskripsi"
              rows={2}
              placeholder="Petunjuk pengerjaan bagi peserta..."
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          {/* Durasi, Jumlah Soal & Passing Grade */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-indigo-600" />
                Durasi Ujian (Menit)
              </label>
              <input
                id="input-sesi-durasi"
                type="number"
                min="1"
                max="360"
                required
                value={durasiMenit}
                onChange={(e) => setDurasiMenit(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">Standar: 60 - 90 menit</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <CheckSquare className="w-3.5 h-3.5 text-blue-600" />
                Jumlah Butir Soal
              </label>
              <input
                id="input-sesi-jumlah-soal"
                type="number"
                min="1"
                max={Math.max(500, totalSoalTersedia)}
                required
                value={jumlahSoal}
                onChange={(e) => setJumlahSoal(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">
                Tersedia di bank: {totalSoalTersedia} soal
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-amber-500" />
                Ambang Batas (Skor)
              </label>
              <input
                id="input-sesi-ambang-batas"
                type="number"
                min="0"
                max="100"
                required
                value={nilaiAmbangBatas}
                onChange={(e) => setNilaiAmbangBatas(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 font-mono focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <span className="text-[10px] text-slate-500">Passing grade skala 100</span>
            </div>
          </div>

          {/* Jadwal Pelaksanaan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Waktu Mulai Akses
              </label>
              <input
                id="input-sesi-tgl-mulai"
                type="datetime-local"
                required
                value={tanggalMulai}
                onChange={(e) => setTanggalMulai(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Waktu Selesai / Ditutup
              </label>
              <input
                id="input-sesi-tgl-selesai"
                type="datetime-local"
                required
                value={tanggalSelesai}
                onChange={(e) => setTanggalSelesai(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Cakupan Kategori Soal */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Kategori Bank Soal yang Diikutsertakan
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200">
              {KATEGORI_LIST.map((kat) => {
                const checked = kategori.includes(kat);
                return (
                  <label
                    key={kat}
                    className="flex items-center space-x-2 text-xs text-slate-700 cursor-pointer select-none hover:text-slate-900"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleKategori(kat)}
                      className="rounded bg-white border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="font-medium">{kat}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Opsi Pengacakan & Keamanan CAT */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Shuffle className="w-3.5 h-3.5 text-indigo-600" />
              Pengacakan & Pengaturan CAT
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex items-center space-x-2 text-xs text-slate-700 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={acakSoal}
                  onChange={(e) => setAcakSoal(e.target.checked)}
                  className="rounded bg-white border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Acak Urutan Soal per Peserta</span>
              </label>

              <label className="flex items-center space-x-2 text-xs text-slate-700 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={acakOpsi}
                  onChange={(e) => setAcakOpsi(e.target.checked)}
                  className="rounded bg-white border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Acak Opsi Pilihan (A/B/C/D/E)</span>
              </label>

              <label className="flex items-center space-x-2 text-xs text-slate-700 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={tampilkanHasilLangsung}
                  onChange={(e) => setTampilkanHasilLangsung(e.target.checked)}
                  className="rounded bg-white border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Tampilkan Skor Langsung ke Peserta</span>
              </label>

              <label className="flex items-center space-x-2 text-xs text-slate-700 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={tampilkanPembahasan}
                  onChange={(e) => setTampilkanPembahasan(e.target.checked)}
                  className="rounded bg-white border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Izinkan Peserta Lihat Pembahasan</span>
              </label>
            </div>

            {/* Token Akses */}
            <div className="pt-2 border-t border-slate-200">
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Key className="w-3.5 h-3.5 text-amber-500" />
                Token Akses Ujian (Opsional, kosongkan jika tanpa token)
              </label>
              <input
                id="input-sesi-token"
                type="text"
                placeholder="Contoh: CAT2026"
                value={tokenAkses}
                onChange={(e) => setTokenAkses(e.target.value.toUpperCase())}
                className="w-full sm:w-64 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 font-mono uppercase focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-3 border-t border-slate-200 flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-semibold transition border border-slate-200 shadow-xs"
            >
              Batal
            </button>
            <button
              id="btn-submit-sesi"
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow-xs transition flex items-center gap-1.5 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Menyimpan...' : 'Simpan Sesi Ujian'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
