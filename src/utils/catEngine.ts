import { SoalUjian, SesiUjian, SoalDalamUjian, HasilUjian, OpsiJawaban } from '../types/cat';

/**
 * Fisher-Yates algorithm for unbiased array randomization
 */
export function acakArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Mempersiapkan daftar soal untuk sesi peserta tertentu
 * Mengacak soal dan mengacak urutan opsi pilihan jawaban sesuai setting sesi
 */
export function siapkanSoalUjian(
  bankSoal: SoalUjian[],
  sesi: SesiUjian
): SoalDalamUjian[] {
  // Filter soal berdasarkan kategori sesi jika ada
  let pool = bankSoal.filter((s) => sesi.kategori.length === 0 || sesi.kategori.includes(s.kategori));

  if (pool.length === 0) {
    pool = bankSoal;
  }

  // Acak soal jika disetel
  let selected = sesi.acakSoal ? acakArray(pool) : [...pool];

  // Batasi jumlah soal
  const targetJumlah = Math.min(sesi.jumlahSoal || selected.length, selected.length);
  selected = selected.slice(0, targetJumlah);

  // Proses opsi jawaban per soal
  return selected.map((soal, index) => {
    let opsi: OpsiJawaban[] = [...soal.opsiJawaban];
    if (sesi.acakOpsi) {
      // Ingat teks kunci jawaban asli
      const kunciAsliObj = soal.opsiJawaban.find((o) => o.id === soal.jawabanBenar);
      const teksKunci = kunciAsliObj ? kunciAsliObj.teks : '';

      // Acak urutan opsi
      const diacak = acakArray(opsi);
      
      // Re-assign ID A, B, C, D, E
      const huruf = ['A', 'B', 'C', 'D', 'E'];
      opsi = diacak.map((op, i) => ({
        id: huruf[i] || `${i + 1}`,
        teks: op.teks,
        poin: op.poin,
      }));

      // Cari ID baru dari kunci jawaban
      const opsiKunciBaru = opsi.find((op) => op.teks === teksKunci);
      const jawabanBenarBaru = opsiKunciBaru ? opsiKunciBaru.id : soal.jawabanBenar;

      return {
        id: soal.id,
        nomorUrut: index + 1,
        pertanyaan: soal.pertanyaan,
        kategori: soal.kategori,
        opsiJawaban: opsi,
        jawabanBenar: jawabanBenarBaru,
        pembahasan: soal.pembahasan,
      };
    } else {
      return {
        id: soal.id,
        nomorUrut: index + 1,
        pertanyaan: soal.pertanyaan,
        kategori: soal.kategori,
        opsiJawaban: opsi,
        jawabanBenar: soal.jawabanBenar,
        pembahasan: soal.pembahasan,
      };
    }
  });
}

/**
 * Menghitung penilaian ujian secara instan & akurat
 */
export function hitungSkorUjian(
  soalList: SoalDalamUjian[],
  jawabanPeserta: Record<string, string>,
  nilaiAmbangBatas: number
) {
  let jumlahBenar = 0;
  let jumlahSalah = 0;
  let jumlahKosong = 0;
  const skorPerKategori: Record<string, { benar: number; total: number; skor: number }> = {};

  soalList.forEach((soal) => {
    if (!skorPerKategori[soal.kategori]) {
      skorPerKategori[soal.kategori] = { benar: 0, total: 0, skor: 0 };
    }
    skorPerKategori[soal.kategori].total += 1;

    const jwb = jawabanPeserta[soal.id];
    if (!jwb) {
      jumlahKosong += 1;
    } else if (jwb === soal.jawabanBenar) {
      jumlahBenar += 1;
      skorPerKategori[soal.kategori].benar += 1;
    } else {
      jumlahSalah += 1;
    }
  });

  const totalSoal = soalList.length;
  // Skor skala 100
  const persentase = totalSoal > 0 ? Math.round((jumlahBenar / totalSoal) * 100) : 0;
  const skor = persentase;
  const lulus = skor >= nilaiAmbangBatas;

  // Hitung persentase per kategori
  Object.keys(skorPerKategori).forEach((kat) => {
    const k = skorPerKategori[kat];
    k.skor = k.total > 0 ? Math.round((k.benar / k.total) * 100) : 0;
  });

  return {
    skor,
    persentase,
    jumlahBenar,
    jumlahSalah,
    jumlahKosong,
    totalSoal,
    lulus,
    skorPerKategori,
  };
}

/**
 * Format durasi detik ke MM:SS atau HH:MM:SS
 */
export function formatWaktu(totalDetik: number): string {
  if (totalDetik < 0) totalDetik = 0;
  const jam = Math.floor(totalDetik / 3600);
  const menit = Math.floor((totalDetik % 3600) / 60);
  const detik = Math.floor(totalDetik % 60);

  const pad = (n: number) => n.toString().padStart(2, '0');

  if (jam > 0) {
    return `${pad(jam)}:${pad(menit)}:${pad(detik)}`;
  }
  return `${pad(menit)}:${pad(detik)}`;
}

/**
 * Export data hasil ujian ke format CSV yang kompatibel dengan Microsoft Excel / Google Sheets
 */
export function exportHasilToCSV(hasilList: HasilUjian[], namaSesi: string) {
  const headers = [
    'No',
    'Nama Peserta',
    'Email',
    'NIP / NIK',
    'Instansi / Unit Kerja',
    'Nama Sesi',
    'Waktu Mulai',
    'Waktu Selesai',
    'Durasi (Menit)',
    'Total Soal',
    'Benar',
    'Salah',
    'Kosong',
    'Skor Akhir',
    'Ambang Batas',
    'Status Kelulusan',
    'Status Ujian'
  ];

  const rows = hasilList.map((h, idx) => {
    const durasiMenit = h.durasiPengerjaanDetik ? Math.round(h.durasiPengerjaanDetik / 60) : '-';
    const tglMulai = h.waktuMulai ? new Date(h.waktuMulai).toLocaleString('id-ID') : '-';
    const tglSelesai = h.waktuSelesai ? new Date(h.waktuSelesai).toLocaleString('id-ID') : '-';
    
    return [
      idx + 1,
      `"${(h.namaPeserta || '').replace(/"/g, '""')}"`,
      `"${(h.emailPeserta || '').replace(/"/g, '""')}"`,
      `"${(h.nipPeserta || '-').replace(/"/g, '""')}"`,
      `"${(h.instansi || '-').replace(/"/g, '""')}"`,
      `"${(h.namaSesi || namaSesi).replace(/"/g, '""')}"`,
      `"${tglMulai}"`,
      `"${tglSelesai}"`,
      durasiMenit,
      h.totalSoal,
      h.jumlahBenar,
      h.jumlahSalah,
      h.jumlahKosong,
      h.skor,
      h.nilaiAmbangBatas,
      h.lulus ? 'LULUS' : 'TIDAK LULUS',
      h.status.toUpperCase()
    ].join(',');
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const cleanName = namaSesi.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
  link.setAttribute('href', url);
  link.setAttribute('download', `rekap_cat_${cleanName}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Export data peserta sesi ke format CSV / Excel
 */
export function exportPesertaToCSV(pesertaList: any[], namaSesi: string) {
  const headers = [
    'No',
    'Nomor Peserta',
    'Nama Lengkap',
    'NIP / NIK',
    'Email',
    'Instansi / Satker',
    'Jabatan / Formasi',
    'PIN Akses',
    'Sesi Ujian',
    'Status Kehadiran'
  ];

  const rows = pesertaList.map((p, idx) => {
    return [
      idx + 1,
      `"${(p.nomorPeserta || '').replace(/"/g, '""')}"`,
      `"${(p.nama || '').replace(/"/g, '""')}"`,
      `"${(p.nip || '-').replace(/"/g, '""')}"`,
      `"${(p.email || '').replace(/"/g, '""')}"`,
      `"${(p.instansi || '-').replace(/"/g, '""')}"`,
      `"${(p.jabatan || '-').replace(/"/g, '""')}"`,
      `"${(p.pinAkses || '-').replace(/"/g, '""')}"`,
      `"${(p.namaSesi || namaSesi).replace(/"/g, '""')}"`,
      `"${(p.statusKehadiran || 'terdaftar').toUpperCase()}"`
    ].join(',');
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const cleanName = namaSesi.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
  link.setAttribute('href', url);
  link.setAttribute('download', `daftar_peserta_${cleanName}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

