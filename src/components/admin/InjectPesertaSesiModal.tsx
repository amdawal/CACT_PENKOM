import React, { useState, useRef, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { SesiUjian, PesertaSesi, UserProfile } from '../../types/cat';
import { 
  Users, 
  Upload, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Sparkles, 
  Trash2, 
  Plus, 
  FileSpreadsheet, 
  Clipboard, 
  Edit3, 
  ArrowRight, 
  ShieldCheck, 
  Building2, 
  IdCard, 
  Key, 
  Mail,
  UserCheck,
  Check
} from 'lucide-react';

interface InjectPesertaSesiModalProps {
  isOpen: boolean;
  onClose: () => void;
  sesiList: SesiUjian[];
  defaultSelectedSesiId?: string;
  onInjectSuccess: (msg: string) => void;
  onExecuteInject: (
    targetSesiId: string,
    pesertaList: Omit<PesertaSesi, 'id' | 'dibuatPada'>[],
    mode: 'append' | 'replace',
    syncUserAccounts: boolean
  ) => Promise<void>;
}

interface ParsedPesertaRow {
  rowNumber: number;
  nomorPeserta: string;
  nama: string;
  nip: string;
  email: string;
  instansi: string;
  jabatan: string;
  pinAkses: string;
  isValid: boolean;
  warning?: string;
  error?: string;
}

export const InjectPesertaSesiModal: React.FC<InjectPesertaSesiModalProps> = ({
  isOpen,
  onClose,
  sesiList,
  defaultSelectedSesiId,
  onInjectSuccess,
  onExecuteInject,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedSesiId, setSelectedSesiId] = useState<string>('');
  const [inputTab, setInputTab] = useState<'upload' | 'preset' | 'paste' | 'manual'>('preset');
  
  // File upload state
  const [fileName, setFileName] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [pasteText, setPasteText] = useState<string>('');

  // Manual list state
  const [manualRows, setManualRows] = useState<Array<{
    nomorPeserta: string;
    nama: string;
    nip: string;
    email: string;
    instansi: string;
    jabatan: string;
    pinAkses: string;
  }>>([
    {
      nomorPeserta: '2026-CAT-001',
      nama: 'Budi Raharjo, S.Kom',
      nip: '199304152019031002',
      email: 'budi.raharjo@instansi.go.id',
      instansi: 'Dinas Komunikasi dan Informatika',
      jabatan: 'Pranata Komputer Ahli Pertama',
      pinAkses: '824190',
    },
  ]);

  // Parsed and validated items
  const [parsedItems, setParsedItems] = useState<ParsedPesertaRow[]>([]);
  const [previewFilter, setPreviewFilter] = useState<string>('');
  const [injectMode, setInjectMode] = useState<'append' | 'replace'>('append');
  const [syncUserAccounts, setSyncUserAccounts] = useState<boolean>(true);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [parseError, setParseError] = useState<string | null>(null);

  // Initialize selected session
  useEffect(() => {
    if (defaultSelectedSesiId && defaultSelectedSesiId !== 'all') {
      setSelectedSesiId(defaultSelectedSesiId);
    } else if (sesiList.length > 0) {
      setSelectedSesiId(sesiList[0].id);
    }
  }, [defaultSelectedSesiId, sesiList, isOpen]);

  // Load preset on mount if empty
  useEffect(() => {
    if (isOpen && parsedItems.length === 0) {
      applyPreset('cpns_5');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const targetSesi = sesiList.find((s) => s.id === selectedSesiId);

  // Normalizer helper for column names
  const normalizeKey = (k: string) => k.toLowerCase().replace(/[^a-z0-9]/g, '');

  // Helper to generate 6-digit random PIN
  const generateRandomPin = () => Math.floor(100000 + Math.random() * 900000).toString();

  // Helper to normalize and validate candidate rows
  const validateAndBuildRows = (rawRows: any[]): ParsedPesertaRow[] => {
    return rawRows.map((row, idx) => {
      const rowNumber = idx + 1;
      
      // Auto find properties across variations
      let nama = '';
      let nomorPeserta = '';
      let nip = '';
      let email = '';
      let instansi = 'Pemerintah Provinsi / Instansi';
      let jabatan = 'Calon Pegawai ASN';
      let pinAkses = '';

      // Loop through keys
      for (const [k, v] of Object.entries(row)) {
        const nk = normalizeKey(k);
        const valStr = String(v ?? '').trim();
        if (!valStr) continue;

        if (nk === 'nama' || nk === 'namapeserta' || nk === 'namalengkap' || nk === 'fullname') {
          nama = valStr;
        } else if (nk === 'nomorpeserta' || nk === 'nopeserta' || nk === 'nomerpeserta' || nk === 'noujian' || nk === 'nomorujian') {
          nomorPeserta = valStr;
        } else if (nk === 'nip' || nk === 'nik' || nk === 'noidentitas' || nk === 'nrp') {
          nip = valStr;
        } else if (nk === 'email' || nk === 'surel' || nk === 'alamatemail') {
          email = valStr;
        } else if (nk === 'instansi' || nk === 'satker' || nk === 'unitkerja' || nk === 'organisasi') {
          instansi = valStr;
        } else if (nk === 'jabatan' || nk === 'formasi' || nk === 'posisi' || nk === 'jabatanformasi') {
          jabatan = valStr;
        } else if (nk === 'pin' || nk === 'pinakses' || nk === 'password' || nk === 'kodesandi') {
          pinAkses = valStr;
        }
      }

      // Auto-fallback generations if missing
      if (!nomorPeserta) {
        nomorPeserta = `2026-CAT-${String(rowNumber).padStart(3, '0')}`;
      }

      if (!pinAkses) {
        pinAkses = generateRandomPin();
      }

      if (!email && nama) {
        const cleanName = nama.toLowerCase().replace(/[^a-z0-9]/g, '.').replace(/\.+/g, '.');
        email = `${cleanName.substring(0, 15)}@peserta.cat.id`;
      }

      let isValid = true;
      let error = '';
      let warning = '';

      if (!nama || nama.length < 2) {
        isValid = false;
        error = 'Nama peserta wajib diisi (minimal 2 karakter).';
      }

      if (!nip) {
        warning = 'NIP belum diisi (opsional).';
      }

      return {
        rowNumber,
        nomorPeserta,
        nama,
        nip,
        email,
        instansi,
        jabatan,
        pinAkses,
        isValid,
        error: error || undefined,
        warning: warning || undefined,
      };
    });
  };

  // 1. Download Excel Template
  const handleDownloadTemplate = () => {
    const templateData = [
      {
        'No': 1,
        'Nomor Peserta': '2026-CAT-001',
        'Nama Lengkap': 'Dr. Ahmad Fauzi, M.Si',
        'NIP / NIK': '198806122014021001',
        'Email': 'ahmad.fauzi@instansi.go.id',
        'Instansi / Unit Kerja': 'Dinas Kesehatan Provinsi',
        'Jabatan / Formasi': 'Dokter Ahli Muda',
        'PIN Akses': '739102',
      },
      {
        'No': 2,
        'Nomor Peserta': '2026-CAT-002',
        'Nama Lengkap': 'Rina Dian Pertiwi, S.T',
        'NIP / NIK': '199409182020122005',
        'Email': 'rina.pertiwi@instansi.go.id',
        'Instansi / Unit Kerja': 'Dinas Pekerjaan Umum & Penataan Ruang',
        'Jabatan / Formasi': 'Teknik Tata Bangunan & Perumahan',
        'PIN Akses': '541890',
      },
      {
        'No': 3,
        'Nomor Peserta': '2026-CAT-003',
        'Nama Lengkap': 'Muhammad Rizky, S.Kom',
        'NIP / NIK': '199602202022031002',
        'Email': 'm.rizky@instansi.go.id',
        'Instansi / Unit Kerja': 'Biro Kepegawaian & Organisasi',
        'Jabatan / Formasi': 'Pranata Komputer Ahli Pertama',
        'PIN Akses': '918234',
      },
      {
        'No': 4,
        'Nomor Peserta': '2026-CAT-004',
        'Nama Lengkap': 'Siti Nurhaliza, S.E., M.Ak',
        'NIP / NIK': '199105152018012003',
        'Email': 'siti.nurhaliza@instansi.go.id',
        'Instansi / Unit Kerja': 'Inspektorat Daerah',
        'Jabatan / Formasi': 'Auditor Ahli Pertama',
        'PIN Akses': '382910',
      },
      {
        'No': 5,
        'Nomor Peserta': '2026-CAT-005',
        'Nama Lengkap': 'Bambang Kusuma, S.Sos',
        'NIP / NIK': '199011282017041002',
        'Email': 'bambang.kusuma@instansi.go.id',
        'Instansi / Unit Kerja': 'Badan Perencanaan Pembangunan Daerah',
        'Jabatan / Formasi': 'Perencana Ahli Muda',
        'PIN Akses': '651209',
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    worksheet['!cols'] = [
      { wch: 6 },  // No
      { wch: 18 }, // Nomor Peserta
      { wch: 30 }, // Nama Lengkap
      { wch: 22 }, // NIP / NIK
      { wch: 32 }, // Email
      { wch: 38 }, // Instansi
      { wch: 32 }, // Jabatan
      { wch: 14 }, // PIN Akses
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data_Peserta_Ujian');
    XLSX.writeFile(workbook, 'Template_Injeksi_Peserta_CAT_Instansi.xlsx');
  };

  // 2. Preset Data Generator
  const applyPreset = (presetType: 'cpns_5' | 'asn_10' | 'jpt_15' | 'massal_30') => {
    let rows: any[] = [];

    if (presetType === 'cpns_5') {
      rows = [
        {
          nomorPeserta: '2026-CPNS-001',
          nama: 'Ahmad Fauzi, S.Kom',
          nip: '199503122020121004',
          email: 'ahmad.fauzi@peserta.cat.id',
          instansi: 'Dinas Kominfo Provinsi',
          jabatan: 'Pranata Komputer Ahli Pertama',
          pinAkses: '728193',
        },
        {
          nomorPeserta: '2026-CPNS-002',
          nama: 'Dewi Sartika, S.Pd',
          nip: '199607212022032001',
          email: 'dewi.sartika@peserta.cat.id',
          instansi: 'Dinas Pendidikan & Kebudayaan',
          jabatan: 'Ahli Pertama Guru Kelas',
          pinAkses: '849102',
        },
        {
          nomorPeserta: '2026-CPNS-003',
          nama: 'Rahmat Hidayat, S.E',
          nip: '199405182019021003',
          email: 'rahmat.hidayat@peserta.cat.id',
          instansi: 'Badan Pengelolaan Keuangan & Aset Daerah',
          jabatan: 'Analis Keuangan Pusat & Daerah',
          pinAkses: '619283',
        },
        {
          nomorPeserta: '2026-CPNS-004',
          nama: 'dr. Siti Rahmawati',
          nip: '199208042018012002',
          email: 'siti.rahmawati@peserta.cat.id',
          instansi: 'Rumah Sakit Umum Daerah (RSUD)',
          jabatan: 'Dokter Umum Ahli Pertama',
          pinAkses: '450192',
        },
        {
          nomorPeserta: '2026-CPNS-005',
          nama: 'Tri Wahyudi, S.H',
          nip: '199311292020121005',
          email: 'tri.wahyudi@peserta.cat.id',
          instansi: 'Biro Hukum & HAM',
          jabatan: 'Analis Hukum Ahli Pertama',
          pinAkses: '938104',
        },
      ];
    } else if (presetType === 'asn_10') {
      const names = [
        'Hendra Gunawan, S.Sos, M.Si', 'Nurlaila Wulandari, S.E', 'Agus Supriyadi, S.T', 
        'drg. Ratna Juwita', 'Bambang Irawan, S.IP', 'Fitri Handayani, S.Kom', 
        'Dedi Kurniawan, S.Pd', 'Yuliana Safitri, S.Psi', 'Eko Prasetyo, M.Eng', 'Nurul Aini, S.Stat'
      ];
      const depts = [
        'Badan Kepegawaian & PSDM', 'Inspektorat Daerah', 'Dinas Bina Marga', 
        'Dinas Kesehatan', 'Sekretariat DPRD', 'Dinas Pariwisata', 
        'Dinas Sosial', 'Biro Organisasi', 'Dinas Perhubungan', 'Badan Pusat Statistik Daerah'
      ];
      const positions = [
        'Analis SDM Aparatur', 'Auditor Ahli Muda', 'Teknik Jalan & Jembatan',
        'Dokter Gigi Ahli Muda', 'Pranata Humas Ahli Muda', 'Pranata Komputer Muda',
        'Penyuluh Sosial', 'Analis Kebijakan Ahli Muda', 'Pengawas Transportasi', 'Statistisi Ahli Muda'
      ];

      rows = names.map((name, i) => ({
        nomorPeserta: `2026-UKOM-${String(i + 1).padStart(3, '0')}`,
        nama: name,
        nip: `198${(5 + (i % 5))}0${(i % 9) + 1}15201001${(i % 2) + 1}00${i + 1}`,
        email: `${name.split(' ')[0].toLowerCase()}.${name.split(' ')[1]?.toLowerCase() || 'asn'}@instansi.go.id`,
        instansi: depts[i % depts.length],
        jabatan: positions[i % positions.length],
        pinAkses: generateRandomPin(),
      }));
    } else if (presetType === 'jpt_15') {
      const names = [
        'Drs. H. Mulyadi, M.M', 'Ir. Hj. Sri Wahyuni, M.T', 'Dr. Irwan Setiawan, S.H., M.H',
        'Dra. Endang Susilowati, M.Si', 'Drs. Akhmad Fauzan, M.AP', 'H. Syamsul Bahri, S.T., M.Si',
        'Dr. dr. Anisa Putri, Sp.A', 'Drs. Teguh Santoso, M.Si', 'Hj. Mardiana, S.E., M.Ak',
        'Ir. Didik Hariyanto, M.Agr', 'Drs. Basuki Rahmat, M.Si', 'Dr. Farida Aryani, M.Pd',
        'Drs. Joko Purwanto, M.M', 'Ir. Nina Karlina, M.Sc', 'Drs. Zulkifli, M.AP'
      ];
      rows = names.map((name, i) => ({
        nomorPeserta: `2026-JPT-${String(i + 1).padStart(3, '0')}`,
        nama: name,
        nip: `197${(2 + (i % 7))}0${(i % 9) + 1}12199803100${i + 1}`,
        email: `jpt.${i + 1}@seleksiterbuka.go.id`,
        instansi: 'Pemerintah Provinsi',
        jabatan: 'Calon Pejabat Pimpinan Tinggi Pratama (Eselon II)',
        pinAkses: generateRandomPin(),
      }));
    } else {
      // massal 30
      rows = Array.from({ length: 30 }).map((_, i) => ({
        nomorPeserta: `2026-MASSAL-${String(i + 1).padStart(3, '0')}`,
        nama: `Peserta Ujian Simulasi #${i + 1}`,
        nip: `199${(0 + (i % 9))}0${(i % 9) + 1}20202100${String(i + 1).padStart(2, '0')}`,
        email: `peserta.${i + 1}@cat-simulasi.id`,
        instansi: `Unit Kerja Regional ${(i % 5) + 1}`,
        jabatan: `Formasi PPPK Jabatan Fungsional ${(i % 4) + 1}`,
        pinAkses: generateRandomPin(),
      }));
    }

    const validated = validateAndBuildRows(rows);
    setParsedItems(validated);
    setParseError(null);
  };

  // 3. Process File Upload (Excel / CSV)
  const processUploadedFile = (file: File) => {
    setParseError(null);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });

        if (workbook.SheetNames.length === 0) {
          throw new Error('File lembar kerja Excel kosong.');
        }

        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

        if (!jsonData || jsonData.length === 0) {
          throw new Error('Tidak ditemukan data baris peserta pada file Excel.');
        }

        const validated = validateAndBuildRows(jsonData);
        if (validated.length === 0) {
          throw new Error('Tidak ada data valid yang dapat dibaca dari file.');
        }

        setParsedItems(validated);
      } catch (err: any) {
        console.error('Error parsing excel file:', err);
        setParseError(err.message || 'Gagal membaca format file Excel. Gunakan template resmi.');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processUploadedFile(file);
    }
  };

  // 4. Parse Pasted Text
  const handleParsePasteText = () => {
    if (!pasteText.trim()) {
      setParseError('Tempelkan teks data terlebih dahulu.');
      return;
    }

    try {
      const lines = pasteText.trim().split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length === 0) {
        throw new Error('Teks kosong.');
      }

      // Check delimiter (Tab or Comma or Semicolon or Pipe)
      const firstLine = lines[0];
      let delimiter = '\t';
      if (firstLine.includes('\t')) delimiter = '\t';
      else if (firstLine.includes(';')) delimiter = ';';
      else if (firstLine.includes(',')) delimiter = ',';
      else if (firstLine.includes('|')) delimiter = '|';

      // Check if first line is a header
      const headers = lines[0].split(delimiter).map((h) => h.trim());
      const hasHeader = headers.some((h) => {
        const nh = normalizeKey(h);
        return nh === 'nama' || nh === 'nip' || nh === 'email' || nh === 'nopeserta' || nh === 'nomorpeserta';
      });

      const dataLines = hasHeader ? lines.slice(1) : lines;
      const rawRows = dataLines.map((line) => {
        const cols = line.split(delimiter).map((c) => c.trim().replace(/^["']|["']$/g, ''));
        if (hasHeader) {
          const rowObj: Record<string, string> = {};
          headers.forEach((h, idx) => {
            rowObj[h] = cols[idx] || '';
          });
          return rowObj;
        } else {
          return {
            'Nomor Peserta': cols[0] || '',
            'Nama Lengkap': cols[1] || cols[0] || '',
            'NIP': cols[2] || '',
            'Email': cols[3] || '',
            'Instansi': cols[4] || '',
            'Jabatan': cols[5] || '',
            'PIN Akses': cols[6] || '',
          };
        }
      });

      const validated = validateAndBuildRows(rawRows);
      setParsedItems(validated);
      setParseError(null);
    } catch (err: any) {
      setParseError('Gagal memproses teks paste: ' + err.message);
    }
  };

  // 5. Manual Rows Add/Remove
  const handleAddManualRow = () => {
    const nextNum = manualRows.length + 1;
    setManualRows([
      ...manualRows,
      {
        nomorPeserta: `2026-CAT-${String(nextNum).padStart(3, '0')}`,
        nama: '',
        nip: '',
        email: '',
        instansi: 'Dinas / Badan Instansi',
        jabatan: 'Pegawai ASN',
        pinAkses: generateRandomPin(),
      },
    ]);
  };

  const handleUpdateManualRow = (index: number, field: string, value: string) => {
    const updated = [...manualRows];
    (updated[index] as any)[field] = value;
    setManualRows(updated);
  };

  const handleRemoveManualRow = (index: number) => {
    setManualRows(manualRows.filter((_, i) => i !== index));
  };

  const handleApplyManualRows = () => {
    const validated = validateAndBuildRows(manualRows);
    setParsedItems(validated);
    setParseError(null);
  };

  // Remove individual parsed item
  const handleRemoveParsedItem = (rowNumber: number) => {
    setParsedItems(parsedItems.filter((item) => item.rowNumber !== rowNumber));
  };

  // Submit injection
  const handleSubmit = async () => {
    if (!selectedSesiId) {
      setParseError('Silakan pilih sesi ujian tujuan injeksi terlebih dahulu.');
      return;
    }

    const validItems = parsedItems.filter((i) => i.isValid);
    if (validItems.length === 0) {
      setParseError('Tidak ada data peserta valid yang siap diinjeksi.');
      return;
    }

    setIsProcessing(true);
    setParseError(null);

    try {
      const payload: Omit<PesertaSesi, 'id' | 'dibuatPada'>[] = validItems.map((item) => ({
        sesiUjianId: selectedSesiId,
        namaSesi: targetSesi?.namaSesi || '',
        nomorPeserta: item.nomorPeserta,
        nama: item.nama,
        nip: item.nip || '-',
        email: item.email,
        instansi: item.instansi || '-',
        jabatan: item.jabatan || '-',
        pinAkses: item.pinAkses,
        statusKehadiran: 'terdaftar',
      }));

      await onExecuteInject(selectedSesiId, payload, injectMode, syncUserAccounts);
      onInjectSuccess(`Berhasil menginjek ${validItems.length} data peserta ke sesi "${targetSesi?.namaSesi || 'Ujian'}"!`);
      onClose();
    } catch (err: any) {
      console.error('Error during peserta injection:', err);
      setParseError(err.message || 'Terjadi kesalahan saat menginjek data peserta.');
    } finally {
      setIsProcessing(false);
    }
  };

  const validCount = parsedItems.filter((p) => p.isValid).length;
  const invalidCount = parsedItems.filter((p) => !p.isValid).length;

  const filteredPreviewItems = parsedItems.filter((item) => {
    if (!previewFilter) return true;
    const q = previewFilter.toLowerCase();
    return (
      item.nama.toLowerCase().includes(q) ||
      item.nomorPeserta.toLowerCase().includes(q) ||
      item.nip.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q) ||
      item.instansi.toLowerCase().includes(q) ||
      item.jabatan.toLowerCase().includes(q)
    );
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-5xl shadow-2xl overflow-hidden my-6 flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="px-6 py-4.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/30 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Injeksi Data Peserta per Sesi Ujian
                <span className="text-[10px] uppercase font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded-full">
                  Batch Importer
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Daftarkan rombongan peserta ujian lengkap dengan Nomor Peserta, NIP, Satuan Kerja, dan PIN Akses.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
          
          {/* Target Sesi Selection Bar */}
          <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1">
              <label className="block text-xs font-bold text-indigo-950 mb-1">
                Pilih Sesi Ujian Target yang Akan Diinjeksi Peserta:
              </label>
              <select
                value={selectedSesiId}
                onChange={(e) => setSelectedSesiId(e.target.value)}
                className="w-full sm:max-w-md px-3.5 py-2 bg-white border border-indigo-200 rounded-lg text-sm text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {sesiList.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.namaSesi} ({s.durasiMenit} Mnt | {s.jumlahSoal} Soal | Ambang: {s.nilaiAmbangBatas})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-indigo-200 text-indigo-700 rounded-lg text-xs font-bold flex items-center gap-2 transition shadow-xs shrink-0 self-start sm:self-auto"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Unduh Template Excel (.xlsx)</span>
              <Download className="w-3.5 h-3.5 text-slate-400" />
            </button>
          </div>

          {/* Input Method Tabs */}
          <div>
            <div className="flex border-b border-slate-200 gap-2 mb-4 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setInputTab('preset')}
                className={`px-4 py-2 text-xs font-bold rounded-t-lg transition flex items-center gap-1.5 shrink-0 ${
                  inputTab === 'preset'
                    ? 'border-b-2 border-indigo-600 text-indigo-600 bg-indigo-50/50'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Preset Instansi Cepat (1-Klik)</span>
              </button>

              <button
                type="button"
                onClick={() => setInputTab('upload')}
                className={`px-4 py-2 text-xs font-bold rounded-t-lg transition flex items-center gap-1.5 shrink-0 ${
                  inputTab === 'upload'
                    ? 'border-b-2 border-indigo-600 text-indigo-600 bg-indigo-50/50'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Upload className="w-4 h-4 text-indigo-600" />
                <span>Upload File Excel (.xlsx / .csv)</span>
              </button>

              <button
                type="button"
                onClick={() => setInputTab('paste')}
                className={`px-4 py-2 text-xs font-bold rounded-t-lg transition flex items-center gap-1.5 shrink-0 ${
                  inputTab === 'paste'
                    ? 'border-b-2 border-indigo-600 text-indigo-600 bg-indigo-50/50'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Clipboard className="w-4 h-4 text-indigo-600" />
                <span>Salin-Tempel Teks (Spreadsheet / CSV)</span>
              </button>

              <button
                type="button"
                onClick={() => setInputTab('manual')}
                className={`px-4 py-2 text-xs font-bold rounded-t-lg transition flex items-center gap-1.5 shrink-0 ${
                  inputTab === 'manual'
                    ? 'border-b-2 border-indigo-600 text-indigo-600 bg-indigo-50/50'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Edit3 className="w-4 h-4 text-indigo-600" />
                <span>Input Manual / Baris</span>
              </button>
            </div>

            {/* TAB CONTENT 1: PRESETS */}
            {inputTab === 'preset' && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Pilih Paket Simulasi Data Peserta Siap Pakai:
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium">
                    Data realistis dengan NIP, Unit Kerja, dan PIN otomatis.
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <button
                    type="button"
                    onClick={() => applyPreset('cpns_5')}
                    className="p-3.5 bg-white border border-slate-200 hover:border-indigo-500 rounded-xl text-left shadow-xs hover:shadow-sm transition group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-extrabold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                        5 Peserta
                      </span>
                      <Sparkles className="w-4 h-4 text-amber-500 group-hover:scale-110 transition" />
                    </div>
                    <h5 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition">
                      Seleksi CPNS / PPPK
                    </h5>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Formasi Dokter, Komputer, Guru, Analis Hukum & Keuangan.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyPreset('asn_10')}
                    className="p-3.5 bg-white border border-slate-200 hover:border-indigo-500 rounded-xl text-left shadow-xs hover:shadow-sm transition group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        10 Peserta
                      </span>
                      <Building2 className="w-4 h-4 text-emerald-600 group-hover:scale-110 transition" />
                    </div>
                    <h5 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition">
                      Uji Kompetensi Kenaikan Jabatan
                    </h5>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Pegawai Fungsional & Struktural Lintas Dinas / Badan.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyPreset('jpt_15')}
                    className="p-3.5 bg-white border border-slate-200 hover:border-indigo-500 rounded-xl text-left shadow-xs hover:shadow-sm transition group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-extrabold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        15 Peserta
                      </span>
                      <ShieldCheck className="w-4 h-4 text-amber-600 group-hover:scale-110 transition" />
                    </div>
                    <h5 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition">
                      Seleksi Terbuka JPT (Eselon II)
                    </h5>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Asesmen Kompetensi Pejabat Pimpinan Tinggi Pratama.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyPreset('massal_30')}
                    className="p-3.5 bg-white border border-slate-200 hover:border-indigo-500 rounded-xl text-left shadow-xs hover:shadow-sm transition group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-extrabold text-purple-600 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                        30 Peserta
                      </span>
                      <Users className="w-4 h-4 text-purple-600 group-hover:scale-110 transition" />
                    </div>
                    <h5 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition">
                      Simulasi Massal (Stress-Test)
                    </h5>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Uji coba serentak kapasitas server dan live ranking.
                    </p>
                  </button>
                </div>
              </div>
            )}

            {/* TAB CONTENT 2: FILE UPLOAD */}
            {inputTab === 'upload' && (
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOver(false);
                  const file = e.dataTransfer.files?.[0];
                  if (file) processUploadedFile(file);
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition ${
                  isDragOver
                    ? 'border-indigo-600 bg-indigo-50/60 scale-[0.99]'
                    : 'border-slate-300 hover:border-indigo-400 bg-slate-50/50'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".xlsx, .xls, .csv"
                  className="hidden"
                />
                <Upload className="w-10 h-10 text-indigo-600 mx-auto mb-3" />
                <h4 className="text-sm font-bold text-slate-900">
                  {fileName ? `File Terpilih: ${fileName}` : 'Klik atau Tarik File Excel / CSV ke Area Ini'}
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Mendukung format Microsoft Excel (.xlsx, .xls) dan CSV dengan pemetaan kolom otomatis.
                </p>
                <div className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-indigo-600 bg-white border border-indigo-200 px-3 py-1.5 rounded-lg shadow-2xs">
                  <span>Pilih File dari Komputer</span>
                </div>
              </div>
            )}

            {/* TAB CONTENT 3: PASTE TEXT */}
            {inputTab === 'paste' && (
              <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700">
                    Salin (Copy) Baris dari Excel / Google Sheets dan Tempel (Paste) di Bawah:
                  </label>
                  <span className="text-[10px] text-slate-400">
                    Format: NoPeserta [Tab] Nama [Tab] NIP [Tab] Email [Tab] Satker [Tab] Jabatan [Tab] PIN
                  </span>
                </div>

                <textarea
                  rows={5}
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  placeholder={`2026-CAT-001\tAhmad Fauzi\t199503122020121004\tahmad@cat.id\tDinas Kominfo\tPranata Komputer\t728193\n2026-CAT-002\tDewi Sartika\t199607212022032001\tdewi@cat.id\tDinas Pendidikan\tGuru Kelas\t849102`}
                  className="w-full p-3 bg-white border border-slate-300 rounded-lg text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleParsePasteText}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition shadow-xs flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" /> Proses & Muat Data Teks
                  </button>
                </div>
              </div>
            )}

            {/* TAB CONTENT 4: MANUAL ENTRY */}
            {inputTab === 'manual' && (
              <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">
                    Input Baris Peserta Manual:
                  </span>
                  <button
                    type="button"
                    onClick={handleAddManualRow}
                    className="px-3 py-1.5 bg-white border border-slate-200 hover:border-indigo-400 text-indigo-700 rounded-lg text-xs font-bold transition shadow-xs flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Baris Peserta
                  </button>
                </div>

                <div className="space-y-2.5 max-h-60 overflow-y-auto">
                  {manualRows.map((row, idx) => (
                    <div key={idx} className="bg-white border border-slate-200 p-3 rounded-lg flex items-center gap-2 shadow-2xs">
                      <span className="text-xs font-mono font-bold text-slate-400 w-6 text-center">
                        #{idx + 1}
                      </span>
                      <input
                        type="text"
                        placeholder="No Peserta (2026-CAT-001)"
                        value={row.nomorPeserta}
                        onChange={(e) => handleUpdateManualRow(idx, 'nomorPeserta', e.target.value)}
                        className="w-32 px-2 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900 font-mono"
                      />
                      <input
                        type="text"
                        placeholder="Nama Lengkap *"
                        value={row.nama}
                        onChange={(e) => handleUpdateManualRow(idx, 'nama', e.target.value)}
                        className="flex-1 min-w-[140px] px-2 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900 font-bold"
                      />
                      <input
                        type="text"
                        placeholder="NIP / Identitas"
                        value={row.nip}
                        onChange={(e) => handleUpdateManualRow(idx, 'nip', e.target.value)}
                        className="w-36 px-2 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900 font-mono"
                      />
                      <input
                        type="text"
                        placeholder="Unit Kerja / Instansi"
                        value={row.instansi}
                        onChange={(e) => handleUpdateManualRow(idx, 'instansi', e.target.value)}
                        className="w-36 px-2 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900"
                      />
                      <input
                        type="text"
                        placeholder="PIN Akses"
                        value={row.pinAkses}
                        onChange={(e) => handleUpdateManualRow(idx, 'pinAkses', e.target.value)}
                        className="w-20 px-2 py-1.5 bg-white border border-slate-300 rounded text-xs text-slate-900 font-mono font-bold text-center"
                      />
                      {manualRows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveManualRow(idx)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleApplyManualRows}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition shadow-xs flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" /> Terapkan ke Daftar Pratinjau
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* Error notification */}
          {parseError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <div className="flex-1 font-medium">{parseError}</div>
            </div>
          )}

          {/* LIVE PREVIEW & VALIDATION TABLE */}
          {parsedItems.length > 0 && (
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs bg-white space-y-0">
              
              {/* Summary Bar */}
              <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-indigo-600" />
                    <span>Pratinjau Data Siap Injeksi ({parsedItems.length} Peserta)</span>
                  </h4>

                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    {validCount} Valid
                  </span>
                  {invalidCount > 0 && (
                    <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
                      {invalidCount} Galat
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    placeholder="Cari nama, NIP, no peserta..."
                    value={previewFilter}
                    onChange={(e) => setPreviewFilter(e.target.value)}
                    className="px-2.5 py-1 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 w-48 sm:w-60"
                  />
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto max-h-64 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100/70 text-slate-600 uppercase tracking-wider font-semibold border-b border-slate-200 sticky top-0 z-10">
                    <tr>
                      <th className="py-2.5 px-3">No</th>
                      <th className="py-2.5 px-3">No. Peserta</th>
                      <th className="py-2.5 px-3">Nama Lengkap & NIP</th>
                      <th className="py-2.5 px-3">Satker & Formasi Jabatan</th>
                      <th className="py-2.5 px-3">Email Login</th>
                      <th className="py-2.5 px-3 text-center">PIN Akses</th>
                      <th className="py-2.5 px-3 text-center">Status</th>
                      <th className="py-2.5 px-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800 font-medium">
                    {filteredPreviewItems.map((item) => (
                      <tr key={item.rowNumber} className={`hover:bg-slate-50/80 transition ${!item.isValid ? 'bg-rose-50/40' : ''}`}>
                        <td className="py-2 px-3 text-slate-400 font-mono text-[11px]">
                          {item.rowNumber}
                        </td>
                        <td className="py-2 px-3">
                          <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded font-mono font-bold text-[11px]">
                            {item.nomorPeserta}
                          </span>
                        </td>
                        <td className="py-2 px-3">
                          <div className="font-bold text-slate-900">{item.nama}</div>
                          <div className="text-[10px] text-slate-500 font-mono">
                            {item.nip ? `NIP: ${item.nip}` : '-'}
                          </div>
                        </td>
                        <td className="py-2 px-3">
                          <div className="text-slate-800 font-medium">{item.instansi}</div>
                          <div className="text-[10px] text-indigo-600 font-semibold">{item.jabatan}</div>
                        </td>
                        <td className="py-2 px-3 text-slate-600 font-mono text-[11px]">
                          {item.email}
                        </td>
                        <td className="py-2 px-3 text-center">
                          <span className="px-2 py-0.5 bg-amber-50 text-amber-900 border border-amber-200 rounded font-mono font-bold text-xs">
                            {item.pinAkses}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-center">
                          {item.isValid ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Siap
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                              <AlertCircle className="w-3 h-3 text-rose-600" /> {item.error}
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveParsedItem(item.rowNumber)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded transition"
                            title="Hapus baris ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          )}

          {/* INJECTION OPTIONS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            
            {/* Mode Injeksi */}
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
              <label className="block text-xs font-bold text-slate-800 mb-2">
                Metode Penggabungan Peserta Sesi:
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="injectMode"
                    value="append"
                    checked={injectMode === 'append'}
                    onChange={() => setInjectMode('append')}
                    className="text-indigo-600 focus:ring-indigo-500"
                  />
                  <span>Tambahkan ke Daftar Peserta yang Ada (Append)</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="injectMode"
                    value="replace"
                    checked={injectMode === 'replace'}
                    onChange={() => setInjectMode('replace')}
                    className="text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="text-rose-700">Ganti Seluruh Peserta Sesi Ini (Replace)</span>
                </label>
              </div>
            </div>

            {/* Sync User Account */}
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
              <label className="block text-xs font-bold text-slate-800 mb-2">
                Sinkronisasi Akun Login Peserta:
              </label>
              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={syncUserAccounts}
                  onChange={(e) => setSyncUserAccounts(e.target.checked)}
                  className="mt-0.5 rounded text-indigo-600 focus:ring-indigo-500"
                />
                <div>
                  <span className="font-bold text-slate-900 block">
                    Otomatis Buatkan Akun Login Pengguna
                  </span>
                  <span className="text-[11px] text-slate-500 leading-tight block mt-0.5">
                    Peserta langsung dapat login atau disimulasikan menggunakan Email/NIP dan PIN tanpa registrasi ulang.
                  </span>
                </div>
              </label>
            </div>

          </div>

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-600">
            Target Sesi: <strong className="text-slate-900">{targetSesi?.namaSesi || 'Pilih Sesi'}</strong> | Total Siap Injek: <strong className="text-indigo-700">{validCount} Peserta</strong>
          </div>

          <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="px-4 py-2 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded-lg text-xs font-bold transition shadow-xs"
            >
              Batal
            </button>

            <button
              type="button"
              id="btn-confirm-inject-peserta"
              onClick={handleSubmit}
              disabled={isProcessing || validCount === 0 || !selectedSesiId}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-2 shadow-xs transition disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Memproses Injeksi ({validCount})...</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4" />
                  <span>Injek {validCount} Peserta ke Sesi Ujian</span>
                </>
              )}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
