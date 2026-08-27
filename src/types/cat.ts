export type UserRole = 'admin' | 'peserta';

export interface UserProfile {
  id: string;
  nama: string;
  email: string;
  role: UserRole;
  nip?: string;
  instansi?: string;
  nomorPeserta?: string;
  jabatan?: string;
  dibuatPada?: string;
}

export interface OpsiJawaban {
  id: string; // 'A' | 'B' | 'C' | 'D' | 'E'
  teks: string;
  poin?: number;
}

export interface SoalUjian {
  id: string;
  pertanyaan: string;
  kategori: string;
  opsiJawaban: OpsiJawaban[];
  jawabanBenar: string; // 'A' | 'B' | 'C' | 'D' | 'E'
  pembahasan?: string;
  tingkatKesulitan?: 'Mudah' | 'Sedang' | 'Sulit';
  dibuatOleh?: string;
  dibuatPada?: string;
}

export interface PesertaSesi {
  id: string;
  sesiUjianId: string;
  namaSesi?: string;
  nomorPeserta: string;
  nama: string;
  nip?: string;
  email: string;
  instansi?: string;
  jabatan?: string;
  pinAkses?: string;
  statusKehadiran?: 'terdaftar' | 'hadir' | 'selesai' | 'tidak_hadir';
  dibuatPada?: string;
}

export interface SesiUjian {
  id: string;
  namaSesi: string;
  deskripsi?: string;
  kategori: string[]; // List kategori yang diujikan
  durasiMenit: number;
  jumlahSoal: number;
  tanggalMulai: string; // ISO String
  tanggalSelesai: string; // ISO String
  nilaiAmbangBatas: number; // Passing grade (misal: 70)
  acakSoal: boolean;
  acakOpsi: boolean;
  tampilkanHasilLangsung: boolean;
  tampilkanPembahasan: boolean;
  tokenAkses?: string; // Opsional token jika diperlukan
  status: 'draft' | 'aktif' | 'selesai';
  dibuatOleh?: string;
  dibuatPada?: string;
  kuotaPeserta?: number;
  totalPesertaTerdaftar?: number;
}

export interface SoalDalamUjian {
  id: string;
  nomorUrut: number;
  pertanyaan: string;
  kategori: string;
  opsiJawaban: OpsiJawaban[];
  jawabanBenar?: string; // Hanya disimpan untuk penilaian
  pembahasan?: string;
}

export interface HasilUjian {
  id: string;
  sesiUjianId: string;
  namaSesi: string;
  pesertaId: string;
  namaPeserta: string;
  emailPeserta: string;
  nipPeserta?: string;
  instansi?: string;
  nomorPeserta?: string;
  urutanSoal: SoalDalamUjian[];
  jawabanPeserta: Record<string, string>; // { [soalId]: 'A' | 'B' | ... }
  raguRagu: Record<string, boolean>; // { [soalId]: true/false }
  waktuMulai: string; // ISO String
  batasWaktu: string; // ISO String
  waktuSelesai?: string; // ISO String
  durasiPengerjaanDetik?: number;
  skor: number;
  totalSoal: number;
  jumlahBenar: number;
  jumlahSalah: number;
  jumlahKosong: number;
  persentase: number;
  nilaiAmbangBatas: number;
  lulus: boolean;
  status: 'berlangsung' | 'selesai' | 'timeout';
  terakhirDisimpan?: string;
  skorPerKategori?: Record<string, { benar: number; total: number; skor: number }>;
}

export interface StatistikSesi {
  totalPeserta: number;
  sudahSelesai: number;
  sedangMengerjakan: number;
  belumMengerjakan: number;
  rataRataSkor: number;
  skorTertinggi: number;
  skorTerendah: number;
  jumlahLulus: number;
  jumlahGagal: number;
  persentaseKelulusan: number;
  soalTersulit: Array<{
    soalId: string;
    pertanyaan: string;
    kategori: string;
    jumlahSalah: number;
    persentaseSalah: number;
  }>;
}
