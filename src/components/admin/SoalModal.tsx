import React, { useState, useEffect } from 'react';
import { SoalUjian, OpsiJawaban } from '../../types/cat';
import { KATEGORI_LIST } from '../../data/seedData';
import { X, Plus, Trash2, CheckCircle, HelpCircle, Save } from 'lucide-react';

interface SoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (soal: Omit<SoalUjian, 'id' | 'dibuatPada'>, id?: string) => Promise<void>;
  initialData?: SoalUjian | null;
}

export const SoalModal: React.FC<SoalModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
}) => {
  const [pertanyaan, setPertanyaan] = useState('');
  const [kategori, setKategori] = useState(KATEGORI_LIST[0]);
  const [kategoriCustom, setKategoriCustom] = useState('');
  const [tingkatKesulitan, setTingkatKesulitan] = useState<'Mudah' | 'Sedang' | 'Sulit'>('Sedang');
  const [opsiJawaban, setOpsiJawaban] = useState<OpsiJawaban[]>([
    { id: 'A', teks: '' },
    { id: 'B', teks: '' },
    { id: 'C', teks: '' },
    { id: 'D', teks: '' },
    { id: 'E', teks: '' },
  ]);
  const [jawabanBenar, setJawabanBenar] = useState('A');
  const [pembahasan, setPembahasan] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setPertanyaan(initialData.pertanyaan);
      if (KATEGORI_LIST.includes(initialData.kategori)) {
        setKategori(initialData.kategori);
        setKategoriCustom('');
      } else {
        setKategori('Lainnya');
        setKategoriCustom(initialData.kategori);
      }
      setTingkatKesulitan(initialData.tingkatKesulitan || 'Sedang');
      setOpsiJawaban(initialData.opsiJawaban.length ? initialData.opsiJawaban : [
        { id: 'A', teks: '' },
        { id: 'B', teks: '' },
        { id: 'C', teks: '' },
        { id: 'D', teks: '' },
      ]);
      setJawabanBenar(initialData.jawabanBenar || 'A');
      setPembahasan(initialData.pembahasan || '');
    } else {
      setPertanyaan('');
      setKategori(KATEGORI_LIST[0]);
      setKategoriCustom('');
      setTingkatKesulitan('Sedang');
      setOpsiJawaban([
        { id: 'A', teks: '' },
        { id: 'B', teks: '' },
        { id: 'C', teks: '' },
        { id: 'D', teks: '' },
        { id: 'E', teks: '' },
      ]);
      setJawabanBenar('A');
      setPembahasan('');
    }
    setError('');
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleOptionChange = (idx: number, text: string) => {
    const updated = [...opsiJawaban];
    updated[idx].teks = text;
    setOpsiJawaban(updated);
  };

  const handleAddOption = () => {
    if (opsiJawaban.length >= 6) return;
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    const nextLetter = letters[opsiJawaban.length] || `Opsi ${opsiJawaban.length + 1}`;
    setOpsiJawaban([...opsiJawaban, { id: nextLetter, teks: '' }]);
  };

  const handleRemoveOption = (idx: number) => {
    if (opsiJawaban.length <= 2) return;
    const updated = opsiJawaban.filter((_, i) => i !== idx);
    // Re-index letters
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    const reindexed = updated.map((op, i) => ({
      ...op,
      id: letters[i] || `${i + 1}`,
    }));
    setOpsiJawaban(reindexed);
    if (jawabanBenar === opsiJawaban[idx].id) {
      setJawabanBenar(reindexed[0].id);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!pertanyaan.trim()) {
      setError('Teks pertanyaan wajib diisi.');
      return;
    }

    const finalKategori = kategori === 'Lainnya' ? kategoriCustom.trim() : kategori;
    if (!finalKategori) {
      setError('Kategori soal wajib diisi.');
      return;
    }

    const emptyOption = opsiJawaban.some((o) => !o.teks.trim());
    if (emptyOption) {
      setError('Semua opsi pilihan jawaban harus memiliki teks.');
      return;
    }

    setIsSaving(true);
    try {
      await onSave(
        {
          pertanyaan: pertanyaan.trim(),
          kategori: finalKategori,
          opsiJawaban,
          jawabanBenar,
          tingkatKesulitan,
          pembahasan: pembahasan.trim(),
        },
        initialData?.id
      );
      onClose();
    } catch (err: any) {
      setError(err.message || 'Gagal menyimpan soal.');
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
              {initialData ? 'Edit Butir Soal Ujian' : 'Tambah Butir Soal Baru'}
            </h3>
            <p className="text-xs text-slate-500">
              Format pilihan ganda berbasis teks (standar CAT Instansi)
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

          {/* Kategori & Tingkat Kesulitan */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kategori / Mata Ujian
              </label>
              <select
                id="select-soal-kategori"
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                {KATEGORI_LIST.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
                <option value="Lainnya">+ Kategori Lainnya...</option>
              </select>

              {kategori === 'Lainnya' && (
                <input
                  type="text"
                  placeholder="Ketik nama kategori baru..."
                  value={kategoriCustom}
                  onChange={(e) => setKategoriCustom(e.target.value)}
                  className="mt-2 w-full px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tingkat Kesulitan
              </label>
              <select
                id="select-soal-kesulitan"
                value={tingkatKesulitan}
                onChange={(e) => setTingkatKesulitan(e.target.value as any)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="Mudah">Mudah</option>
                <option value="Sedang">Sedang</option>
                <option value="Sulit">Sulit</option>
              </select>
            </div>
          </div>

          {/* Pertanyaan */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Teks Pertanyaan / Soal <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="input-soal-pertanyaan"
              rows={4}
              required
              placeholder="Tuliskan narasi atau pertanyaan soal di sini..."
              value={pertanyaan}
              onChange={(e) => setPertanyaan(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:outline-none leading-relaxed"
            />
          </div>

          {/* Opsi Jawaban */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700">
                Pilihan Jawaban (Tandai Kunci Jawaban Benar) <span className="text-rose-500">*</span>
              </label>
              {opsiJawaban.length < 5 && (
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Opsi
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {opsiJawaban.map((op, idx) => (
                <div
                  key={op.id}
                  className={`flex items-center gap-2 p-2 rounded-lg border transition ${
                    jawabanBenar === op.id
                      ? 'bg-indigo-50/70 border-indigo-300 ring-1 ring-indigo-200'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  {/* Radio Kunci Benar */}
                  <label className="cursor-pointer flex items-center justify-center w-8 h-8 rounded-md bg-white text-xs font-bold text-slate-700 border border-slate-300 hover:bg-slate-50 shadow-2xs">
                    <input
                      type="radio"
                      name="kunciJawaban"
                      value={op.id}
                      checked={jawabanBenar === op.id}
                      onChange={() => setJawabanBenar(op.id)}
                      className="sr-only"
                    />
                    <span className={jawabanBenar === op.id ? 'text-indigo-600 font-extrabold' : ''}>
                      {op.id}
                    </span>
                  </label>

                  {/* Input Teks Opsi */}
                  <input
                    type="text"
                    required
                    placeholder={`Teks pilihan ${op.id}...`}
                    value={op.teks}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    className="flex-1 px-3 py-1.5 bg-white border border-slate-200 rounded-md text-sm text-slate-900 focus:outline-none focus:border-indigo-500 placeholder:text-slate-400"
                  />

                  {/* Indikator Benar */}
                  <button
                    type="button"
                    onClick={() => setJawabanBenar(op.id)}
                    className={`text-xs px-2.5 py-1 rounded font-medium flex items-center gap-1 transition ${
                      jawabanBenar === op.id
                        ? 'bg-indigo-600 text-white shadow-2xs'
                        : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200'
                    }`}
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">
                      {jawabanBenar === op.id ? 'Kunci Benar' : 'Pilih Kunci'}
                    </span>
                  </button>

                  {/* Tombol Hapus Opsi (minimal 3 opsi tersisa) */}
                  {opsiJawaban.length > 3 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(idx)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition"
                      title="Hapus Opsi"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Pembahasan / Penjelasan */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
              Pembahasan / Dasar Teori (Opsional)
            </label>
            <textarea
              id="input-soal-pembahasan"
              rows={2}
              placeholder="Tuliskan alasan atau regulasi terkait kunci jawaban..."
              value={pembahasan}
              onChange={(e) => setPembahasan(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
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
              id="btn-submit-soal"
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow-xs transition flex items-center gap-1.5 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Menyimpan...' : 'Simpan Butir Soal'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
