import { ItemDef, JobDef, MallAssetDef, NpcDef } from './types';

export const TILE = 32;
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
export const MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember'
];

export function rp(n: number): string {
  return 'Rp ' + Math.round(n).toLocaleString('id-ID');
}

export function formatClock(min: number): string {
  const m = Math.floor(min) % 1440;
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function getRelStage(pts: number, isPartner?: boolean): string {
  if (isPartner) return 'Pacar Resmi 💕';
  if (pts >= 100) return 'Siap Pacaran 💖';
  if (pts >= 75) return 'PDKT / Dekat';
  if (pts >= 50) return 'Teman Dekat';
  if (pts >= 25) return 'Teman';
  return 'Kenalan';
}

export function xpForLevel(level: number): number {
  return 80 + (level - 1) * 55;
}

export interface StoryChapterDef {
  chapter: number;
  title: string;
  summary: string;
  goalHint: string;
  rewardXp: number;
  rewardCash: number;
}

export const STORY_CHAPTERS: StoryChapterDef[] = [
  {
    chapter: 1,
    title: 'Bab 1: Anak Kos Baru di Tebet',
    summary:
      'Hari pertama merantau di Jakarta. Kenali Mbak Yanti & Pak Hendra di kompleks Tebet, jaga perut tetap kenyang, lalu kirim lamaran pertamamu di KerjaKuy.',
    goalHint: 'Sapa Mbak Yanti / Pak Hendra & kirim lamaran kerja lewat Ponsel [E] → KerjaKuy.',
    rewardXp: 60,
    rewardCash: 50000
  },
  {
    chapter: 2,
    title: 'Bab 2: Panggilan Menara Nusantara',
    summary:
      'Undangan interview menanti di Pusat Kota Sudirman! Pastikan badan bersih & rapi, lalu temui Bu Rina di Menara Nusantara untuk membuktikan kualitasmu.',
    goalHint: 'Naik TransJakarta/MRT ke Pusat Kota & hadiri interview dengan Bu Rina.',
    rewardXp: 90,
    rewardCash: 100000
  },
  {
    chapter: 3,
    title: 'Bab 3: Ritme Senja Ibu Kota',
    summary:
      'Selesaikan shift kerja pertamamu, raih penghasilan stabil, dan bangun kedekatan dengan para kenalan barumu di Kafe Senja atau Sudirman.',
    goalHint: 'Selesaikan 1 shift kantor & raih Kedekatan ≥ 35 dengan salah satu teman kota.',
    rewardXp: 120,
    rewardCash: 175000
  },
  {
    chapter: 4,
    title: 'Bab 4: Keseimbangan Hidup & Jejaring Kota',
    summary:
      'Jangan sampai tumbang oleh rutinitas! Periksakan kesehatan ke dr. Nadia di Klinik Sehat Tebet atau temukan inspirasi baru di Galeri Seni Kota bersama Siska & Gabriella.',
    goalHint: 'Kenalan dengan dr. Nadia / Siska (atau kunjungi Klinik Sehat / Galeri Seni Kota).',
    rewardXp: 140,
    rewardCash: 200000
  },
  {
    chapter: 5,
    title: 'Bab 5: Liburan ke Gunung & Pantai',
    summary:
      'Hidup bukan cuma lembur! Naik bus wisata ke Puncak Pinus atau Pantai Pasir Putih untuk berjalan di kebun teh, berendam air panas, atau memancing di dermaga.',
    goalHint: 'Kunjungi Puncak Pinus atau Pantai Pasir Putih lewat Halte/OjolGo (atau tangkap 1 ikan).',
    rewardXp: 160,
    rewardCash: 250000
  },
  {
    chapter: 6,
    title: 'Bab 6: Rindu & Pulang Kampung ke Mekar Sari',
    summary:
      'Ibu dan Ayah selalu menunggumu di Desa Mekar Sari! Naik Bus Mudik di Terminal atau KRL menuju Kampung Halaman, cicipi masakan Ibu, dan sapa Laras serta warga desa.',
    goalHint: 'Pulang kampung ke Desa Mekar Sari & temui Ibu / Ayah di Rumah Keluarga.',
    rewardXp: 200,
    rewardCash: 300000
  },
  {
    chapter: 7,
    title: 'Bab 7: Puncak Karier & Pacaran Resmi',
    summary:
      'Saatnya menggapai masa depan gemilang! Raih promosi kerja Level 2+, ajak seseorang spesial berpacaran resmi (Kedekatan 100), atau miliki kendaraan/apartemen impian.',
    goalHint: 'Ajak pacaran resmi (Kedekatan ≥ 100), raih promosi Level 2+, atau beli aset impian di Mall.',
    rewardXp: 300,
    rewardCash: 500000
  }
];

export const ITEMS: Record<string, ItemDef> = {
  // Makanan Berat (1x makan kenyang 100%)
  nasi_uduk: {
    name: 'Nasi Uduk Komplit',
    price: 18000,
    type: 'food',
    hunger: 100,
    thirst: 0,
    mood: 10,
    energy: 14,
    desc: 'Satu porsi penuh bihun, orek tempe & sambal. Sekali makan langsung kenyang!'
  },
  ayam_geprek: {
    name: 'Ayam Geprek Lv.3',
    price: 24000,
    type: 'food',
    hunger: 100,
    thirst: -6,
    mood: 16,
    energy: 16,
    desc: 'Pedas mantap porsi besar favorit anak kos & kantor.'
  },
  indomie_telor: {
    name: 'Mie Kuah Telor Jumbo',
    price: 15000,
    type: 'food',
    hunger: 100,
    thirst: 10,
    mood: 12,
    energy: 10,
    desc: 'Hangat mengenyangkan, penyelamat sejati akhir bulan.'
  },
  sate_taichan: {
    name: 'Sate Taichan + Lontong',
    price: 28000,
    type: 'food',
    hunger: 100,
    thirst: -4,
    mood: 18,
    energy: 12,
    desc: 'Kuliner malam favorit Jakarta dengan lontong padat.'
  },
  bento_mall: {
    name: 'Chicken Teriyaki Bento',
    price: 48000,
    type: 'food',
    hunger: 100,
    thirst: 6,
    mood: 24,
    energy: 22,
    desc: 'Makan siang mewah bergizi di Grand Plaza.'
  },
  ramen_spesial: {
    name: 'Ramen Miso Chashu Spesial',
    price: 58000,
    type: 'food',
    hunger: 100,
    thirst: 18,
    mood: 28,
    energy: 24,
    desc: 'Kaldu miso gurih hangat khas resto lantai atas Grand Plaza.'
  },
  sushi_platter: {
    name: 'Sushi Salmon Platter (8 pcs)',
    price: 75000,
    type: 'food',
    hunger: 92,
    thirst: 0,
    mood: 32,
    energy: 22,
    desc: 'Salmon segar, nigiri & maki estetik — cocok buat reward payday!'
  },
  matcha_parfait: {
    name: 'Kyoto Matcha Parfait',
    price: 42000,
    type: 'drink',
    hunger: 25,
    thirst: 32,
    mood: 30,
    energy: 18,
    desc: 'Es krim matcha, mochi lembut & kacang merah manis.'
  },
  boba_brown_sugar: {
    name: 'Boba Fresh Milk Brown Sugar',
    price: 34000,
    type: 'drink',
    hunger: 16,
    thirst: 42,
    mood: 24,
    energy: 20,
    desc: 'Mutiara kenyal hangat dengan gula aren premium Mall.'
  },
  ikan_bakar: {
    name: 'Ikan Bakar Sambal Matah',
    price: 42000,
    type: 'food',
    hunger: 100,
    thirst: 0,
    mood: 24,
    energy: 20,
    desc: 'Ikan laut segar bakar khas Pantai Senja.'
  },
  nasi_kucing_kampung: {
    name: 'Nasi Kucing Komplit Angkringan',
    price: 12000,
    type: 'food',
    hunger: 100,
    thirst: 0,
    mood: 18,
    energy: 16,
    desc: 'Sajian tradisional hangat khas Desa Mekar Sari.'
  },
  jagung_bakar: {
    name: 'Jagung Bakar Mentega Pedas',
    price: 15000,
    type: 'food',
    hunger: 45,
    thirst: 0,
    mood: 16,
    energy: 10,
    desc: 'Camilan hangat cocok disantap di udara sejuk pegunungan.'
  },

  // Gerobak Gorengan & Angkringan
  gorengan_mix: {
    name: 'Paket Gorengan Hangat (5 pcs)',
    price: 10000,
    type: 'food',
    hunger: 42,
    thirst: -4,
    mood: 14,
    energy: 8,
    desc: 'Bakwan sayur, tahu isi & tempe mendoan hangat dengan cabai rawit.'
  },
  risoles_mayo: {
    name: 'Risoles Mayo Lumer',
    price: 12000,
    type: 'food',
    hunger: 38,
    thirst: 0,
    mood: 16,
    energy: 10,
    desc: 'Kulit renyah berisi smoked beef, telur & saus mayo gurih.'
  },
  pisang_goreng: {
    name: 'Pisang Goreng Keju Crispy',
    price: 14000,
    type: 'food',
    hunger: 40,
    thirst: 0,
    mood: 18,
    energy: 12,
    desc: 'Pisang tanduk manis dengan taburan keju & coklat.'
  },
  kue_lapis: {
    name: 'Kue Lapis Pandan Kampung',
    price: 18000,
    type: 'food',
    hunger: 48,
    thirst: 0,
    mood: 22,
    energy: 14,
    desc: 'Kue basah legit favorit Ibu, Ayah, dan Laras di Desa Mekar Sari.'
  },
  es_doger: {
    name: 'Es Doger Kelapa Muda',
    price: 12000,
    type: 'drink',
    hunger: 15,
    thirst: 48,
    mood: 20,
    energy: 10,
    desc: 'Serutan es pink segar dengan tape, ketan hitam & pacar cina.'
  },

  // Minuman, Kesehatan & Camilan
  es_teh: {
    name: 'Es Teh Manis',
    price: 6000,
    type: 'drink',
    hunger: 0,
    thirst: 42,
    mood: 6,
    energy: 4,
    desc: 'Segar meredakan panas kota.'
  },
  air_mineral: {
    name: 'Air Mineral 600ml',
    price: 5000,
    type: 'drink',
    hunger: 0,
    thirst: 45,
    mood: 0,
    energy: 4,
    desc: 'Hidrasi bersih tanpa gula.'
  },
  kopi_aren: {
    name: 'Kopi Susu Gula Aren',
    price: 22000,
    type: 'drink',
    hunger: 8,
    thirst: 35,
    mood: 16,
    energy: 24,
    desc: 'Bahan bakar wajib budak korporat! (Disukai Dimas & Ayah)'
  },
  matcha_latte: {
    name: 'Iced Matcha Latte',
    price: 32000,
    type: 'drink',
    hunger: 10,
    thirst: 36,
    mood: 20,
    energy: 18,
    desc: 'Creamy & menenangkan. (Disukai Alya, Gabriella, Siska & Bu Rina)'
  },
  teh_hijau: {
    name: 'Teh Hijau Seduh Puncak',
    price: 18000,
    type: 'drink',
    hunger: 5,
    thirst: 45,
    mood: 24,
    energy: 20,
    desc: 'Aroma teh pegunungan segar (Disukai dr. Nadia & Ibu).'
  },
  roti_bakar: {
    name: 'Roti Bakar Coklat Keju',
    price: 20000,
    type: 'food',
    hunger: 48,
    thirst: 0,
    mood: 15,
    energy: 12,
    desc: 'Camilan nikmat teman ngopi sore.'
  },
  bandrek_hangat: {
    name: 'Bandrek Susu Jahe',
    price: 14000,
    type: 'drink',
    hunger: 8,
    thirst: 38,
    mood: 20,
    energy: 18,
    desc: 'Minuman rempah penghangat tubuh khas Puncak & Desa.'
  },
  es_kelapa: {
    name: 'Es Kelapa Muda Utuh',
    price: 16000,
    type: 'drink',
    hunger: 10,
    thirst: 58,
    mood: 22,
    energy: 14,
    desc: 'Air kelapa murni langsung dari batok segar di tepi pantai.'
  },
  vitamin_c: {
    name: 'Paket Vitamin & Imun Klinik',
    price: 25000,
    type: 'drink',
    hunger: 0,
    thirst: 25,
    mood: 12,
    energy: 35,
    desc: 'Suplemen racikan Klinik Sehat Tebet, langsung memulihkan stamina.'
  },
  jamu_ibu: {
    name: 'Jamu Beras Kencur Tradisional',
    price: 15000,
    type: 'drink',
    hunger: 10,
    thirst: 38,
    mood: 20,
    energy: 28,
    desc: 'Minuman herbal segar penyemangat kerja & kado kesehatan!'
  },

  // Hasil Pancing & Hadiah Spesial
  ikan_kakap: {
    name: 'Ikan Kakap Merah Segar',
    price: 45000,
    type: 'food',
    hunger: 75,
    thirst: 0,
    mood: 18,
    energy: 15,
    desc: 'Hasil pancingan laut berkualitas! Bisa dimasak, dijual, atau jadi kado spesial Gabriella.'
  },
  ikan_kerapu: {
    name: 'Ikan Kerapu Emas',
    price: 65000,
    type: 'food',
    hunger: 85,
    thirst: 0,
    mood: 22,
    energy: 18,
    desc: 'Tangkapan langka di dermaga pantai!'
  },
  kepiting_emas: {
    name: 'Kepiting Laut Segar',
    price: 85000,
    type: 'gift',
    desc: 'Tangkapan premium bernilai tinggi atau hadiah mewah.'
  },
  sketchbook: {
    name: 'Sketchbook Estetik',
    price: 65000,
    type: 'gift',
    desc: 'Kado seni bermakna (Sangat disukai Alya, Gabriella & Siska).'
  },
  keycap: {
    name: 'Artisan Keycap',
    price: 75000,
    type: 'gift',
    desc: 'Aksesori keyboard mekanik (Sangat disukai Dimas).'
  },
  bunga: {
    name: 'Buket Bunga Mini',
    price: 55000,
    type: 'gift',
    desc: 'Kado manis klasik yang disukai hampir semua karakter!'
  },
  buket_mawar: {
    name: 'Buket Mawar Floria Spesial',
    price: 95000,
    type: 'gift',
    desc: 'Buket romantis premium dari Toko Bunga Floria (+Poin Asmara ekstra!).'
  },
  batik_syal: {
    name: 'Syal Batik Tulis Nusantara',
    price: 90000,
    type: 'gift',
    desc: 'Kerajinan batik elegan dari Galeri Seni (Sangat disukai Ibu, Bu Rina, Mbak Yanti & Laras).'
  }
};

export const MALL_ASSETS: MallAssetDef[] = [
  // HP & Gadget
  { id: 'hp_standar', name: 'HP Android Baru Mulus', price: 1800000, type: 'phone', category: 'hp', phoneTierVal: 'standar', desc: 'Ganti layar retak! Tampilan ponsel bersih, jernih & lebih nyaman.' },
  { id: 'hp_flagship', name: 'NusaPhone Pro Titanium', price: 7500000, type: 'phone', category: 'hp', phoneTierVal: 'flagship', desc: 'Flagship bezel titanium super elegan — simbol sukses anak kota!' },
  { id: 'laptop', name: 'Laptop Kerja Pro', price: 4500000, type: 'asset', category: 'hp', desc: 'Buka proyek Freelance Rp 120.000 di meja kos/rumah & syarat kerja Tech.' },

  // Baju & Gaya
  { id: 'outfit_smart', name: 'Setelan Smart Casual', price: 250000, type: 'outfit', category: 'outfit', outfitVal: 'formal_charcoal', desc: 'Penampilan rapi kantor (+Bonus skor interview & kerja).' },
  { id: 'outfit_jaket', name: 'Jaket Kulit Street', price: 380000, type: 'outfit', category: 'outfit', outfitVal: 'jaket_kulit', desc: 'Gaya urban malam Jakarta yang keren & percaya diri.' },
  { id: 'outfit_batik', name: 'Batik Modern Elegan', price: 420000, type: 'outfit', category: 'outfit', outfitVal: 'batik_modern', desc: 'Kemeja batik marun kontemporer untuk acara & kencan spesial.' },
  { id: 'outfit_linen', name: 'Kemeja Linen Santai', price: 310000, type: 'outfit', category: 'outfit', outfitVal: 'kemeja_linen', desc: 'Kemeja krem adem cocok untuk jalan ke kafe, puncak & pantai.' },

  // Furnitur Kos & Rumah
  { id: 'furnitur_kos', name: 'Kasur & Meja Nyaman', price: 1400000, type: 'asset', category: 'furniture', desc: 'Tidur memulihkan 100% energi & mood ekstra setiap pagi.' },
  { id: 'furn_meja', name: 'Meja Kerja Kayu Estetik', price: 850000, type: 'asset', category: 'furniture', desc: 'Sudut kerja minimalis rapi (+Bonus mood & nyaman lembur).' },
  { id: 'furn_sofa', name: 'Sofa L-Shape Cozy', price: 2600000, type: 'asset', category: 'furniture', desc: 'Ruang santai empuk untuk istirahat sepulang naik MRT/KRL.' },
  { id: 'furn_lampu', name: 'Lampu Lantai Warm Ambient', price: 450000, type: 'asset', category: 'furniture', desc: 'Pencahayaan hangat ala kafe bikin kamar makin nyaman.' },
  { id: 'furn_monstera', name: 'Tanaman Monstera Keramik', price: 320000, type: 'asset', category: 'furniture', desc: 'Sentuhan hijau segar di sudut ruangan (+Mood istirahat).' },
  { id: 'furn_tv', name: 'Smart TV 55" Bioskop Rumah', price: 5200000, type: 'asset', category: 'furniture', desc: 'Nonton film & hiburan maksimal dari kamar sendiri.' },

  // Kendaraan & Properti
  { id: 'motor', name: 'Motor Matic Pribadi', price: 9500000, type: 'asset', category: 'vehicle', desc: 'Bebas melintas antar distrik & mudik kampung kapan saja!' },
  { id: 'mobil', name: 'City Car Hybrid', price: 42000000, type: 'asset', category: 'vehicle', desc: 'Pencapaian status! Anti hujan, nyaman & cepat ke semua wilayah.' },
  { id: 'apartemen', name: 'Down Payment Apartemen', price: 28000000, type: 'asset', category: 'property', desc: 'Milestone impian memiliki unit hunian di pusat kota!' },
  { id: 'rumah_cluster', name: 'Rumah Cluster Harmoni (Tebet)', price: 28000000, type: 'asset', category: 'property', desc: 'Rumah pribadi siap huni di Perumahan Harmoni Tebet! Bebas sewa kos & bisa dimasuki!' },
  { id: 'rumah', name: 'Rumah Impian Mewah', price: 85000000, type: 'asset', category: 'property', desc: 'Hunian prestisius di Perumahan Harmoni Tebet! Bebas sewa kos & fasilitas lengkap.' }
];

export const JOBS: JobDef[] = [
  { id: 'admin', title: 'Admin Operasional', company: 'PT Maju Jaya', officeMapId: 'kantor', officeName: 'Menara Nusantara', salary: 4800000, dailyAllowance: 45000, reqExp: 0, reqLaptop: false, minigame: 'data', desc: 'Input invoice, verifikasi angka & arsip operasional harian di Menara Nusantara.' },
  { id: 'cs', title: 'Customer Service', company: 'PT Kilat Commerce', officeMapId: 'kantor', officeName: 'Menara Nusantara', salary: 5200000, dailyAllowance: 45000, reqExp: 0, reqLaptop: false, minigame: 'email', desc: 'Menjawab keluhan pelanggan dengan ramah & solutif di Menara Nusantara.' },
  { id: 'marketing', title: 'Junior Marketing', company: 'Kreatif Nusantara', officeMapId: 'kantor_kreatif', officeName: 'Studio Kreatif Nusantara', salary: 6000000, dailyAllowance: 55000, reqExp: 2, reqLaptop: false, minigame: 'email', desc: 'Mengatur campaign brand & komunikasi klien di gedung Studio Kreatif Nusantara.' },
  { id: 'hr', title: 'Human Resource Staff', company: 'PT Maju Jaya', officeMapId: 'kantor', officeName: 'Menara Nusantara', salary: 6600000, dailyAllowance: 55000, reqExp: 3, reqLaptop: false, minigame: 'email', desc: 'Mengatur jadwal meeting, rekrutmen & kesejahteraan tim di Menara Nusantara.' },
  { id: 'finance', title: 'Finance Staff', company: 'Nusantara Fintech', officeMapId: 'kantor_fintech', officeName: 'Wisma Nusantara Fintech', salary: 7400000, dailyAllowance: 65000, reqExp: 4, reqLaptop: false, minigame: 'data', desc: 'Rekonsiliasi transaksi & laporan arus kas perusahaan di Wisma Nusantara Fintech.' },
  { id: 'designer', title: 'Graphic Designer', company: 'Kreatif Nusantara', officeMapId: 'kantor_kreatif', officeName: 'Studio Kreatif Nusantara', salary: 7800000, dailyAllowance: 65000, reqExp: 5, reqLaptop: true, minigame: 'pattern', desc: 'Merancang layout visual & materi UI/promosi di Studio Kreatif Nusantara.' },
  { id: 'analyst', title: 'Data Analyst', company: 'Nusantara Fintech', officeMapId: 'kantor_fintech', officeName: 'Wisma Nusantara Fintech', salary: 9600000, dailyAllowance: 80000, reqExp: 7, reqLaptop: true, minigame: 'data', desc: 'Mengolah metrik bisnis & validasi dataset besar di Wisma Nusantara Fintech.' },
  { id: 'dev', title: 'Software Developer', company: 'TechNova Indonesia', officeMapId: 'kantor_technova', officeName: 'TechNova HQ', salary: 12500000, dailyAllowance: 100000, reqExp: 9, reqLaptop: true, minigame: 'pattern', desc: 'Menyusun arsitektur sistem & aplikasi kota di gedung TechNova HQ.' }
];

export const NPCS: NpcDef[] = [
  {
    id: 'alya',
    name: 'Alya',
    age: 24,
    role: 'UI/UX Designer (Studio Kreatif Nusantara)',
    romanceable: true,
    portraitUrl: '/src/assets/images/manhwa_alya_portrait_1796831903029.jpg',
    accentColor: '#e8b478',
    likes: ['matcha_latte', 'sketchbook', 'bunga', 'buket_mawar'],
    dislikes: ['indomie_telor'],
    birthday: { day: 18, month: 1 },
    spec: { skin: '#f0c4a0', hair: '#543528', longHair: true, shirt: '#e6d7c3', pants: '#3e4c5e', portrait: { hairStyle: 'wavy', eyeColor: '#5c3c29', outfitStyle: 'casual' } },
    bio: 'Desainer UI/UX berumur 24 tahun yang hangat, mandiri, dan agak pemalu. Bekerja di Studio Kreatif Nusantara & sering menggambar konsep desain di Kafe Senja.',
    schedule(min, wknd) {
      if (wknd) {
        if (min < 660) return { map: 'puncak_gunung', x: 22, y: 12 };
        if (min < 1020) return { map: 'mall', x: 10, y: 9 };
        return { map: 'kafe', x: 10, y: 6 };
      }
      if (min < 495) return { map: 'distrik_kos', x: 35, y: 29 };
      if (min < 1020) return { map: 'kantor_kreatif', x: 10, y: 6 };
      if (min < 1290) return { map: 'kafe', x: 10, y: 6 };
      return { map: 'distrik_kos', x: 20, y: 26 };
    }
  },
  {
    id: 'gabriella',
    name: 'Gabriella',
    age: 25,
    role: 'Creative Producer (Event & Seni)',
    romanceable: true,
    portraitUrl: '/src/assets/images/gabriella_portrait_1796838187609.jpg',
    accentColor: '#f28482',
    likes: ['matcha_latte', 'bunga', 'buket_mawar', 'sketchbook', 'ikan_kakap'],
    dislikes: ['gorengan_mix'],
    birthday: { day: 12, month: 2 },
    spec: { skin: '#f2c8a8', hair: '#2e1d1c', longHair: true, shirt: '#d95d6e', pants: '#232836', portrait: { hairStyle: 'side', eyeColor: '#3a2232', outfitStyle: 'blazer' } },
    bio: 'Produser kreatif berusia 25 tahun yang karismatik, modis, dan berjiwa bebas. Mengurus pameran di Galeri Seni Kota & Mall saat hari kerja dan bersantai di Pantai Senja saat akhir pekan.',
    schedule(min, wknd) {
      if (wknd) {
        if (min < 960) return { map: 'pantai_senja', x: 24, y: 17 };
        return { map: 'kafe', x: 12, y: 6 };
      }
      if (min < 540) return { map: 'kafe', x: 12, y: 6 };
      if (min < 840) return { map: 'galeri', x: 7, y: 6 };
      if (min < 1080) return { map: 'mall', x: 12, y: 5 };
      return { map: 'pusat_kota', x: 43, y: 18 };
    }
  },
  {
    id: 'nadia',
    name: 'dr. Nadia',
    age: 28,
    role: 'Dokter Klinik Sehat Tebet',
    romanceable: true,
    portraitUrl: '/src/assets/images/portrait_nadia_clinic_1796841743142.jpg',
    accentColor: '#4ecdc4',
    likes: ['teh_hijau', 'jamu_ibu', 'bunga', 'buket_mawar'],
    dislikes: ['gorengan_mix'],
    birthday: { day: 21, month: 3 },
    spec: { skin: '#f2c8a8', hair: '#2b1e1a', longHair: true, shirt: '#f4f8fb', pants: '#2a8c82', glasses: true, portrait: { hairStyle: 'ponytail', eyeColor: '#1f5e59', outfitStyle: 'doctor' } },
    bio: 'Dokter muda berusia 28 tahun yang penuh perhatian dan memimpin Klinik Sehat Tebet. Peduli pada kesehatan para perantau dan pekerja ibu kota.',
    schedule(min, wknd) {
      if (wknd) {
        if (min < 780) return { map: 'distrik_kos', x: 60, y: 11 };
        return { map: 'kafe', x: 4, y: 10 };
      }
      if (min < 1080) return { map: 'klinik', x: 5, y: 4 };
      return { map: 'distrik_kos', x: 50, y: 13 };
    }
  },
  {
    id: 'siska',
    name: 'Siska',
    age: 23,
    role: 'Pelukis Galeri & Barista Senja',
    romanceable: true,
    portraitUrl: '/src/assets/images/portrait_siska_creative_1796841744915.jpg',
    accentColor: '#ff9e6d',
    likes: ['sketchbook', 'matcha_latte', 'buket_mawar', 'bunga', 'kue_lapis'],
    dislikes: ['air_mineral'],
    birthday: { day: 7, month: 4 },
    spec: { skin: '#f0c4a0', hair: '#40261d', longHair: true, shirt: '#e07a5f', pants: '#2b2d42', portrait: { hairStyle: 'bob', eyeColor: '#7a3e28', outfitStyle: 'casual' } },
    bio: 'Seniman ekspresif berusia 23 tahun yang selalu ceria. Pagi membantu di Kafe Senja, siang memamerkan lukisan di Galeri Seni Kota Sudirman.',
    schedule(min, wknd) {
      if (wknd) {
        if (min < 780) return { map: 'pantai_senja', x: 46, y: 18 };
        return { map: 'galeri', x: 11, y: 7 };
      }
      if (min < 600) return { map: 'kafe', x: 6, y: 5 };
      if (min < 1050) return { map: 'galeri', x: 11, y: 7 };
      return { map: 'pusat_kota', x: 63, y: 31 };
    }
  },
  {
    id: 'nayla',
    name: 'Nayla',
    age: 22,
    role: 'Pustakawati & Mahasiswi Sastra',
    romanceable: true,
    portraitUrl: '/src/assets/images/portrait_nayla_1798723251436.jpg',
    accentColor: '#66d9e8',
    likes: ['teh_hijau', 'sketchbook', 'kue_lapis', 'bunga'],
    dislikes: ['ayam_geprek'],
    birthday: { day: 3, month: 12 },
    spec: {
      skin: '#f0c4a0',
      hair: '#2b1e1a',
      longHair: true,
      shirt: '#4ea8de',
      pants: '#2b2d42',
      glasses: true,
      portrait: { hairStyle: 'hijab', eyeColor: '#234e70', outfitStyle: 'casual', bgTint: '#1a2f40' }
    },
    bio: 'Mahasiswi sastra dan pustakawati berusia 22 tahun di Perpustakaan Kota Tebet. Tenang, ramah, dan gemar merekomendasikan buku bacaan seru.',
    schedule(min, wknd) {
      if (wknd) {
        if (min < 780) return { map: 'toko_buku', x: 7, y: 6 };
        return { map: 'kafe', x: 8, y: 9 };
      }
      if (min < 1050) return { map: 'perpustakaan', x: 6, y: 4 };
      return { map: 'distrik_kos', x: 82, y: 44 };
    }
  },
  {
    id: 'mitha',
    name: 'Mitha',
    age: 24,
    role: 'Kurator Film & Staff Megaplex Sudirman',
    romanceable: true,
    portraitUrl: '/src/assets/images/portrait_mitha_1798723253009.jpg',
    accentColor: '#c77dff',
    likes: ['kopi_aren', 'pisang_goreng', 'bunga', 'buket_mawar'],
    dislikes: ['jamu_ibu'],
    birthday: { day: 22, month: 8 },
    spec: {
      skin: '#e8b994',
      hair: '#2c1e30',
      longHair: true,
      shirt: '#7b2cbf',
      pants: '#1b1d26',
      portrait: { hairStyle: 'bob', eyeColor: '#5a189a', outfitStyle: 'hoodie', bgTint: '#261836' }
    },
    bio: 'Pencinta film berusia 24 tahun yang energik dan mengelola ruang putar Bioskop Megaplex Sudirman. Selalu punya rekomendasi tontonan akhir pekan.',
    schedule(min, wknd) {
      if (wknd) {
        if (min < 1140) return { map: 'bioskop', x: 8, y: 5 };
        return { map: 'pusat_kota', x: 104, y: 31 };
      }
      if (min < 540) return { map: 'coworking_kota', x: 6, y: 6 };
      if (min < 1140) return { map: 'bioskop', x: 8, y: 5 };
      return { map: 'pusat_kota', x: 102, y: 31 };
    }
  },
  {
    id: 'reina',
    name: 'Reina',
    age: 26,
    role: 'Arsitek & Agen Properti Harmoni',
    romanceable: true,
    portraitUrl: '/src/assets/images/portrait_reina_1798723282784.jpg',
    accentColor: '#72efdd',
    likes: ['matcha_latte', 'bunga', 'buket_mawar', 'sketchbook'],
    dislikes: ['gorengan_mix'],
    birthday: { day: 16, month: 7 },
    spec: { skin: '#f2c9a6', hair: '#3b2520', longHair: true, shirt: '#2b6cb0', pants: '#1e293b', portrait: { hairStyle: 'side', eyeColor: '#254d7a', outfitStyle: 'blazer' } },
    bio: 'Arsitek muda berusia 26 tahun perancang Perumahan Harmoni Tebet. Siap membantumu mewujudkan impian memiliki rumah pribadi pertama di Jakarta.',
    schedule(min, wknd) {
      if (wknd) {
        if (min < 780) return { map: 'distrik_kos', x: 80, y: 15 };
        return { map: 'mall', x: 14, y: 9 };
      }
      if (min < 540) return { map: 'distrik_kos', x: 75, y: 14 };
      if (min < 1050) return { map: 'kantor_properti', x: 7, y: 4 };
      return { map: 'kafe', x: 12, y: 5 };
    }
  },
  {
    id: 'bintang',
    name: 'Bintang',
    age: 27,
    role: 'Senior Analyst (Wisma Nusantara Fintech)',
    romanceable: true,
    portraitUrl: '/src/assets/images/portrait_bintang_1798723283799.jpg',
    accentColor: '#ffd166',
    likes: ['kopi_aren', 'matcha_latte', 'keycap', 'bunga'],
    dislikes: ['es_doger'],
    birthday: { day: 28, month: 9 },
    spec: { skin: '#e8bc96', hair: '#242029', longHair: true, shirt: '#343a40', pants: '#1f2329', glasses: true, portrait: { hairStyle: 'ponytail', eyeColor: '#453b66', outfitStyle: 'blazer' } },
    bio: 'Analis keuangan cerdas berusia 27 tahun di Wisma Nusantara Fintech Sudirman yang hobi ngopi di Coworking Sudirman selepas jam bursa.',
    schedule(min, wknd) {
      if (wknd) {
        if (min < 780) return { map: 'puncak_gunung', x: 38, y: 14 };
        return { map: 'galeri', x: 8, y: 6 };
      }
      if (min < 540) return { map: 'pusat_kota', x: 58, y: 16 };
      if (min < 1050) return { map: 'kantor_fintech', x: 7, y: 5 };
      return { map: 'coworking_kota', x: 6, y: 5 };
    }
  },
  {
    id: 'hana',
    name: 'Hana',
    age: 25,
    role: 'Pemilik Kedai Teh Puncak',
    romanceable: true,
    portraitUrl: '/src/assets/images/portrait_hana_1798723283845.jpg',
    accentColor: '#80ed99',
    likes: ['teh_hijau', 'kue_lapis', 'bunga', 'bandrek_hangat'],
    birthday: { day: 11, month: 10 },
    spec: { skin: '#f0c4a0', hair: '#4a2f24', longHair: true, shirt: '#52b788', pants: '#344e41', apron: true, portrait: { hairStyle: 'bun', eyeColor: '#2d6a4f', outfitStyle: 'apron' } },
    bio: 'Peracik teh artisan berusia 25 tahun yang menenangkan di Kedai Teh Puncak. Mengenal setiap sudut kebun teh pegunungan.',
    schedule(min) {
      if (min < 960) return { map: 'kedai_teh', x: 6, y: 5 };
      return { map: 'puncak_gunung', x: 52, y: 13 };
    }
  },
  {
    id: 'raka_fit',
    name: 'Coach Raka',
    age: 29,
    role: 'Pelatih Fitness (Bugar Gym Tebet)',
    romanceable: true,
    portraitUrl: '/src/assets/images/portrait_raka_fit_1798723253129.jpg',
    accentColor: '#ff922b',
    likes: ['vitamin_c', 'air_mineral', 'es_kelapa', 'ayam_geprek'],
    dislikes: ['gorengan_mix'],
    birthday: { day: 15, month: 4 },
    spec: {
      skin: '#d49d74',
      hair: '#1c1b1d',
      shirt: '#e8590c',
      pants: '#1d222b',
      portrait: { hairStyle: 'spiky', eyeColor: '#5c2c10', outfitStyle: 'sport', bgTint: '#362014' }
    },
    bio: 'Instruktur kebugaran berusia 29 tahun di Bugar Gym Tebet yang disiplin namun hangat. Selalu mengingatkan anak kos agar tidak lupa olahraga.',
    schedule(min, wknd) {
      if (wknd) {
        if (min < 720) return { map: 'distrik_kos', x: 56, y: 24 };
        return { map: 'gym', x: 8, y: 5 };
      }
      if (min < 1140) return { map: 'gym', x: 8, y: 5 };
      return { map: 'distrik_kos', x: 68, y: 44 };
    }
  },
  {
    id: 'guntur',
    name: 'Guntur',
    age: 26,
    role: 'Instruktur Selancar & Diving Pantai',
    romanceable: true,
    portraitUrl: '/src/assets/images/portrait_pantai_surfer_1796974079454.jpg',
    accentColor: '#4cc9f0',
    likes: ['es_kelapa', 'ikan_bakar', 'kopi_aren'],
    birthday: { day: 19, month: 11 },
    spec: { skin: '#d19871', hair: '#1d1a1a', shirt: '#0096c7', pants: '#1d3557', portrait: { hairStyle: 'spiky', eyeColor: '#005f73', outfitStyle: 'beach' } },
    bio: 'Instruktur selancar berusia 26 tahun yang ramah dan energik di Pantai Senja. Selalu siap mengajak wisatawan menjelajahi ombak dan terumbu karang.',
    schedule(min) {
      if (min < 960) return { map: 'club_pantai', x: 7, y: 5 };
      return { map: 'pantai_senja', x: 42, y: 14 };
    }
  },
  {
    id: 'laras',
    name: 'Laras',
    age: 24,
    role: 'Guru Muda Desa Mekar Sari',
    romanceable: true,
    portraitUrl: '/src/assets/images/portrait_laras_kampung_1796841745491.jpg',
    accentColor: '#a9e34b',
    likes: ['kue_lapis', 'batik_syal', 'bunga', 'buket_mawar', 'teh_hijau'],
    birthday: { day: 14, month: 5 },
    spec: { skin: '#e8b994', hair: '#291d19', longHair: true, shirt: '#74b816', pants: '#343a40', portrait: { hairStyle: 'wavy', eyeColor: '#4c5e18', outfitStyle: 'batik' } },
    bio: 'Teman masa kecil berusia 24 tahun yang lembut dan sabar, mengabdi sebagai guru desa di SD Harapan & Balai Desa Mekar Sari.',
    schedule(min) {
      if (min < 780) return { map: 'sekolah_desa', x: 8, y: 5 };
      if (min < 990) return { map: 'balai_desa', x: 9, y: 7 };
      return { map: 'kampung_halaman', x: 24, y: 26 };
    }
  },
  {
    id: 'rina',
    name: 'Bu Rina',
    age: 36,
    role: 'HR Manager Menara Nusantara',
    romanceable: true,
    portraitUrl: '/src/assets/images/rina_mature_portrait_1796838188506.jpg',
    accentColor: '#d9534f',
    likes: ['matcha_latte', 'bunga', 'buket_mawar', 'batik_syal'],
    birthday: { day: 25, month: 6 },
    spec: { skin: '#ebc09d', hair: '#2b1b18', longHair: true, shirt: '#6a2c44', pants: '#221f2e', tie: '#d9b26f', portrait: { hairStyle: 'bun', eyeColor: '#5c1d2b', outfitStyle: 'blazer' } },
    bio: 'Eksekutif HRD berusia 36 tahun yang berwibawa dan elegan, namun diam-diam menghargai ketulusan serta kerja kerasmu.',
    schedule(min, wknd) {
      if (wknd) return { map: 'mall', x: 6, y: 8 };
      return { map: 'kantor', x: 4, y: 5 };
    }
  },
  {
    id: 'yanti',
    name: 'Mbak Yanti',
    age: 38,
    role: 'Pemilik Warung Makan Tebet',
    romanceable: true,
    portraitUrl: '/src/assets/images/yanti_mature_portrait_1796838190187.jpg',
    accentColor: '#f27059',
    likes: ['bunga', 'buket_mawar', 'batik_syal', 'jamu_ibu'],
    birthday: { day: 4, month: 8 },
    spec: { skin: '#d9a37c', hair: '#291e1a', longHair: true, shirt: '#e06c6c', pants: '#2d313d', apron: true, portrait: { hairStyle: 'ponytail', eyeColor: '#5e3124', outfitStyle: 'apron' } },
    bio: 'Pemilik warung berusia 38 tahun paling hangat dan penuh perhatian se-Tebet. Masakannya bikin semua anak kos merasa seperti di rumah sendiri.',
    schedule() {
      return { map: 'warung', x: 7, y: 4 };
    }
  },
  {
    id: 'dimas',
    name: 'Dimas',
    age: 25,
    role: 'Backend Dev (TechNova HQ)',
    romanceable: true,
    portraitUrl: '/src/assets/images/manhwa_dimas_1796830799905.jpg',
    accentColor: '#5aa9e6',
    likes: ['kopi_aren', 'keycap', 'ayam_geprek'],
    dislikes: ['matcha_latte'],
    birthday: { day: 9, month: 1 },
    spec: { skin: '#e0ad87', hair: '#1d1c24', shirt: '#3a608a', pants: '#272b36', glasses: true, portrait: { hairStyle: 'short', eyeColor: '#253954', outfitStyle: 'hoodie' } },
    bio: 'Developer berusia 25 tahun yang ramah, humoris, dan pecandu kopi susu gula aren. Bekerja di TechNova HQ, sering naik MRT dari Tebet atau makan siang di Resto TechNova.',
    schedule(min, wknd) {
      if (wknd) {
        if (min < 780) return { map: 'puncak_gunung', x: 27, y: 24 };
        return { map: 'pusat_kota', x: 49, y: 31 };
      }
      if (min < 510) return { map: 'distrik_kos', x: 55, y: 46 };
      if (min < 780) return { map: 'kantor_technova', x: 10, y: 6 };
      if (min < 1030) return { map: 'resto_technova', x: 9, y: 8 };
      if (min < 1300) return { map: 'pusat_kota', x: 61, y: 38 };
      return { map: 'distrik_kos', x: 54, y: 46 };
    }
  },
  {
    id: 'surya',
    name: 'Pak Surya',
    age: 46,
    role: 'Kepala Cabang Bank Sentral M-Cuan',
    romanceable: false,
    portraitUrl: '/src/assets/images/portrait_surya_1798723252770.jpg',
    accentColor: '#ffd43b',
    likes: ['kopi_aren', 'batik_syal', 'teh_hijau'],
    spec: {
      skin: '#cfa07a',
      hair: '#495057',
      shirt: '#1c2d4a',
      pants: '#1a202c',
      tie: '#e09f3e',
      glasses: true,
      portrait: { hairStyle: 'short', eyeColor: '#2c3e50', outfitStyle: 'blazer', bgTint: '#1b263b' }
    },
    bio: 'Bankir senior berusia 46 tahun di Bank Sentral M-Cuan Sudirman. Ramah membimbing nasabah muda mengelola tabungan dan cicilan properti.',
    schedule(min, wknd) {
      if (wknd) return { map: 'hotel_sudirman', x: 8, y: 6 };
      if (min < 1080) return { map: 'bank_pusat', x: 7, y: 4 };
      return { map: 'pusat_kota', x: 8, y: 32 };
    }
  },
  {
    id: 'ibu',
    name: 'Ibu (Bu Ratna)',
    age: 54,
    role: 'Ibu Tercinta (Desa Mekar Sari)',
    romanceable: false,
    portraitUrl: '/src/assets/images/portrait_ibu_kampung_1796841746240.jpg',
    accentColor: '#f4a261',
    likes: ['batik_syal', 'kue_lapis', 'bunga', 'teh_hijau'],
    spec: { skin: '#e0ad87', hair: '#3b2b27', longHair: true, shirt: '#a86e44', pants: '#342b26', apron: true, portrait: { hairStyle: 'bun', eyeColor: '#4f3524', outfitStyle: 'batik' } },
    bio: 'Ibu penyayang berusia 54 tahun di Rumah Keluarga Mekar Sari yang selalu menantikan kepulangan anak perantauannya dengan masakan hangat.',
    schedule(min) {
      if (min >= 600 && min < 840) return { map: 'kampung_halaman', x: 12, y: 12 };
      return { map: 'rumah_keluarga', x: 8, y: 4 };
    }
  },
  {
    id: 'ayah',
    name: 'Ayah (Pak Darma)',
    age: 57,
    role: 'Ayah & Petani (Desa Mekar Sari)',
    romanceable: false,
    portraitUrl: '/src/assets/images/portrait_ayah_kampung_1796841748678.jpg',
    accentColor: '#74c69d',
    likes: ['kopi_aren', 'bandrek_hangat', 'jamu_ibu'],
    spec: { skin: '#c9936b', hair: '#8d99ae', shirt: '#5c4b3b', pants: '#2b2d42', cap: '#6e4529', portrait: { hairStyle: 'short', eyeColor: '#3b332b', outfitStyle: 'casual' } },
    bio: 'Ayah bijaksana berusia 57 tahun yang tekun merawat sawah keluarga di Desa Mekar Sari dan bangga dengan kerja kerasmu di Jakarta.',
    schedule(min) {
      if (min < 720) return { map: 'kampung_halaman', x: 19, y: 22 };
      if (min < 1020) return { map: 'kampung_halaman', x: 28, y: 14 };
      return { map: 'rumah_keluarga', x: 5, y: 8 };
    }
  },
  {
    id: 'hendra',
    name: 'Pak Hendra',
    age: 49,
    role: 'Penjaga Kos Mawar',
    romanceable: false,
    portraitUrl: '/src/assets/images/manhwa_hendra_1796830801051.jpg',
    accentColor: '#74c69d',
    likes: ['kopi_aren'],
    spec: { skin: '#cfa07a', hair: '#4a4a52', shirt: '#4f7a5a', pants: '#2c353d', cap: '#2b4d34', portrait: { hairStyle: 'short', eyeColor: '#2e3832', outfitStyle: 'casual' } },
    bio: 'Penjaga kos berusia 49 tahun yang disiplin tapi baik hati. Mengingatkan soal sewa & keamanan motor.',
    schedule(min) {
      if (min < 780) return { map: 'distrik_kos', x: 10, y: 12 };
      return { map: 'distrik_kos', x: 5, y: 13 };
    }
  },
  {
    id: 'budi',
    name: 'Budi',
    age: 27,
    role: 'Rekan Kantor & Teman Nongkrong',
    romanceable: false,
    portraitUrl: '/src/assets/images/manhwa_budi_1796830801372.jpg',
    accentColor: '#f4a261',
    likes: ['kopi_aren', 'sate_taichan'],
    spec: { skin: '#d49d74', hair: '#221d1a', shirt: '#d98c3f', pants: '#2f3e4d', portrait: { hairStyle: 'spiky', eyeColor: '#362b23', outfitStyle: 'casual' } },
    bio: 'Rekan sekantor berusia 27 tahun yang supel dan selalu update soal promo kopi serta drama deadline.',
    schedule(min, wknd) {
      if (wknd) return { map: 'pantai_senja', x: 17, y: 15 };
      if (min < 1040) return { map: 'kantor', x: 11, y: 8 };
      return { map: 'pusat_kota', x: 46, y: 29 };
    }
  },
  {
    id: 'teguh',
    name: 'Mas Teguh',
    age: 41,
    role: 'Driver Ojol Senior',
    romanceable: false,
    portraitUrl: '/src/assets/images/teguh_mature_portrait_1796838189940.jpg',
    accentColor: '#40c057',
    likes: ['kopi_aren', 'es_teh', 'gorengan_mix'],
    spec: { skin: '#c9936b', hair: '#1d1b1b', shirt: '#2b9348', pants: '#22262e', cap: '#55d66b', portrait: { hairStyle: 'short', eyeColor: '#262b28', outfitStyle: 'sport' } },
    bio: 'Driver ojol senior berusia 41 tahun yang hafal seluruh jalan tikus Jakarta. Selalu siaga mengantar saat kamu kejar jadwal atau wisata.',
    schedule() {
      return { map: 'distrik_kos', x: 17, y: 31 };
    }
  }
];

export interface MapGuideEntry {
  mapId: string;
  title: string;
  badge: string;
  desc: string;
  landmarks: string[];
}

export const MAP_GUIDE_LOCATIONS: MapGuideEntry[] = [
  {
    mapId: 'distrik_kos',
    title: 'Kawasan Kos & Perumahan Harmoni (Tebet)',
    badge: 'Hunian & Perumahan',
    desc: 'Kawasan luas yang menghubungkan area Kos Mawar di Barat hingga Perumahan Harmoni di Timur, Apartemen Asri, Bugar Gym, Perpustakaan, Toko Buku, serta jalur rel MRT & KRL di selatan.',
    landmarks: [
      'Kos Mawar Indah · Warung Mbak Yanti · MartKu 24 Jam · Klinik Sehat · Toko Bunga Floria',
      'Kafe Senja · Laundry Kilat · Apartemen Asri · Bugar Gym Tebet · Perpustakaan & Toko Buku Aksara',
      'Galeri Properti Harmoni (Reina — Beli Rumah Cluster / Rumah Impian)',
      'Rumah Pribadi Perumahan Harmoni (Bisa Dimasuki, Masak & Tidur Gratis Setelah Dibeli!)',
      'Halte TJ & Terminal Bus (Jalan Utama) · Stasiun MRT & KRL Tebet Baru (Langsung di Peron Rel Selatan)'
    ]
  },
  {
    mapId: 'pusat_kota',
    title: 'Koridor Bisnis Pusat Kota (Sudirman)',
    badge: 'Distrik Multi-Kantor',
    desc: 'Koridor perkantoran besar dengan 4 gedung kerja, Grand Plaza Mall, Hotel Grand Sudirman, Bank Sentral M-Cuan, Bioskop Megaplex, Coworking Kopi, Galeri Seni & koridor rel MRT/KRL selatan.',
    landmarks: [
      'Menara Nusantara · Studio Kreatif Nusantara · Wisma Nusantara Fintech · TechNova HQ',
      'Hotel Grand Sudirman · Grand Plaza Mall · Galeri Seni Kota · Resto TechNova',
      'Bank Sentral M-Cuan · Coworking Sudirman · Megaplex Cinema Sudirman (Nonton Film!)',
      'Halte TJ & Terminal Bus (Boulevard Busway) · Stasiun MRT & KRL Sudirman (Langsung di Peron Rel Selatan)'
    ]
  },
  {
    mapId: 'kampung_halaman',
    title: 'Desa Mekar Sari (Kampung Halaman)',
    badge: 'Pulang Kampung',
    desc: 'Kampung halaman luas penuh sawah terasering, sungai berjembatan, Pasar Rakyat Desa, Warung Kopi Mbah, SD Harapan Mekar Sari, Balai Desa, dan Rumah Joglo Keluarga.',
    landmarks: [
      'Rumah Keluarga (Ibu Ratna & Ayah Darma — Masakan Rumah & Tidur Gratis)',
      'Balai Desa Mekar Sari · SD Harapan Mekar Sari (Laras Mengajar) · Lumbung Padi & Surau Desa',
      'Pasar Rakyat Mekar Sari & Warung Kopi Mbah · Angkringan Lesehan Kampung',
      '3 Jembatan Sungai Desa · Gazebo Tepi Sawah',
      'Terminal Bus Mekar Sari (Jalan Raya) & Stasiun KRL Mekar Sari (Langsung di Peron Rel Desa)'
    ]
  },
  {
    mapId: 'puncak_gunung',
    title: 'Puncak Pinus & Kebun Teh',
    badge: 'Wisata Gunung',
    desc: 'Dataran tinggi berkabut nan luas dengan hutan pinus, Villa Kabut, Lodge Hutan Pinus, Kedai Teh Puncak, Pasar Buah & Oleh-Oleh, Pos Observatorium, kebun teh, dan air panas.',
    landmarks: [
      'Villa & Warung Kabut · Lodge Hutan Pinus · Kedai Teh Puncak (Hana)',
      'Pasar Buah & Oleh-Oleh Puncak · Kebun & Kafe Stroberi · Pos Pendakian & Observatorium Bintang',
      'Perkebunan Teh Hijau Luas · Gardu Pandang Sunrise · Pemandian Air Panas Alami · Api Unggun',
      'Terminal Bus Wisata Puncak & Pangkalan Ojol'
    ]
  },
  {
    mapId: 'pantai_senja',
    title: 'Pantai Pasir Putih & Mercusuar',
    badge: 'Wisata Pantai',
    desc: 'Pesisir tropis panjang berpasir putih dengan ombak biru, Klub Selancar & Diving, Pasar Ikan Pesisir, Gelato & Beach Bar, Villa Ombak Senja, Mercusuar, Warung Seafood, dan 2 dermaga mancing.',
    landmarks: [
      'Dermaga Kayu Mancing (Minigame Memancing Ikan Laut!)',
      'Klub Selancar & Diving Senja (Guntur) · Sunset Gelato & Beach Bar · Villa Ombak Senja',
      'Pasar Ikan & Suvenir Pesisir · Warung Seafood Pesisir · Mercusuar Pantai Senja',
      'Kursi Payung Pantai & Api Unggun Senja · Terminal Bus Wisata Pesisir & Pangkalan Ojol'
    ]
  }
];
