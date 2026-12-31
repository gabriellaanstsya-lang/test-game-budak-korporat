import { TILE } from './data';
import { GameState, Gender, OutfitId } from './types';

const SAVE_KEY = 'budak_korporat_save_v2';
const LEGACY_SAVE_KEY = 'budak_korporat_save_v1';

export function createInitialState(name: string, gender: Gender, outfit: OutfitId): GameState {
  const hairCol = gender === 'wanita' ? '#36211c' : '#1f1a18';
  const outfitMap: Record<OutfitId, { shirt: string; pants: string; tie?: string }> = {
    casual_blue: { shirt: '#4582b8', pants: '#2d3748' },
    casual_sage: { shirt: '#5b8c73', pants: '#353942' },
    formal_charcoal: { shirt: '#343844', pants: '#1f222b', tie: '#d45151' },
    jaket_kulit: { shirt: '#2b2528', pants: '#364152' },
    batik_modern: { shirt: '#7d3a3a', pants: '#272933' },
    kemeja_linen: { shirt: '#d8ccb8', pants: '#4f463d' }
  };
  const chosen = outfitMap[outfit] || outfitMap.casual_blue;

  return {
    player: {
      name: name.trim() || 'Raka',
      gender,
      outfit,
      spec: {
        skin: '#e8b994',
        hair: hairCol,
        longHair: gender === 'wanita',
        shirt: chosen.shirt,
        pants: chosen.pants,
        tie: chosen.tie || null
      },
      x: 5 * TILE,
      y: 6 * TILE,
      dir: 'down',
      animFrame: 0,
      animTimer: 0,
      pose: 'stand',
      needs: { hunger: 88, thirst: 84, energy: 94, hygiene: 88, mood: 80, health: 100 },
      expWork: 0,
      level: 1,
      xp: 0,
      xpNext: 80
    },
    story: {
      chapter: 1,
      completed: []
    },
    mapId: 'kamar_kos',
    timeMin: 390,
    day: 1,
    month: 1,
    year: 1,
    weekday: 0,
    weather: 'Cerah',
    finances: {
      cash: 450000,
      bank: 800000,
      emoney: 50000,
      txLog: [{ date: '1 Jan Thn 1', desc: 'Modal Awal Merantau', amount: 1300000 }]
    },
    inventory: {
      air_mineral: 1
    },
    ownedAssets: [],
    career: {
      jobId: null,
      level: 1,
      kpi: 0,
      daysWorkedThisMonth: 0,
      workedToday: false,
      freelanceToday: false,
      applications: []
    },
    relations: {
      alya: { pts: 10, talkedToday: false, giftedToday: false, dateDone: false, isPartner: false },
      gabriella: { pts: 10, talkedToday: false, giftedToday: false, dateDone: false, isPartner: false },
      nadia: { pts: 10, talkedToday: false, giftedToday: false, dateDone: false, isPartner: false },
      siska: { pts: 10, talkedToday: false, giftedToday: false, dateDone: false, isPartner: false },
      reina: { pts: 10, talkedToday: false, giftedToday: false, dateDone: false, isPartner: false },
      bintang: { pts: 10, talkedToday: false, giftedToday: false, dateDone: false, isPartner: false },
      hana: { pts: 10, talkedToday: false, giftedToday: false, dateDone: false, isPartner: false },
      guntur: { pts: 10, talkedToday: false, giftedToday: false, dateDone: false, isPartner: false },
      laras: { pts: 16, talkedToday: false, giftedToday: false, dateDone: false, isPartner: false },
      nayla: { pts: 10, talkedToday: false, giftedToday: false, dateDone: false, isPartner: false },
      mitha: { pts: 10, talkedToday: false, giftedToday: false, dateDone: false, isPartner: false },
      raka_fit: { pts: 10, talkedToday: false, giftedToday: false, dateDone: false, isPartner: false },
      surya: { pts: 10, talkedToday: false, giftedToday: false },
      rina: { pts: 5, talkedToday: false, giftedToday: false, dateDone: false, isPartner: false },
      yanti: { pts: 20, talkedToday: false, giftedToday: false, dateDone: false, isPartner: false },
      dimas: { pts: 12, talkedToday: false, giftedToday: false, dateDone: false, isPartner: false },
      hendra: { pts: 15, talkedToday: false, giftedToday: false },
      budi: { pts: 18, talkedToday: false, giftedToday: false },
      teguh: { pts: 15, talkedToday: false, giftedToday: false },
      ibu: { pts: 75, talkedToday: false, giftedToday: false },
      ayah: { pts: 70, talkedToday: false, giftedToday: false }
    },
    phone: {
      unread: 4,
      chats: {
        ibu: [
          { from: 'Ibu (Bu Ratna)', text: 'Nak, jaga makan dan kesehatan di perantauan ya. Kapan-kapan sempatkan pulang kampung ke Desa Mekar Sari!' }
        ],
        ayah: [
          { from: 'Ayah (Pak Darma)', text: 'Semangat merantaunya ya nak. Rumah di kampung selalu terbuka kalau kamu rindu suasana sawah.' }
        ],
        hendra: [
          { from: 'Pak Hendra', text: 'Selamat pagi! Jangan lupa sewa kos & listrik Rp 650.000 jatuh tempo tiap tgl 14 & 28 ya (atau beli rumah di Perumahan Harmoni!).' }
        ],
        rina: [],
        alya: [
          { from: 'Alya', text: 'Halo! Kayaknya kita satu lingkungan kos nih, sering lihat di area Kafe Senja :)' }
        ],
        gabriella: [
          { from: 'Gabriella', text: 'Hai pendatang baru! Kalau lagi cari inspirasi di Galeri Seni atau main ke Pantai Senja akhir pekan, kabarin ya ✨' }
        ],
        nadia: [
          { from: 'dr. Nadia', text: 'Hai tetangga baru! Aku jaga di Klinik Sehat Tebet sebelah taman. Kalau kecapekan kerja jangan ragu mampir cek kesehatan ya 🩺' }
        ],
        siska: [
          { from: 'Siska', text: 'Halo! Aku sering melukis di Galeri Seni Sudirman sama nongkrong di Kafe Senja. Yuk kenalan!' }
        ],
        reina: [
          { from: 'Reina', text: 'Hai! Aku arsitek di Galeri Properti Harmoni Tebet. Kalau sudah siap punya rumah sendiri di perumahan, mampir aja 🏡' }
        ],
        bintang: [
          { from: 'Bintang', text: 'Halo! Aku sering ngopi dekat Wisma Fintech Sudirman. Semangat ngejar karier di distrik bisnis!' }
        ],
        hana: [
          { from: 'Hana', text: 'Selamat datang kalau main ke Puncak! Kedai Teh Puncak selalu nyediain teh hangat buat melepas penat kota 🍵' }
        ],
        guntur: [
          { from: 'Guntur', text: 'Yo! Ombak Pantai Senja lagi cakep nih. Kalau liburan ke pantai mampir ke Klub Selancar ya 🏄' }
        ],
        laras: [
          { from: 'Laras', text: 'Hai! Lama nggak ketemu sejak merantau ke Jakarta. Kalau pulang kampung ke Mekar Sari mampir ke Balai Desa ya!' }
        ],
        nayla: [
          { from: 'Nayla', text: 'Assalamualaikum! Aku jaga di Perpustakaan Kota Tebet & suka baca di Toko Buku Aksara. Mampir yuk kalau cari referensi 📚' }
        ],
        mitha: [
          { from: 'Mitha', text: 'Hai! Aku sering jaga shift di Bank Sentral M-Cuan Sudirman dan nonton di Bioskop Megaplex malam-malam. Yuk ngobrol!' }
        ],
        raka_fit: [
          { from: 'Coach Raka', text: 'Yo bro/sis! Jangan cuma kerja lembur depan laptop, mampir ke Bugar Gym Tebet biar badan tetap fit 💪' }
        ],
        surya: [
          { from: 'Pak Surya', text: 'Halo nak, kalau butuh penginapan mewah atau acara kantor di Hotel Grand Sudirman kabari saja ya.' }
        ],
        yanti: [
          { from: 'Mbak Yanti', text: 'Kalau lapar mampir aja ke warung Mbak ya nak, nasi uduk sama ayam gepreknya masih hangat!' }
        ],
        dimas: [
          { from: 'Dimas', text: 'Kalau naik TJ pagi-pagi dari Tebet, berangkat sebelum jam 07.30 biar ga desak-desakan haha.' }
        ],
        budi: [],
        teguh: []
      },
      socialPosts: [
        { id: 1, author: 'Dimas', handle: '@dimas_code', time: '06:10', text: 'Pagi Jakarta! Antrian Halte TJ udah mengular, untung kopi gula aren di tangan ☕', likes: 14, liked: false },
        { id: 2, author: 'Gabriella', handle: '@gabriella.art', time: '06:15', text: 'Lagi nyiapin konsep pameran senja minggu ini. Weekend nanti kayaknya butuh vitamin sea 🌊', likes: 29, liked: false },
        { id: 3, author: 'Alya', handle: '@alya.ux', time: '06:20', text: 'Sketsa wireframe pagi ini ditemani playlist lo-fi. Semangat kerja semuanya! 🎨', likes: 22, liked: false },
        { id: 4, author: 'Reina', handle: '@reina.arsitek', time: '06:22', text: 'Unit baru Perumahan Harmoni Tebet baru aja selesai dibangun! Yuk mampir ke Galeri Properti 🏡', likes: 24, liked: false },
        { id: 5, author: 'Siska', handle: '@siska_canvas', time: '06:25', text: 'Pameran lukisan baru sudah dipasang di Galeri Seni Sudirman! Mampir yuk kalau lewat pusat kota 🖌️', likes: 19, liked: false },
        { id: 6, author: 'InfoKotaJKT', handle: '@infometropolitan', time: '06:00', text: 'Menara Nusantara, Studio Kreatif, Wisma Fintech & TechNova HQ resmi beroperasi di Koridor Sudirman!', likes: 45, liked: false }
      ],
      postedToday: false
    },
    flags: {
      tutorialStep: 0,
      lastRentPaidDay: 0,
      lastPaydayMonth: 0,
      metCitizens: [],
      visitedGunung: false,
      visitedPantai: false,
      visitedKampung: false,
      fishCaught: 0,
      followingPartnerId: null,
      homeMapId: 'kamar_kos',
      phoneTier: 'retak'
    }
  };
}

export function hasSavedGame(): boolean {
  try {
    return !!(localStorage.getItem(SAVE_KEY) || localStorage.getItem(LEGACY_SAVE_KEY));
  } catch {
    return false;
  }
}

export function saveGameToStorage(state: GameState): boolean {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

function hydrateState(parsed: GameState): GameState {
  if (typeof parsed.player.level !== 'number') parsed.player.level = 1;
  if (typeof parsed.player.xp !== 'number') parsed.player.xp = 0;
  if (typeof parsed.player.xpNext !== 'number') parsed.player.xpNext = 80;
  if (typeof parsed.year !== 'number' || parsed.year < 1) parsed.year = 1;
  if (!parsed.story) parsed.story = { chapter: 1, completed: [] };
  if (!parsed.flags.metCitizens) parsed.flags.metCitizens = [];
  if (typeof parsed.flags.visitedKampung !== 'boolean') parsed.flags.visitedKampung = false;
  if (typeof parsed.flags.followingPartnerId === 'undefined') parsed.flags.followingPartnerId = null;
  if (!parsed.flags.homeMapId) parsed.flags.homeMapId = 'kamar_kos';
  if (!parsed.flags.phoneTier) parsed.flags.phoneTier = 'retak';

  const defaultRels: Record<string, { pts: number; isPartner?: boolean }> = {
    alya: { pts: 10 },
    gabriella: { pts: 10 },
    nadia: { pts: 10 },
    siska: { pts: 10 },
    reina: { pts: 10 },
    bintang: { pts: 10 },
    hana: { pts: 10 },
    guntur: { pts: 10 },
    laras: { pts: 16 },
    nayla: { pts: 10 },
    mitha: { pts: 10 },
    raka_fit: { pts: 10 },
    surya: { pts: 10 },
    rina: { pts: 5 },
    yanti: { pts: 20 },
    dimas: { pts: 12 },
    hendra: { pts: 15 },
    budi: { pts: 18 },
    teguh: { pts: 15 },
    ibu: { pts: 75 },
    ayah: { pts: 70 }
  };
  for (const [k, def] of Object.entries(defaultRels)) {
    if (!parsed.relations[k]) {
      parsed.relations[k] = { pts: def.pts, talkedToday: false, giftedToday: false, dateDone: false, isPartner: false };
    } else if (typeof parsed.relations[k].isPartner !== 'boolean') {
      parsed.relations[k].isPartner = parsed.relations[k].pts >= 105 && Boolean(parsed.relations[k].dateDone);
    }
  }

  // Migrate legacy 'mama' chat if present
  if (!parsed.phone.chats.ibu) {
    parsed.phone.chats.ibu = parsed.phone.chats.mama?.length
      ? parsed.phone.chats.mama
      : [{ from: 'Ibu (Bu Ratna)', text: 'Nak, jaga makan dan kesehatan di kota ya. Kapan sempat pulang kampung ke Mekar Sari!' }];
  }
  const chatDefaults: Record<string, { from: string; text: string }[]> = {
    ayah: [{ from: 'Ayah (Pak Darma)', text: 'Semangat kerjanya di ibu kota nak. Kapan-kapan pulang tengok sawah & rumah ya.' }],
    gabriella: [{ from: 'Gabriella', text: 'Hai! Kalau sempat main ke Galeri Seni atau Pantai Senja akhir pekan, sapa aku ya ✨' }],
    nadia: [{ from: 'dr. Nadia', text: 'Hai! Aku jaga di Klinik Sehat Tebet sebelah taman. Jaga kesehatan ya 🩺' }],
    siska: [{ from: 'Siska', text: 'Hai! Sering-sering mampir ke Galeri Seni Sudirman atau Kafe Senja ya 🎨' }],
    reina: [{ from: 'Reina', text: 'Hai! Kapan-kapan mampir ke Galeri Properti Harmoni di Perumahan Tebet ya 🏡' }],
    bintang: [{ from: 'Bintang', text: 'Hai! Kalau main ke koridor bisnis Wisma Fintech Sudirman kabari aku ya.' }],
    hana: [{ from: 'Hana', text: 'Kalau butuh udara segar di Puncak, Kedai Teh Puncak selalu terbuka hangat buatmu 🍵' }],
    guntur: [{ from: 'Guntur', text: 'Kapan lagi ke Pantai Senja? Mampir ke Klub Selancar ya kalau lagi senggang 🏄' }],
    laras: [{ from: 'Laras', text: 'Halo perantau! Jangan lupa kampung halamanmu Desa Mekar Sari ya 🌾' }],
    nayla: [{ from: 'Nayla', text: 'Assalamualaikum! Kalau mampir ke Perpustakaan Tebet atau Toko Buku Aksara, sapa aku ya 📚' }],
    mitha: [{ from: 'Mitha', text: 'Hai! Aku di Bank Sentral M-Cuan Sudirman, kadang nonton di Bioskop Megaplex sepulang kerja 🎬' }],
    raka_fit: [{ from: 'Coach Raka', text: 'Semangat olahraganya! Bugar Gym Tebet buka setiap hari buat jaga stamina kerja 💪' }],
    surya: [{ from: 'Pak Surya', text: 'Selamat datang kapan saja di Hotel Grand Sudirman, pelayanan terbaik menantimu!' }],
    yanti: [{ from: 'Mbak Yanti', text: 'Kalau lapar mampir aja ke warung Mbak ya nak!' }],
    teguh: []
  };
  for (const [cid, arr] of Object.entries(chatDefaults)) {
    if (!parsed.phone.chats[cid]) parsed.phone.chats[cid] = arr;
  }
  return parsed;
}

export function loadGameFromStorage(): GameState | null {
  try {
    const rawV2 = localStorage.getItem(SAVE_KEY);
    if (rawV2) {
      return hydrateState(JSON.parse(rawV2) as GameState);
    }

    const rawV1 = localStorage.getItem(LEGACY_SAVE_KEY);
    if (rawV1) {
      const parsed = JSON.parse(rawV1) as GameState;
      parsed.player.x = parsed.player.x * 2;
      parsed.player.y = parsed.player.y * 2;
      parsed.player.level = 1;
      parsed.player.xp = 0;
      parsed.player.xpNext = 80;
      parsed.story = { chapter: 1, completed: [] };
      return hydrateState(parsed);
    }
    return null;
  } catch {
    return null;
  }
}
