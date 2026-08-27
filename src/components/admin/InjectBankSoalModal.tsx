import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { SoalUjian, SesiUjian } from '../../types/cat';
import { DEFAULT_SOAL_LIST, KATEGORI_LIST } from '../../data/seedData';
import { 
  FileSpreadsheet, 
  Download, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Check, 
  Sparkles, 
  Database,
  Trash2,
  HelpCircle,
  Layers,
  FileCheck,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface InjectBankSoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInjectSuccess: (message: string) => void;
  currentSoalCount: number;
  onExecuteInject: (
    soalList: Omit<SoalUjian, 'id' | 'dibuatOleh' | 'dibuatPada'>[],
    mode: 'append' | 'replace',
    sesiToCreate?: Omit<SesiUjian, 'id' | 'dibuatOleh' | 'dibuatPada'> | null
  ) => Promise<void>;
}

interface ParsedRowResult {
  rowNumber: number;
  pertanyaan: string;
  kategori: string;
  opsiJawaban: { id: string; teks: string }[];
  jawabanBenar: string;
  tingkatKesulitan: 'Mudah' | 'Sedang' | 'Sulit';
  pembahasan: string;
  isValid: boolean;
  errorMessage?: string;
}

export const InjectBankSoalModal: React.FC<InjectBankSoalModalProps> = ({
  isOpen,
  onClose,
  onInjectSuccess,
  currentSoalCount,
  onExecuteInject,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fileName, setFileName] = useState<string>('');
  const [parsedRows, setParsedRows] = useState<ParsedRowResult[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [injectMode, setInjectMode] = useState<'append' | 'replace'>('append');
  const [createAutoSession, setCreateAutoSession] = useState<boolean>(true);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [expandedPreviewIndex, setExpandedPreviewIndex] = useState<number | null>(null);

  if (!isOpen) return null;

  // Generate and download Excel Template (.xlsx)
  const handleDownloadTemplate = () => {
    const templateData = [
      {
        'No': 1,
        'Pertanyaan': 'Penyelenggaraan pelayanan publik harus berdasarkan asas akuntabilitas yang berarti...',
        'Kategori': 'Tes Wawasan Kebangsaan (TWK)',
        'Opsi A': 'Dapat dipertanggungjawabkan sesuai perundang-undangan',
        'Opsi B': 'Hanya diperuntukkan bagi pejabat eselon',
        'Opsi C': 'Dapat diubah-ubah tanpa koordinasi',
        'Opsi D': 'Bebas dari segala bentuk pengawasan',
        'Opsi E': 'Bersifat rahasia bagi masyarakat umum',
        'Kunci Jawaban': 'A',
        'Tingkat Kesulitan': 'Mudah',
        'Pembahasan': 'Asas akuntabilitas menjamin proses dan hasil pelayanan dapat dipertanggungjawabkan.'
      },
      {
        'No': 2,
        'Pertanyaan': 'Jika 5 mesin fotokopi dapat menyelesaikan 1000 lembar dalam 20 menit, berapa waktu yang dibutuhkan 10 mesin untuk 2000 lembar?',
        'Kategori': 'Tes Intelegensi Umum (TIU)',
        'Opsi A': '10 Menit',
        'Opsi B': '20 Menit',
        'Opsi C': '30 Menit',
        'Opsi D': '40 Menit',
        'Opsi E': '50 Menit',
        'Kunci Jawaban': 'B',
        'Tingkat Kesulitan': 'Sedang',
        'Pembahasan': 'Kapasitas 1 mesin = 10 lembar/menit. 10 mesin menghasilkan 100 lembar/menit. Waktu = 2000 / 100 = 20 menit.'
      },
      {
        'No': 3,
        'Pertanyaan': 'Saat atasan memberikan tugas penting dengan tenggat waktu sangat singkat di luar jam kerja, sikap Anda adalah...',
        'Kategori': 'Tes Karakteristik Pribadi (TKP)',
        'Opsi A': 'Menolak langsung karena sudah di luar jam kerja resmi',
        'Opsi B': 'Menerima tugas dengan penuh tanggung jawab dan segera menyelesaikannya secara tuntas',
        'Opsi C': 'Menyerahkan tugas tersebut kepada rekan kerja lainnya',
        'Opsi D': 'Mengerjakannya asal-asalan demi memenuhi tenggat',
        'Opsi E': 'Mengabaikan pesan atasan hingga esok hari',
        'Kunci Jawaban': 'B',
        'Tingkat Kesulitan': 'Mudah',
        'Pembahasan': 'Mencerminkan dedikasi, loyalitas, dan tanggung jawab terhadap tugas kedinasan.'
      },
      {
        'No': 4,
        'Pertanyaan': 'Prinsip Satu Data Indonesia (SDI) sesuai Perpres No. 39/2019 mensyaratkan setiap data yang diproduksi harus...',
        'Kategori': 'Literasi Digital & Tata Kelola SPBE',
        'Opsi A': 'Memiliki Standar Data, Metadata baku, dan memenuhi Interoperabilitas',
        'Opsi B': 'Disimpan hanya di flashdisk pribadi',
        'Opsi C': 'Berbayar antar instansi pemerintah',
        'Opsi D': 'Tidak boleh dibagipakaikan ke kementerian lain',
        'Opsi E': 'Berformat cetak kertas saja',
        'Kunci Jawaban': 'A',
        'Tingkat Kesulitan': 'Mudah',
        'Pembahasan': 'Prinsip SDI adalah Standar Data, Metadata, Interoperabilitas, dan Data Induk.'
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    
    // Set column widths for nice readability
    worksheet['!cols'] = [
      { wch: 6 },  // No
      { wch: 45 }, // Pertanyaan
      { wch: 28 }, // Kategori
      { wch: 30 }, // Opsi A
      { wch: 30 }, // Opsi B
      { wch: 30 }, // Opsi C
      { wch: 30 }, // Opsi D
      { wch: 30 }, // Opsi E
      { wch: 15 }, // Kunci Jawaban
      { wch: 18 }, // Tingkat Kesulitan
      { wch: 40 }, // Pembahasan
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Template_Bank_Soal_CAT');
    XLSX.writeFile(workbook, 'Template_Bank_Soal_CAT_Instansi.xlsx');
  };

  // Helper to normalize keys from Excel rows
  const normalizeKey = (key: string): string => {
    return key.toLowerCase().replace(/[^a-z0-9]/g, '');
  };

  // Parse Excel File
  const parseExcelBuffer = (data: ArrayBuffer, name: string) => {
    try {
      setParseError(null);
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];
      if (!firstSheetName) {
        throw new Error('File Excel tidak memiliki lembar kerja (worksheet).');
      }

      const worksheet = workbook.Sheets[firstSheetName];
      const rawJson = XLSX.utils.sheet_to_json<Record<string, any>>(worksheet, { defval: '' });

      if (!rawJson || rawJson.length === 0) {
        throw new Error('Lembar kerja Excel kosong. Pastikan baris judul dan data telah terisi.');
      }

      const parsed: ParsedRowResult[] = [];

      rawJson.forEach((row, index) => {
        const rowNum = index + 2; // header is row 1
        
        // Find matching fields via normalized keys
        let pertanyaan = '';
        let kategori = 'Tes Wawasan Kebangsaan (TWK)';
        let opsiA = '';
        let opsiB = '';
        let opsiC = '';
        let opsiD = '';
        let opsiE = '';
        let kunci = 'A';
        let tingkat = 'Sedang';
        let pembahasan = '';

        for (const [k, val] of Object.entries(row)) {
          const norm = normalizeKey(k);
          const strVal = String(val).trim();

          if (norm.includes('pertanyaan') || norm.includes('soal') || norm === 'question') {
            pertanyaan = strVal;
          } else if (norm.includes('kategori') || norm.includes('category') || norm.includes('materi')) {
            if (strVal) kategori = strVal;
          } else if (norm === 'opsia' || norm === 'pilihana' || norm === 'a' || norm === 'jawaban1') {
            opsiA = strVal;
          } else if (norm === 'opsib' || norm === 'pilihanb' || norm === 'b' || norm === 'jawaban2') {
            opsiB = strVal;
          } else if (norm === 'opsic' || norm === 'pilihanc' || norm === 'c' || norm === 'jawaban3') {
            opsiC = strVal;
          } else if (norm === 'opsid' || norm === 'pilihand' || norm === 'd' || norm === 'jawaban4') {
            opsiD = strVal;
          } else if (norm === 'opsie' || norm === 'pilihane' || norm === 'e' || norm === 'jawaban5') {
            opsiE = strVal;
          } else if (norm.includes('kunci') || norm.includes('jawabanbenar') || norm === 'key' || norm === 'answer') {
            const cleanKey = strVal.toUpperCase().replace(/[^A-E]/g, '');
            if (cleanKey.length > 0) kunci = cleanKey[0];
          } else if (norm.includes('tingkat') || norm.includes('kesulitan') || norm === 'level' || norm === 'difficulty') {
            if (['Mudah', 'Sedang', 'Sulit'].includes(strVal)) {
              tingkat = strVal;
            }
          } else if (norm.includes('pembahasan') || norm.includes('penjelasan') || norm.includes('explanation')) {
            pembahasan = strVal;
          }
        }

        // Validate row
        const errors: string[] = [];
        if (!pertanyaan) errors.push('Teks pertanyaan kosong');
        if (!opsiA) errors.push('Opsi A kosong');
        if (!opsiB) errors.push('Opsi B kosong');
        if (!['A', 'B', 'C', 'D', 'E'].includes(kunci)) errors.push('Kunci jawaban harus A/B/C/D/E');

        const opsiJawaban: { id: string; teks: string }[] = [];
        if (opsiA) opsiJawaban.push({ id: 'A', teks: opsiA });
        if (opsiB) opsiJawaban.push({ id: 'B', teks: opsiB });
        if (opsiC) opsiJawaban.push({ id: 'C', teks: opsiC });
        if (opsiD) opsiJawaban.push({ id: 'D', teks: opsiD });
        if (opsiE) opsiJawaban.push({ id: 'E', teks: opsiE });

        const isValid = errors.length === 0;

        parsed.push({
          rowNumber: rowNum,
          pertanyaan: pertanyaan || `[Baris ${rowNum}] Pertanyaan tidak ditemukan`,
          kategori: kategori || 'Umum',
          opsiJawaban,
          jawabanBenar: kunci,
          tingkatKesulitan: (tingkat as 'Mudah' | 'Sedang' | 'Sulit') || 'Sedang',
          pembahasan: pembahasan || 'Kunci jawaban terverifikasi sistem CAT.',
          isValid,
          errorMessage: errors.join(', '),
        });
      });

      setFileName(name);
      setParsedRows(parsed);
    } catch (err: any) {
      console.error(err);
      setParseError(err.message || 'Gagal membaca file Excel.');
      setParsedRows([]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const buffer = event.target?.result as ArrayBuffer;
      if (buffer) {
        parseExcelBuffer(buffer, file.name);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // Drag & drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const buffer = event.target?.result as ArrayBuffer;
        if (buffer) {
          parseExcelBuffer(buffer, file.name);
        }
      };
      reader.readAsArrayBuffer(file);
    }
  };

  // Load sample default package into table for fast test
  const handleLoadSample = () => {
    const samples: ParsedRowResult[] = DEFAULT_SOAL_LIST.map((s, idx) => ({
      rowNumber: idx + 1,
      pertanyaan: s.pertanyaan,
      kategori: s.kategori,
      opsiJawaban: s.opsiJawaban,
      jawabanBenar: s.jawabanBenar,
      tingkatKesulitan: s.tingkatKesulitan,
      pembahasan: s.pembahasan,
      isValid: true,
    }));

    setFileName('Contoh_Paket_Standar_BKN.xlsx');
    setParsedRows(samples);
    setParseError(null);
  };

  const handleExecute = async () => {
    const validRows = parsedRows.filter((r) => r.isValid);
    if (validRows.length === 0) {
      alert('Tidak ada butir soal valid yang dapat diinjek.');
      return;
    }

    const confirmMsg = injectMode === 'replace'
      ? `PERINGATAN: Mode 'Reset & Timpa' akan menghapus ${currentSoalCount} butir soal yang sudah ada di database dan menggantinya dengan ${validRows.length} butir soal baru dari Excel. Lanjutkan?`
      : `Anda akan menambahkan ${validRows.length} butir soal dari Excel ke database bank soal. Lanjutkan?`;

    if (!window.confirm(confirmMsg)) return;

    setIsProcessing(true);

    try {
      const itemsToInject: Omit<SoalUjian, 'id' | 'dibuatOleh' | 'dibuatPada'>[] = validRows.map((r) => ({
        pertanyaan: r.pertanyaan,
        kategori: r.kategori,
        opsiJawaban: r.opsiJawaban,
        jawabanBenar: r.jawabanBenar,
        tingkatKesulitan: r.tingkatKesulitan,
        pembahasan: r.pembahasan,
      }));

      // If auto session selected, create a session
      let sesiToCreate: Omit<SesiUjian, 'id' | 'dibuatOleh' | 'dibuatPada'> | null = null;
      if (createAutoSession) {
        const uniqueKategori = Array.from(new Set(itemsToInject.map((i) => i.kategori)));
        sesiToCreate = {
          namaSesi: `Simulasi Ujian dari File Excel (${fileName || 'Impor Baru'})`,
          deskripsi: `Sesi evaluasi berbasis butir soal yang diimpor dari file ${fileName || 'Excel'}.`,
          kategori: uniqueKategori,
          durasiMenit: Math.max(15, Math.ceil(itemsToInject.length * 1.5)),
          jumlahSoal: itemsToInject.length,
          tanggalMulai: new Date().toISOString(),
          tanggalSelesai: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
          nilaiAmbangBatas: 65,
          acakSoal: true,
          acakOpsi: true,
          tampilkanHasilLangsung: true,
          tampilkanPembahasan: true,
          tokenAkses: `CAT${Math.floor(1000 + Math.random() * 9000)}`,
          status: 'aktif',
        };
      }

      await onExecuteInject(itemsToInject, injectMode, sesiToCreate);
      onInjectSuccess(`Berhasil menginjek ${itemsToInject.length} butir soal dari file Excel!`);
      onClose();
    } catch (err: any) {
      alert(`Terjadi kesalahan: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const validCount = parsedRows.filter((r) => r.isValid).length;
  const invalidCount = parsedRows.length - validCount;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header Modal */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white px-6 py-4 flex items-center justify-between shadow-xs">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shadow-inner">
              <FileSpreadsheet className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight">Injek Bank Soal via File Excel</h2>
                <span className="bg-emerald-400/20 text-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-300/30 uppercase tracking-wide">
                  .XLSX / .XLS / .CSV
                </span>
              </div>
              <p className="text-xs text-emerald-200 mt-0.5">
                Unggah berkas spreadsheet Excel untuk memasukkan puluhan butir soal CAT secara instan.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isProcessing}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action / Helper Bar */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              id="btn-download-excel-template"
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:border-emerald-500 hover:text-emerald-700 text-slate-700 font-bold text-xs rounded-lg shadow-2xs transition"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600" />
              <span>Unduh Template Excel (.xlsx)</span>
            </button>

            <button
              type="button"
              onClick={handleLoadSample}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100 font-bold text-xs rounded-lg transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Coba Contoh Soal BKN</span>
            </button>
          </div>

          <div className="text-xs text-slate-500 flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-slate-400" />
            <span>Bank Soal Database:</span>
            <span className="font-bold text-slate-900 bg-white border border-slate-200 px-2 py-0.5 rounded-md">
              {currentSoalCount} Butir
            </span>
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">

          {/* Upload Drop Zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center ${
              isDragOver
                ? 'border-emerald-500 bg-emerald-50/70 ring-4 ring-emerald-500/20'
                : fileName
                ? 'border-emerald-300 bg-emerald-50/30 hover:border-emerald-400'
                : 'border-slate-300 bg-slate-50/60 hover:bg-slate-50 hover:border-slate-400'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx, .xls, .csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="w-12 h-12 rounded-2xl bg-emerald-100/80 border border-emerald-200 text-emerald-700 flex items-center justify-center mb-2.5 shadow-2xs">
              <Upload className="w-6 h-6" />
            </div>

            {fileName ? (
              <div className="space-y-1">
                <div className="text-sm font-bold text-slate-900 flex items-center justify-center gap-2">
                  <FileCheck className="w-4 h-4 text-emerald-600" />
                  <span>{fileName}</span>
                </div>
                <p className="text-xs text-slate-500">
                  Klik atau seret file baru untuk mengganti file ini.
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <div className="text-sm font-bold text-slate-800">
                  Pilih atau Seret File Excel (.xlsx / .xls / .csv) ke Sini
                </div>
                <p className="text-xs text-slate-500">
                  Pastikan kolom sesuai template: <span className="font-semibold text-slate-700">Pertanyaan, Kategori, Opsi A - E, Kunci Jawaban, Pembahasan</span>
                </p>
              </div>
            )}
          </div>

          {/* Error Notice */}
          {parseError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{parseError}</span>
            </div>
          )}

          {/* Parsed Result Preview */}
          {parsedRows.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Hasil Pembacaan Excel ({parsedRows.length} Baris)
                  </span>
                  <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                    {validCount} Siap Diinjek
                  </span>
                  {invalidCount > 0 && (
                    <span className="text-xs bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full border border-rose-200">
                      {invalidCount} Tidak Lengkap
                    </span>
                  )}
                </div>

                <span className="text-[11px] text-slate-500">
                  Klik baris soal untuk melihat pratinjau opsi & pembahasan
                </span>
              </div>

              {/* Table / List Preview */}
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs max-h-64 overflow-y-auto">
                <div className="divide-y divide-slate-200">
                  {parsedRows.map((row, idx) => {
                    const isExpanded = expandedPreviewIndex === idx;
                    return (
                      <div key={idx} className={`p-3 text-xs transition ${row.isValid ? 'hover:bg-slate-50/80' : 'bg-rose-50/30'}`}>
                        <div
                          className="flex items-start justify-between gap-3 cursor-pointer"
                          onClick={() => setExpandedPreviewIndex(isExpanded ? null : idx)}
                        >
                          <div className="flex items-start gap-2.5">
                            <span className={`font-bold rounded px-1.5 py-0.5 text-[10px] shrink-0 ${
                              row.isValid 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}>
                              #{idx + 1}
                            </span>
                            <div>
                              <p className="font-semibold text-slate-900 line-clamp-1">
                                {row.pertanyaan}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium border border-slate-200">
                                  {row.kategori}
                                </span>
                                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-1.5 py-0.5 rounded border border-indigo-100">
                                  Kunci: {row.jawabanBenar}
                                </span>
                                <span className="text-[10px] text-slate-400 font-medium">
                                  {row.opsiJawaban.length} Pilihan Jawaban
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {row.isValid ? (
                              <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Valid
                              </span>
                            ) : (
                              <span className="text-[11px] text-rose-600 font-bold flex items-center gap-1">
                                <AlertCircle className="w-3.5 h-3.5" /> {row.errorMessage}
                              </span>
                            )}
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
                          </div>
                        </div>

                        {/* Expanded details */}
                        {isExpanded && (
                          <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-2 animate-in fade-in duration-100">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {row.opsiJawaban.map((op) => (
                                <div
                                  key={op.id}
                                  className={`p-2 rounded-lg border text-xs ${
                                    op.id === row.jawabanBenar
                                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                                      : 'bg-slate-50 border-slate-200 text-slate-700'
                                  }`}
                                >
                                  <span className="font-bold mr-1.5">{op.id}.</span> {op.teks}
                                </div>
                              ))}
                            </div>
                            {row.pembahasan && (
                              <div className="p-2 bg-emerald-50/50 border border-emerald-100 rounded-lg text-xs text-emerald-900">
                                <span className="font-bold">Pembahasan:</span> {row.pembahasan}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Options & Injection Mode */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
              Mode Injeksi ke Database
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Option Mode */}
              <div
                onClick={() => setInjectMode('append')}
                className={`p-3 rounded-xl border cursor-pointer transition flex items-start gap-2.5 ${
                  injectMode === 'append'
                    ? 'bg-white border-emerald-600 ring-2 ring-emerald-500/20 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border mt-0.5 flex items-center justify-center ${
                  injectMode === 'append' ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300'
                }`}>
                  {injectMode === 'append' && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">Tambahkan ke Bank Soal (Append)</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Mempertahankan {currentSoalCount} butir soal yang sudah ada dan menambahkan soal baru dari file Excel.
                  </div>
                </div>
              </div>

              {/* Replace Mode */}
              <div
                onClick={() => setInjectMode('replace')}
                className={`p-3 rounded-xl border cursor-pointer transition flex items-start gap-2.5 ${
                  injectMode === 'replace'
                    ? 'bg-rose-50/50 border-rose-600 ring-2 ring-rose-500/20 shadow-xs'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border mt-0.5 flex items-center justify-center ${
                  injectMode === 'replace' ? 'border-rose-600 bg-rose-600 text-white' : 'border-slate-300'
                }`}>
                  {injectMode === 'replace' && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
                <div>
                  <div className="text-xs font-bold text-rose-900">Reset & Timpa Bersih (Replace)</div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    Menghapus seluruh bank soal lama lalu menginjek butir soal dari file Excel ini.
                  </div>
                </div>
              </div>
            </div>

            {/* Checkbox Auto Create Session */}
            <label className="flex items-center gap-2 pt-2 border-t border-slate-200 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={createAutoSession}
                onChange={(e) => setCreateAutoSession(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <span>
                Otomatis buatkan 1 Sesi Simulasi Ujian baru dari paket soal Excel ini
              </span>
            </label>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-500">
            {parsedRows.length > 0 ? (
              <span>Siap menginjek <strong>{validCount}</strong> butir soal ke database Firebase Firestore.</span>
            ) : (
              <span>Silakan unggah file Excel atau unduh template terlebih dahulu.</span>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="w-full sm:w-auto px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-100 transition"
            >
              Batal
            </button>
            <button
              id="btn-confirm-inject-excel"
              type="button"
              onClick={handleExecute}
              disabled={isProcessing || validCount === 0}
              className="w-full sm:w-auto px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-xs flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
              <span>{isProcessing ? 'Menginjek Data...' : `Injek ${validCount} Soal Excel`}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
