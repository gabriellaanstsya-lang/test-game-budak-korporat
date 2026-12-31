import React, { useState } from 'react';
import { DAYS, formatClock, getRelStage, ITEMS, JOBS, MONTHS, NPCS, rp } from '../game/data';
import { CharacterSpec, GameState, PhoneAppId } from '../game/types';
import { AnimePortrait } from './DialogOverlay';

type RideDestId = 'distrik_kos' | 'pusat_kota' | 'puncak_gunung' | 'pantai_senja' | 'kampung_halaman';

interface ChatChoiceOption {
  id: string;
  label: string;
  playerText: string;
  npcReply: string;
  ptsGain: number;
  moodGain: number;
}

interface SmartphoneOverlayProps {
  open: boolean;
  state: GameState;
  onClose: () => void;
  onLikePost: (postId: number) => void;
  onPublishPost: (text: string) => void;
  onApplyJob: (jobId: string) => void;
  onChooseChat: (
    contactId: string,
    playerText: string,
    npcReply: string,
    ptsGain: number,
    moodGain: number
  ) => void;
  onBankAction: (action: 'withdraw' | 'deposit' | 'topup') => void;
  onOrderOjolRide: (destMap: RideDestId, fare: number) => void;
  onOrderOjolFood: (itemId: string, totalCost: number) => void;
  onToggleFollowPartner?: (npcId: string) => void;
  phoneTier?: 'retak' | 'standar' | 'flagship';
}

const CONTACT_ORDER = [
  'ibu',
  'ayah',
  'reina',
  'alya',
  'gabriella',
  'nadia',
  'siska',
  'nayla',
  'mitha',
  'bintang',
  'hana',
  'guntur',
  'raka_fit',
  'laras',
  'rina',
  'yanti',
  'dimas',
  'surya',
  'hendra',
  'budi',
  'teguh'
];

const MAP_LABELS: Record<string, string> = {
  distrik_kos: 'Kawasan Kos Tebet & Perumahan',
  pusat_kota: 'Pusat Kota Sudirman',
  puncak_gunung: 'Puncak Pinus & Kebun Teh',
  pantai_senja: 'Pantai Pasir Putih & Mercusuar',
  kampung_halaman: 'Desa Mekar Sari (Kampung)',
  rumah_keluarga: 'Rumah Keluarga (Mekar Sari)',
  warung: 'Warung Mbak Yanti',
  kafe: 'Kafe Senja',
  klinik: 'Klinik Sehat Tebet',
  toko_bunga: 'Toko Bunga Floria',
  kantor_properti: 'Galeri Properti Harmoni',
  rumah_pribadi: 'Rumah Pribadi Harmoni',
  apartemen: 'Lobby & Suite Apartemen Asri',
  gym: 'Bugar Gym Tebet',
  perpustakaan: 'Perpustakaan Kota Tebet',
  toko_buku: 'Toko Buku Aksara Tebet',
  kantor: 'Menara Nusantara',
  kantor_kreatif: 'Studio Kreatif Nusantara',
  kantor_fintech: 'Wisma Nusantara Fintech',
  kantor_technova: 'TechNova HQ',
  coworking_kota: 'Coworking & Kopi Sudirman',
  mall: 'Grand Plaza Mall',
  resto_technova: 'Resto & TechNova',
  galeri: 'Galeri Seni Kota Sudirman',
  bank_pusat: 'Bank Sentral M-Cuan Sudirman',
  bioskop: 'Bioskop Megaplex Sudirman',
  hotel_sudirman: 'Hotel Grand Sudirman',
  minimarket: 'MartKu 24 Jam',
  kamar_kos: 'Kamar Kos',
  villa_kabut: 'Villa & Warung Kabut',
  kedai_teh: 'Kedai Teh Kebun Hijau',
  pos_pendakian: 'Pos Pendakian & Observatorium',
  pasar_puncak: 'Pasar Buah & Oleh-Oleh Puncak',
  warung_pantai: 'Warung Seafood Pesisir',
  club_pantai: 'Klub Selancar & Pantai',
  pasar_pantai: 'Pasar Ikan & Oleh-oleh Pantai',
  kafe_pantai: 'Sunset Gelato & Beach Bar',
  resort_pantai: 'Villa Ombak Senja',
  balai_desa: 'Balai Desa Mekar Sari',
  pasar_desa: 'Pasar Rakyat Mekar Sari',
  kopi_desa: 'Warkop Mbah Desa',
  sekolah_desa: 'SD Harapan Mekar Sari'
};

function getChatChoices(contactId: string, state: GameState): ChatChoiceOption[] {
  const rel = state.relations[contactId];
  const pts = rel?.pts || 0;
  const isPartner = Boolean(rel?.isPartner);
  const pName = state.player.name;

  const presets: Record<string, ChatChoiceOption[]> = {
    ibu: [
      {
        id: 'kabar',
        label: 'Kabarin kabar di Jakarta',
        playerText: `Bu, alhamdulillah ${pName} baik-baik aja di Jakarta. Ibu sama Ayah sehat kan di desa?`,
        npcReply: `Alhamdulillah sehat semua, Nak. Kamu jangan telat makan ya, jangan kebanyakan minum es terus kalau lagi kerja. Udah makan malam belum ini?`,
        ptsGain: 4,
        moodGain: 10
      },
      {
        id: 'masak',
        label: 'Kangen masakan Ibu',
        playerText: 'Bu, kangen banget sama sambal goreng sama sayur lodeh buatan Ibu...',
        npcReply: `Ya ampun Nak, sini pulang pas libur nanti Ibu masakin sepuasnya buat kamu! Mau sekalian Ibu bikinin kue lapis pandan?`,
        ptsGain: 5,
        moodGain: 12
      },
      {
        id: 'mudik',
        label: 'Janji mampir pulang kampung',
        playerText: 'Bu, doain kerjaan aku lancar ya. Nanti weekend aku usahain pulang ke Mekar Sari.',
        npcReply: `Iya Nak, Ibu selalu doain dari rumah. Hati-hati di jalan, kalau sudah naik kereta kabarin Ibu ya.`,
        ptsGain: 4,
        moodGain: 10
      }
    ],
    ayah: [
      {
        id: 'sawah',
        label: 'Tanya kabar sawah & rumah',
        playerText: 'Yah, sawah di belakang rumah lagi hijau-hijaunya ya? Ayah jangan kecapekan kerjanya.',
        npcReply: `Haha iya Nak, alhamdulillah airnya lancar tahun ini. Kamu juga jangan begadang terus di depan komputer ya, tidur yang cukup.`,
        ptsGain: 4,
        moodGain: 10
      },
      {
        id: 'nasihat',
        label: 'Curhat capek kerja merantau',
        playerText: 'Kadang kerja di Jakarta capek banget Yah, rasanya pengen pulang sebentar.',
        npcReply: `Namanya cari rezeki memang gitu, Nak. Nggak apa-apa kok kalau lelah — pulang aja dulu istirahat di rumah, Ayah sama Ibu nggak pernah nuntut macem-macem.`,
        ptsGain: 5,
        moodGain: 12
      }
    ],
    alya: [
      {
        id: 'kopi',
        label: '🍵 Ajak ketemu di Kafe Senja',
        playerText: 'Al, sore ini aku pengen mampir Kafe Senja. Kamu masih sering gambar di sana?',
        npcReply: 'Iyaa! Sepulang kerja jam 17.00 aku biasanya di sana sambil minum Iced Matcha Latte. Mampir ya! 😊',
        ptsGain: 3,
        moodGain: 6
      },
      {
        id: 'desain',
        label: '🎨 Puji karya desainnya',
        playerText: 'Sketsa yang kamu posting pagi tadi warna senjanya estetik banget lho Al!',
        npcReply: 'Serius?! Makasih banyak ya, pujian dari kamu bikin mood gambarku langsung naik! ✨',
        ptsGain: 4,
        moodGain: 7
      }
    ],
    gabriella: [
      {
        id: 'galeri',
        label: '🖼️ Tanya pameran di Galeri Seni',
        playerText: 'Gabi, pameran seni di Galeri Sudirman minggu ini konsepnya tentang apa nih?',
        npcReply: 'Tentang warna-warna senja kota & pesisir! Aku sering di Galeri atau Mall kalau siang, mampir dong nanti ✨',
        ptsGain: 3,
        moodGain: 6
      },
      {
        id: 'pantai',
        label: '🏖️ Ajak bahas Pantai Senja',
        playerText: 'Weekend nanti pengen lihat ombak & mercusuar di Pantai Senja, kamu ada rencana ke sana?',
        npcReply: 'Pantai Senja selalu jadi tempat favoritku! Kalau kamu dapat Ikan Kakap Merah pas mancing, kabarin aku ya 💕',
        ptsGain: 4,
        moodGain: 7
      }
    ],
    nadia: [
      {
        id: 'sehat',
        label: '🩺 Konsultasi jaga stamina kerja',
        playerText: 'Dok Nadia, biar nggak gampang sakit pas lembur, enaknya jaga pola apa nih?',
        npcReply: 'Jangan telat makan dua kali sehari, rajin minum air, dan pastikan mandi sore! Mampir ke Klinik Tebet kalau butuh vitamin ya 🩺',
        ptsGain: 3,
        moodGain: 7
      },
      {
        id: 'teh',
        label: '🍵 Tawarin Teh Hijau Puncak',
        playerText: 'Dok, kayaknya abis jaga klinik seharian enak banget minum Teh Hijau hangat ya!',
        npcReply: 'Wah kamu tahu aja favoritku! Makasih perhatiannya ya, bikin senyum di sela shift pasien 💚',
        ptsGain: 4,
        moodGain: 8
      }
    ],
    siska: [
      {
        id: 'lukis',
        label: '🖌️ Tanya inspirasi lukisan baru',
        playerText: 'Siska, lagi melukis pemandangan apa minggu ini di Galeri Seni Kota?',
        npcReply: 'Lagi ngelukis langit oranye Sudirman & sawah desa! Mampir ke Galeri atau Kafe Senja pagi yuk kalau senggang 🎨',
        ptsGain: 3,
        moodGain: 7
      },
      {
        id: 'kue',
        label: '🍰 Bahas cemilan favorit',
        playerText: 'Matcha Latte sambil nyemil kue lapis pandan kayaknya cocok banget buat nemenin melukis!',
        npcReply: 'Setuju banget!! Kamu paham selera seniman deh, makin seru ngobrol sama kamu ✨',
        ptsGain: 4,
        moodGain: 8
      }
    ],
    laras: [
      {
        id: 'desa',
        label: '🌾 Tanya kabar anak-anak Balai Desa',
        playerText: 'Ras, kegiatan ngajar di Balai Desa Mekar Sari lancar minggu ini?',
        npcReply: 'Lancar sekali! Anak-anak semangat belajarnya. Kapan kamu pulang kampung lagi? Sawah lagi cantik-cantiknya lho 🌿',
        ptsGain: 3,
        moodGain: 8
      },
      {
        id: 'kangen',
        label: '🏡 Cerita rindu suasana kampung',
        playerText: 'Di Jakarta rame banget Ras, kadang kangen jalan sore di gazebo sawah sama kamu.',
        npcReply: 'Aku juga selalu senang tiap kali kamu pulang ke Mekar Sari. Jangan lupa kabarin kalau udah di jalan pulang ya 😊',
        ptsGain: 4,
        moodGain: 9
      }
    ],
    rina: [
      {
        id: 'karier',
        label: '💼 Tanya tips promosi KPI kantor',
        playerText: 'Selamat siang Bu Rina, bagaimana cara terbaik menjaga performa KPI di Menara Nusantara?',
        npcReply: 'Jaga kebersihan, akurasi kerja 3/3, dan terus tambah Exp Kerja. Saya perhatikan kerja kerasmu, terus lanjutkan ya ✨',
        ptsGain: 3,
        moodGain: 5
      },
      {
        id: 'santai',
        label: '🍵 Sapa santai di luar jam kerja',
        playerText: 'Bu Rina, jangan terlalu capek ngurus rekrutmen terus ya, sempatkan minum Matcha biar rileks.',
        npcReply: `Terima kasih perhatiannya, ${pName}. Jujur pesan singkat darimu cukup menghibur di tengah tumpukan berkas HRD.`,
        ptsGain: 4,
        moodGain: 7
      }
    ],
    yanti: [
      {
        id: 'menu',
        label: '🍛 Tanya lauk hangat hari ini',
        playerText: 'Mbak Yanti, hari ini menu andalan di warung apa nih? Udah mulai laper!',
        npcReply: `Nasi Uduk Komplit sama Ayam Geprek Lv.3 baru matang nih nak! Mampir ke warung biar langsung kenyang 100%!`,
        ptsGain: 3,
        moodGain: 6
      },
      {
        id: 'apresiasi',
        label: '🙏 Bilang makasih udah jaga anak kos',
        playerText: 'Makasih ya Mbak Yanti, masakan Mbak bikin perantauan berasa punya rumah kedua.',
        npcReply: 'Aduh manis banget omonganmu nak! Mampir terus ya, Mbak senang banget bisa bantu anak-anak kos di Tebet ❤️',
        ptsGain: 4,
        moodGain: 8
      }
    ],
    dimas: [
      {
        id: 'ngopi',
        label: '☕ Ajak ngopi gula aren',
        playerText: 'Mas, butuh Kopi Susu Gula Aren nggak nih biar bug produksi nggak galak?',
        npcReply: 'BUTUH BANGET BRO! Kopi gula aren + sate taichan malam di Sudirman tuh kombinasi penyelamat hidup haha ☕',
        ptsGain: 3,
        moodGain: 6
      },
      {
        id: 'gunung',
        label: '⛺ Tanya jadwal kemah Puncak Pinus',
        playerText: 'Weekend ini jadi healing ke Puncak Pinus nggak nih?',
        npcReply: 'Gas pol! Pagi-pagi di Puncak Pinus sambil lihat kebun teh dan berendam air panas bikin otak reset total!',
        ptsGain: 4,
        moodGain: 7
      }
    ],
    hendra: [
      {
        id: 'kos',
        label: '🔑 Lapor kondisi kamar & keamanan',
        playerText: 'Pak Hendra, kamar 04 aman terkendali. Makasih selalu jaga kompleks kos!',
        npcReply: 'Siap nak! Jangan lupa bayar sewa tiap tanggal 14 & 28 dan kunci pintu kalau bepergian jauh ya.',
        ptsGain: 3,
        moodGain: 4
      }
    ],
    budi: [
      {
        id: 'makan',
        label: '🍱 Ajak makan siang & ngobrol kantor',
        playerText: 'Bud, jam istirahat nanti makan bareng yuk biar nggak stres dikejar deadline.',
        npcReply: 'Ayok! Sekalian bahas rencana liburan ke Pantai Senja akhir pekan nanti, penat banget ini wkwk.',
        ptsGain: 3,
        moodGain: 6
      }
    ],
    teguh: [
      {
        id: 'ojol',
        label: '🛵 Tanya rute tercepat hari ini',
        playerText: 'Mas Teguh, jalanan Sudirman & arah luar kota lancar nggak hari ini?',
        npcReply: 'Lancar jaya Bos! Mau ke Sudirman, Puncak, Pantai, atau mudik ke Mekar Sari tinggal order OjolGo aja!',
        ptsGain: 3,
        moodGain: 5
      }
    ],
    reina: [
      {
        id: 'properti',
        label: '🏡 Tanya info cluster Harmoni Tebet',
        playerText: 'Kak Reina, rumah cluster di Perumahan Harmoni ada promo atau unit siap huni?',
        npcReply: 'Ada banget! Cluster Harmoni mulai Rp 28 juta, begitu punya kamu langsung bebas bayar kos tiap bulan lho! Mampir ke Galeri Properti ya 🔑',
        ptsGain: 3,
        moodGain: 6
      },
      {
        id: 'kopi_reina',
        label: '☕ Ajak istirahat ngopi sore',
        playerText: 'Abis keliling dampingin klien lihat rumah, jangan lupa minum Matcha atau Es Kopi ya Kak Reina!',
        npcReply: 'Makasih perhatiannya! Seneng banget kalau sore bisa ngobrol santai bareng kamu ✨',
        ptsGain: 4,
        moodGain: 8
      }
    ],
    bintang: [
      {
        id: 'kreatif',
        label: '🎬 Tanya project campaign Studio Kreatif',
        playerText: 'Kak Bintang, suasana kerja di Studio Kreatif Nusantara lagi seru bikin iklan apa nih?',
        npcReply: 'Lagi garap video senja Sudirman! Kalau kerja di Studio Kreatif atau Coworking, mampir aja ngobrol bareng aku ☕✨',
        ptsGain: 3,
        moodGain: 7
      },
      {
        id: 'kamera',
        label: '📸 Ajak hunting foto senja',
        playerText: 'Kapan-kapan hunting foto senja bareng yuk di Kafe Senja atau Pantai!',
        npcReply: 'Gasss! Kamera dan storyboard-ku selalu siap kalau bareng kamu 💖',
        ptsGain: 4,
        moodGain: 8
      }
    ],
    hana: [
      {
        id: 'teh_hana',
        label: '🍵 Tanya racikan teh terbaik Puncak',
        playerText: 'Hana, Teh Hijau Puncak paling nikmat diminum pas jam berapa di kedaimu?',
        npcReply: 'Pas kabut pagi atau sore adem di Puncak Pinus! Duduk santai sambil nikmatin aroma daun teh segar bikin tenang banget 🌿',
        ptsGain: 3,
        moodGain: 8
      },
      {
        id: 'kabut',
        label: '🏔️ Janji liburan ke kebun teh lagi',
        playerText: 'Kerja di Jakarta bikin penat, pengen cepat-cepat naik ke kedaimu lagi Han.',
        npcReply: 'Kedai Teh Kebun Hijau selalu buka hangat buat kamu! Jangan lupa mampir ya 💕',
        ptsGain: 4,
        moodGain: 9
      }
    ],
    guntur: [
      {
        id: 'ombak',
        label: '🏄 Tanya kondisi ombak Pantai Senja',
        playerText: 'Bang Guntur, ombak Pantai Senja lagi bagus buat mancing & santai nggak minggu ini?',
        npcReply: 'Ombak tenang biru jernih bro! Kakap Merah lagi sering nyangkut di dermaga timur, air kelapa muda juga ready di Klub Selancar 🥥',
        ptsGain: 3,
        moodGain: 6
      }
    ],
    nayla: [
      {
        id: 'buku',
        label: '📚 Tanya rekomendasi buku bagus',
        playerText: 'Nayla, di Perpustakaan Tebet atau Toko Buku Aksara lagi ada novel atau buku self-growth yang bagus?',
        npcReply: 'Ada banget! Coba baca buku manajemen hidup di rak tengah Perpustakaan, atau mampir pas sore biar kita bahas bareng sambil minum Teh Hijau 🌿',
        ptsGain: 3,
        moodGain: 7
      },
      {
        id: 'kopi_nayla',
        label: '🍵 Tawarin Teh Hijau / Matcha',
        playerText: 'Kayaknya abis merapikan katalog buku seharian enak minum Matcha Latte hangat ya, Nay?',
        npcReply: 'MasyaAllah kamu peka banget! Aku senang banget kalau kamu mampir ke perpustakaan ✨',
        ptsGain: 4,
        moodGain: 8
      }
    ],
    mitha: [
      {
        id: 'finansial',
        label: '🏦 Tanya tips menabung & investasi',
        playerText: 'Mitha, di Bank Sentral M-Cuan ada tips biar tabungan cepat cukup buat beli rumah?',
        npcReply: 'Sisihkan minimal 30% gaji ke rekening bank tiap tanggal 25 dan hindari jajan impulsif! Mampir ke meja teller kalau mau konsultasi ya 💳',
        ptsGain: 3,
        moodGain: 6
      },
      {
        id: 'nonton',
        label: '🎬 Ajak bahas film di Bioskop Megaplex',
        playerText: 'Malam nanti abis shift bank, kamu biasanya nonton film genre apa di Bioskop Megaplex Sudirman?',
        npcReply: 'Suka drama komedi atau sci-fi! Kalau punya waktu senggang malam nanti, nonton bareng yuk 🍿',
        ptsGain: 4,
        moodGain: 8
      }
    ],
    raka_fit: [
      {
        id: 'latihan',
        label: '💪 Minta tips kebugaran pekerja kantoran',
        playerText: 'Coach Raka, biar punggung nggak pegal duduk di kantor seharian, latihan apa yang cocok di Bugar Gym?',
        npcReply: 'Coba latihan kardio ringan + stretching 30 menit di Bugar Gym Tebet bro/sis! Kesehatan langsung naik & mood makin gacor 💪',
        ptsGain: 3,
        moodGain: 7
      },
      {
        id: 'protein',
        label: '🥗 Bahas menu sehat sehabis gym',
        playerText: 'Abis olahraga emang paling cocok makan Ikan Kakap bakar atau Teh Hijau ya Coach!',
        npcReply: 'Betul banget! Kapan-kapan olahraga bareng yuk di Gym Tebet, aku temani sampai bugar maksimal 🔥',
        ptsGain: 4,
        moodGain: 8
      }
    ],
    surya: [
      {
        id: 'hotel',
        label: '🏨 Tanya fasilitas Hotel Grand Sudirman',
        playerText: 'Pak Surya, kalau mau staycation atau meeting penting di Hotel Grand Sudirman apakah tersedia kamar?',
        npcReply: 'Selalu siap melayani! Lobby Hotel Grand Sudirman terbuka untuk tamu korporat maupun staycation keluarga dengan pelayanan bintang lima ✨',
        ptsGain: 3,
        moodGain: 5
      }
    ]
  };

  const list = [...(presets[contactId] || [])];

  // Extra romantic / close choice when already close or official partner!
  const npc = NPCS.find((n) => n.id === contactId);
  if (npc?.romanceable && (isPartner || pts >= 50)) {
    list.push({
      id: 'romantic',
      label: isPartner ? '💕 Kirim pesan sayang untuk pacar' : '💖 Kirim pesan manis PDKT',
      playerText: isPartner
        ? `Sayang, jangan lupa jaga makan & kesehatan hari ini ya. Kangen ketemu kamu ❤️`
        : `Lagi kepikiran kamu nih. Nanti kalau ketemu langsung, kita jalan bareng yuk? ✨`,
      npcReply: isPartner
        ? `Kamu juga ya ${pName} ❤️ Rasanya jauh lebih tenang jalani hari karena ada kamu di sisiku 💕`
        : `Deg-degan bacanya... Aku juga menantikan waktu ketemu kamu secara langsung lho! 💖`,
      ptsGain: 5,
      moodGain: 12
    });
  }

  return list;
}

const NpcAvatarThumb: React.FC<{
  name: string;
  url?: string;
  accent?: string;
  spec?: CharacterSpec;
}> = ({ name, url, accent = '#ffd166', spec }) => {
  const [failed, setFailed] = useState(false);
  if (url && !failed) {
    return (
      <img
        src={url}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-11 w-11 shrink-0 rounded border border-[#5c6b94] object-cover object-top bg-[#111521]"
      />
    );
  }
  return (
    <div className="h-11 w-11 shrink-0 overflow-hidden rounded border border-[#5c6b94] bg-[#111521]">
      <AnimePortrait name={name} accent={accent} spec={spec} compact />
    </div>
  );
};

export const SmartphoneOverlay: React.FC<SmartphoneOverlayProps> = ({
  open,
  state,
  onClose,
  onLikePost,
  onPublishPost,
  onApplyJob,
  onChooseChat,
  onBankAction,
  onOrderOjolRide,
  onOrderOjolFood,
  onToggleFollowPartner,
  phoneTier = 'retak'
}) => {
  const [app, setApp] = useState<PhoneAppId>('home');
  const [postDraft, setPostDraft] = useState('');
  const [activeContact, setActiveContact] = useState<string | null>(null);

  if (!open) return null;

  const ivCount = state.career.applications.filter((a) => a.status === 'interview').length;
  const rainFee = state.weather === 'Hujan' ? 6000 : 0;
  const ojolFare = 18000 + rainFee;
  const ojolVacayFare = 32000 + rainFee;
  const ojolKampungFare = 45000 + rainFee;

  const handleClose = () => {
    setApp('home');
    setActiveContact(null);
    onClose();
  };

  const birthdaysThisMonth = NPCS.filter(
    (n) => n.birthday && n.birthday.month === state.month
  );

  const isCracked = phoneTier === 'retak';
  const isFlagship = phoneTier === 'flagship';
  const frameClass = isCracked
    ? 'rounded-lg border-[5px] border-[#3d3938] bg-[#161414] shadow-[0_22px_55px_rgba(0,0,0,0.88),inset_0_0_0_2px_#272322,inset_0_0_18px_rgba(0,0,0,0.55)]'
    : isFlagship
    ? 'rounded-[22px] border-[4px] border-[#a89f8f] bg-[#0e1116] shadow-[0_24px_60px_rgba(0,0,0,0.9),0_0_22px_rgba(240,210,145,0.16),inset_0_0_0_1px_rgba(255,244,214,0.45)]'
    : 'rounded-2xl border-[4px] border-[#3f4b66] bg-[#10141e] shadow-[0_22px_55px_rgba(0,0,0,0.85),inset_0_0_0_2px_#202638]';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#08070e]/75 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div
        className={`relative flex h-[600px] max-h-[90vh] w-[364px] max-w-[94vw] flex-col overflow-hidden ${frameClass}`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between border-b px-3 py-1.5 text-[11px] ${
            isFlagship
              ? 'border-[#332e25] bg-[#0a0c10] text-[#e7d7b8]'
              : isCracked
              ? 'border-[#2e2928] bg-[#110f0f] text-[#b4a9a2]'
              : 'border-[#252c42] bg-[#0b0e17] text-[#9fb0d6]'
          }`}
        >
          <span
            className={`font-bold tracking-wide ${
              isFlagship ? 'text-[#f2d08b]' : isCracked ? 'text-[#d4a373]' : 'text-[#7ed6df]'
            }`}
          >
            {isFlagship ? 'NusaPhone Pro' : isCracked ? 'HP Kentang' : 'NusaPhone OS'}
          </span>
          <span className="flex items-center gap-2 font-mono-num">
            <span className={`text-[10px] ${isCracked ? 'text-[#f59e0b]' : 'text-[#80ed99]'}`}>
              {isCracked ? '38%' : isFlagship ? '98%' : '84%'}
            </span>
            <span className="text-[#ffd166]">{formatClock(state.timeMin)}</span>
          </span>
        </div>

        {/* Cracked Tempered-Glass Overlay (starter merintis phone) */}
        {isCracked && (
          <div className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
            {/* Subtle aged warm smudge & slight vignette */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_14%,rgba(255,248,235,0.14)_0%,transparent_28%),radial-gradient(circle_at_50%_50%,transparent_58%,rgba(10,8,7,0.32)_100%)]" />
            <svg
              viewBox="0 0 364 600"
              fill="none"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full opacity-75"
            >
              {/* Primary spiderweb impact near top-right corner */}
              <g stroke="rgba(255,255,255,0.58)" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
                <path d="M308 72 L272 58 L244 26 L220 0" />
                <path d="M308 72 L254 88 L206 118 L148 164 L96 196 L38 242 L0 264" />
                <path d="M308 72 L292 126 L264 182 L240 248 L218 330 L204 410" />
                <path d="M308 72 L338 118 L364 148" />
                <path d="M308 72 L346 42 L364 16" />
                <path d="M308 72 L296 28 L290 0" />
                <path d="M254 88 L228 62 L182 54 L132 22 L110 0" />
                <path d="M206 118 L174 102 L124 108 L64 90 L0 96" />
                <path d="M148 164 L132 224 L88 292 L34 368 L0 398" />
                <path d="M264 182 L316 218 L364 252" />
                <path d="M240 248 L192 268 L138 286 L88 292" />
                <path d="M38 242 L26 296 L0 326" />
                {/* Secondary corner hairline crack bottom-left */}
                <path d="M0 546 L42 522 L88 534 L126 510 L170 538" />
                <path d="M42 522 L58 474 L94 446" />
              </g>
              {/* Dark shadow etch underneath fracture for crisp glass depth */}
              <g stroke="rgba(0,0,0,0.42)" strokeWidth="0.9" strokeLinecap="round" transform="translate(1,1)">
                <path d="M308 72 L254 88 L206 118 L148 164 L96 196 L38 242 L0 264" />
                <path d="M308 72 L292 126 L264 182 L240 248 L218 330" />
                <path d="M148 164 L132 224 L88 292 L34 368" />
                <path d="M0 546 L42 522 L88 534 L126 510" />
              </g>
              {/* Tiny glass chip sparkle at impact center */}
              <polygon points="304,68 313,66 315,76 305,78" fill="rgba(255,255,255,0.28)" stroke="rgba(255,255,255,0.65)" strokeWidth="0.8" />
            </svg>
          </div>
        )}

        {/* Body */}
        <div
          className={`flex-1 overflow-y-auto p-3 text-[#f3f6ff] ${
            isCracked ? 'bg-[#1a1817] sepia-[0.06]' : isFlagship ? 'bg-[#10131a]' : 'bg-[#151a29]'
          }`}
        >
          {app === 'home' && (
            <div className="space-y-3">
              <div className="rounded border border-[#2d3652] bg-[#1b2236] py-2.5 text-center">
                <div className="text-xl font-extrabold text-[#ffd166] font-mono-num">
                  {formatClock(state.timeMin)}
                </div>
                <div className="text-[11px] text-[#9ba8c7]">
                  {DAYS[state.weekday]}, {state.day} {MONTHS[state.month - 1]} · Tahun {state.year} · {state.weather}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setApp('social')}
                  className="flex cursor-pointer flex-col items-center gap-1 rounded border-2 border-[#343f5e] bg-[#1f263b] py-2.5 text-[11px] font-bold transition hover:border-[#ffd166] hover:bg-[#2a334e]"
                >
                  <span className="text-xl">📸</span>
                  <span>KicauGram</span>
                </button>
                <button
                  type="button"
                  onClick={() => setApp('jobs')}
                  className="relative flex cursor-pointer flex-col items-center gap-1 rounded border-2 border-[#343f5e] bg-[#1f263b] py-2.5 text-[11px] font-bold transition hover:border-[#ffd166] hover:bg-[#2a334e]"
                >
                  <span className="text-xl">💼</span>
                  <span>KerjaKuy</span>
                  {ivCount > 0 && (
                    <span className="absolute top-1 right-1 inline-block min-w-[16px] rounded bg-[#e63946] px-1 text-center text-[10px] leading-4 text-white font-mono-num">
                      {ivCount}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveContact(null);
                    setApp('chat');
                  }}
                  className="flex cursor-pointer flex-col items-center gap-1 rounded border-2 border-[#343f5e] bg-[#1f263b] py-2.5 text-[11px] font-bold transition hover:border-[#ffd166] hover:bg-[#2a334e]"
                >
                  <span className="text-xl">💬</span>
                  <span>ChatKu</span>
                </button>
                <button
                  type="button"
                  onClick={() => setApp('bank')}
                  className="flex cursor-pointer flex-col items-center gap-1 rounded border-2 border-[#343f5e] bg-[#1f263b] py-2.5 text-[11px] font-bold transition hover:border-[#ffd166] hover:bg-[#2a334e]"
                >
                  <span className="text-xl">💳</span>
                  <span>M-Cuan</span>
                </button>
                <button
                  type="button"
                  onClick={() => setApp('ojol')}
                  className="flex cursor-pointer flex-col items-center gap-1 rounded border-2 border-[#343f5e] bg-[#1f263b] py-2.5 text-[11px] font-bold transition hover:border-[#ffd166] hover:bg-[#2a334e]"
                >
                  <span className="text-xl">🛵</span>
                  <span>OjolGo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setApp('calendar')}
                  className="flex cursor-pointer flex-col items-center gap-1 rounded border-2 border-[#343f5e] bg-[#1f263b] py-2.5 text-[11px] font-bold transition hover:border-[#ffd166] hover:bg-[#2a334e]"
                >
                  <span className="text-xl">📅</span>
                  <span>Kalender</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setApp('relations')}
                className="flex w-full cursor-pointer items-center justify-between rounded border-2 border-[#754865] bg-[#261c30] px-3 py-2 text-left transition hover:border-[#f783ac]"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">❤️</span>
                  <div>
                    <div className="text-xs font-extrabold text-[#ffccd9]">Relasi, Keluarga & Love Interest</div>
                    <div className="text-[10.5px] text-[#c8b8d6]">Semua {NPCS.length} karakter & ajak jalan pacar</div>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#ffd166]">▶</span>
              </button>

              <div className="rounded border border-[#2d3652] bg-[#1b2236] p-2.5 text-xs">
                <div className="mb-1 flex justify-between font-bold text-[#ffd166]">
                  <span>Saldo Dompet</span>
                  <span className="text-[#9be0d6]">
                    Tgl {state.day} · Thn {state.year}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5 text-[11px] font-mono-num">
                  <div className="rounded bg-[#121624] p-1.5">
                    <div className="text-[9.5px] text-[#8f9cbb]">Tunai</div>
                    <div className="truncate font-bold text-[#80ed99]">{rp(state.finances.cash)}</div>
                  </div>
                  <div className="rounded bg-[#121624] p-1.5">
                    <div className="text-[9.5px] text-[#8f9cbb]">Bank</div>
                    <div className="truncate font-bold text-[#72b6f5]">{rp(state.finances.bank)}</div>
                  </div>
                  <div className="rounded bg-[#121624] p-1.5">
                    <div className="text-[9.5px] text-[#8f9cbb]">E-Money</div>
                    <div className="truncate font-bold text-[#ffd166]">{rp(state.finances.emoney)}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* APP 1: KICAUGRAM */}
          {app === 'social' && (
            <div className="space-y-2.5">
              <div className="text-sm font-extrabold text-[#ffd166]">📸 KicauGram</div>
              <div className="rounded border border-[#2e3752] bg-[#1c2336] p-2.5">
                <textarea
                  rows={2}
                  maxLength={120}
                  disabled={state.phone.postedToday}
                  value={postDraft}
                  onChange={(e) => setPostDraft(e.target.value)}
                  placeholder={
                    state.phone.postedToday
                      ? 'Sudah posting hari ini (+Mood)'
                      : 'Tulis update harianmu di ibu kota...'
                  }
                  className="w-full resize-none rounded border border-[#364261] bg-[#121624] p-2 text-xs text-white outline-none focus:border-[#ffd166]"
                />
                <button
                  type="button"
                  disabled={state.phone.postedToday || !postDraft.trim()}
                  onClick={() => {
                    onPublishPost(postDraft.trim());
                    setPostDraft('');
                  }}
                  className="mt-1.5 w-full cursor-pointer rounded bg-[#2f7d5d] py-1.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:bg-[#3a4052] disabled:text-[#8c94ab]"
                >
                  {state.phone.postedToday ? 'Sudah Posting Hari Ini' : 'Bagikan Update (+10 Mood)'}
                </button>
              </div>

              {state.phone.socialPosts.map((p) => (
                <div key={p.id} className="rounded border border-[#2e3752] bg-[#1c2336] p-2.5 text-xs">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="font-bold text-[#ffd166]">
                      {p.author} <span className="font-normal text-[#8fa0c4]">{p.handle}</span>
                    </span>
                    <span className="text-[10.5px] text-[#8fa0c4] font-mono-num">{p.time}</span>
                  </div>
                  <p className="mb-2 leading-relaxed text-[#dbe2f2]">{p.text}</p>
                  <button
                    type="button"
                    onClick={() => onLikePost(p.id)}
                    className={`cursor-pointer rounded border px-2 py-0.5 text-[11px] font-semibold ${
                      p.liked
                        ? 'border-[#e63946] bg-[#e63946]/20 text-[#ff9ca3]'
                        : 'border-[#384361] bg-[#252d42] text-[#cfd6ea]'
                    }`}
                  >
                    {p.liked ? '❤️ Disukai' : '🤍 Suka'} · {p.likes}
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* APP 2: KERJAKUY */}
          {app === 'jobs' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-[#ffd166]">💼 KerjaKuy</span>
                <span className="text-[11px] text-[#9be0d6] font-mono-num">
                  Exp Kerja: {state.player.expWork}
                </span>
              </div>

              {state.career.jobId && (
                <div className="rounded border border-[#46a05e] bg-[#1b3024] p-2.5 text-xs text-[#c7f5d4]">
                  Status Saat Ini:{' '}
                  <strong>{JOBS.find((j) => j.id === state.career.jobId)?.title}</strong> (Level{' '}
                  {state.career.level}). Kamu tetap bisa melamar posisi baru jika memenuhi syarat.
                </div>
              )}

              {JOBS.map((j) => {
                const appEntry = state.career.applications.find((a) => a.jobId === j.id);
                const isCurrent = state.career.jobId === j.id;
                const hasLaptop = !j.reqLaptop || state.ownedAssets.includes('laptop');
                const hasExp = state.player.expWork >= j.reqExp;
                const eligible = hasLaptop && hasExp && !isCurrent && !appEntry;

                return (
                  <div key={j.id} className="rounded border border-[#2e3752] bg-[#1c2336] p-2.5 text-xs">
                    <div className="font-bold text-[#ffd166]">{j.title}</div>
                    <div className="text-[11px] text-[#9be0d6]">
                      {j.company} · Gaji {rp(j.salary)}/bln
                    </div>
                    <p className="my-1.5 text-[#cfd6ea]">{j.desc}</p>
                    <div className="mb-2 text-[10.5px] text-[#9aa8c7]">
                      Syarat: Exp {j.reqExp} {j.reqLaptop ? '· Laptop Pro' : ''} · Uang Makan{' '}
                      {rp(j.dailyAllowance)}/hari
                    </div>
                    {isCurrent ? (
                      <div className="font-bold text-[#80ed99]">Pekerjaan Aktif Saat Ini</div>
                    ) : appEntry ? (
                      <div className="font-semibold text-[#ffd166]">
                        {appEntry.status === 'pending' && 'Menunggu Review HR...'}
                        {appEntry.status === 'interview' &&
                          'Lolos CV! Datang ke Meja HRD (Bu Rina) di Menara Nusantara.'}
                        {appEntry.status === 'rejected' && 'Lamaran Ditolak (Bisa coba lagi lain waktu)'}
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!eligible}
                        onClick={() => onApplyJob(j.id)}
                        className="w-full cursor-pointer rounded bg-[#2f7d5d] py-1.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:bg-[#363d4f] disabled:text-[#8892ab]"
                      >
                        {!hasExp
                          ? `Butuh Exp ${j.reqExp} (Belajar di Meja Kos)`
                          : !hasLaptop
                          ? 'Butuh Laptop Kerja Pro (Beli di Mall)'
                          : 'Kirim Lamaran (CV)'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* APP 3: CHATKU (CHOICE-BASED CONVERSATION OPTIONS) */}
          {app === 'chat' && !activeContact && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-[#ffd166]">💬 ChatKu</span>
                <span className="text-[10px] text-[#9be0d6]">Pilih topik obrolan</span>
              </div>
              {CONTACT_ORDER.map((cid) => {
                const npc = NPCS.find((n) => n.id === cid);
                if (!npc) return null;
                const rel = state.relations[cid];
                const msgs = state.phone.chats[cid] || [];
                const last = msgs[msgs.length - 1];
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => setActiveContact(cid)}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded border border-[#2e3752] bg-[#1c2336] p-2 text-left transition hover:border-[#7ed6df]"
                  >
                    <NpcAvatarThumb name={npc.name} url={npc.portraitUrl} accent={npc.accentColor} spec={npc.spec} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1 text-xs font-bold text-[#ffd166]">
                        <span className="truncate">
                          {npc.name} <span className="font-normal text-[#c8d2eb]">({npc.age})</span> {rel?.isPartner ? '💕' : ''}
                        </span>
                        <span className="shrink-0 text-[10px] font-normal text-[#9be0d6]">
                          {rel?.isPartner ? 'Pacar Resmi' : npc.role.split('(')[0].trim()}
                        </span>
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-[#cfd6ea]">
                        {last ? `${last.from}: ${last.text}` : 'Ketuk untuk mulai chat...'}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {app === 'chat' && activeContact && (() => {
            const npc = NPCS.find((n) => n.id === activeContact);
            const rel = state.relations[activeContact];
            const choices = getChatChoices(activeContact, state);
            return (
              <div className="flex h-full flex-col">
                <div className="mb-2 flex items-center justify-between border-b border-[#2e3752] pb-2">
                  <button
                    type="button"
                    onClick={() => setActiveContact(null)}
                    className="cursor-pointer rounded bg-[#2a334d] px-2 py-1 text-[11px] font-bold text-white"
                  >
                    ◀ Kembali
                  </button>
                  <div className="text-right">
                    <div className="text-xs font-bold text-[#ffd166]">
                      {npc?.name || activeContact} {rel?.isPartner ? '💕' : ''}
                    </div>
                    {rel && (
                      <div className="text-[10px] text-[#9be0d6]">
                        {npc ? `Umur ${npc.age} thn · ` : ''}
                        {getRelStage(rel.pts, rel.isPartner)} ({rel.pts})
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex-1 space-y-2 overflow-y-auto pr-1">
                  {(state.phone.chats[activeContact] || []).length === 0 ? (
                    <div className="py-6 text-center text-xs text-[#8e9ab8]">
                      Pilih topik pesan di bawah untuk menyapa {npc?.name}!
                    </div>
                  ) : (
                    (state.phone.chats[activeContact] || []).map((m, idx) => (
                      <div
                        key={idx}
                        className={`rounded p-2 text-xs ${
                          m.isPlayer
                            ? 'ml-8 bg-[#285947] text-[#eefcf5]'
                            : 'mr-8 bg-[#232b40] text-[#e4e9f7]'
                        }`}
                      >
                        <div className="mb-0.5 text-[10px] font-bold text-[#ffd166]">{m.from}</div>
                        <div className="leading-snug">{m.text}</div>
                      </div>
                    ))
                  )}
                </div>

                <div className="mt-2 space-y-1.5 border-t border-[#2e3752] pt-2">
                  <div className="text-[10px] font-bold tracking-wide text-[#9be0d6] uppercase">
                    Pilih Balasan / Topik Chat:
                  </div>
                  {choices.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onChooseChat(activeContact, opt.playerText, opt.npcReply, opt.ptsGain, opt.moodGain)
                      }
                      className="w-full cursor-pointer rounded border border-[#3a4a6e] bg-[#1e2840] px-2.5 py-1.5 text-left text-[11px] font-semibold text-[#eef3ff] transition hover:border-[#ffd166] hover:bg-[#2a3859]"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* APP 4: M-CUAN */}
          {app === 'bank' && (
            <div className="space-y-2.5">
              <div className="text-sm font-extrabold text-[#ffd166]">💳 M-Cuan Mobile Banking</div>
              <div className="rounded border border-[#3a4a6e] bg-[#1c263b] p-3 text-xs space-y-1 font-mono-num">
                <div className="flex justify-between">
                  <span className="text-[#a9b9db]">Rekening Bank:</span>
                  <strong className="text-[#80ed99]">{rp(state.finances.bank)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a9b9db]">Uang Tunai:</span>
                  <strong>{rp(state.finances.cash)}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#a9b9db]">Kartu E-Money:</span>
                  <strong className="text-[#ffd166]">{rp(state.finances.emoney)}</strong>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-1.5">
                <button
                  type="button"
                  onClick={() => onBankAction('withdraw')}
                  className="cursor-pointer rounded bg-[#2d4c73] py-1.5 text-xs font-bold text-white hover:bg-[#385e8f]"
                >
                  Tarik Tunai ATM (Rp 100.000)
                </button>
                <button
                  type="button"
                  onClick={() => onBankAction('deposit')}
                  className="cursor-pointer rounded bg-[#385c4f] py-1.5 text-xs font-bold text-white hover:bg-[#467363]"
                >
                  Setor Tunai ke Bank (Rp 100.000)
                </button>
                <button
                  type="button"
                  onClick={() => onBankAction('topup')}
                  className="cursor-pointer rounded bg-[#6c4f28] py-1.5 text-xs font-bold text-white hover:bg-[#876332]"
                >
                  Top-Up E-Money Transit (Rp 50.000)
                </button>
              </div>

              <div className="pt-1 text-xs font-bold text-[#9be0d6]">Mutasi Transaksi Terakhir</div>
              <div className="space-y-1">
                {state.finances.txLog.slice(0, 12).map((tx, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded border border-[#2a334a] bg-[#1a2030] px-2.5 py-1.5 text-[11px]"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="truncate font-semibold text-[#e6ecfa]">{tx.desc}</div>
                      <div className="text-[10px] text-[#8f9cbb]">{tx.date}</div>
                    </div>
                    <span
                      className={`shrink-0 font-bold font-mono-num ${
                        tx.amount >= 0 ? 'text-[#80ed99]' : 'text-[#ff8f8f]'
                      }`}
                    >
                      {tx.amount >= 0 ? '+' : ''}
                      {rp(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* APP 5: OJOLGO */}
          {app === 'ojol' && (
            <div className="space-y-2.5">
              <div className="text-sm font-extrabold text-[#ffd166]">🛵 OjolGo</div>
              <div className="rounded border border-[#2e3752] bg-[#1c2336] p-2.5 text-xs space-y-1.5">
                <h4 className="font-bold text-[#80ed99]">Antar Penumpang Kilat</h4>
                <p className="text-[#cfd6ea]">
                  Dalam Kota: <strong className="font-mono-num">{rp(ojolFare)}</strong> · Wisata:{' '}
                  <strong className="font-mono-num">{rp(ojolVacayFare)}</strong>
                </p>
                {state.mapId !== 'pusat_kota' && (
                  <button
                    type="button"
                    onClick={() => onOrderOjolRide('pusat_kota', ojolFare)}
                    className="w-full cursor-pointer rounded bg-[#2b9348] py-1.5 text-xs font-bold text-white hover:bg-[#35ab56]"
                  >
                    🏙️ Ojol ke Pusat Kota ({rp(ojolFare)})
                  </button>
                )}
                {state.mapId !== 'distrik_kos' && (
                  <button
                    type="button"
                    onClick={() => onOrderOjolRide('distrik_kos', ojolFare)}
                    className="w-full cursor-pointer rounded bg-[#2b9348] py-1.5 text-xs font-bold text-white hover:bg-[#35ab56]"
                  >
                    🏠 Ojol ke Kawasan Kos ({rp(ojolFare)})
                  </button>
                )}
                {state.mapId !== 'puncak_gunung' && (
                  <button
                    type="button"
                    onClick={() => onOrderOjolRide('puncak_gunung', ojolVacayFare)}
                    className="w-full cursor-pointer rounded bg-[#2b7a78] py-1.5 text-xs font-bold text-white hover:bg-[#369693]"
                  >
                    🏔️ Wisata Puncak Gunung ({rp(ojolVacayFare)})
                  </button>
                )}
                {state.mapId !== 'pantai_senja' && (
                  <button
                    type="button"
                    onClick={() => onOrderOjolRide('pantai_senja', ojolVacayFare)}
                    className="w-full cursor-pointer rounded bg-[#2b7a78] py-1.5 text-xs font-bold text-white hover:bg-[#369693]"
                  >
                    🏖️ Wisata Pantai Senja ({rp(ojolVacayFare)})
                  </button>
                )}
                {state.mapId !== 'kampung_halaman' && (
                  <button
                    type="button"
                    onClick={() => onOrderOjolRide('kampung_halaman', ojolKampungFare)}
                    className="w-full cursor-pointer rounded bg-[#9a6b24] py-1.5 text-xs font-bold text-white hover:bg-[#b8802b]"
                  >
                    🌾 Pulang Kampung: Desa Mekar Sari ({rp(ojolKampungFare)})
                  </button>
                )}
              </div>

              <div className="text-xs font-bold text-[#9be0d6]">OjolFood (Ongkir Rp 8.000 · Masuk Tas)</div>
              {(['nasi_uduk', 'ayam_geprek', 'gorengan_mix', 'kopi_aren', 'matcha_latte'] as const).map(
                (id) => {
                  const it = ITEMS[id];
                  const total = it.price + 8000;
                  return (
                    <div
                      key={id}
                      className="flex items-center justify-between rounded border border-[#2e3752] bg-[#1c2336] p-2 text-xs"
                    >
                      <div>
                        <div className="font-bold text-[#ffd166]">{it.name}</div>
                        <div className="text-[10.5px] text-[#9aa8c7] font-mono-num">
                          Total: {rp(total)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOrderOjolFood(id, total)}
                        className="cursor-pointer rounded bg-[#2f7d5d] px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        Pesan
                      </button>
                    </div>
                  );
                }
              )}
            </div>
          )}

          {/* APP 6: KALENDER 12 BULAN & TAHUN */}
          {app === 'calendar' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-[#ffd166]">
                  📅 {MONTHS[state.month - 1]} · Tahun {state.year}
                </span>
                <span className="text-xs text-[#9be0d6] font-mono-num">
                  {DAYS[state.weekday]}, Tgl {state.day}
                </span>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-[#9aa8c7]">
                {DAYS.map((d) => (
                  <div key={d}>{d}</div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-mono-num">
                {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => {
                  const isToday = d === state.day;
                  const isPayday = d === 25;
                  const isRent = d === 14 || d === 28;
                  const isBday = birthdaysThisMonth.some((b) => b.birthday?.day === d);
                  let cls = 'border-[#2a334a] bg-[#1a2030] text-[#cfd6ea]';
                  if (isPayday) cls = 'border-[#46a05e] bg-[#1b3324] text-[#84f2a4]';
                  if (isRent) cls = 'border-[#d94e4e] bg-[#361c20] text-[#ff9c9c]';
                  if (isBday) cls = 'border-[#c77dff] bg-[#2e1e3d] text-[#e8bdff]';
                  if (isToday) cls = 'border-[#ffd166] bg-[#4a3a18] font-extrabold text-[#ffd166]';

                  return (
                    <div key={d} className={`rounded border py-1.5 ${cls}`}>
                      {d}
                    </div>
                  );
                })}
              </div>

              <div className="space-y-1 rounded border border-[#2e3752] bg-[#1c2336] p-2.5 text-[11px] text-[#cfd6ea]">
                <div>🟨 Hari Ini: {DAYS[state.weekday]}, {state.day} {MONTHS[state.month - 1]} Tahun {state.year}</div>
                <div>🟩 Tanggal 25: Hari Gajian Kantor</div>
                <div>🟥 Tanggal 14 & 28: Jatuh Tempo Kos (Rp 650.000)</div>
                {birthdaysThisMonth.length > 0 ? (
                  <div>
                    🟪 Ultah Bulan Ini:{' '}
                    {birthdaysThisMonth.map((b) => `${b.name} (Tgl ${b.birthday?.day})`).join(', ')}
                  </div>
                ) : (
                  <div className="text-[#9aa8c7]">🟪 Tidak ada ulang tahun karakter di bulan {MONTHS[state.month - 1]}</div>
                )}
              </div>

              <div className="rounded border border-[#2e3752] bg-[#1a2030] p-2 text-[10.5px] text-[#9be0d6]">
                🎂 Kalender Ultah: Dimas (9 Jan), Alya (18 Jan), Gabriella (12 Feb), dr. Nadia (21 Mar), Siska (7 Apr), Laras (14 Mei), Bu Rina (25 Jun), Mbak Yanti (4 Agu).
              </div>
            </div>
          )}

          {/* APP 7: RELASI & KEDEKATAN */}
          {app === 'relations' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-[#ff9ebb]">❤️ Relasi & Keluarga</span>
                <span className="text-[10.5px] text-[#9be0d6]">
                  {(state.flags.metCitizens || []).length} Warga Disapa
                </span>
              </div>

              {NPCS.map((npc) => {
                const rel = state.relations[npc.id] || { pts: 0, talkedToday: false, giftedToday: false };
                const pct = Math.min(100, Math.max(0, rel.pts));
                const stage = getRelStage(rel.pts, rel.isPartner);
                const loc = npc.schedule(state.timeMin, state.weekday >= 5);
                const locLabel = MAP_LABELS[loc.map] || loc.map;
                const favs = npc.likes.map((id) => ITEMS[id]?.name || id).join(', ');

                return (
                  <div
                    key={npc.id}
                    className={`rounded border p-2.5 text-xs space-y-1.5 ${
                      rel.isPartner
                        ? 'border-[#f06595] bg-[#29192b]'
                        : 'border-[#344061] bg-[#1c2336]'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <NpcAvatarThumb name={npc.name} url={npc.portraitUrl} accent={npc.accentColor} spec={npc.spec} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate font-extrabold text-[#ffe49e]">
                            {npc.name} {rel.isPartner ? '💕' : npc.romanceable ? '💖' : '🏡'}
                          </span>
                          <span className="shrink-0 text-[10.5px] font-bold text-[#ff9ebb]">
                            {stage}
                          </span>
                        </div>
                        <div className="truncate text-[10.5px] text-[#9be0d6]">
                          {npc.role} · Umur {npc.age} thn
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded bg-[#101421] border border-[#354266]">
                            <div
                              className="h-full transition-[width] duration-300"
                              style={{
                                width: `${pct}%`,
                                background: rel.isPartner ? '#ff4d8d' : npc.romanceable ? '#f06595' : '#4ecdc4'
                              }}
                            />
                          </div>
                          <span className="text-[10.5px] font-bold text-[#f3f6ff] font-mono-num">
                            {rel.pts}/100
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-0.5 border-t border-white/10 pt-1 text-[10.5px] text-[#c5d0ea]">
                      <p className="leading-snug text-[#dde5f5]">{npc.bio}</p>
                      <div>
                        📍 Lokasi: <strong className="text-[#ffd166]">{locLabel}</strong>
                      </div>
                      <div>
                        🎁 Suka: <span className="text-[#e7ecf7]">{favs}</span>
                      </div>
                      {npc.birthday && (
                        <div>
                          🎂 Ultah: {npc.birthday.day} {MONTHS[npc.birthday.month - 1]}
                        </div>
                      )}
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveContact(npc.id);
                          setApp('chat');
                        }}
                        className="flex-1 cursor-pointer rounded bg-[#2d4c73] py-1 text-[11px] font-bold text-white hover:bg-[#385e8f]"
                      >
                        💬 ChatKu
                      </button>
                      {rel.isPartner && onToggleFollowPartner && (
                        <button
                          type="button"
                          onClick={() => {
                            onToggleFollowPartner(npc.id);
                            handleClose();
                          }}
                          className={`flex-1 cursor-pointer rounded py-1 text-[11px] font-bold text-white ${
                            state.flags.followingPartnerId === npc.id
                              ? 'bg-[#8a334e] hover:bg-[#a63d5e]'
                              : 'bg-[#b3386b] hover:bg-[#cf447e]'
                          }`}
                        >
                          {state.flags.followingPartnerId === npc.id ? '🏡 Pulangkan' : '💑 Ajak Jalan'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              <div className="rounded border border-[#2e3752] bg-[#1a2030] p-2.5 text-xs">
                <div className="mb-1 font-bold text-[#ffd166]">
                  🏙️ Warga yang Sudah Disapa ({(state.flags.metCitizens || []).length})
                </div>
                {(state.flags.metCitizens || []).length === 0 ? (
                  <p className="text-[11px] text-[#9ba8c7]">
                    Belum ada warga yang disapa. Dekati warga kota, desa, gunung, atau pantai lalu tekan [SPACE]!
                  </p>
                ) : (
                  <p className="text-[11px] leading-relaxed text-[#cfd6ea]">
                    {(state.flags.metCitizens || []).join(' · ')}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Subtle starter phone notice */}
        {isCracked && (
          <div className="border-t border-[#2d2522] bg-[#1d1715] px-3 py-1 text-center text-[10px] font-medium text-[#d4a373]">
            Layar retak (HP merintis) · Beli HP baru di Grand Plaza Mall
          </div>
        )}

        {/* Bottom Nav */}
        <div
          className={`flex justify-around border-t-2 px-3 py-1.5 ${
            isFlagship
              ? 'border-[#2f2a22] bg-[#090b0f]'
              : isCracked
              ? 'border-[#2c2624] bg-[#121010]'
              : 'border-[#232a3d] bg-[#0b0e17]'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              setActiveContact(null);
              setApp('home');
            }}
            className="cursor-pointer px-3 py-1 text-xs font-bold text-[#a9b4d0] hover:text-[#ffd166]"
          >
            🏠 Home
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="cursor-pointer px-3 py-1 text-xs font-bold text-[#a9b4d0] hover:text-[#ffd166]"
          >
            ✖ Tutup [E]
          </button>
        </div>
      </div>
    </div>
  );
};
