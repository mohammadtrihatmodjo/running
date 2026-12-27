import { LocationId, Question, SubjectId } from '../types/game';

export const SUBJECT_OPTIONS: {
  id: SubjectId;
  label: string;
  topic: string;
  icon: string;
  color: string;
}[] = [
  {
    id: 'all',
    label: 'Semua Materi',
    topic: 'Campuran 5 Mapel',
    icon: '🎯',
    color: '#0284C7',
  },
  {
    id: 'bahasa_indonesia',
    label: 'Bahasa Indonesia',
    topic: 'Kalimat Tanya',
    icon: '❓',
    color: '#2563EB',
  },
  {
    id: 'matematika',
    label: 'Matematika',
    topic: 'Tambah & Kurang',
    icon: '🧮',
    color: '#059669',
  },
  {
    id: 'ipa',
    label: 'IPA',
    topic: 'Makhluk Hidup',
    icon: '🌿',
    color: '#16A34A',
  },
  {
    id: 'ips',
    label: 'IPS',
    topic: 'Interaksi Sosial',
    icon: '🤝',
    color: '#D97706',
  },
  {
    id: 'pancasila',
    label: 'Pendidikan Pancasila',
    topic: 'Nilai & Simbol',
    icon: '🦅',
    color: '#DC2626',
  },
];

export const LOCATION_OPTIONS: {
  id: LocationId;
  label: string;
  desc: string;
  emoji: string;
}[] = [
  { id: 'track', label: 'Track Lari', desc: 'Stadion atletik lintasan merah cerah', emoji: '🏟️' },
  { id: 'city', label: 'Jalan Raya', desc: 'Aspal kota, jembatan layang & gedung tinggi', emoji: '🛣️' },
  { id: 'beach', label: 'Pinggir Pantai', desc: 'Pasir emas, pohon kelapa & ombak biru', emoji: '🏖️' },
  { id: 'forest', label: 'Track Hutan', desc: 'Jalur tanah, pagar kayu, batang kayu & batu', emoji: '🌲' },
];

export const QUESTION_BANK: Question[] = [
  // =========================================================
  // BAHASA INDONESIA — Kalimat Tanya (12 Soal: 4 Mudah, 4 Menengah, 4 Fokus)
  // =========================================================
  {
    id: 'bi_01',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 1,
    visualEmoji: '👤❓',
    prompt: 'Kata tanya untuk menanyakan nama orang adalah ...',
    options: ['Siapa', 'Di mana', 'Kapan', 'Berapa'],
    correctIndex: 0,
    visualExplanation: 'Siapa dipakai untuk menanyakan orang.',
  },
  {
    id: 'bi_02',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 1,
    visualEmoji: '🏫📍',
    prompt: '"... kamu membeli buku tulis?" Kata tanya tempat yang tepat adalah ...',
    options: ['Mengapa', 'Di mana', 'Siapa', 'Kapan'],
    correctIndex: 1,
    visualExplanation: 'Di mana dipakai untuk menanyakan tempat atau lokasi.',
  },
  {
    id: 'bi_03',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 1,
    visualEmoji: '⏰📅',
    prompt: 'Untuk menanyakan waktu kejadian, kita memakai kata tanya ...',
    options: ['Apa', 'Siapa', 'Kapan', 'Mengapa'],
    correctIndex: 2,
    visualExplanation: 'Kapan dipakai untuk menanyakan waktu.',
  },
  {
    id: 'bi_04',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 1,
    visualEmoji: '✏️📝',
    prompt: 'Tanda baca yang wajib ada di akhir kalimat tanya adalah ...',
    options: ['Tanda tanya (?)', 'Tanda titik (.)', 'Tanda koma (,)', 'Tanda seru (!)'],
    correctIndex: 0,
    visualExplanation: 'Setiap kalimat tanya diakhiri dengan tanda tanya (?).',
  },
  {
    id: 'bi_05',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 2,
    visualEmoji: '🌧️❓',
    prompt: '"... adik menangis?" Kata tanya untuk menanyakan alasan adalah ...',
    options: ['Berapa', 'Di mana', 'Siapa', 'Mengapa'],
    correctIndex: 3,
    visualExplanation: 'Mengapa dipakai untuk menanyakan sebab atau alasan.',
  },
  {
    id: 'bi_06',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 2,
    visualEmoji: '🚲🔧',
    prompt: '"... cara membuat layang-layang?" Kata tanya yang tepat adalah ...',
    options: ['Siapa', 'Bagaimana', 'Kapan', 'Di mana'],
    correctIndex: 1,
    visualExplanation: 'Bagaimana dipakai untuk menanyakan cara atau proses.',
  },
  {
    id: 'bi_07',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 2,
    visualEmoji: '🍎🔢',
    prompt: '"... jumlah buah apel di keranjang?" Kata tanya yang benar adalah ...',
    options: ['Siapa', 'Kapan', 'Berapa', 'Mengapa'],
    correctIndex: 2,
    visualExplanation: 'Berapa dipakai untuk menanyakan jumlah atau angka.',
  },
  {
    id: 'bi_08',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 2,
    visualEmoji: '📦❓',
    prompt: '"... benda yang ada di dalam tasmu?" Kata tanya benda yang tepat adalah ...',
    options: ['Kapan', 'Siapa', 'Di mana', 'Apa'],
    correctIndex: 3,
    visualExplanation: 'Apa dipakai untuk menanyakan benda atau hal.',
  },
  {
    id: 'bi_09',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 3,
    visualEmoji: '💬✅',
    prompt: 'Manakah contoh kalimat tanya yang paling tepat penulisan dan tanda bacanya?',
    options: [
      'Siapa nama guru kelasmu?',
      'Ibu pergi ke pasar pagi.',
      'Tolong tutup pintu itu!',
      'Di mana rumah pamanmu.',
    ],
    correctIndex: 0,
    visualExplanation: 'Kalimat tanya memakai kata tanya dan diakhiri tanda (?).',
  },
  {
    id: 'bi_10',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 3,
    visualEmoji: '🚌🏫',
    prompt: '"Kapan upacara bendera dimulai?" Jawaban yang paling sesuai adalah ...',
    options: [
      'Di halaman sekolah',
      'Pukul 07.00 pagi',
      'Bersama kepala sekolah',
      'Karena hari Senin',
    ],
    correctIndex: 1,
    visualExplanation: 'Pertanyaan "Kapan" dijawab dengan keterangan waktu.',
  },
  {
    id: 'bi_11',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 3,
    visualEmoji: '🏥🩺',
    prompt: 'Jawaban: "Saya tidak masuk sekolah karena sakit demam." Kalimat tanyanya adalah ...',
    options: [
      'Siapa yang sakit demam?',
      'Di mana kamu berobat?',
      'Mengapa kamu tidak masuk sekolah?',
      'Berapa hari kamu libur?',
    ],
    correctIndex: 2,
    visualExplanation: 'Jawaban berisi alasan ("karena") cocok dengan kata tanya "Mengapa".',
  },
  {
    id: 'bi_12',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 3,
    visualEmoji: '🍰👩‍🍳',
    prompt: 'Jawaban: "Caranya kocok telur dan tepung sampai rata." Kalimat tanyanya adalah ...',
    options: [
      'Kapan kue dibuat?',
      'Apa warna kue itu?',
      'Siapa yang makan kue?',
      'Bagaimana cara membuat adonan kue?',
    ],
    correctIndex: 3,
    visualExplanation: 'Menanyakan langkah atau cara memakai kata tanya "Bagaimana".',
  },
  {
    id: 'bi_13',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 1,
    visualEmoji: '🎁❓',
    prompt: 'Kalimat tanya yang tepat untuk menanyakan isi kotak kado adalah ...',
    options: [
      'Apa isi kotak kado itu?',
      'Kapan kotak kado itu?',
      'Di mana siapa kado?',
      'Mengapa kotak kado?',
    ],
    correctIndex: 0,
    visualExplanation: 'Kata tanya "Apa" digunakan untuk menanyakan benda atau isi sesuatu.',
  },
  {
    id: 'bi_14',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 1,
    visualEmoji: '🚌🏫',
    prompt: 'Untuk menanyakan letak sekolah temanmu, kata tanya yang benar adalah ...',
    options: ['Berapa', 'Di mana', 'Mengapa', 'Siapa'],
    correctIndex: 1,
    visualExplanation: '"Di mana" menanyakan tempat atau lokasi suatu benda/bangunan.',
  },
  {
    id: 'bi_15',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 1,
    visualEmoji: '🎂🕯️',
    prompt: '"... umurmu sekarang?" Kata tanya yang tepat untuk melengkapi kalimat adalah ...',
    options: ['Siapa', 'Mengapa', 'Berapa', 'Ke mana'],
    correctIndex: 2,
    visualExplanation: '"Berapa" digunakan untuk menanyakan jumlah, usia, atau bilangan.',
  },
  {
    id: 'bi_16',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 1,
    visualEmoji: '🌅🏃',
    prompt: '"... lomba lari sekolah diadakan?" Kata tanya yang tepat untuk menanyakan hari adalah ...',
    options: ['Apa', 'Siapa', 'Bagaimana', 'Kapan'],
    correctIndex: 3,
    visualExplanation: '"Kapan" dipakai untuk menanyakan waktu (hari, tanggal, atau jam).',
  },
  {
    id: 'bi_17',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 2,
    visualEmoji: '🩺🏥',
    prompt: 'Pilih kalimat tanya yang paling sopan saat bertanya kepada guru!',
    options: [
      'Bu Guru, kapan kita mulai ulangan Bahasa Indonesia?',
      'Guru, ulangan sekarang ya!',
      'Cepat beritahu jadwal ulangannya!',
      'Di mana guru duduk?',
    ],
    correctIndex: 0,
    visualExplanation: 'Kalimat tanya sopan memakai sapaan hormat dan diakhiri tanda tanya (?).',
  },
  {
    id: 'bi_18',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 2,
    visualEmoji: '🌧️☔',
    prompt: 'Jawaban: "Saya membawa payung karena langit mendung." Kalimat tanyanya adalah ...',
    options: [
      'Siapa yang membawa payung?',
      'Mengapa kamu membawa payung?',
      'Berapa harga payungmu?',
      'Di mana kamu membeli payung?',
    ],
    correctIndex: 1,
    visualExplanation: 'Jawaban yang menjelaskan alasan ("karena") dijawab dengan kata tanya "Mengapa".',
  },
  {
    id: 'bi_19',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 2,
    visualEmoji: '📖✍️',
    prompt: 'Manakah kalimat berikut yang merupakan kalimat tanya?',
    options: [
      'Ayo kita membaca buku di perpustakaan!',
      'Dina sedang meminjam buku cerita.',
      'Buku apa yang sedang kamu baca?',
      'Tolong ambilkan buku di rak atas.',
    ],
    correctIndex: 2,
    visualExplanation: 'Kalimat tanya mengandung kata tanya ("apa") dan tanda tanya (?).',
  },
  {
    id: 'bi_20',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 2,
    visualEmoji: '✈️🧳',
    prompt: 'Kata tanya "Ke mana" tepat digunakan dalam kalimat ...',
    options: [
      'Ke mana harga tiket bus ini?',
      'Ke mana nama adikmu?',
      'Ke mana kamu merasa senang?',
      'Ke mana keluarga Andi pergi berlibur?',
    ],
    correctIndex: 3,
    visualExplanation: '"Ke mana" digunakan untuk menanyakan tujuan arah atau tempat.',
  },
  {
    id: 'bi_21',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 3,
    visualEmoji: '🚲🔧',
    prompt: 'Jawaban: "Ban sepeda itu bocor karena terkena paku." Pertanyaan yang sesuai adalah ...',
    options: [
      'Mengapa ban sepeda itu bisa bocor?',
      'Siapa yang punya sepeda baru?',
      'Kapan sepeda itu dicuci?',
      'Berapa jumlah roda sepeda?',
    ],
    correctIndex: 0,
    visualExplanation: 'Sebab-akibat ("karena terkena paku") ditanyakan dengan "Mengapa".',
  },
  {
    id: 'bi_22',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 3,
    visualEmoji: '🥗🍲',
    prompt: 'Jawaban: "Pertama cuci sayuran, lalu potong dan rebus di panci." Kalimat tanyanya adalah ...',
    options: [
      'Di mana kamu membeli sayuran?',
      'Bagaimana cara memasak sup sayur?',
      'Siapa yang suka makan sayur?',
      'Berapa porsi sup yang dibuat?',
    ],
    correctIndex: 1,
    visualExplanation: 'Urutan langkah pembuatan ditanyakan dengan kata tanya "Bagaimana".',
  },
  {
    id: 'bi_23',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 3,
    visualEmoji: '🏆📅',
    prompt: 'Jawaban: "Upacara bendera dimulai pukul 07.00 pagi." Pertanyaannya adalah ...',
    options: [
      'Siapa pemimpin upacara bendera?',
      'Apa warna bendera Indonesia?',
      'Pukul berapa upacara bendera dimulai?',
      'Mengapa kita ikut upacara?',
    ],
    correctIndex: 2,
    visualExplanation: 'Menanyakan jam spesifik menggunakan "Pukul berapa" atau "Kapan".',
  },
  {
    id: 'bi_24',
    subject: 'bahasa_indonesia',
    subjectLabel: 'Bahasa Indonesia',
    topicLabel: 'Kalimat Tanya',
    difficulty: 3,
    visualEmoji: '🤝💬',
    prompt: 'Manakah penulisan kalimat tanya yang paling benar ejaan dan tanda bacanya?',
    options: [
      'siapa nama teman barumu!',
      'Siapa nama teman barumu.',
      'Siapa nama teman barumu,',
      'Siapa nama teman barumu?',
    ],
    correctIndex: 3,
    visualExplanation: 'Kalimat tanya diawali huruf kapital dan diakhiri tanda tanya (?).',
  },

  // =========================================================
  // MATEMATIKA — Penjumlahan & Pengurangan Dasar (24 Soal)
  // =========================================================
  {
    id: 'mtk_01',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Penjumlahan',
    difficulty: 1,
    visualEmoji: '🍎➕🍏',
    prompt: 'Berapakah hasil dari 14 + 12 = ...',
    options: ['24', '26', '28', '22'],
    correctIndex: 1,
    visualExplanation: '14 + 12 = 26.',
  },
  {
    id: 'mtk_02',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Pengurangan',
    difficulty: 1,
    visualEmoji: '🎈➖💨',
    prompt: 'Berapakah hasil dari 35 - 12 = ...',
    options: ['23', '25', '21', '27'],
    correctIndex: 0,
    visualExplanation: '35 dikurangi 12 sama dengan 23.',
  },
  {
    id: 'mtk_03',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Penjumlahan',
    difficulty: 1,
    visualEmoji: '🪙➕🪙',
    prompt: 'Berapakah hasil dari 25 + 35 = ...',
    options: ['60', '55', '65', '50'],
    correctIndex: 0,
    visualExplanation: '25 + 35 = 60.',
  },
  {
    id: 'mtk_04',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Pengurangan',
    difficulty: 1,
    visualEmoji: '🌺➖🌸',
    prompt: 'Berapakah hasil dari 64 - 24 = ...',
    options: ['44', '40', '36', '42'],
    correctIndex: 1,
    visualExplanation: '64 - 24 = 40.',
  },
  {
    id: 'mtk_05',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Penjumlahan',
    difficulty: 2,
    visualEmoji: '📚➕📖',
    prompt: 'Budi punya 18 buku. Ibu memberi 9 buku lagi. Jumlah buku Budi sekarang ...',
    options: ['25', '26', '27', '28'],
    correctIndex: 2,
    visualExplanation: '18 + 9 = 27 buku.',
  },
  {
    id: 'mtk_06',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Pengurangan',
    difficulty: 2,
    visualEmoji: '🍪➖😋',
    prompt: 'Di piring ada 24 kue. Dimakan 8 kue. Sisa kue di piring adalah ...',
    options: ['14', '15', '18', '16'],
    correctIndex: 3,
    visualExplanation: '24 - 8 = 16 kue.',
  },
  {
    id: 'mtk_07',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Pengurangan',
    difficulty: 2,
    visualEmoji: '✏️➖📦',
    prompt: 'Berapakah hasil dari 50 - 18 = ...',
    options: ['38', '32', '34', '28'],
    correctIndex: 1,
    visualExplanation: '50 - 18 = 32.',
  },
  {
    id: 'mtk_08',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Penjumlahan',
    difficulty: 2,
    visualEmoji: '🍊➕🍊',
    prompt: 'Berapakah hasil dari 42 + 19 = ...',
    options: ['59', '60', '61', '63'],
    correctIndex: 2,
    visualExplanation: '42 + 19 = 61.',
  },
  {
    id: 'mtk_09',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Pengurangan',
    difficulty: 3,
    visualEmoji: '🚌➖👥',
    prompt: 'Di bus ada 30 siswa. Turun 13 siswa, lalu naik 5 siswa. Jumlah siswa sekarang ...',
    options: ['22', '17', '25', '20'],
    correctIndex: 0,
    visualExplanation: '30 - 13 = 17, lalu 17 + 5 = 22 siswa.',
  },
  {
    id: 'mtk_10',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Penjumlahan',
    difficulty: 3,
    visualEmoji: '⭐➕⭐',
    prompt: 'Berapakah hasil dari 37 + 46 = ...',
    options: ['73', '83', '81', '79'],
    correctIndex: 1,
    visualExplanation: '37 + 46 = 83.',
  },
  {
    id: 'mtk_11',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Pengurangan',
    difficulty: 3,
    visualEmoji: '🎫➖🎟️',
    prompt: 'Ani membawa 85 koin. Membeli booster 27 koin. Sisa koin Ani adalah ...',
    options: ['62', '56', '58', '68'],
    correctIndex: 2,
    visualExplanation: '85 - 27 = 58 koin.',
  },
  {
    id: 'mtk_12',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Tambah & Kurang',
    difficulty: 3,
    visualEmoji: '🏀➕➖',
    prompt: 'Ada 45 bola di keranjang. Ditambah 25 bola, lalu diambil 15 bola. Sisanya ...',
    options: ['60', '50', '45', '55'],
    correctIndex: 3,
    visualExplanation: '45 + 25 = 70, lalu 70 - 15 = 55 bola.',
  },
  {
    id: 'mtk_13',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Penjumlahan',
    difficulty: 1,
    visualEmoji: '🍓➕🍒',
    prompt: 'Hitunglah hasil penjumlahan: 17 + 11 = ...',
    options: ['28', '26', '29', '27'],
    correctIndex: 0,
    visualExplanation: '17 + 11 = 28.',
  },
  {
    id: 'mtk_14',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Pengurangan',
    difficulty: 1,
    visualEmoji: '🎈➖💨',
    prompt: 'Ada 24 balon. Meletus 9 balon. Berapa balon yang tersisa?',
    options: ['16', '15', '14', '17'],
    correctIndex: 1,
    visualExplanation: '24 - 9 = 15 balon.',
  },
  {
    id: 'mtk_15',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Penjumlahan',
    difficulty: 1,
    visualEmoji: '🪙➕🪙',
    prompt: 'Budi punya 18 koin. Ia menemukan 12 koin lagi. Total koin Budi adalah ...',
    options: ['28', '32', '30', '29'],
    correctIndex: 2,
    visualExplanation: '18 + 12 = 30 koin.',
  },
  {
    id: 'mtk_16',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Pengurangan',
    difficulty: 1,
    visualEmoji: '🍪➖😋',
    prompt: 'Di piring ada 30 kue. Dimakan 14 kue. Sisa kue di piring adalah ...',
    options: ['18', '14', '17', '16'],
    correctIndex: 3,
    visualExplanation: '30 - 14 = 16 kue.',
  },
  {
    id: 'mtk_17',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Penjumlahan',
    difficulty: 2,
    visualEmoji: '📚➕📘',
    prompt: 'Berapakah hasil dari 38 + 27 = ...',
    options: ['65', '55', '64', '66'],
    correctIndex: 0,
    visualExplanation: '38 + 27 = 65.',
  },
  {
    id: 'mtk_18',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Pengurangan',
    difficulty: 2,
    visualEmoji: '🚌➖🏫',
    prompt: 'Di bus ada 52 penumpang. Turun 19 orang di halte. Sisa penumpang adalah ...',
    options: ['35', '33', '34', '43'],
    correctIndex: 1,
    visualExplanation: '52 - 19 = 33 orang.',
  },
  {
    id: 'mtk_19',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Penjumlahan',
    difficulty: 2,
    visualEmoji: '🌻➕🌷',
    prompt: 'Taman sekolah punya 46 bunga kuning dan 36 bunga merah. Jumlah seluruhnya ...',
    options: ['72', '80', '82', '84'],
    correctIndex: 2,
    visualExplanation: '46 + 36 = 82 bunga.',
  },
  {
    id: 'mtk_20',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Pengurangan',
    difficulty: 2,
    visualEmoji: '🖍️➖🎒',
    prompt: 'Hitunglah: 74 - 28 = ...',
    options: ['48', '56', '44', '46'],
    correctIndex: 3,
    visualExplanation: '74 - 28 = 46.',
  },
  {
    id: 'mtk_21',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Tambah & Kurang',
    difficulty: 3,
    visualEmoji: '🏪💰',
    prompt: 'Rani membawa 95 koin. Membeli topi 35 koin dan mendapat bonus 20 koin. Koin Rani kini ...',
    options: ['80', '70', '85', '75'],
    correctIndex: 0,
    visualExplanation: '95 - 35 = 60, lalu 60 + 20 = 80 koin.',
  },
  {
    id: 'mtk_22',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Penjumlahan',
    difficulty: 3,
    visualEmoji: '🏃➕🏁',
    prompt: 'Berapakah hasil dari 67 + 58 = ...',
    options: ['115', '125', '135', '124'],
    correctIndex: 1,
    visualExplanation: '67 + 58 = 125.',
  },
  {
    id: 'mtk_23',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Pengurangan',
    difficulty: 3,
    visualEmoji: '🎟️➖🎪',
    prompt: 'Panitia mencetak 120 tiket lomba. Sudah terjual 45 tiket. Sisa tiket adalah ...',
    options: ['85', '65', '75', '80'],
    correctIndex: 2,
    visualExplanation: '120 - 45 = 75 tiket.',
  },
  {
    id: 'mtk_24',
    subject: 'matematika',
    subjectLabel: 'Matematika',
    topicLabel: 'Tambah & Kurang',
    difficulty: 3,
    visualEmoji: '🍊➕➖',
    prompt: 'Ada 60 jeruk di keranjang. Ditambah 25 jeruk, lalu dibagikan 30 jeruk. Sisanya ...',
    options: ['45', '50', '65', '55'],
    correctIndex: 3,
    visualExplanation: '60 + 25 = 85, lalu 85 - 30 = 55 jeruk.',
  },

  // =========================================================
  // IPA — Makhluk Hidup (24 Soal)
  // =========================================================
  {
    id: 'ipa_01',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 1,
    visualEmoji: '🌱💧',
    prompt: 'Manakah yang termasuk ciri utama makhluk hidup?',
    options: [
      'Bernapas dan tumbuh',
      'Terbuat dari plastik',
      'Tidak butuh makan',
      'Selalu diam selamanya',
    ],
    correctIndex: 0,
    visualExplanation: 'Makhluk hidup bernapas, tumbuh, bergerak, dan butuh makan.',
  },
  {
    id: 'ipa_02',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 1,
    visualEmoji: '🐟🌊',
    prompt: 'Ikan yang hidup di air bernapas menggunakan ...',
    options: ['Paru-paru', 'Insang', 'Kulit', 'Akar'],
    correctIndex: 1,
    visualExplanation: 'Ikan bernapas di dalam air menggunakan insang.',
  },
  {
    id: 'ipa_03',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 1,
    visualEmoji: '🪨🐱',
    prompt: 'Manakah di bawah ini yang termasuk benda tak hidup (benda mati)?',
    options: ['Batu dan meja', 'Kucing dan burung', 'Pohon mangga', 'Kupu-kupu'],
    correctIndex: 0,
    visualExplanation: 'Batu dan meja tidak bernapas dan tidak tumbuh.',
  },
  {
    id: 'ipa_04',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 1,
    visualEmoji: '🏃‍♂️💨',
    prompt: 'Manusia bernapas menghirup gas ... untuk hidup.',
    options: ['Oksigen', 'Asap kendaraan', 'Debu jalan', 'Minyak bumi'],
    correctIndex: 0,
    visualExplanation: 'Manusia dan hewan menghirup oksigen saat bernapas.',
  },
  {
    id: 'ipa_05',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 2,
    visualEmoji: '🌳☀️',
    prompt: 'Bagian tumbuhan yang berfungsi menyerap air dari dalam tanah adalah ...',
    options: ['Daun', 'Bunga', 'Akar', 'Buah'],
    correctIndex: 2,
    visualExplanation: 'Akar berada di tanah untuk menyerap air dan zat hara.',
  },
  {
    id: 'ipa_06',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 2,
    visualEmoji: '🐓🥚',
    prompt: 'Hewan yang berkembang biak dengan cara bertelur adalah ...',
    options: ['Kucing', 'Sapi', 'Kambing', 'Ayam'],
    correctIndex: 3,
    visualExplanation: 'Ayam berkembang biak dengan bertelur (ovipar).',
  },
  {
    id: 'ipa_07',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 2,
    visualEmoji: '🍃☀️',
    prompt: 'Tumbuhan membuat makanannya sendiri di bagian daun dengan bantuan ...',
    options: ['Batu kerikil', 'Cahaya matahari', 'Suara petir', 'Lampu tidur'],
    correctIndex: 1,
    visualExplanation: 'Fotosintesis di daun membutuhkan cahaya matahari dan air.',
  },
  {
    id: 'ipa_08',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 2,
    visualEmoji: '🌻🚿',
    prompt: 'Jika tanaman tidak pernah disiram air, tanaman akan menjadi ...',
    options: ['Tumbuh sangat subur', 'Layu dan kering', 'Berubah jadi batu', 'Berbuah sangat banyak'],
    correctIndex: 1,
    visualExplanation: 'Air adalah kebutuhan pokok makhluk hidup agar tidak layu.',
  },
  {
    id: 'ipa_09',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 3,
    visualEmoji: '🦋🐛',
    prompt: 'Urutan daur hidup kupu-kupu yang benar adalah ...',
    options: [
      'Telur -> Ulat -> Kepompong -> Kupu-kupu',
      'Ulat -> Telur -> Kupu-kupu -> Kepompong',
      'Kepompong -> Ulat -> Telur -> Kupu-kupu',
      'Telur -> Kepompong -> Ulat -> Kupu-kupu',
    ],
    correctIndex: 0,
    visualExplanation: 'Metamorfosis sempurna kupu-kupu dimulai dari telur, ulat, kepompong, lalu kupu-kupu.',
  },
  {
    id: 'ipa_10',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 3,
    visualEmoji: '🐄🌿',
    prompt: 'Hewan pemakan tumbuhan seperti sapi dan kambing disebut ...',
    options: ['Karnivora', 'Omnivora', 'Insektivora', 'Herbivora'],
    correctIndex: 3,
    visualExplanation: 'Herbivora adalah kelompok hewan pemakan tumbuhan.',
  },
  {
    id: 'ipa_11',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 3,
    visualEmoji: '🐸💧',
    prompt: 'Katak dewasa dapat hidup di dua alam (darat dan air) sehingga disebut hewan ...',
    options: ['Mamalia', 'Amfibi', 'Reptil', 'Unggas'],
    correctIndex: 1,
    visualExplanation: 'Amfibi adalah hewan bertulang belakang yang hidup di air dan darat.',
  },
  {
    id: 'ipa_12',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 3,
    visualEmoji: '🌵🏜️',
    prompt: 'Tumbuhan kaktus punya daun berbentuk duri agar dapat mengurangi ...',
    options: ['Pertumbuhan akar', 'Warna bunga', 'Penguapan air', 'Cahaya matahari'],
    correctIndex: 2,
    visualExplanation: 'Duri kaktus mengurangi penguapan air di gurun yang panas.',
  },
  {
    id: 'ipa_13',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 1,
    visualEmoji: '🐄🌿',
    prompt: 'Sapi dan kambing termasuk hewan pemakan tumbuhan yang disebut ...',
    options: ['Herbivora', 'Karnivora', 'Omnivora', 'Insektivora'],
    correctIndex: 0,
    visualExplanation: 'Herbivora adalah hewan pemakan tumbuhan seperti rumput dan daun.',
  },
  {
    id: 'ipa_14',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 1,
    visualEmoji: '🐯🥩',
    prompt: 'Harimau dan singa adalah hewan pemakan daging yang disebut ...',
    options: ['Herbivora', 'Karnivora', 'Tumbuhan', 'Bakteri'],
    correctIndex: 1,
    visualExplanation: 'Karnivora adalah kelompok hewan pemakan daging.',
  },
  {
    id: 'ipa_15',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 1,
    visualEmoji: '🌳🍂',
    prompt: 'Bagian tumbuhan yang menyerap air dan zat hara dari dalam tanah adalah ...',
    options: ['Daun', 'Bunga', 'Akar', 'Buah'],
    correctIndex: 2,
    visualExplanation: 'Akar berada di dalam tanah untuk menyerap air dan nutrisi.',
  },
  {
    id: 'ipa_16',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 1,
    visualEmoji: '🐢🥚',
    prompt: 'Kura-kura dan penyu berkembang biak dengan cara ...',
    options: ['Membelah diri', 'Tunas', 'Melahirkan', 'Bertelur (Ovipar)'],
    correctIndex: 3,
    visualExplanation: 'Penyu dan kura-kura bertelur di pasir pantai.',
  },
  {
    id: 'ipa_17',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 2,
    visualEmoji: '🦋🐛',
    prompt: 'Urutan daur hidup kupu-kupu yang benar adalah ...',
    options: [
      'Telur → Ulat → Kepompong → Kupu-kupu',
      'Kupu-kupu → Telur → Kepompong → Ulat',
      'Ulat → Telur → Kupu-kupu → Kepompong',
      'Kepompong → Ulat → Telur → Kupu-kupu',
    ],
    correctIndex: 0,
    visualExplanation: 'Metamorfosis sempurna kupu-kupu: Telur → Ulat → Kepompong → Kupu-kupu.',
  },
  {
    id: 'ipa_18',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 2,
    visualEmoji: '🦎✂️',
    prompt: 'Cicak memutuskan ekornya saat terancam bahaya. Kemampuan ini disebut ...',
    options: ['Fotosintesis', 'Autotomi', 'Hibernasi', 'Respirasi'],
    correctIndex: 1,
    visualExplanation: 'Autotomi adalah cara cicak mengelabui pemangsa dengan memutus ekor.',
  },
  {
    id: 'ipa_19',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 2,
    visualEmoji: '🐝🌺',
    prompt: 'Hubungan lebah yang mendapat nektar dan bunga yang terbantu penyerbukannya disebut simbiosis ...',
    options: ['Parasitisme', 'Komensalisme', 'Mutualisme', 'Netralisme'],
    correctIndex: 2,
    visualExplanation: 'Simbiosis mutualisme adalah hubungan dua makhluk hidup yang saling menguntungkan.',
  },
  {
    id: 'ipa_20',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 2,
    visualEmoji: '🐋🌊',
    prompt: 'Paus dan lumba-lumba hidup di laut, tetapi bernapas menggunakan ...',
    options: ['Insang', 'Kulit basah', 'Trakea', 'Paru-paru'],
    correctIndex: 3,
    visualExplanation: 'Paus dan lumba-lumba adalah mamalia laut yang bernapas dengan paru-paru.',
  },
  {
    id: 'ipa_21',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 3,
    visualEmoji: '🌱🖐️',
    prompt: 'Daun putri malu menguncup saat disentuh. Hal ini menunjukkan ciri makhluk hidup yaitu ...',
    options: [
      'Peka terhadap rangsang (iritabilitas)',
      'Memerlukan makanan saja',
      'Tidak bisa bergerak',
      'Mengubah tanah menjadi batu',
    ],
    correctIndex: 0,
    visualExplanation: 'Iritabilitas adalah kemampuan makhluk hidup merespons rangsangan dari luar.',
  },
  {
    id: 'ipa_22',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 3,
    visualEmoji: '🌾🐭🐍',
    prompt: 'Dalam rantai makanan: Padi → Tikus → Ular → Elang. Hewan yang berperan sebagai konsumen tingkat I adalah ...',
    options: ['Padi', 'Tikus', 'Ular', 'Elang'],
    correctIndex: 1,
    visualExplanation: 'Tikus memakan produsen (padi) secara langsung sehingga disebut konsumen I.',
  },
  {
    id: 'ipa_23',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 3,
    visualEmoji: '🦆🦶',
    prompt: 'Kaki bebek memiliki selaput di antara jari-jarinya yang berguna untuk ...',
    options: [
      'Memanjat pohon tinggi',
      'Menggali batu keras',
      'Berenang di air dan berjalan di lumpur',
      'Terbang sangat tinggi',
    ],
    correctIndex: 2,
    visualExplanation: 'Selaput pada kaki bebek memudahkan berenang dan tidak terperosok di lumpur.',
  },
  {
    id: 'ipa_24',
    subject: 'ipa',
    subjectLabel: 'IPA',
    topicLabel: 'Makhluk Hidup',
    difficulty: 3,
    visualEmoji: '🍃🌬️',
    prompt: 'Gas yang dilepaskan tumbuhan hijau saat fotosintesis dan dibutuhkan manusia untuk bernapas adalah ...',
    options: ['Karbon dioksida', 'Nitrogen', 'Asap', 'Oksigen'],
    correctIndex: 3,
    visualExplanation: 'Fotosintesis menghasilkan oksigen (O₂) yang bersih bagi pernapasan makhluk hidup.',
  },

  // =========================================================
  // IPS — Interaksi Sosial (24 Soal)
  // =========================================================
  {
    id: 'ips_01',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 1,
    visualEmoji: '🤝🧹',
    prompt: 'Membersihkan kelas bersama teman-teman adalah contoh interaksi ...',
    options: ['Kerja sama', 'Pertengkaran', 'Permusuhan', 'Persaingan buruk'],
    correctIndex: 0,
    visualExplanation: 'Gotong royong membersihkan kelas adalah kerja sama yang baik.',
  },
  {
    id: 'ips_02',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 1,
    visualEmoji: '👋😊',
    prompt: 'Saat bertemu guru di halaman sekolah, sikap yang sopan adalah ...',
    options: [
      'Berlari menjauh',
      'Tersenyum dan memberi salam',
      'Membuang muka',
      'Berteriak keras',
    ],
    correctIndex: 1,
    visualExplanation: 'Memberi salam dan tersenyum menjaga hubungan sosial yang baik.',
  },
  {
    id: 'ips_03',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 1,
    visualEmoji: '🚑❤️',
    prompt: 'Jika ada teman yang terjatuh saat bermain, kita sebaiknya ...',
    options: [
      'Segera menolongnya',
      'Menertawakannya',
      'Membiarkannya saja',
      'Pergi meninggalkannya',
    ],
    correctIndex: 0,
    visualExplanation: 'Menolong teman yang kesusahan menumbuhkan kepedulian sosial.',
  },
  {
    id: 'ips_04',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 1,
    visualEmoji: '🏡👨‍👩‍👧‍👦',
    prompt: 'Tempat pertama seorang anak belajar berinteraksi dan berbicara adalah ...',
    options: ['Stadion olahraga', 'Lingkungan keluarga', 'Stasiun kereta', 'Pabrik'],
    correctIndex: 1,
    visualExplanation: 'Keluarga (orang tua & saudara) adalah lingkungan sosial pertama.',
  },
  {
    id: 'ips_05',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 2,
    visualEmoji: '🛒🥦',
    prompt: 'Kegiatan jual beli antara penjual dan pembeli terjadi di ...',
    options: ['Kamar tidur', 'Gudang kosong', 'Pasar atau toko', 'Atap rumah'],
    correctIndex: 2,
    visualExplanation: 'Pasar atau toko adalah tempat interaksi ekonomi jual beli.',
  },
  {
    id: 'ips_06',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 2,
    visualEmoji: '🤲💬',
    prompt: 'Manusia disebut makhluk sosial karena manusia selalu ...',
    options: [
      'Hidup sendirian di hutan',
      'Tidak mau bicara dengan siapa pun',
      'Menolak bantuan orang lain',
      'Membutuhkan bantuan orang lain',
    ],
    correctIndex: 3,
    visualExplanation: 'Setiap orang saling membutuhkan dalam kehidupan sehari-hari.',
  },
  {
    id: 'ips_07',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 2,
    visualEmoji: '🗣️👂',
    prompt: 'Saat teman sedang menyampaikan pendapat, sikap kita sebaiknya ...',
    options: [
      'Memotong pembicaraannya',
      'Menutup telinga dan mengejek',
      'Memperhatikan dengan baik',
      'Bermain sendiri',
    ],
    correctIndex: 2,
    visualExplanation: 'Menghargai teman yang berbicara membuat diskusi berjalan lancar.',
  },
  {
    id: 'ips_08',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 2,
    visualEmoji: '📱✉️',
    prompt: 'Mengirim pesan singkat atau video call kepada keluarga adalah bentuk ...',
    options: [
      'Komunikasi jarak jauh',
      'Pertengkaran sosial',
      'Merusak lingkungan',
      'Isolasi diri',
    ],
    correctIndex: 0,
    visualExplanation: 'Pesan singkat dan video call memudahkan interaksi jarak jauh.',
  },
  {
    id: 'ips_09',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 3,
    visualEmoji: '🏘️🌳',
    prompt: 'Kerja bakti membersihkan selokan di kampung bermanfaat agar lingkungan ...',
    options: [
      'Menjadi kotor dan bau',
      'Sering terkena banjir',
      'Warga saling bermusuhan',
      'Bersih, sehat, dan rukun',
    ],
    correctIndex: 3,
    visualExplanation: 'Kerja bakti menciptakan lingkungan bersih dan warga yang rukun.',
  },
  {
    id: 'ips_10',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 3,
    visualEmoji: '⚽🤝',
    prompt: 'Dalam lomba olahraga antar kelas, kita harus selalu bersikap ...',
    options: ['Curang agar menang', 'Sportif dan jujur', 'Marah saat kalah', 'Mengejek lawan'],
    correctIndex: 1,
    visualExplanation: 'Sikap sportif menjaga persahabatan meski sedang berlomba.',
  },
  {
    id: 'ips_11',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 3,
    visualEmoji: '🤟💬',
    prompt: 'Ketika berkomunikasi dengan teman tunarungu agar mudah dipahami, kita sebaiknya ...',
    options: [
      'Berbicara membelakangi teman',
      'Menghadap ke teman dengan jelas & bahasa isyarat',
      'Menutup mulut dengan buku',
      'Pergi tanpa pamit',
    ],
    correctIndex: 1,
    visualExplanation: 'Kontak mata, mimik jelas, dan bahasa isyarat membantu komunikasi inklusif.',
  },
  {
    id: 'ips_12',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 3,
    visualEmoji: '⚖️🕊️',
    prompt: 'Jika dua teman sedang berselisih paham, cara menyelesaikan yang baik adalah ...',
    options: [
      'Saling memukul',
      'Bermusuhan selamanya',
      'Berdamai dan saling memaafkan',
      'Menyebarkan gosip',
    ],
    correctIndex: 2,
    visualExplanation: 'Mediasi dan saling memaafkan memulihkan kerukunan sosial.',
  },
  {
    id: 'ips_13',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 1,
    visualEmoji: '👋😊',
    prompt: 'Saat berpapasan dengan guru di halaman sekolah, sikap interaksi yang baik adalah ...',
    options: [
      'Tersenyum dan memberi salam',
      'Berlari menjauh tanpa menoleh',
      'Menutup wajah dengan tas',
      'Berteriak keras',
    ],
    correctIndex: 0,
    visualExplanation: 'Memberi salam dan tersenyum menunjukkan sikap hormat dan ramah.',
  },
  {
    id: 'ips_14',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 1,
    visualEmoji: '🎁🤲',
    prompt: 'Ketika teman meminjamkan pensil kepadamu, ucapan yang paling tepat adalah ...',
    options: ['Biarkan saja', 'Terima kasih ya', 'Pensilmu jelek', 'Jangan minta balik'],
    correctIndex: 1,
    visualExplanation: 'Mengucapkan terima kasih menjaga hubungan pertemanan tetap hangat.',
  },
  {
    id: 'ips_15',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 1,
    visualEmoji: '🏠👨‍👩‍👧',
    prompt: 'Membantu ibu merapikan meja makan adalah contoh interaksi sosial di lingkungan ...',
    options: ['Pasar', 'Jalan raya', 'Keluarga', 'Stasiun'],
    correctIndex: 2,
    visualExplanation: 'Hubungan saling membantu antara anak dan orang tua terjadi di lingkungan keluarga.',
  },
  {
    id: 'ips_16',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 1,
    visualEmoji: '🛒🥕',
    prompt: 'Pembeli dan penjual yang melakukan tawar-menawar terjadi di ...',
    options: ['Perpustakaan', 'Kamar tidur', 'Laboratorium', 'Pasar'],
    correctIndex: 3,
    visualExplanation: 'Pasar adalah tempat bertemunya penjual dan pembeli untuk bertransaksi.',
  },
  {
    id: 'ips_17',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 2,
    visualEmoji: '📢👂',
    prompt: 'Dua syarat utama terjadinya interaksi sosial adalah kontak sosial dan ...',
    options: ['Komunikasi', 'Perkelahian', 'Kesendirian', 'Kemarahan'],
    correctIndex: 0,
    visualExplanation: 'Interaksi sosial terjadi bila ada kontak sosial dan komunikasi dua arah.',
  },
  {
    id: 'ips_18',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 2,
    visualEmoji: '🚑❤️',
    prompt: 'Menjenguk teman kelas yang sedang sakit merupakan bentuk interaksi sosial bersifat ...',
    options: ['Persaingan', 'Asosiatif (mempererat persatuan)', 'Disosiatif (perpecahan)', 'Permusuhan'],
    correctIndex: 1,
    visualExplanation: 'Empati dan kepedulian sosial mempererat rasa persaudaraan (asosiatif).',
  },
  {
    id: 'ips_19',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 2,
    visualEmoji: '⏳🚶',
    prompt: 'Saat membeli jajanan di kantin yang ramai, sikap interaksi yang tertib adalah ...',
    options: [
      'Menyerobot barisan paling depan',
      'Mendorong teman agar cepat',
      'Mengantre dengan sabar sesuai giliran',
      'Mengambil tanpa membayar',
    ],
    correctIndex: 2,
    visualExplanation: 'Mengantre dengan sabar menghormati hak orang lain dan mencegah keributan.',
  },
  {
    id: 'ips_20',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 2,
    visualEmoji: '🏅🤝',
    prompt: 'Dalam lomba lari antar teman, sikap sportif setelah selesai bertanding adalah ...',
    options: [
      'Mengejek teman yang kalah',
      'Marah jika belum menang',
      'Menyalahkan panitia lomba',
      'Mengucapkan selamat kepada pemenang dengan ramah',
    ],
    correctIndex: 3,
    visualExplanation: 'Sportivitas menjaga persaingan sehat tetap menjadi persahabatan.',
  },
  {
    id: 'ips_21',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 3,
    visualEmoji: '🏡🧹',
    prompt: 'Kerja bakti membersihkan selokan di kampung bersama warga mencerminkan budaya ...',
    options: [
      'Gotong royong',
      'Individualisme',
      'Acuh tak acuh',
      'Konflik sosial',
    ],
    correctIndex: 0,
    visualExplanation: 'Gotong royong adalah interaksi kerja sama warga untuk kepentingan bersama.',
  },
  {
    id: 'ips_22',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 3,
    visualEmoji: '🗣️💬',
    prompt: 'Ketika teman sedang menyampaikan pendapat di diskusi kelas, kita sebaiknya ...',
    options: [
      'Memotong pembicaraannya',
      'Memperhatikan dengan tenang hingga selesai',
      'Tertawa mengejek pendapatnya',
      'Mengobrol sendiri dengan teman sebangku',
    ],
    correctIndex: 1,
    visualExplanation: 'Menghargai pembicara membuat komunikasi kelompok berjalan lancar.',
  },
  {
    id: 'ips_23',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 3,
    visualEmoji: '📱✍️',
    prompt: 'Mengirim pesan teks ucapan ulang tahun kepada sahabat termasuk kontak sosial ...',
    options: [
      'Kontak fisik langsung',
      'Interaksi dengan benda mati',
      'Kontak sekunder (melalui perantara media)',
      'Tidak termasuk interaksi',
    ],
    correctIndex: 2,
    visualExplanation: 'Interaksi lewat telepon atau pesan teks disebut kontak sosial sekunder.',
  },
  {
    id: 'ips_24',
    subject: 'ips',
    subjectLabel: 'IPS',
    topicLabel: 'Interaksi Sosial',
    difficulty: 3,
    visualEmoji: '🌏🏫',
    prompt: 'Manfaat utama berinteraksi baik dengan teman berbeda daerah di sekolah adalah ...',
    options: [
      'Menimbulkan pertengkaran',
      'Membuat kelas menjadi sepi',
      'Mengurangi jumlah teman',
      'Menambah wawasan budaya dan mempererat persatuan',
    ],
    correctIndex: 3,
    visualExplanation: 'Interaksi positif dalam keberagaman memperkaya pengetahuan dan persahabatan.',
  },

  // =========================================================
  // PENDIDIKAN PANCASILA — Simbol & Nilai (24 Soal)
  // =========================================================
  {
    id: 'pp_01',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Simbol Pancasila',
    difficulty: 1,
    visualEmoji: '⭐🦅',
    prompt: 'Simbol sila ke-1 Pancasila (Ketuhanan Yang Maha Esa) adalah ...',
    options: ['Bintang', 'Rantai', 'Pohon Beringin', 'Kepala Banteng'],
    correctIndex: 0,
    visualExplanation: 'Sila pertama dilambangkan dengan Bintang emas.',
  },
  {
    id: 'pp_02',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Simbol Pancasila',
    difficulty: 1,
    visualEmoji: '🔗❤️',
    prompt: 'Simbol sila ke-2 Pancasila (Kemanusiaan yang Adil dan Beradab) adalah ...',
    options: ['Padi dan Kapas', 'Rantai Emas', 'Bintang', 'Pohon Beringin'],
    correctIndex: 1,
    visualExplanation: 'Rantai emas melambangkan hubungan sesama manusia yang saling membantu.',
  },
  {
    id: 'pp_03',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Simbol Pancasila',
    difficulty: 1,
    visualEmoji: '🌳🇮🇩',
    prompt: 'Simbol sila ke-3 Pancasila (Persatuan Indonesia) adalah ...',
    options: ['Bintang', 'Kepala Banteng', 'Pohon Beringin', 'Rantai Emas'],
    correctIndex: 2,
    visualExplanation: 'Pohon Beringin melambangkan persatuan seluruh rakyat Indonesia.',
  },
  {
    id: 'pp_04',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Simbol Pancasila',
    difficulty: 1,
    visualEmoji: '🇮🇩🏳️',
    prompt: 'Warna bendera negara Indonesia adalah ...',
    options: ['Putih dan Biru', 'Merah dan Kuning', 'Hijau dan Putih', 'Merah dan Putih'],
    correctIndex: 3,
    visualExplanation: 'Bendera Indonesia adalah Sang Saka Merah Putih.',
  },
  {
    id: 'pp_05',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Simbol Pancasila',
    difficulty: 2,
    visualEmoji: '🐂🗳️',
    prompt: 'Simbol sila ke-4 Pancasila tentang musyawarah adalah ...',
    options: ['Bintang', 'Pohon Beringin', 'Padi dan Kapas', 'Kepala Banteng'],
    correctIndex: 3,
    visualExplanation: 'Kepala Banteng melambangkan musyawarah untuk mufakat.',
  },
  {
    id: 'pp_06',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Simbol Pancasila',
    difficulty: 2,
    visualEmoji: '🌾☁️',
    prompt: 'Simbol sila ke-5 Pancasila (Keadilan Sosial) adalah ...',
    options: ['Padi dan Kapas', 'Bintang', 'Rantai', 'Kepala Banteng'],
    correctIndex: 0,
    visualExplanation: 'Padi dan Kapas melambangkan pangan dan sandang yang adil.',
  },
  {
    id: 'pp_07',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Nilai Pancasila',
    difficulty: 2,
    visualEmoji: '🙏🕌⛪',
    prompt: 'Menghormati teman yang berbeda agama adalah pengamalan sila ke-...',
    options: ['Sila ke-5', 'Sila ke-1', 'Sila ke-4', 'Sila ke-3'],
    correctIndex: 1,
    visualExplanation: 'Toleransi beragama sesuai dengan sila ke-1 Pancasila.',
  },
  {
    id: 'pp_08',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Nilai Pancasila',
    difficulty: 2,
    visualEmoji: '🗳️✋',
    prompt: 'Memilih ketua kelas dengan cara diskusi bersama disebut ...',
    options: ['Memaksa teman', 'Bertengkar', 'Musyawarah', 'Menyendiri'],
    correctIndex: 2,
    visualExplanation: 'Musyawarah adalah cara mengambil keputusan bersama (Sila ke-4).',
  },
  {
    id: 'pp_09',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Nilai Pancasila',
    difficulty: 3,
    visualEmoji: '🤝🌏',
    prompt: 'Semboyan bangsa Indonesia "Bhinneka Tunggal Ika" artinya ...',
    options: [
      'Berbeda-beda tetapi tetap satu',
      'Sama semua tanpa perbedaan',
      'Menang sendiri paling hebat',
      'Tidak mau berteman',
    ],
    correctIndex: 0,
    visualExplanation: 'Walau berbeda suku dan bahasa, kita tetap satu Indonesia.',
  },
  {
    id: 'pp_10',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Nilai Pancasila',
    difficulty: 3,
    visualEmoji: '⚖️🎁',
    prompt: 'Membagi tugas piket kelas secara merata kepada semua siswa mencerminkan sikap ...',
    options: ['Curang', 'Adil', 'Malas', 'Sombong'],
    correctIndex: 1,
    visualExplanation: 'Pembagian tugas yang merata adalah wujud keadilan (Sila ke-5).',
  },
  {
    id: 'pp_11',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Nilai Pancasila',
    difficulty: 3,
    visualEmoji: '🏫❤️',
    prompt: 'Tidak memilih-milih teman dan mau bermain dengan siapa saja sesuai sila ke-...',
    options: ['Sila ke-1', 'Sila ke-4', 'Sila ke-3', 'Sila ke-5'],
    correctIndex: 2,
    visualExplanation: 'Menjaga persatuan dan kerukunan di sekolah adalah pengamalan Sila ke-3.',
  },
  {
    id: 'pp_12',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Nilai Pancasila',
    difficulty: 3,
    visualEmoji: '🎁🤝',
    prompt: 'Mengumpulkan sumbangan untuk korban bencana alam adalah wujud sila ke-...',
    options: ['Sila ke-1', 'Sila ke-3', 'Sila ke-4', 'Sila ke-2'],
    correctIndex: 3,
    visualExplanation: 'Rasa kemanusiaan dan peduli sesama mencerminkan Sila ke-2 Pancasila.',
  },
  {
    id: 'pp_13',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Simbol Pancasila',
    difficulty: 1,
    visualEmoji: '🦅🇮🇩',
    prompt: 'Lambang negara Indonesia adalah ...',
    options: ['Garuda Pancasila', 'Burung Merpati', 'Harimau Putih', 'Pohon Kelapa'],
    correctIndex: 0,
    visualExplanation: 'Lambang negara Republik Indonesia adalah Burung Garuda Pancasila.',
  },
  {
    id: 'pp_14',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Simbol Pancasila',
    difficulty: 1,
    visualEmoji: '🔴⚪',
    prompt: 'Warna bendera negara Indonesia adalah ...',
    options: ['Biru dan Putih', 'Merah dan Putih', 'Kuning dan Hijau', 'Merah dan Hitam'],
    correctIndex: 1,
    visualExplanation: 'Sang Saka Merah Putih adalah bendera kebangsaan Indonesia.',
  },
  {
    id: 'pp_15',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Nilai Pancasila',
    difficulty: 1,
    visualEmoji: '🙏📖',
    prompt: 'Berdoa sebelum mulai belajar di kelas merupakan pengamalan sila ke-...',
    options: ['Sila ke-3', 'Sila ke-4', 'Sila ke-1', 'Sila ke-5'],
    correctIndex: 2,
    visualExplanation: 'Berdoa dan bersyukur kepada Tuhan adalah nilai Sila ke-1.',
  },
  {
    id: 'pp_16',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Nilai Pancasila',
    difficulty: 1,
    visualEmoji: '🧹🏫',
    prompt: 'Menjaga kebersihan halaman sekolah adalah contoh sikap ...',
    options: ['Malas', 'Egois', 'Ceroboh', 'Tanggung jawab'],
    correctIndex: 3,
    visualExplanation: 'Merawat lingkungan sekolah adalah tanggung jawab bersama seluruh warga sekolah.',
  },
  {
    id: 'pp_17',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Nilai Pancasila',
    difficulty: 2,
    visualEmoji: '🗓️🦅',
    prompt: 'Jumlah bulu pada setiap sayap Garuda Pancasila melambangkan tanggal kemerdekaan, yaitu ...',
    options: ['17 helai', '8 helai', '45 helai', '10 helai'],
    correctIndex: 0,
    visualExplanation: '17 bulu sayap, 8 bulu ekor, 19 bulu pangkal ekor, 45 bulu leher = 17 Agustus 1945.',
  },
  {
    id: 'pp_18',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Nilai Pancasila',
    difficulty: 2,
    visualEmoji: '🤝💬',
    prompt: 'Jika hasil musyawarah kelas sudah disepakati bersama, sikap kita adalah ...',
    options: [
      'Menolak karena tidak sesuai keinginan sendiri',
      'Menerima dan melaksanakan dengan ikhlas',
      'Marah dan keluar dari kelas',
      'Mengubah keputusan diam-diam',
    ],
    correctIndex: 1,
    visualExplanation: 'Melaksanakan hasil musyawarah bersama adalah inti Sila ke-4 Pancasila.',
  },
  {
    id: 'pp_19',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Nilai Pancasila',
    difficulty: 2,
    visualEmoji: '👵🚌',
    prompt: 'Memberikan tempat duduk di bus kepada nenek atau ibu hamil mencerminkan sila ke-...',
    options: ['Sila ke-1', 'Sila ke-3', 'Sila ke-2', 'Sila ke-4'],
    correctIndex: 2,
    visualExplanation: 'Saling menyayangi dan menolong sesama manusia sesuai Sila ke-2.',
  },
  {
    id: 'pp_20',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Nilai Pancasila',
    difficulty: 2,
    visualEmoji: '🇮🇩🛍️',
    prompt: 'Bangga memakai batik dan produk buatan Indonesia merupakan contoh pengamalan sila ke-...',
    options: ['Sila ke-1', 'Sila ke-2', 'Sila ke-4', 'Sila ke-3'],
    correctIndex: 3,
    visualExplanation: 'Cinta tanah air dan budaya Indonesia mencerminkan Persatuan Indonesia (Sila ke-3).',
  },
  {
    id: 'pp_21',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Nilai Pancasila',
    difficulty: 3,
    visualEmoji: '💰🏦',
    prompt: 'Hidup hemat, tidak boros, dan rajin menabung sesuai dengan nilai Pancasila sila ke-...',
    options: ['Sila ke-5', 'Sila ke-1', 'Sila ke-3', 'Sila ke-4'],
    correctIndex: 0,
    visualExplanation: 'Gaya hidup hemat dan menghargai hasil kerja keras merupakan nilai Sila ke-5.',
  },
  {
    id: 'pp_22',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Nilai Pancasila',
    difficulty: 3,
    visualEmoji: '🚦📜',
    prompt: 'Mematuhi peraturan sekolah dan lalu lintas di jalan raya merupakan sikap warga negara yang ...',
    options: ['Semena-mena', 'Disiplin dan taat aturan', 'Takut dihukum saja', 'Suka melanggar'],
    correctIndex: 1,
    visualExplanation: 'Kepatuhan pada aturan menjaga keselamatan dan ketertiban bersama.',
  },
  {
    id: 'pp_23',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Simbol Pancasila',
    difficulty: 3,
    visualEmoji: '🔗⭕',
    prompt: 'Pada simbol Sila ke-2 (Rantai Emas), bentuk mata rantai persegi melambangkan laki-laki, sedangkan mata rantai bulat melambangkan ...',
    options: ['Anak-anak', 'Hewan', 'Perempuan', 'Tumbuhan'],
    correctIndex: 2,
    visualExplanation: 'Rantai persegi dan lingkaran saling berkaitan melambangkan hubungan laki-laki dan perempuan yang setara.',
  },
  {
    id: 'pp_24',
    subject: 'pancasila',
    subjectLabel: 'Pendidikan Pancasila',
    topicLabel: 'Nilai Pancasila',
    difficulty: 3,
    visualEmoji: '🗣️✨',
    prompt: 'Mengakui kesalahan dan berani meminta maaf dengan jujur kepada teman mencerminkan karakter ...',
    options: ['Sombong', 'Penakut', 'Pembohong', 'Jujur dan berjiwa besar'],
    correctIndex: 3,
    visualExplanation: 'Kejujuran dan keberanian meminta maaf memperkuat nilai kemanusiaan dan persatuan.',
  },
];

export const QUESTION_MAP: Record<string, Question> = Object.fromEntries(
  QUESTION_BANK.map((q) => [q.id, q])
);

const RECENT_QUESTIONS_KEY = 'lari_pintar_recent_questions_v1';

function getRecentQuestionIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(RECENT_QUESTIONS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((x) => typeof x === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function recordRecentQuestionIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    const existing = Array.from(getRecentQuestionIds());
    const merged = [...existing, ...ids];
    // Reset history window gracefully once most of the 120-question bank has been seen
    const trimmed =
      merged.length >= QUESTION_BANK.length - 16
        ? ids.slice(-32)
        : merged.slice(-96);
    window.localStorage.setItem(RECENT_QUESTIONS_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors
  }
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Shuffles the 4 answer choices (A-D) while preserving the correct answer index,
 * so students cannot memorize fixed option letters across attempts.
 */
export function shuffleQuestionOptions(question: Question): Question {
  const indexed = question.options.map((text, idx) => ({
    text,
    isCorrect: idx === question.correctIndex,
  }));
  const shuffled = shuffleArray(indexed);
  const nextCorrect = shuffled.findIndex((item) => item.isCorrect) as 0 | 1 | 2 | 3;
  return {
    ...question,
    options: [
      shuffled[0].text,
      shuffled[1].text,
      shuffled[2].text,
      shuffled[3].text,
    ],
    correctIndex: nextCorrect >= 0 ? nextCorrect : 0,
  };
}

/**
 * Picks 8 primary questions ordered Easy (Gates 1-3) -> Medium (Gates 4-6) -> Focus Challenge (Gates 7-8)
 * plus 8 reserve replacement questions, prioritizing unseen questions from recent history.
 */
function pickProgressiveDeck(
  pool: Question[],
  excludeIds: Set<string>,
  recentIds: Set<string>
): string[] {
  const freshPool = pool.filter((q) => !excludeIds.has(q.id) && !recentIds.has(q.id));
  const backupPool = pool.filter((q) => !excludeIds.has(q.id) && recentIds.has(q.id));

  const pickTier = (diff: 1 | 2 | 3, count: number, alreadyUsed: Set<string>): Question[] => {
    const freshTier = shuffleArray(freshPool.filter((q) => q.difficulty === diff && !alreadyUsed.has(q.id)));
    const backupTier = shuffleArray(backupPool.filter((q) => q.difficulty === diff && !alreadyUsed.has(q.id)));
    return [...freshTier, ...backupTier].slice(0, count);
  };

  const used = new Set<string>();
  const primary: Question[] = [];

  for (const [diff, count] of [
    [1, 3],
    [2, 3],
    [3, 2],
  ] as const) {
    const picked = pickTier(diff, count, used);
    picked.forEach((q) => {
      primary.push(q);
      used.add(q.id);
    });
  }

  // Fill up to 8 if a single-subject pool ran low after exclusions
  const remainingFresh = shuffleArray(freshPool.filter((q) => !used.has(q.id)));
  const remainingBackup = shuffleArray(backupPool.filter((q) => !used.has(q.id)));
  const remainingPool = [...remainingFresh, ...remainingBackup];
  while (primary.length < 8 && remainingPool.length > 0) {
    const next = remainingPool.shift()!;
    primary.push(next);
    used.add(next.id);
  }

  // Fallback across whole bank if single-subject pool had <16 unseen after P1 exclusion
  const allFreshFallback = shuffleArray(
    QUESTION_BANK.filter((q) => !used.has(q.id) && !excludeIds.has(q.id) && !recentIds.has(q.id))
  );
  const allBackupFallback = shuffleArray(
    QUESTION_BANK.filter((q) => !used.has(q.id) && !excludeIds.has(q.id) && recentIds.has(q.id))
  );
  const globalPool = [...allFreshFallback, ...allBackupFallback];

  while (primary.length < 8 && globalPool.length > 0) {
    const next = globalPool.shift()!;
    primary.push(next);
    used.add(next.id);
  }

  const reserves = [...remainingPool, ...globalPool].slice(0, 8);
  return [...primary, ...reserves].slice(0, 16).map((q) => q.id);
}

/**
 * Picks a brand-new unseen question within an active race (never repeats any ID in `usedInMatch`),
 * prioritizing the chosen subject before falling back to the rest of the 120-question bank.
 */
export function pickNextUnseenQuestion(
  subject: SubjectId,
  deckIds: string[],
  usedInMatch: Set<string>,
  preferredDifficulty?: 1 | 2 | 3,
  opponentReservedIds?: Set<string>
): Question {
  // 1. Check player's pre-dealt deck for any unused ID
  for (const id of deckIds) {
    if (!usedInMatch.has(id) && QUESTION_MAP[id]) {
      usedInMatch.add(id);
      return shuffleQuestionOptions(QUESTION_MAP[id]);
    }
  }

  // 2. Pull fresh unused question matching subject (avoiding opponent's active IDs when possible)
  const subjectPool =
    subject === 'all' ? QUESTION_BANK : QUESTION_BANK.filter((q) => q.subject === subject);

  const candidates = shuffleArray(
    subjectPool.filter(
      (q) => !usedInMatch.has(q.id) && !(opponentReservedIds?.has(q.id) ?? false)
    )
  );
  if (candidates.length > 0) {
    const diffMatch = preferredDifficulty
      ? candidates.find((q) => q.difficulty === preferredDifficulty)
      : undefined;
    const chosen = diffMatch ?? candidates[0];
    usedInMatch.add(chosen.id);
    return shuffleQuestionOptions(chosen);
  }

  // 3. Pull unused question from the full 120-question bank
  const globalCandidates = shuffleArray(
    QUESTION_BANK.filter(
      (q) => !usedInMatch.has(q.id) && !(opponentReservedIds?.has(q.id) ?? false)
    )
  );
  if (globalCandidates.length > 0) {
    const chosen = globalCandidates[0];
    usedInMatch.add(chosen.id);
    return shuffleQuestionOptions(chosen);
  }

  // 4. Ultimate fallback if a player somehow exhausted all 120 questions in a single marathon race
  const anyUnseen = shuffleArray(QUESTION_BANK.filter((q) => !usedInMatch.has(q.id)));
  const fallback = anyUnseen[0] ?? QUESTION_BANK[Math.floor(Math.random() * QUESTION_BANK.length)];
  usedInMatch.add(fallback.id);
  return shuffleQuestionOptions(fallback);
}

/**
 * Helper to build N completely disjoint progressive decks (Easy -> Medium -> Focus -> Reserves).
 */
function buildDisjointDecks(
  subject: SubjectId,
  playerCount: number,
  deckSize: number
): string[][] {
  const primaryPool =
    subject === 'all'
      ? QUESTION_BANK
      : QUESTION_BANK.filter((q) => q.subject === subject);

  const recentIds = getRecentQuestionIds();
  const excluded = new Set<string>();
  const decks: string[][] = [];

  for (let p = 0; p < playerCount; p++) {
    const picked = pickProgressiveDeck(primaryPool, excluded, recentIds).slice(0, deckSize);
    picked.forEach((id) => excluded.add(id));
    decks.push(picked);
  }

  const allFallback = shuffleArray(
    QUESTION_BANK.filter((q) => !excluded.has(q.id)).map((q) => q.id)
  );
  for (let p = 0; p < playerCount; p++) {
    while (decks[p].length < deckSize && allFallback.length > 0) {
      decks[p].push(allFallback.shift()!);
    }
  }

  recordRecentQuestionIds(decks.flat());
  return decks;
}

/**
 * Builds 48 distinct question IDs stored on RaceRoom for up to 4 live online players:
 * - Slot 0 (Host): indices 0..11
 * - Slot 1: indices 12..23
 * - Slot 2: indices 24..35
 * - Slot 3: indices 36..47
 */
export function buildRaceQuestionIds(subject: SubjectId): string[] {
  return buildDisjointDecks(subject, 4, 12).flat();
}

export function buildDualQuestionDecks(subject: SubjectId): {
  p1Ids: string[];
  p2Ids: string[];
} {
  const [p1Ids, p2Ids] = buildDisjointDecks(subject, 2, 16);
  return { p1Ids, p2Ids };
}
