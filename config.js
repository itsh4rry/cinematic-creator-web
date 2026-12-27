/* =====================================================================
   KONFIGURASI WEBSITE — Edit konten, merek, media sosial & video di sini
   ===================================================================== */
const CONFIG = {
  brand: {
    prefix: "lensa",
    highlight: "alam",
    subtitle: "DIGITAL CREATOR",
    fullName: "LensaAlam",
    domain: "lensaalam.id",
    tagline: "Tiga Dunia. Satu Semesta."
  },

  /* Kosongkan ("") tautan mana saja untuk menyembunyikan tombolnya */
  socials: {
    youtube: "https://www.youtube.com/@lensaalam",
    tiktok: "https://www.tiktok.com/@lensaalam",
    instagram: "https://www.instagram.com/lensaalam",
    facebook: "",
    threads: ""
  },
  whatsapp: "6281234567890",
  email: "halo@lensaalam.id",

  /* Set true jika klik kartu video ingin langsung membuka tab YouTube */
  directYoutube: false,
  autoplayMs: 8000,

  marquee: [
    "Tiga Dunia",
    "Satu Semesta",
    "Dunia Laut Dalam",
    "Rimba Nusantara",
    "Planet & Luar Angkasa",
    "Satu Menit · Satu Ilmu · Satu Manfaat"
  ],

  /* Hero Karusel (2 Dunia dengan objek foreground di depan teks) */
  scenes: [
    {
      world: "laut",
      eyebrow: "JELAJAHI DUNIA SATWA",
      headline: "HIDUPAN LAUT DALAM",
      label: "Dunia Hidupan Laut",
      caption: "Lautan menutupi lebih dari 70% permukaan Bumi — dan sebagian besar kedalamannya masih menyimpan misteri.",
      bg: "assets/hero-laut-bg.jpg",
      fg: "assets/fg-laut.png",
      free: { x: "50%", b: "8%", w: "min(45vw, 720px, 95vh)", ar: "1.675", mx: "50%", mb: "20%", mw: "92vw" },
      hotspots: [
        { x: "43%", y: "26%", sci: "Chelonia mydas", title: "Kompas Magnetik Bumi", text: "Penyu hijau membaca medan magnet Bumi untuk kembali ke pantai tempat ia menetas 30 tahun kemudian.", stat: "Navigasi · > 2.600 km" },
        { x: "72%", y: "74%", sci: "Adaptasi Hidrodinamis", title: "Sirip Dayung Samudra", text: "Struktur sirip depan menyerupai sayap burung, menghasilkan daya dorong efisien tanpa menguras energi.", stat: "Kecepatan · hingga 35 km/jam" }
      ]
    },
    {
      world: "darat",
      eyebrow: "JELAJAHI DUNIA KEHIDUPAN",
      headline: "SATWA DI RIMBA",
      label: "Dunia Satwa Darat",
      caption: "Dari kanopi hutan hujan tropis hingga savana vulkanik — daratan menyimpan kisah ketangguhan yang luar biasa.",
      bg: "assets/hero-darat-bg.jpg",
      fg: "assets/fg-darat.png",
      free: { x: "50%", b: "2%", w: "min(35vw, 620px, 70vh)", ar: "1.0865", mx: "50%", mb: "16%", mw: "84vw" },
      hotspots: [
        { x: "30%", y: "14%", sci: "Panthera tigris sumatrae", title: "Penglihatan Malam 6×", text: "Lapisan tapetum lucidum di balik retina memantulkan cahaya redup, ideal untuk berburu di rimba gelap.", stat: "Status · Kritis (Endemik)" },
        { x: "58%", y: "39%", sci: "Kamuflase Alami", title: "Belang Bak Sidik Jari", text: "Tidak ada dua harimau yang memiliki pola belang identik — polanya bahkan tercetak hingga ke kulit.", stat: "Habitat · Hutan Hujan Sumatera" }
      ]
    },
    {
      world: "angkasa",
      eyebrow: "JELAJAHI ALAM SEMESTA",
      headline: "LUAR ANGKASA",
      label: "Dunia Luar Angkasa & Planet",
      caption: "Dari badai raksasa Jupiter hingga cincin es Saturnus — semesta menyimpan miliaran dunia yang menakjubkan.",
      bg: "assets/hero-angkasa-bg.jpg",
      fg: "assets/fg-angkasa.png",
      free: { x: "50%", b: "12%", w: "min(56vw, 820px, 95vh)", ar: "2.2124", mx: "50%", mb: "22%", mw: "94vw" },
      hotspots: [
        { x: "20%", y: "48%", sci: "Saturnus · Sistem Cincin", title: "Cincin Es Raksasa", text: "Tersusun dari miliaran bongkahan es dan batu purba selebar 282.000 km, namun tebal rata-ratanya hanya sekitar 10 meter.", stat: "Lebar · 282.000 km" },
        { x: "50%", y: "16%", sci: "Fenomena Atmosfer", title: "Badai Heksagon Kutub", text: "Arus jet raksasa berbentuk segi enam simetris berputar abadi di kutub utara Saturnus dengan lebar 2× diameter Bumi.", stat: "Diameter · 29.000 km" }
      ]
    }
  ],

  /* Section 02: Tiga Dunia */
  worlds: {
    laut: {
      no: "I",
      title: "Dunia Hidupan Laut",
      text: "Dari zona abisal yang gelap hingga terumbu karang bercahaya — kenali makhluk menakjubkan di bawah permukaan.",
      img: "assets/hero-laut-bg.jpg",
      fg: "assets/fg-laut.png",
      cats: ["Laut Dalam", "Pemangsa Laut", "Terumbu Karang", "Perilaku Laut"]
    },
    darat: {
      no: "II",
      title: "Dunia Satwa Darat",
      text: "Mamalia liar, reptilia purba, hingga penghuni kanopi — kisah bertahan hidup di hutan hujan tropis Nusantara.",
      img: "assets/hero-darat-bg.jpg",
      fg: "assets/fg-darat.png",
      cats: ["Mamalia Liar", "Reptilia", "Hutan Hujan", "Perilaku Satwa"]
    },
    angkasa: {
      no: "III",
      title: "Dunia Luar Angkasa",
      text: "Planet tata surya, cincin es Saturnus, badai Jupiter, hingga lubang hitam — menembus batas ruang antar-bintang.",
      img: "assets/hero-angkasa-bg.jpg",
      fg: "assets/fg-angkasa.png",
      cats: ["Planet Tata Surya", "Cincin & Bulan", "Lubang Hitam", "Eksoplanet"]
    }
  },

  /* Section 01: Dokumenter Pilihan Utama */
  featured: {
    id: "LA-DOC-001",
    world: "laut",
    category: "Laut Dalam",
    title: "Semakin Dalam, Semakin Aneh",
    subtitle: "Rahsia Zona Abisal Lautan",
    duration: "11:42",
    date: "2026-12-18",
    thumb: "assets/thumb-featured.jpg",
    youtube: "https://www.youtube.com/@lensaalam",
    synopsis: "Semakin jauh kita menyelam meninggalkan cahaya matahari, semakin asing bentuk kehidupan yang muncul. Dokumenter panjang ini mengajak Anda menuruni lapisan demi lapisan samudra — menuju dunia bertekanan ekstrem yang bercahaya dalam gelap."
  },

  /* Jadwal Akan Datang (offsetHours otomatis dihitung dari waktu sekarang agar countdown selalu aktif) */
  upcoming: [
    {
      format: "Dokumenter",
      world: "angkasa",
      title: "Jupiter & Europa: Samudra Tersembunyi di Balik Kerak Es",
      thumb: "assets/thumb-planets.jpg",
      offsetHours: 29
    },
    {
      format: "Dokumenter",
      world: "darat",
      title: "Penjaga Rimba Sumatera: Jejak Terakhir Sang Harimau",
      thumb: "assets/thumb-borneo.jpg",
      offsetHours: 74
    },
    {
      format: "Dokumenter",
      world: "laut",
      title: "Cahaya di Zona Tengah Malam: Bioluminesensi Laut Dalam",
      thumb: "assets/thumb-featured.jpg",
      offsetHours: 122
    },
    {
      format: "Shorts",
      world: "angkasa",
      title: "Apa yang Terjadi Jika Kita Jatuh ke Dalam Lubang Hitam?",
      thumb: "assets/short-blackhole.jpg",
      offsetHours: 5
    },
    {
      format: "Shorts",
      world: "laut",
      title: "Kenapa Ikan Badut Kebal Terhadap Sengatan Anemon?",
      thumb: "assets/short-coral.jpg",
      offsetHours: 14
    },
    {
      format: "Shorts",
      world: "angkasa",
      title: "Mengapa Langit di Planet Mars Berwarna Biru Saat Senja?",
      thumb: "assets/short-mars.jpg",
      offsetHours: 36
    },
    {
      format: "Shorts",
      world: "darat",
      title: "Bisa Komodo: Mitos Bakteri atau Racun Mematikan?",
      thumb: "assets/short-komodo.jpg",
      offsetHours: 60
    },
    {
      format: "Shorts",
      world: "laut",
      title: "Indra Keenam Hiu: Mendeteksi Detak Jantung dari Jauh",
      thumb: "assets/thumb-shark.jpg",
      offsetHours: 88
    }
  ],

  /* Section 03: Perpustakaan Video (Dokumenter panjang + Shorts) */
  videos: [
    {
      id: "doc-space-1",
      world: "angkasa",
      long: true,
      topic: "Planet Tata Surya",
      title: "Melintasi 8 Planet Tata Surya: Dari Neraka Venus hingga Badai Jupiter",
      date: "2026-12-26",
      dur: "14:26",
      thumb: "assets/thumb-planets.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Perjalanan sinematik menyusuri setiap planet di Tata Surya — cuaca ekstrem, cincin es Saturnus, dan bulan Europa yang mungkin menyimpan kehidupan."
    },
    {
      id: "doc-1",
      world: "laut",
      long: true,
      topic: "Laut Dalam",
      title: "Semakin Dalam, Semakin Aneh: Rahasia Dunia Laut Dalam",
      date: "2026-12-22",
      dur: "11:42",
      thumb: "assets/thumb-featured.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Ekspedisi visual menuruni zona senja hingga palung abisal untuk mengenal bioluminesensi dan adaptasi makhluk laut dalam."
    },
    {
      id: "doc-2",
      world: "darat",
      long: true,
      topic: "Hutan Hujan",
      title: "Borneo: Kehidupan Liar dari Kanopi hingga Lantai Hutan",
      date: "2026-12-19",
      dur: "09:18",
      thumb: "assets/thumb-borneo.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Menyusuri lapisan vertikal hutan hujan tertua di dunia, tempat orangutan, enggang, dan ribuan spesies hidup berdampingan."
    },
    {
      id: "doc-3",
      world: "laut",
      long: true,
      topic: "Pemangsa Laut",
      title: "Pemangsa Puncak Samudra: Evolusi Hiu Selama 400 Juta Tahun",
      date: "2026-12-12",
      dur: "08:54",
      thumb: "assets/thumb-shark.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Lebih tua dari pepohonan dan dinosaurus — bagaimana hiu menyempurnakan anatomi pemburu paling efisien di lautan?"
    },
    {
      id: "sh-sp-1",
      world: "angkasa",
      long: false,
      topic: "Lubang Hitam",
      title: "Lubang Hitam Membengkokkan Waktu & Cahaya: Begini Cara Kerjanya",
      date: "2026-12-27",
      thumb: "assets/short-blackhole.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Gravitasi ekstrem di sekitar horizon peristiwa melengkungkan ruang-waktu hingga satu jam di dekatnya bisa setara bertahun-tahun di Bumi."
    },
    {
      id: "sh-sp-2",
      world: "angkasa",
      long: false,
      topic: "Planet Tata Surya",
      title: "Mars Pernah Memiliki Lautan Luas — Ke Mana Semua Airnya Pergi?",
      date: "2026-12-26",
      thumb: "assets/short-mars.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Ketika medan magnet Mars melemah miliaran tahun lalu, angin matahari perlahan mengikis atmosfer dan menguapkan samudranya ke angkasa."
    },
    {
      id: "sh-sp-3",
      world: "angkasa",
      long: false,
      topic: "Cincin & Bulan",
      title: "Cincin Saturnus Ternyata Sedang Menghilang Secara Perlahan!",
      date: "2026-12-25",
      thumb: "assets/hero-angkasa-bg.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Fenomena 'hujan cincin' menarik ribuan kilogram partikel es ke atmosfer Saturnus setiap detiknya — cincin indahnya bersifat sementara."
    },
    {
      id: "sh-sp-4",
      world: "angkasa",
      long: false,
      topic: "Planet Tata Surya",
      title: "Badai Merah Raksasa Jupiter Lebih Besar dari Seluruh Planet Bumi!",
      date: "2026-12-23",
      thumb: "assets/thumb-planets.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Siklon raksasa berkecepatan lebih dari 600 km/jam ini telah mengamuk terus-menerus selama lebih dari 300 tahun."
    },
    {
      id: "sh-sp-5",
      world: "angkasa",
      long: false,
      topic: "Eksoplanet",
      title: "Hujan Berlian di Neptunus & Uranus: Fakta Sains atau Mitos?",
      date: "2026-12-16",
      thumb: "assets/short-blackhole.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Tekanan dan suhu luar biasa di dalam mantel metana raksasa es ini memampatkan atom karbon menjadi kristal berlian nyata."
    },
    {
      id: "sh-1",
      world: "laut",
      long: false,
      topic: "Terumbu Karang",
      title: "Mengapa Ikan Badut Tidak Pernah Disengat Anemon Laut?",
      date: "2026-12-25",
      thumb: "assets/short-coral.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Lapisan lendir khusus pada tubuh ikan badut membuatnya kebal terhadap ribuan sel penyengat anemon."
    },
    {
      id: "sh-2",
      world: "darat",
      long: false,
      topic: "Reptilia",
      title: "Komodo: Kadal Terbesar di Bumi dengan Penciuman 4 Kilometer",
      date: "2026-12-25",
      thumb: "assets/short-komodo.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Lidah bercabang Komodo memetakan molekul aroma di udara untuk melacak mangsa dari jarak berkilo-kilometer."
    },
    {
      id: "sh-3",
      world: "laut",
      long: false,
      topic: "Laut Dalam",
      title: "Ikan Anglerfish: Lentera Hidup di Kegelapan 4.000 Meter",
      date: "2026-12-24",
      thumb: "assets/thumb-featured.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Cahaya biru pada antena anglerfish sebenarnya dihasilkan oleh jutaan bakteri bioluminesen yang bersimbiosis dengannya."
    },
    {
      id: "sh-4",
      world: "darat",
      long: false,
      topic: "Mamalia Liar",
      title: "Orangutan Kalimantan: Arsitek Kanopi yang Cerdas",
      date: "2026-12-23",
      thumb: "assets/thumb-borneo.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Dalam kurang dari 10 menit, orangutan mampu merangkai ranting menjadi tempat tidur empuk di ketinggian 25 meter."
    },
    {
      id: "sh-5",
      world: "laut",
      long: false,
      topic: "Pemangsa Laut",
      title: "Kulit Hiu Ternyata Dilapisi Ribuan Gigi Mikroskopis!",
      date: "2026-12-22",
      thumb: "assets/thumb-shark.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Sisik dermal denticles mengurangi gesekan air dan menginspirasi desain baju renang serta lambung kapal modern."
    },
    {
      id: "sh-6",
      world: "darat",
      long: false,
      topic: "Perilaku Satwa",
      title: "Kenapa Belang Setiap Harimau Sumatera Berbeda Seperti Sidik Jari?",
      date: "2026-12-21",
      thumb: "assets/hero-darat-bg.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Pola belang harimau bukan hanya pada bulunya, melainkan tercetak langsung hingga ke kulitnya."
    },
    {
      id: "sh-7",
      world: "laut",
      long: false,
      topic: "Perilaku Laut",
      title: "Bagaimana Penyu Hijau Menemukan Pantai Kelahirannya 30 Tahun Kemudian?",
      date: "2026-12-20",
      thumb: "assets/hero-laut-bg.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Penyu memiliki kompas biologis yang membaca medan magnet Bumi dengan presisi luar biasa."
    },
    {
      id: "sh-8",
      world: "ilmu",
      long: false,
      topic: "Sains & Alam",
      title: "Mengapa Cahaya Matahari Hilang Total di Kedalaman 1.000 Meter?",
      date: "2026-12-18",
      thumb: "assets/hero-laut-bg.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Air menyerap warna merah terlebih dahulu, lalu kuning dan hijau, hingga hanya biru pekat yang tersisa sebelum gelap gulita."
    },
    {
      id: "sh-9",
      world: "ilmu",
      long: false,
      topic: "Sains & Alam",
      title: "Hutan Hujan Tropis Menciptakan Hujannya Sendiri — Begini Caranya",
      date: "2026-11-28",
      thumb: "assets/hero-darat-bg.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Transpirasi miliaran daun membentuk 'sungai terbang' uap air yang memicu awan hujan setiap sore."
    },
    {
      id: "sh-10",
      world: "ilmu",
      long: false,
      topic: "Sains & Alam",
      title: "Tekanan di Palung Mariana Setara 50 Pesawat Jumbo di Atas Tubuh Kita",
      date: "2026-11-21",
      thumb: "assets/thumb-featured.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Namun ikan siput laut dalam tetap hidup tenang berkat molekul TMAO yang melindungi protein selnya."
    },
    {
      id: "sh-11",
      world: "laut",
      long: false,
      topic: "Terumbu Karang",
      title: "Terumbu Karang Hanya 1% Lautan tapi Menghidupi 25% Spesies Laut",
      date: "2026-11-16",
      thumb: "assets/short-coral.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Kota metropolis bawah air yang dibangun oleh polip karang mungil selama ribuan tahun."
    },
    {
      id: "sh-12",
      world: "darat",
      long: false,
      topic: "Reptilia",
      title: "Bagaimana Sisik Komodo Berfungsi Seperti Baju Zirah Logam?",
      date: "2026-11-10",
      thumb: "assets/short-komodo.jpg",
      youtube: "https://www.youtube.com/@lensaalam",
      desc: "Di bawah kulit Komodo dewasa terdapat tulang-tulang kecil bernama osteoderm yang membentuk perisai alami."
    }
  ]
};
