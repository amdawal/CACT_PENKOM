import { SoalUjian, SesiUjian } from '../types/cat';

export const KATEGORI_LIST = [
  'Tes Wawasan Kebangsaan (TWK)',
  'Tes Intelegensi Umum (TIU)',
  'Tes Karakteristik Pribadi (TKP)',
  'Kompetensi Teknis & Manajemen ASN',
  'Literasi Digital & Tata Kelola SPBE',
];

export const DEFAULT_SOAL_LIST: Omit<SoalUjian, 'id' | 'dibuatOleh' | 'dibuatPada'>[] = [
  {
    pertanyaan: 'Sila dalam Pancasila yang menjadi landasan utama prinsip musyawarah untuk mencapai mufakat dalam pengambilan keputusan publik di instansi pemerintahan adalah...',
    kategori: 'Tes Wawasan Kebangsaan (TWK)',
    opsiJawaban: [
      { id: 'A', teks: 'Sila Pertama: Ketuhanan Yang Maha Esa' },
      { id: 'B', teks: 'Sila Kedua: Kemanusiaan yang Adil dan Beradab' },
      { id: 'C', teks: 'Sila Ketiga: Persatuan Indonesia' },
      { id: 'D', teks: 'Sila Keempat: Kerakyatan yang Dipimpin oleh Hikmat Kebijaksanaan dalam Permusyawaratan/Perwakilan' },
      { id: 'E', teks: 'Sila Kelima: Keadilan Sosial bagi Seluruh Rakyat Indonesia' },
    ],
    jawabanBenar: 'D',
    tingkatKesulitan: 'Mudah',
    pembahasan: 'Sila Keempat menekankan nilai musyawarah, hikmat kebijaksanaan, dan perwakilan dalam tata kelola kenegaraan dan pemerintahan.',
  },
  {
    pertanyaan: 'Berdasarkan UUD NRI Tahun 1945 Pasal 1 ayat (3), Indonesia adalah negara hukum (rechtsstaat). Konsekuensi utama dari prinsip tersebut bagi seluruh aparatur sipil negara adalah...',
    kategori: 'Tes Wawasan Kebangsaan (TWK)',
    opsiJawaban: [
      { id: 'A', teks: 'Kekuasaan pemerintah tidak dibatasi oleh ketentuan perundang-undangan' },
      { id: 'B', teks: 'Setiap tindakan dan kebijakan administratif harus berlandaskan peraturan perundang-undangan yang sah' },
      { id: 'C', teks: 'Aparatur negara memiliki kekebalan hukum penuh dalam melaksanakan diskresi' },
      { id: 'D', teks: 'Lembaga yudikatif berada di bawah kendali langsung pimpinan eksekutif' },
      { id: 'E', teks: 'Kebijakan pimpinan mengesampingkan norma hukum positif yang berlaku' },
    ],
    jawabanBenar: 'B',
    tingkatKesulitan: 'Sedang',
    pembahasan: 'Ciri pokok negara hukum adalah asas legalitas (legality principle), di mana setiap wewenang dan tindakan pejabat publik wajib memiliki dasar hukum yang jelas.',
  },
  {
    pertanyaan: 'Pernyataan yang paling tepat mengenai kedudukan Pembukaan UUD NRI 1945 terhadap pasal-pasal UUD 1945 adalah...',
    kategori: 'Tes Wawasan Kebangsaan (TWK)',
    opsiJawaban: [
      { id: 'A', teks: 'Pembukaan UUD 1945 berkedudukan setara dengan pasal-pasal dan dapat diamandemen oleh MPR' },
      { id: 'B', teks: 'Pembukaan UUD 1945 memuat pokok kaidah fundamental negara (Staatsfundamentalnorm) yang tidak dapat diubah' },
      { id: 'C', teks: 'Pembukaan UUD 1945 hanyalah bagian deklaratif tanpa daya ikat hukum yang mengikat' },
      { id: 'D', teks: 'Pasal-pasal UUD 1945 berkedudukan lebih tinggi daripada alinea Pembukaan' },
      { id: 'E', teks: 'Pembukaan UUD 1945 dapat disesuaikan sewaktu-waktu sesuai pergantian kepala negara' },
    ],
    jawabanBenar: 'B',
    tingkatKesulitan: 'Sedang',
    pembahasan: 'Pembukaan UUD 1945 mengandung cita-cita luhur dan pokok kaidah negara fundamental (Staatsfundamentalnorm) yang menjadi dasar berdirinya NKRI.',
  },
  {
    pertanyaan: 'Jika semua pegawai teladan memiliki disiplin waktu yang tinggi, dan sebagian pegawai di Divisi Pelayanan adalah pegawai teladan, maka kesimpulan logis yang tidak terbantahkan adalah...',
    kategori: 'Tes Intelegensi Umum (TIU)',
    opsiJawaban: [
      { id: 'A', teks: 'Semua pegawai di Divisi Pelayanan memiliki disiplin waktu yang tinggi' },
      { id: 'B', teks: 'Sebagian pegawai di Divisi Pelayanan memiliki disiplin waktu yang tinggi' },
      { id: 'C', teks: 'Tidak ada pegawai di Divisi Pelayanan yang terlambat hadir' },
      { id: 'D', teks: 'Pegawai yang disiplin waktu hanya ada di Divisi Pelayanan' },
      { id: 'E', teks: 'Semua pegawai teladan ditempatkan di Divisi Pelayanan' },
    ],
    jawabanBenar: 'B',
    tingkatKesulitan: 'Sedang',
    pembahasan: 'Premis 1: Semua pegawai teladan -> disiplin tinggi. Premis 2: Sebagian pegawai Divisi Pelayanan = pegawai teladan. Kesimpulan: Sebagian pegawai Divisi Pelayanan memiliki disiplin waktu tinggi.',
  },
  {
    pertanyaan: 'Sebuah tim kerja instansi terdiri dari 6 staf. Rata-rata waktu penyelesaian sebuah berkas perizinan adalah 45 menit. Jika pimpinan menginginkan berkas tersebut selesai dalam 15 menit dengan beban kerja yang sama, berapa total staf yang harus ditugaskan dengan kecepatan kerja yang konstan?',
    kategori: 'Tes Intelegensi Umum (TIU)',
    opsiJawaban: [
      { id: 'A', teks: '12 orang' },
      { id: 'B', teks: '15 orang' },
      { id: 'C', teks: '18 orang' },
      { id: 'D', teks: '20 orang' },
      { id: 'E', teks: '24 orang' },
    ],
    jawabanBenar: 'C',
    tingkatKesulitan: 'Sedang',
    pembahasan: 'Perbandingan berbalik nilai: (6 orang * 45 menit) / 15 menit = 270 / 15 = 18 orang staf.',
  },
  {
    pertanyaan: 'SINERGI : KOLABORASI = ... : ...',
    kategori: 'Tes Intelegensi Umum (TIU)',
    opsiJawaban: [
      { id: 'A', teks: 'KOMPETISI : PERSETUJUAN' },
      { id: 'B', teks: 'INTEGRITAS : KEJUJURAN' },
      { id: 'C', teks: 'INOVASI : STAGNASI' },
      { id: 'D', teks: 'AKUNTABILITAS : RAHASIA' },
      { id: 'E', teks: 'EFISIENSI : PEMBOROSAN' },
    ],
    jawabanBenar: 'B',
    tingkatKesulitan: 'Mudah',
    pembahasan: 'Hubungan sinonim kata: Sinergi bermakna sepadan dengan Kolaborasi; Integritas sepadan dengan Kejujuran.',
  },
  {
    pertanyaan: 'Ketika Anda sedang menyelesaikan laporan akhir tahun yang mendesak, seorang rekan satu tim meminta bantuan Anda untuk memperbaiki sistem jaringan komputernya yang bermasalah. Sikap profesional yang paling tepat adalah...',
    kategori: 'Tes Karakteristik Pribadi (TKP)',
    opsiJawaban: [
      { id: 'A', teks: 'Langsung menghentikan pekerjaan sendiri dan membantunya sampai tuntas' },
      { id: 'B', teks: 'Menolaknya dengan tegas karena pekerjaan Anda jauh lebih penting dan deadline ketat' },
      { id: 'C', teks: 'Menjelaskan batas waktu laporan Anda secara santun, memberikan solusi awal atau mengarahkan ke bagian Helpdesk IT, lalu siap membantu setelah tugas utama selesai' },
      { id: 'D', teks: 'Meminta rekan lain untuk mengerjakan laporan Anda agar Anda bisa membantu rekan tersebut' },
      { id: 'E', teks: 'Mengabaikan permintaannya pura-pura tidak mendengar' },
    ],
    jawabanBenar: 'C',
    tingkatKesulitan: 'Sedang',
    pembahasan: 'Menunjukkan manajemen prioritas yang matang, empati sosial yang beradab, serta kemampuan problem-solving kolaboratif tanpa mengorbankan tanggung jawab utama.',
  },
  {
    pertanyaan: 'Dalam implementasi Sistem Pemerintahan Berbasis Elektronik (SPBE) di instansi, prinsip utama yang harus diutamakan dalam pengelolaan data dan informasi publik adalah...',
    kategori: 'Literasi Digital & Tata Kelola SPBE',
    opsiJawaban: [
      { id: 'A', teks: 'Kerahasiaan mutlak sehingga tidak ada data yang boleh dibagikan antar instansi' },
      { id: 'B', teks: 'Interoperabilitas data, keamanan siber, dan keterpaduan layanan publik' },
      { id: 'C', teks: 'Pengadaan perangkat keras terbaru setiap pergantian anggaran' },
      { id: 'D', teks: 'Penyimpanan seluruh data secara manual untuk mengantisipasi gangguan listrik' },
      { id: 'E', teks: 'Pembuatan aplikasi mandiri oleh setiap unit kerja tanpa standar terpusat' },
    ],
    jawabanBenar: 'B',
    tingkatKesulitan: 'Sedang',
    pembahasan: 'Berdasarkan Perpres No. 95/2018 tentang SPBE, keterpaduan data melalui interoperabilitas dan keamanan informasi merupakan pilar utama layanan publik terintegrasi.',
  },
  {
    pertanyaan: 'Nilai dasar ASN "BerAKHLAK" yang menekankan komitmen memberikan pelayanan prima demi kepuasan masyarakat adalah akronim dari...',
    kategori: 'Kompetensi Teknis & Manajemen ASN',
    opsiJawaban: [
      { id: 'A', teks: 'Berorientasi Pelayanan' },
      { id: 'B', teks: 'Akuntabel' },
      { id: 'C', teks: 'Kompeten' },
      { id: 'D', teks: 'Harmonis' },
      { id: 'E', teks: 'Loyal' },
    ],
    jawabanBenar: 'A',
    tingkatKesulitan: 'Mudah',
    pembahasan: 'BerAKHLAK: Berorientasi Pelayanan, Akuntabel, Kompeten, Harmonis, Loyal, Adaptif, Kolaboratif.',
  },
  {
    pertanyaan: 'Apabila atasan langsung memberikan arahan yang Anda ketahui berpotensi melanggar prosedur operasional standar (SOP) pengadaan barang dan jasa, tindakan yang paling berintegritas adalah...',
    kategori: 'Kompetensi Teknis & Manajemen ASN',
    opsiJawaban: [
      { id: 'A', teks: 'Segera menyebarkannya ke media sosial agar mendapat perhatian publik' },
      { id: 'B', teks: 'Melaksanakan arahan tersebut tanpa banyak bertanya karena loyalitas buta' },
      { id: 'C', teks: 'Menyampaikan pertimbangan risiko dan regulasi SOP yang berlaku secara santun dan tertulis kepada atasan sebagai bahan pertimbangan' },
      { id: 'D', teks: 'Mengundurkan diri dari kepanitiaan tanpa memberi penjelasan apapun' },
      { id: 'E', teks: 'Melaporkan langsung ke pihak kepolisian tanpa klarifikasi internal' },
    ],
    jawabanBenar: 'C',
    tingkatKesulitan: 'Sedang',
    pembahasan: 'Seorang aparatur wajib memegang prinsip akuntabilitas dan kepatuhan hukum dengan memberikan masukan konstruktif berlandaskan regulasi resmi.',
  },
  {
    pertanyaan: 'Manakah penulisan kata baku dalam bahasa Indonesia sesuai KBBI yang tepat untuk penggunaan dalam naskah dinas resmi?',
    kategori: 'Tes Intelegensi Umum (TIU)',
    opsiJawaban: [
      { id: 'A', teks: 'Kwalitas, Ijin, Nomer' },
      { id: 'B', teks: 'Kualitas, Izin, Nomor' },
      { id: 'C', teks: 'Kwalitas, Izin, Nomer' },
      { id: 'D', teks: 'Kualitas, Ijin, Nomor' },
      { id: 'E', teks: 'Kwalitet, Ijin, No' },
    ],
    jawabanBenar: 'B',
    tingkatKesulitan: 'Mudah',
    pembahasan: 'Kata baku yang tepat menurut KBBI adalah Kualitas (bukan kwalitas), Izin (bukan ijin), dan Nomor (bukan nomer).',
  },
  {
    pertanyaan: 'Bhinneka Tunggal Ika pertama kali ditemukan dalam kitab Sutasoma karangan Mpu Tantular pada masa kerajaan...',
    kategori: 'Tes Wawasan Kebangsaan (TWK)',
    opsiJawaban: [
      { id: 'A', teks: 'Sriwijaya' },
      { id: 'B', teks: 'Kutai Martadipura' },
      { id: 'C', teks: 'Majapahit' },
      { id: 'D', teks: 'Mataram Kuno' },
      { id: 'E', teks: 'Tarumanegara' },
    ],
    jawabanBenar: 'C',
    tingkatKesulitan: 'Mudah',
    pembahasan: 'Frasa Bhinneka Tunggal Ika tertulis dalam Kakawin Sutasoma karya Mpu Tantular pada zaman kejayaan Kerajaan Majapahit (abad ke-14 Masehi).',
  }
];

export const SPBE_DIGITAL_SOAL_LIST: Omit<SoalUjian, 'id' | 'dibuatOleh' | 'dibuatPada'>[] = [
  {
    pertanyaan: 'Dalam arsitektur SPBE nasional, penghubung layanan pemerintah (Government Service Bus/API Gateway) bertujuan utama untuk...',
    kategori: 'Literasi Digital & Tata Kelola SPBE',
    opsiJawaban: [
      { id: 'A', teks: 'Menggantikan seluruh database lokal dengan satu database raksasa' },
      { id: 'B', teks: 'Memfasilitasi pertukaran dan integrasi data antar aplikasi instansi secara aman dan terstandar' },
      { id: 'C', teks: 'Membatasi akses internet hanya untuk level pimpinan' },
      { id: 'D', teks: 'Menghapus penggunaan enkripsi data demi mempercepat unduhan' },
      { id: 'E', teks: 'Mewajibkan setiap dinas membeli server fisik baru' },
    ],
    jawabanBenar: 'B',
    tingkatKesulitan: 'Sedang',
    pembahasan: 'Service Bus / API Gateway berfungsi sebagai jembatan interoperabilitas data antar instansi pemerintah tanpa merusak sistem database masing-masing.',
  },
  {
    pertanyaan: 'Prinsip "Satu Data Indonesia" (SDI) sesuai Perpres No. 39 Tahun 2019 mensyaratkan setiap data yang diproduksi oleh produsen data instansi harus memenuhi kaidah berikut, KECUALI...',
    kategori: 'Literasi Digital & Tata Kelola SPBE',
    opsiJawaban: [
      { id: 'A', teks: 'Memenuhi Standar Data' },
      { id: 'B', teks: 'Memiliki Metadata yang baku' },
      { id: 'C', teks: 'Memenuhi kaidah Interoperabilitas Data' },
      { id: 'D', teks: 'Menggunakan Kode Referensi dan/atau Data Induk' },
      { id: 'E', teks: 'Bersifat eksklusif dan dikunci dengan lisensi berbayar antar kementerian' },
    ],
    jawabanBenar: 'E',
    tingkatKesulitan: 'Mudah',
    pembahasan: 'Prinsip SDI adalah keterbukaan, standarisasi data, metadata, interoperabilitas, dan penggunaan data induk/kode referensi bersama.',
  },
  {
    pertanyaan: 'Ancaman keamanan siber berupa pesan email palsu yang menyerupai surat dinas resmi atasan untuk mencuri kata sandi akun kepegawaian disebut sebagai...',
    kategori: 'Literasi Digital & Tata Kelola SPBE',
    opsiJawaban: [
      { id: 'A', teks: 'DDoS Attack' },
      { id: 'B', teks: 'Phishing / Spear-Phishing' },
      { id: 'C', teks: 'SQL Injection' },
      { id: 'D', teks: 'Ransomware Cryptography' },
      { id: 'E', teks: 'Brute Force Decryption' },
    ],
    jawabanBenar: 'B',
    tingkatKesulitan: 'Mudah',
    pembahasan: 'Phishing adalah rekayasa sosial (social engineering) melalui komunikasi palsu untuk memancing target menyerahkan kredensial rahasia.',
  },
  {
    pertanyaan: 'Kelebihan utama penerapan Tanda Tangan Elektronik (TTE) Tersertifikasi dari Balai Sertifikasi Elektronik (BSrE BSSN) pada naskah dinas adalah...',
    kategori: 'Literasi Digital & Tata Kelola SPBE',
    opsiJawaban: [
      { id: 'A', teks: 'Hanya mengubah gambar tanda tangan basah menjadi format JPG/PNG' },
      { id: 'B', teks: 'Menjamin keaslian penandatangan (otentisitas), keutuhan isi dokumen (integritas), dan anti-penyangkalan (nir-sangkalan)' },
      { id: 'C', teks: 'Membuat dokumen tidak dapat dibuka sama sekali oleh publik' },
      { id: 'D', teks: 'Mengharuskan dokumen dicetak di atas kertas segel' },
      { id: 'E', teks: 'Dapat dipalsukan dengan mudah menggunakan aplikasi editor gambar' },
    ],
    jawabanBenar: 'B',
    tingkatKesulitan: 'Sedang',
    pembahasan: 'TTE tersertifikasi menggunakan kriptografi kunci publik yang menjamin otentisitas, integritas dokumen, dan nir-sangkalan berkekuatan hukum kuat.',
  },
  {
    pertanyaan: 'Domain tata kelola SPBE mencakup aspek kebijakan internal, perencanaan strategis, dan...',
    kategori: 'Literasi Digital & Tata Kelola SPBE',
    opsiJawaban: [
      { id: 'A', teks: 'Kelembagaan, audit TIK, serta manajemen risiko & keamanan SPBE' },
      { id: 'B', teks: 'Pengadaan barang tanpa pelelangan umum' },
      { id: 'C', teks: 'Penjualan aset TIK bekas instansi ke swasta' },
      { id: 'D', teks: 'Perekrutan tenaga honorer IT tanpa uji kompetensi' },
      { id: 'E', teks: 'Pemberian akses root server kepada semua staf kantor' },
    ],
    jawabanBenar: 'A',
    tingkatKesulitan: 'Sedang',
    pembahasan: 'Sesuai PermenPAN-RB No. 59/2020 tentang Pemantauan dan Evaluasi SPBE, domain tata kelola mencakup kelembagaan, proses bisnis, audit TIK, dan manajemen SPBE.',
  }
];

export const INTEGRITAS_MANAJEMEN_SOAL_LIST: Omit<SoalUjian, 'id' | 'dibuatOleh' | 'dibuatPada'>[] = [
  {
    pertanyaan: 'Seorang vendor pemenang lelang mengirimkan parsel mewah berisi barang elektronik mahal ke kediaman pribadi Anda saat hari raya keagamaan. Tindakan yang paling sesuai dengan kode etik integritas ASN adalah...',
    kategori: 'Kompetensi Teknis & Manajemen ASN',
    opsiJawaban: [
      { id: 'A', teks: 'Menerimanya karena dikirim langsung ke rumah dan menganggapnya sebagai rezeki pribadi' },
      { id: 'B', teks: 'Membagikan isi parsel kepada seluruh staf di kantor tanpa membuat laporan' },
      { id: 'C', teks: 'Menolak secara sopan atau segera melaporkannya ke Unit Pengendalian Gratifikasi (UPG) / KPK dalam batas waktu 30 hari kerja' },
      { id: 'D', teks: 'Meminta vendor mengganti parsel dengan uang tunai transfer rekening pribadi' },
      { id: 'E', teks: 'Menyimpan barang tersebut di gudang kantor diam-diam' },
    ],
    jawabanBenar: 'C',
    tingkatKesulitan: 'Mudah',
    pembahasan: 'Penerimaan hadiah dari pihak ketiga yang memiliki relasi jabatan adalah gratifikasi yang wajib ditolak atau dilaporkan ke UPG/KPK maksimal 30 hari kerja.',
  },
  {
    pertanyaan: 'Penerapan Sistem Merit dalam manajemen ASN sebagaimana diamanatkan UU No. 20 Tahun 2023 tentang Aparatur Sipil Negara berlandaskan pada...',
    kategori: 'Kompetensi Teknis & Manajemen ASN',
    opsiJawaban: [
      { id: 'A', teks: 'Senioritas usia dan kedekatan personal dengan pejabat pembina kepegawaian' },
      { id: 'B', teks: 'Kualifikasi, kompetensi, dan kinerja secara adil dan wajar tanpa diskriminasi' },
      { id: 'C', teks: 'Afiliasi partai politik dan kontribusi finansial kampanye' },
      { id: 'D', teks: 'Asal daerah dan suku keluarga pejabat' },
      { id: 'E', teks: 'Rekomendasi dari organisasi non-pemerintah' },
    ],
    jawabanBenar: 'B',
    tingkatKesulitan: 'Mudah',
    pembahasan: 'Sistem merit didefinisikan sebagai kebijakan dan manajemen ASN yang berdasarkan kualifikasi, kompetensi, dan kinerja secara adil dan wajar.',
  },
  {
    pertanyaan: 'Ketika menghadapi perubahan regulasi mendadak yang menuntut transformasi proses kerja manual ke sistem daring, respon Anda sebagai pegawai adalah...',
    kategori: 'Tes Karakteristik Pribadi (TKP)',
    opsiJawaban: [
      { id: 'A', teks: 'Mengeluh kepada rekan kerja karena merasa beban kerja bertambah' },
      { id: 'B', teks: 'Menunggu sampai ada sanksi teguran sebelum mulai mempelajari sistem baru' },
      { id: 'C', teks: 'Cepat menyesuaikan diri (Adaptif), mempelajari panduan sistem secara proaktif, dan membantu rekan kerja lain yang mengalami kesulitan' },
      { id: 'D', teks: 'Tetap menggunakan cara lama dan menyerahkan urusan aplikasi ke staf termuda' },
      { id: 'E', teks: 'Meminta mutasi ke divisi yang belum menerapkan sistem daring' },
    ],
    jawabanBenar: 'C',
    tingkatKesulitan: 'Sedang',
    pembahasan: 'Mencerminkan core value ASN BerAKHLAK pilar "Adaptif" yaitu cepat menyesuaikan diri menghadapi perubahan dan terus berinovasi.',
  },
  {
    pertanyaan: 'Dalam sebuah rapat koordinasi antar-instansi, terjadi perbedaan pandangan tajam terkait pembagian kewenangan program percepatan penurunan kemiskinan. Sebagai fasilitator, langkah terbaik Anda adalah...',
    kategori: 'Tes Karakteristik Pribadi (TKP)',
    opsiJawaban: [
      { id: 'A', teks: 'Memaksakan kehendak instansi sendiri karena merasa memiliki anggaran terbesar' },
      { id: 'B', teks: 'Menunda rapat tanpa batas waktu yang jelas dan membiarkan konflik berlarut' },
      { id: 'C', teks: 'Mengarahkan fokus diskusi kembali ke tujuan bersama (Kolaboratif), memetakan irisan tupoksi secara objektif, dan menyusun matriks sinergi win-win solution' },
      { id: 'D', teks: 'Membiarkan pihak yang paling vokal mengambil alih seluruh kendali rapat' },
      { id: 'E', teks: 'Memutuskan sepihak dengan sistem voting kilat tanpa mendengar masukan pihak minoritas' },
    ],
    jawabanBenar: 'C',
    tingkatKesulitan: 'Sedang',
    pembahasan: 'Mencerminkan nilai "Kolaboratif" dan kepemimpinan problem-solving yang mengutamakan kepentingan nasional dan koordinasi lintas sektor.',
  },
  {
    pertanyaan: 'Asas penyelenggaraan pelayanan publik menurut UU No. 25 Tahun 2009 yang menyatakan bahwa pelayanan publik harus dapat dipertanggungjawabkan sesuai ketentuan perundang-undangan disebut asas...',
    kategori: 'Kompetensi Teknis & Manajemen ASN',
    opsiJawaban: [
      { id: 'A', teks: 'Kepastian Hukum' },
      { id: 'B', teks: 'Akuntabilitas' },
      { id: 'C', teks: 'Keterbukaan' },
      { id: 'D', teks: 'Partisipatif' },
      { id: 'E', teks: 'Keseimbangan Hak dan Kewajiban' },
    ],
    jawabanBenar: 'B',
    tingkatKesulitan: 'Mudah',
    pembahasan: 'Asas akuntabilitas dalam pelayanan publik menjamin setiap proses dan output pelayanan dapat dipertanggungjawabkan kepada masyarakat.',
  }
];

export interface PresetPackage {
  id: string;
  nama: string;
  badge: string;
  deskripsi: string;
  kategoriUtama: string[];
  soalList: Omit<SoalUjian, 'id' | 'dibuatOleh' | 'dibuatPada'>[];
  sesiDefault?: Omit<SesiUjian, 'id' | 'dibuatOleh' | 'dibuatPada'>;
}

export const DEFAULT_SESI: Omit<SesiUjian, 'id' | 'dibuatOleh' | 'dibuatPada'> = {
  namaSesi: 'Simulasi CAT Ujian Kompetensi Internal Pegawai 2026',
  deskripsi: 'Uji kompetensi terstandar untuk evaluasi berkala pegawai instansi meliputi wawasan kebangsaan, penalaran analitis, dan integritas kerja.',
  kategori: [
    'Tes Wawasan Kebangsaan (TWK)',
    'Tes Intelegensi Umum (TIU)',
    'Tes Karakteristik Pribadi (TKP)',
    'Kompetensi Teknis & Manajemen ASN',
    'Literasi Digital & Tata Kelola SPBE'
  ],
  durasiMenit: 30,
  jumlahSoal: 10,
  tanggalMulai: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
  tanggalSelesai: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
  nilaiAmbangBatas: 65,
  acakSoal: true,
  acakOpsi: true,
  tampilkanHasilLangsung: true,
  tampilkanPembahasan: true,
  tokenAkses: 'CAT2026',
  status: 'aktif',
};

export const PAKET_PRESET_LIST: PresetPackage[] = [
  {
    id: 'paket-skd-standar',
    nama: 'Paket Standar SKD CPNS / ASN (TWK, TIU, TKP)',
    badge: '12 Butir Soal • SKD Core',
    deskripsi: 'Paket butir soal standar sesuai kisi-kisi resmi BKN mencakup Wawasan Kebangsaan, Intelegensi Logika/Numerik, dan Karakteristik Pribadi.',
    kategoriUtama: [
      'Tes Wawasan Kebangsaan (TWK)',
      'Tes Intelegensi Umum (TIU)',
      'Tes Karakteristik Pribadi (TKP)',
      'Kompetensi Teknis & Manajemen ASN',
      'Literasi Digital & Tata Kelola SPBE'
    ],
    soalList: DEFAULT_SOAL_LIST,
    sesiDefault: DEFAULT_SESI,
  },
  {
    id: 'paket-spbe-digital',
    nama: 'Paket Literasi Digital & Tata Kelola SPBE',
    badge: '5 Butir Soal • SPBE & Cyber',
    deskripsi: 'Fokus pada arsitektur SPBE nasional, keamanan informasi siber, sertifikat TTE BSrE, dan prinsip Satu Data Indonesia (SDI).',
    kategoriUtama: ['Literasi Digital & Tata Kelola SPBE'],
    soalList: SPBE_DIGITAL_SOAL_LIST,
    sesiDefault: {
      namaSesi: 'Uji Kompetensi Literasi Digital & SPBE ASN 2026',
      deskripsi: 'Asesmen kesiapan transformasi digital dan pemahaman tata kelola SPBE instansi.',
      kategori: ['Literasi Digital & Tata Kelola SPBE'],
      durasiMenit: 20,
      jumlahSoal: 5,
      tanggalMulai: new Date().toISOString(),
      tanggalSelesai: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
      nilaiAmbangBatas: 70,
      acakSoal: true,
      acakOpsi: true,
      tampilkanHasilLangsung: true,
      tampilkanPembahasan: true,
      tokenAkses: 'SPBE2026',
      status: 'aktif',
    }
  },
  {
    id: 'paket-integritas-manajemen',
    nama: 'Paket Manajemen ASN & Core Values BerAKHLAK',
    badge: '5 Butir Soal • Integritas & Etika',
    deskripsi: 'Studi kasus dilema etika, pengendalian gratifikasi, sistem merit, kepemimpinan kolaboratif, dan nilai BerAKHLAK.',
    kategoriUtama: ['Kompetensi Teknis & Manajemen ASN', 'Tes Karakteristik Pribadi (TKP)'],
    soalList: INTEGRITAS_MANAJEMEN_SOAL_LIST,
    sesiDefault: {
      namaSesi: 'Asesmen Integritas & Core Values BerAKHLAK Pegawai',
      deskripsi: 'Evaluasi berkala kepatuhan kode etik dan implementasi nilai BerAKHLAK di lingkungan kerja.',
      kategori: ['Kompetensi Teknis & Manajemen ASN', 'Tes Karakteristik Pribadi (TKP)'],
      durasiMenit: 20,
      jumlahSoal: 5,
      tanggalMulai: new Date().toISOString(),
      tanggalSelesai: new Date(Date.now() + 14 * 24 * 3600 * 1000).toISOString(),
      nilaiAmbangBatas: 75,
      acakSoal: true,
      acakOpsi: true,
      tampilkanHasilLangsung: true,
      tampilkanPembahasan: true,
      tokenAkses: 'AKHLAK26',
      status: 'aktif',
    }
  },
  {
    id: 'paket-mega-komprehensif',
    nama: 'Paket Mega Asesmen Lengkap Instansi (All-in-One)',
    badge: '22 Butir Soal • Gabungan Semua Domain',
    deskripsi: 'Koleksi komprehensif menggabungkan SKD TWK, TIU, TKP, Manajemen ASN, dan Tata Kelola Digital SPBE.',
    kategoriUtama: [
      'Tes Wawasan Kebangsaan (TWK)',
      'Tes Intelegensi Umum (TIU)',
      'Tes Karakteristik Pribadi (TKP)',
      'Kompetensi Teknis & Manajemen ASN',
      'Literasi Digital & Tata Kelola SPBE'
    ],
    soalList: [
      ...DEFAULT_SOAL_LIST,
      ...SPBE_DIGITAL_SOAL_LIST,
      ...INTEGRITAS_MANAJEMEN_SOAL_LIST,
    ],
    sesiDefault: {
      namaSesi: 'Simulasi Akbar CAT Ujian Dinas & Penyesuaian Ijazah 2026',
      deskripsi: 'Ujian komprehensif gabungan seluruh materi kompetensi dasar dan teknis instansi.',
      kategori: [
        'Tes Wawasan Kebangsaan (TWK)',
        'Tes Intelegensi Umum (TIU)',
        'Tes Karakteristik Pribadi (TKP)',
        'Kompetensi Teknis & Manajemen ASN',
        'Literasi Digital & Tata Kelola SPBE'
      ],
      durasiMenit: 45,
      jumlahSoal: 15,
      tanggalMulai: new Date().toISOString(),
      tanggalSelesai: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
      nilaiAmbangBatas: 65,
      acakSoal: true,
      acakOpsi: true,
      tampilkanHasilLangsung: true,
      tampilkanPembahasan: true,
      tokenAkses: 'AKBAR2026',
      status: 'aktif',
    }
  }
];

