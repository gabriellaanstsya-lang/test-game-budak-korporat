import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimePortrait, DialogOverlay } from './components/DialogOverlay';
import { HudOverlay } from './components/HudOverlay';
import { ModalOverlay } from './components/ModalOverlay';
import { SmartphoneOverlay } from './components/SmartphoneOverlay';
import { TapEmoneyGate } from './components/TapEmoneyGate';
import { TitleScreen } from './components/TitleScreen';
import { resolveMapRegion, WorldMapPanel } from './components/WorldMapPanel';
import { ART } from './game/art';
import { AUDIO } from './game/audio';
import {
  formatClock,
  getRelStage,
  ITEMS,
  JOBS,
  MALL_ASSETS,
  MONTHS,
  NPCS,
  rp,
  STORY_CHAPTERS,
  TILE,
  VIEW_H,
  VIEW_W,
  xpForLevel
} from './game/data';
import { MAPS } from './game/maps';
import { PartnerRenderState, PixiGameEngine } from './game/pixiEngine';
import { collidesAt, findNearestInteractable, RainDrop } from './game/renderer';
import { createInitialState, hasSavedGame, loadGameFromStorage, saveGameToStorage } from './game/state';
import {
  AmbientActor,
  DialogChoice,
  DialogState,
  GameState,
  Gender,
  JobApplication,
  JobDef,
  OutfitId,
  PortraitTraits,
  TransitScene
} from './game/types';

type DestMapId = 'pusat_kota' | 'distrik_kos' | 'puncak_gunung' | 'pantai_senja' | 'kampung_halaman';

type ShopCategory =
  | 'warung'
  | 'mart'
  | 'kafe'
  | 'kuliner'
  | 'resto'
  | 'mall_food'
  | 'gorengan'
  | 'puncak'
  | 'pantai'
  | 'florist'
  | 'klinik'
  | 'galeri'
  | 'kampung';

type ActiveModal =
  | { type: 'highway'; targetMap: 'pusat_kota' | 'distrik_kos' }
  | { type: 'transit'; hubMode: 'tj' | 'mrt' | 'krl' | 'terminal' | 'ojol'; destMap: DestMapId }
  | {
      type: 'tap_emoney';
      destId: DestMapId;
      destLabel: string;
      modeId: string;
      modeName: string;
      sprite: string;
      fare: number;
      wait: number;
      dur: number;
      rushPenalty: boolean;
    }
  | { type: 'shop'; shopType: ShopCategory }
  | { type: 'mall_shop'; cat: 'hp' | 'outfit' | 'furniture' | 'resto' | 'assets' | 'lifestyle' }
  | { type: 'property_shop' }
  | { type: 'atm' }
  | { type: 'bag' }
  | { type: 'sleep' }
  | { type: 'wardrobe' }
  | { type: 'desk' }
  | { type: 'map' }
  | { type: 'story' }
  | {
      type: 'fishing';
      cursor: number;
      dir: 1 | -1;
      targetStart: number;
      targetWidth: number;
      phase: 'casting' | 'caught' | 'missed';
      catchId?: string;
    }
  | { type: 'work_minigame'; job: JobDef; round: number; maxRounds: number; score: number; promptData: WorkPromptData }
  | { type: 'work_done'; score: number; allowance: number; kpiGain: number; daysWorked: number; promotedLevel: number | null }
  | { type: 'gift'; npcId: string }
  | { type: 'status' }
  | { type: 'pause' }
  | null;

type WorkPromptData =
  | { kind: 'data'; inv: string; amt: number; options: number[] }
  | { kind: 'email'; question: string; options: { text: string; ok: boolean }[] }
  | { kind: 'pattern'; targetStr: string; options: { text: string; ok: boolean }[] };

function buildWorkPrompt(job: JobDef, round: number): WorkPromptData {
  if (job.minigame === 'data') {
    const inv = 'INV-' + (100 + Math.floor(Math.random() * 899));
    const amt = (2 + Math.floor(Math.random() * 8)) * 150000;
    const options = [amt, amt + 50000, amt - 100000].sort(() => Math.random() - 0.5);
    return { kind: 'data', inv, amt, options };
  }
  if (job.minigame === 'email') {
    const cases = [
      {
        q: 'Klien mengeluh pengiriman dokumen agak terlambat karena hujan deras.',
        opts: [
          { text: 'Mohon maaf atas kendalanya, tim kami sedang memprioritaskan pengiriman Bapak/Ibu.', ok: true },
          { text: 'Salah cuaca dong, bukan salah saya.', ok: false },
          { text: 'Tunggu aja nanti juga sampai.', ok: false }
        ]
      },
      {
        q: 'Rekan tim meminta jadwal meeting sinkronisasi proyek mingguan.',
        opts: [
          { text: 'Baik, saya buatkan undangan kalender jam 14.00 beserta agenda singkatnya.', ok: true },
          { text: 'Malas ah, meeting terus.', ok: false },
          { text: 'Kirim chat aja tiap malam.', ok: false }
        ]
      },
      {
        q: 'Atasan meminta ringkasan laporan KPI sebelum jam 5 sore.',
        opts: [
          { text: 'Siap, draf ringkasan sudah saya rapikan dan akan dikirim 30 menit sebelum deadline.', ok: true },
          { text: 'Besok aja ya Pak saya ngantuk.', ok: false },
          { text: 'Saya kirim file mentah tanpa judul.', ok: false }
        ]
      }
    ];
    const c = cases[(round - 1) % cases.length];
    return { kind: 'email', question: c.q, options: [...c.opts].sort(() => Math.random() - 0.5) };
  }
  const tokens = ['🟦 Header', '🟩 Card', '🟨 Button', '🟪 Footer'];
  const target = [
    tokens[Math.floor(Math.random() * 4)],
    tokens[Math.floor(Math.random() * 4)],
    tokens[Math.floor(Math.random() * 4)]
  ];
  const targetStr = target.join(' → ');
  const fake1 = [...target].reverse().join(' → ');
  const fake2 = [target[1], target[0], target[2]].join(' → ');
  const options = [
    { text: targetStr, ok: true },
    { text: fake1 === targetStr ? '🟨 Button → 🟦 Header → 🟪 Footer' : fake1, ok: false },
    { text: fake2 === targetStr ? '🟪 Footer → 🟩 Card → 🟦 Header' : fake2, ok: false }
  ].sort(() => Math.random() - 0.5);
  return { kind: 'pattern', targetStr, options };
}

export default function App() {
  const [started, setStarted] = useState(false);
  const [hasSave, setHasSave] = useState(() => hasSavedGame());
  const [hudTick, setHudTick] = useState(0);
  const [toasts, setToasts] = useState<{ id: number; text: string }[]>([]);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [modal, setModal] = useState<ActiveModal>(null);
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [touchEnabled, setTouchEnabled] = useState(() =>
    typeof window !== 'undefined' ? 'ontouchstart' in window : false
  );
  const [audioUi, setAudioUi] = useState({ bgm: AUDIO.bgmVol, sfx: AUDIO.sfxVol, muted: AUDIO.muted });

  const stageHostRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<PixiGameEngine | null>(null);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<GameState | null>(null);
  const runningRef = useRef(false);
  const keysRef = useRef<Set<string>>(new Set());
  const stepSoundTimerRef = useRef(0);
  const walkStepRef = useRef(0);
  const transitRef = useRef<TransitScene | null>(null);
  const partnerFollowerRef = useRef<PartnerRenderState | null>(null);
  const lastAptDoorRef = useRef<{ x: number; y: number }>({ x: 15, y: 44 });
  const playerVelRef = useRef<{ vx: number; vy: number }>({ vx: 0, vy: 0 });
  const rainDropsRef = useRef<RainDrop[]>(
    Array.from({ length: 75 }, () => ({
      x: Math.random() * 480,
      y: Math.random() * 270,
      len: 6 + Math.random() * 6,
      spd: 220 + Math.random() * 80
    }))
  );
  const toastCounterRef = useRef(1);
  const dirtyAlertShownRef = useRef(false);

  const modalRef = useRef(modal);
  modalRef.current = modal;
  const phoneRef = useRef(phoneOpen);
  phoneRef.current = phoneOpen;
  const dialogRef = useRef(dialog);
  dialogRef.current = dialog;

  const refreshHud = useCallback(() => {
    setHudTick((t) => t + 1);
  }, []);

  const toast = useCallback((text: string) => {
    const id = toastCounterRef.current++;
    setToasts((prev) => [...prev, { id, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((x) => x.id !== id));
    }, 3300);
  }, []);

  const pushChatMessage = useCallback((contactId: string, fromName: string, text: string) => {
    const st = stateRef.current;
    if (!st) return;
    if (!st.phone.chats[contactId]) st.phone.chats[contactId] = [];
    st.phone.chats[contactId].push({ from: fromName, text, time: formatClock(st.timeMin) });
    st.phone.unread += 1;
    AUDIO.sfx('phone');
    refreshHud();
  }, [refreshHud]);

  const addSocialPost = useCallback((text: string) => {
    const st = stateRef.current;
    if (!st) return;
    st.phone.socialPosts.unshift({
      id: Date.now(),
      author: st.player.name,
      handle: '@' + st.player.name.toLowerCase().replace(/\s+/g, '_'),
      time: formatClock(st.timeMin),
      text,
      likes: 1,
      liked: false
    });
    refreshHud();
  }, [refreshHud]);

  const logTx = useCallback((desc: string, amount: number) => {
    const st = stateRef.current;
    if (!st) return;
    st.finances.txLog.unshift({
      date: `${st.day} ${MONTHS[st.month - 1].slice(0, 3)} Thn ${st.year}`,
      desc,
      amount
    });
    if (st.finances.txLog.length > 25) st.finances.txLog.pop();
  }, []);

  const payMoney = useCallback(
    (amount: number, desc: string, prefer: 'cash' | 'emoney' | 'bank' = 'cash'): boolean => {
      const st = stateRef.current;
      if (!st) return false;
      const f = st.finances;
      if (prefer === 'emoney') {
        if (f.emoney >= amount) {
          f.emoney -= amount;
          logTx(desc, -amount);
          refreshHud();
          return true;
        }
        if (f.cash >= amount) {
          f.cash -= amount;
          logTx(desc + ' (Tunai)', -amount);
          refreshHud();
          return true;
        }
      } else if (prefer === 'bank') {
        if (f.bank >= amount) {
          f.bank -= amount;
          logTx(desc, -amount);
          refreshHud();
          return true;
        }
        if (f.cash >= amount) {
          f.cash -= amount;
          logTx(desc + ' (Tunai)', -amount);
          refreshHud();
          return true;
        }
      } else {
        if (f.cash >= amount) {
          f.cash -= amount;
          logTx(desc, -amount);
          refreshHud();
          return true;
        }
        if (f.bank >= amount) {
          f.bank -= amount;
          logTx(desc + ' (QRIS)', -amount);
          refreshHud();
          return true;
        }
      }
      toast('❌ Uang tidak cukup! Cek saldo di M-Cuan.');
      AUDIO.sfx('warn');
      return false;
    },
    [logTx, refreshHud, toast]
  );

  const gainXp = useCallback(
    (amount: number) => {
      const st = stateRef.current;
      if (!st || amount <= 0) return;
      st.player.xp += amount;
      let leveledUp = false;
      while (st.player.xp >= st.player.xpNext) {
        st.player.xp -= st.player.xpNext;
        st.player.level += 1;
        st.player.xpNext = xpForLevel(st.player.level);
        st.player.needs.mood = Math.min(100, st.player.needs.mood + 12);
        st.player.needs.energy = Math.min(100, st.player.needs.energy + 10);
        leveledUp = true;
      }
      if (leveledUp) {
        AUDIO.sfx('cash');
        toast(`🌟 Level Up! Kamu sekarang Level ${st.player.level}!`);
      }
      refreshHud();
    },
    [refreshHud, toast]
  );

  const checkStoryProgress = useCallback(() => {
    const st = stateRef.current;
    if (!st) return;
    const done = st.story.completed;

    const completeChapter = (chNum: number, key: string, nextCh: number) => {
      if (done.includes(key)) return;
      const def = STORY_CHAPTERS.find((c) => c.chapter === chNum);
      if (!def) return;
      done.push(key);
      st.finances.cash += def.rewardCash;
      logTx(`Hadiah ${def.title}`, def.rewardCash);
      if (nextCh <= STORY_CHAPTERS.length) st.story.chapter = nextCh;
      AUDIO.sfx('cash');
      toast(`📖 ${def.title} Selesai! +${rp(def.rewardCash)} & +${def.rewardXp} XP!`);
      gainXp(def.rewardXp);
    };

    const talkedNeighbor =
      (st.relations.yanti?.pts || 0) > 20 ||
      (st.relations.hendra?.pts || 0) > 15 ||
      Boolean(st.relations.yanti?.talkedToday) ||
      Boolean(st.relations.hendra?.talkedToday);

    if (
      st.story.chapter === 1 &&
      !done.includes('ch1') &&
      ((talkedNeighbor && st.career.applications.length > 0) || st.career.jobId !== null)
    ) {
      completeChapter(1, 'ch1', 2);
    }

    if (st.story.chapter === 2 && !done.includes('ch2') && st.career.jobId !== null) {
      completeChapter(2, 'ch2', 3);
    }

    const closeFriend = [
      'alya',
      'gabriella',
      'nadia',
      'siska',
      'reina',
      'bintang',
      'hana',
      'guntur',
      'laras',
      'rina',
      'yanti',
      'dimas'
    ].some((id) => (st.relations[id]?.pts || 0) >= 35);
    if (
      st.story.chapter === 3 &&
      !done.includes('ch3') &&
      (st.career.daysWorkedThisMonth >= 1 || st.career.workedToday) &&
      closeFriend
    ) {
      completeChapter(3, 'ch3', 4);
    }

    const chapter4Goal =
      st.mapId === 'klinik' ||
      st.mapId === 'galeri' ||
      (st.relations.nadia?.pts || 0) > 10 ||
      (st.relations.siska?.pts || 0) > 10;
    if (st.story.chapter === 4 && !done.includes('ch4') && chapter4Goal) {
      completeChapter(4, 'ch4', 5);
    }

    const chapter5Goal = Boolean(
      st.flags.visitedGunung || st.flags.visitedPantai || (st.flags.fishCaught || 0) >= 1
    );
    if (st.story.chapter === 5 && !done.includes('ch5') && chapter5Goal) {
      completeChapter(5, 'ch5', 6);
    }

    const chapter6Goal = Boolean(
      st.flags.visitedKampung ||
        st.relations.ibu?.talkedToday ||
        st.relations.ayah?.talkedToday ||
        (st.relations.ibu?.pts || 0) > 75 ||
        (st.relations.ayah?.pts || 0) > 70
    );
    if (st.story.chapter === 6 && !done.includes('ch6') && chapter6Goal) {
      completeChapter(6, 'ch6', 7);
    }

    const chapter7Goal =
      Object.values(st.relations).some((r) => Boolean(r.isPartner)) ||
      st.career.level >= 2 ||
      ['motor', 'mobil', 'apartemen', 'rumah_cluster', 'rumah'].some((a) => st.ownedAssets.includes(a));
    if (st.story.chapter === 7 && !done.includes('ch7') && chapter7Goal) {
      completeChapter(7, 'ch7', 7);
    }
  }, [gainXp, logTx, toast]);

  const advanceNextDay = useCallback(
    (fromPassOut: boolean, stayInKampung = false) => {
      const st = stateRef.current;
      if (!st) return;
      st.timeMin = fromPassOut ? 480 : 390;
      st.day++;
      st.weekday = (st.weekday + 1) % 7;
      if (st.day > 28) {
        st.day = 1;
        st.month++;
        if (st.month > 12) {
          st.month = 1;
          st.year = (st.year || 1) + 1;
          toast(`🎆 Selamat Tahun Baru! Memasuki Tahun ke-${st.year} di perantauan!`);
        }
        st.career.daysWorkedThisMonth = 0;
      }

      st.career.workedToday = false;
      st.career.freelanceToday = false;
      st.phone.postedToday = false;
      for (const k in st.relations) {
        st.relations[k].talkedToday = false;
        st.relations[k].giftedToday = false;
      }

      const roll = Math.random();
      st.weather = roll < 0.28 ? 'Hujan' : roll < 0.55 ? 'Berawan' : 'Cerah';
      AUDIO.updateRainAudio();

      if (st.day === 25 && st.career.jobId && st.flags.lastPaydayMonth !== st.month) {
        st.flags.lastPaydayMonth = st.month;
        const job = JOBS.find((j) => j.id === st.career.jobId);
        if (job) {
          const levelMult = 1 + (st.career.level - 1) * 0.2;
          const factor = Math.max(0.35, Math.min(1.15, (st.career.daysWorkedThisMonth + 3) / 18));
          const payout = Math.round((job.salary * levelMult * factor) / 1000) * 1000;
          st.finances.bank += payout;
          logTx(`Gaji ${job.title}`, payout);
          pushChatMessage(
            'rina',
            'Bu Rina (HR)',
            `Selamat Hari Gajian! Gaji bulan ${MONTHS[st.month - 1]} sebesar ${rp(payout)} sudah ditransfer ke rekening M-Cuan.`
          );
          toast(`💸 GAJIAN CAIR! +${rp(payout)} masuk ke Bank!`);
          AUDIO.sfx('cash');
        }
      }

      if ((st.day === 14 || st.day === 28) && st.flags.lastRentPaidDay !== st.day) {
        st.flags.lastRentPaidDay = st.day;
        const ownsHouse = st.ownedAssets.includes('rumah_cluster') || st.ownedAssets.includes('rumah');
        if (ownsHouse) {
          toast('🏡 Bebas tagihan sewa kos bulan ini karena kamu sudah punya rumah pribadi!');
        } else {
          const bill = 650000;
          if (st.finances.bank >= bill) {
            st.finances.bank -= bill;
            logTx('Sewa Kos + Listrik & Air', -bill);
            pushChatMessage('hendra', 'Pak Hendra', `Tagihan kos + listrik air ${rp(bill)} sudah terbayar otomatis. Terima kasih!`);
          } else if (st.finances.cash >= bill) {
            st.finances.cash -= bill;
            logTx('Sewa Kos + Listrik & Air (Tunai)', -bill);
          } else {
            pushChatMessage('hendra', 'Pak Hendra', `Halo, saldo kurang untuk sewa kos ${rp(bill)}. Segera cari penghasilan tambahan ya!`);
            st.player.needs.mood = Math.max(10, st.player.needs.mood - 15);
          }
        }
      }

      for (const n of NPCS) {
        if (n.birthday && n.birthday.day === st.day && n.birthday.month === st.month) {
          toast(`🎂 Hari ini ulang tahun ${n.name}! Beri kado untuk bonus keakraban!`);
        }
      }

      const ownsHouse = st.ownedAssets.includes('rumah_cluster') || st.ownedAssets.includes('rumah');
      if (stayInKampung) {
        st.mapId = 'rumah_keluarga';
        st.player.x = 4 * TILE;
        st.player.y = 5 * TILE;
      } else if (ownsHouse && st.flags.homeMapId === 'rumah_pribadi') {
        st.mapId = 'rumah_pribadi';
        st.player.x = 5 * TILE;
        st.player.y = 6 * TILE;
      } else {
        st.mapId = 'kamar_kos';
        st.player.x = 5 * TILE;
        st.player.y = 6 * TILE;
      }
      st.player.dir = 'down';
      st.player.pose = 'stand';
      if (st.flags.followingPartnerId) {
        partnerFollowerRef.current = {
          npcId: st.flags.followingPartnerId,
          x: st.player.x,
          y: st.player.y,
          dir: 'down',
          animFrame: 0,
          pose: 'stand'
        };
      }
      dirtyAlertShownRef.current = false;
      saveGameToStorage(st);
      setHasSave(true);
      refreshHud();
    },
    [logTx, pushChatMessage, refreshHud, toast]
  );

  const ensureUnstuck = useCallback((st: GameState) => {
    const map = MAPS[st.mapId];
    if (!map) return;

    const isOpenTile = (tx: number, ty: number) => {
      if (tx <= 0 || ty <= 0 || tx >= map.w - 1 || ty >= map.h - 1) return false;
      if (collidesAt(map, tx * TILE, ty * TILE)) return false;
      let neighbors = 0;
      for (const [ox, oy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ]) {
        const nx = tx + ox;
        const ny = ty + oy;
        if (nx >= 0 && ny >= 0 && nx < map.w && ny < map.h && map.col[ny][nx] === 0) {
          neighbors++;
        }
      }
      return neighbors >= 2;
    };

    const curTx = Math.round(st.player.x / TILE);
    const curTy = Math.round(st.player.y / TILE);
    if (!collidesAt(map, st.player.x, st.player.y) && isOpenTile(curTx, curTy)) return;

    for (let r = 1; r <= 8; r++) {
      for (const [dx, dy] of [
        [0, r],
        [r, 0],
        [-r, 0],
        [0, -r],
        [r, r],
        [-r, r],
        [r, -r],
        [-r, -r]
      ]) {
        const tx = curTx + dx;
        const ty = curTy + dy;
        if (isOpenTile(tx, ty)) {
          st.player.x = tx * TILE;
          st.player.y = ty * TILE;
          return;
        }
      }
    }
  }, []);

  const enterMap = useCallback(
    (mapId: string, tx: number, ty: number, dir: 'up' | 'down' | 'left' | 'right' = 'down') => {
      const st = stateRef.current;
      if (!st) return;
      AUDIO.sfx('door');
      st.mapId = mapId;
      st.player.x = tx * TILE;
      st.player.y = ty * TILE;
      st.player.dir = dir;
      st.player.pose = 'stand';
      ensureUnstuck(st);

      if (st.flags.followingPartnerId) {
        const map = MAPS[mapId];
        const offsets = [
          [-24, 0],
          [24, 0],
          [0, 22],
          [0, -22]
        ];
        let px = st.player.x;
        let py = st.player.y;
        if (map) {
          for (const [ox, oy] of offsets) {
            if (!collidesAt(map, st.player.x + ox, st.player.y + oy)) {
              px = st.player.x + ox;
              py = st.player.y + oy;
              break;
            }
          }
        }
        partnerFollowerRef.current = {
          npcId: st.flags.followingPartnerId,
          x: px,
          y: py,
          dir,
          animFrame: 0,
          pose: 'stand'
        };
      }

      if (mapId === 'puncak_gunung') {
        st.flags.visitedGunung = true;
      } else if (mapId === 'pantai_senja') {
        st.flags.visitedPantai = true;
      } else if (mapId === 'kampung_halaman' || mapId === 'rumah_keluarga') {
        st.flags.visitedKampung = true;
      }
      checkStoryProgress();
      AUDIO.updateRainAudio();
      refreshHud();
    },
    [checkStoryProgress, ensureUnstuck, refreshHud]
  );

  const toggleFollowPartner = useCallback(
    (npcId: string) => {
      const st = stateRef.current;
      if (!st) return;
      const npc = NPCS.find((n) => n.id === npcId);
      if (!npc) return;
      if (!st.relations[npcId]?.isPartner) {
        toast(`💕 Ajak ${npc.name} pacaran resmi dulu (Kedekatan 100) untuk jalan bareng!`);
        return;
      }
      if (st.flags.followingPartnerId === npcId) {
        st.flags.followingPartnerId = null;
        partnerFollowerRef.current = null;
        AUDIO.sfx('click');
        toast(`🏡 ${npc.name} beristirahat & kembali ke jadwalnya sendiri.`);
      } else {
        st.flags.followingPartnerId = npcId;
        const map = MAPS[st.mapId];
        let px = st.player.x;
        let py = st.player.y;
        if (map) {
          for (const [ox, oy] of [
            [-26, 0],
            [26, 0],
            [0, 24],
            [0, -24]
          ]) {
            if (!collidesAt(map, st.player.x + ox, st.player.y + oy)) {
              px = st.player.x + ox;
              py = st.player.y + oy;
              break;
            }
          }
        }
        partnerFollowerRef.current = {
          npcId,
          x: px,
          y: py,
          dir: st.player.dir,
          animFrame: 0,
          pose: 'stand'
        };
        AUDIO.sfx('cash');
        toast(`💑 ${npc.name} sekarang berjalan mengikutimu ke mana saja!`);
      }
      refreshHud();
    },
    [refreshHud, toast]
  );

  const startTransitCutscene = useCallback(
    (destMap: DestMapId, modeId: string, modeLabel: string, spriteKey: string) => {
      const mapTitles: Record<DestMapId, string> = {
        pusat_kota: 'Pusat Kota Sudirman',
        distrik_kos: 'Kawasan Kos & Perumahan Tebet',
        puncak_gunung: 'Puncak Pinus & Kebun Teh',
        pantai_senja: 'Pantai Pasir Putih & Mercusuar',
        kampung_halaman: 'Desa Mekar Sari (Kampung Halaman)'
      };
      const hubSpawns: Record<DestMapId, Record<string, { x: number; y: number }>> = {
        pusat_kota: {
          tj: { x: 13, y: 23 },
          ojol: { x: 24, y: 23 },
          terminal: { x: 42, y: 23 },
          mrt: { x: 61, y: 38 },
          krl: { x: 80, y: 44 },
          car: { x: 42, y: 23 }
        },
        distrik_kos: {
          tj: { x: 13, y: 31 },
          ojol: { x: 20, y: 31 },
          terminal: { x: 33, y: 31 },
          mrt: { x: 55, y: 46 },
          krl: { x: 68, y: 50 },
          car: { x: 33, y: 31 }
        },
        puncak_gunung: {
          ojol: { x: 29, y: 39 },
          terminal: { x: 18, y: 39 },
          tj: { x: 18, y: 39 },
          car: { x: 18, y: 39 }
        },
        pantai_senja: {
          ojol: { x: 75, y: 11 },
          terminal: { x: 26, y: 11 },
          tj: { x: 26, y: 11 },
          car: { x: 26, y: 11 }
        },
        kampung_halaman: {
          terminal: { x: 20, y: 36 },
          krl: { x: 50, y: 42 },
          ojol: { x: 64, y: 36 },
          car: { x: 20, y: 36 }
        }
      };
      const destSpawns = hubSpawns[destMap];
      const spawn = destSpawns[modeId] || destSpawns.terminal || destSpawns.krl || destSpawns.tj;
      transitRef.current = {
        dest: destMap,
        destName: mapTitles[destMap],
        spawnX: spawn.x,
        spawnY: spawn.y,
        modeLabel,
        spriteKey,
        timer: 0,
        duration: 2.3
      };
      setModal(null);
      setPhoneOpen(false);
    },
    []
  );

  const startInterview = useCallback(
    (app: JobApplication) => {
      const st = stateRef.current;
      if (!st) return;
      const job = JOBS.find((j) => j.id === app.jobId);
      const rina = NPCS.find((n) => n.id === 'rina')!;
      if (!job) return;

      if (st.player.needs.hygiene < 35) {
        setDialog({
          npcId: rina.id,
          name: 'Bu Rina (HRD)',
          meta: 'HR Manager',
          spec: rina.spec,
          portraitUrl: rina.portraitUrl,
          accentColor: rina.accentColor,
          text: 'Hmm, penampilanmu terlihat kurang rapi dan agak bau keringat. Tolong mandi dulu sebelum interview ya!',
          choices: [{ text: 'Baik Bu, saya mandi dulu', onSelect: () => setDialog(null) }]
        });
        return;
      }

      const outfitBonus = st.player.outfit === 'formal_charcoal' ? 1 : 0;
      let qStep = 0;
      let score = outfitBonus;

      const questions = [
        {
          q: `Selamat datang ${st.player.name}. Kenapa kamu tertarik melamar sebagai ${job.title} di ${job.company}?`,
          opts: [
            { text: 'Saya ingin berkontribusi dengan skill saya dan berkembang bersama tim perusahaan.', pts: 2 },
            { text: 'Yang penting dapat gaji bulanan aja Bu.', pts: 0 },
            { text: 'Kos saya deket dari halte TJ menuju sini.', pts: 1 }
          ]
        },
        {
          q: 'Kalau ada deadline mendadak jam 16.30 saat kamu sudah bersiap pulang, bagaimana sikapmu?',
          opts: [
            { text: 'Saya prioritaskan menyelesaikan hal paling krusial dan komunikasikan estimasi waktunya.', pts: 2 },
            { text: 'Langsung matikan laptop, jam kerja sudah habis.', pts: 0 },
            { text: 'Saya kerjakan sambil mengeluh di sosmed.', pts: 0 }
          ]
        }
      ];

      const askNext = () => {
        if (qStep >= questions.length) {
          if (score >= 3) {
            app.status = 'offered';
            setDialog({
              npcId: rina.id,
              name: 'Bu Rina (HRD)',
              meta: 'HR Manager',
              spec: rina.spec,
              portraitUrl: rina.portraitUrl,
              accentColor: rina.accentColor,
              text: `Bagus sekali! Kamu lolos interview untuk posisi ${job.title} dengan gaji ${rp(
                job.salary
              )}/bulan + tunjangan harian ${rp(job.dailyAllowance)}. Siap menerima tawaran kerja ini?`,
              choices: [
                {
                  text: '✅ Terima Pekerjaan!',
                  onSelect: () => {
                    st.career.jobId = job.id;
                    st.career.level = 1;
                    st.career.kpi = 0;
                    st.career.applications = st.career.applications.filter((a) => a.jobId !== job.id);
                    addSocialPost(`Resmi jadi ${job.title} di ${job.company}! Semangat mengabdi di ibu kota 💼✨`);
                    toast(`🎉 Selamat! Diterima sebagai ${job.title}!`);
                    AUDIO.sfx('cash');
                    gainXp(35);
                    checkStoryProgress();
                    setDialog(null);
                    refreshHud();
                  }
                },
                { text: 'Pertimbangkan dulu', onSelect: () => setDialog(null) }
              ]
            });
          } else {
            app.status = 'rejected';
            setDialog({
              npcId: rina.id,
              name: 'Bu Rina (HRD)',
              meta: 'HR Manager',
              spec: rina.spec,
              portraitUrl: rina.portraitUrl,
              accentColor: rina.accentColor,
              text: 'Mohon maaf, untuk saat ini jawabanmu belum sesuai standar budaya kerja kami. Kamu boleh melamar lagi nanti!',
              choices: [{ text: 'Baik Bu, terima kasih', onSelect: () => setDialog(null) }]
            });
          }
          return;
        }

        const cur = questions[qStep];
        setDialog({
          npcId: rina.id,
          name: 'Interview: Bu Rina',
          meta: job.company,
          spec: rina.spec,
          portraitUrl: rina.portraitUrl,
          accentColor: rina.accentColor,
          text: cur.q,
          choices: cur.opts.map((opt) => ({
            text: opt.text,
            onSelect: () => {
              score += opt.pts;
              qStep++;
              askNext();
            }
          }))
        });
      };

      askNext();
    },
    [addSocialPost, checkStoryProgress, gainXp, refreshHud, toast]
  );

  const runActionRef = useRef<(actionId: string, actionArg?: string) => void>(() => {});

  const talkToNPC = useCallback(
    (npcId: string) => {
      const st = stateRef.current;
      if (!st) return;
      const npc = NPCS.find((n) => n.id === npcId);
      if (!npc) return;

      if (npcId === 'rina') {
        const ivApp = st.career.applications.find((a) => a.status === 'interview');
        if (ivApp) {
          startInterview(ivApp);
          return;
        }
      }

      const rel = st.relations[npcId];
      const hr = Math.floor(st.timeMin / 60);
      let greet = '';
      if (npcId === 'alya') {
        if (rel.isPartner)
          greet = `Hai sayang! Aku barusan beresin sketsa baru sambil mikirin kamu. Hari ini kita mau ngopi bareng? 💕`;
        else if (rel.pts >= 75)
          greet = `Eh ${st.player.name}! Aku senang banget ketemu kamu hari ini. Desainku rasanya jadi lebih hidup kalau abis ngobrol sama kamu.`;
        else if (hr < 11) greet = 'Pagi! Jangan lupa minum air yang cukup ya sebelum beraktivitas.';
        else if (hr < 17) greet = 'Lagi sibuk revisi wireframe nih... jam istirahat nanti pengen es matcha sih.';
        else greet = 'Sore yang tenang di Kafe Senja... paling enak buat gambar dan melepas penat kantor.';
      } else if (npcId === 'gabriella') {
        if (rel.isPartner)
          greet = `Sayangku ${st.player.name}! Sibuk apa pun jadwal pameranku, waktuku selalu terasa sempurna kalau ada kamu ❤️`;
        else if (rel.pts >= 75)
          greet = `Hai ${st.player.name}! Kehadiranmu selalu bikin hari sibukku terasa lebih berwarna. Mau jalan santai bareng?`;
        else if (hr < 11) greet = 'Pagi! Lagi ngopi sebentar sebelum nyusun konsep pameran seni di kota.';
        else if (hr < 17) greet = 'Jadwal produksi event padat banget, tapi kalau akhir pekan aku pasti kabur ke Pantai Senja!';
        else greet = 'Sunset Jakarta selalu cantik ya, apalagi kalau dilihat dari tepi pantai atau kafe.';
      } else if (npcId === 'nadia') {
        if (rel.isPartner)
          greet = `Hai ${st.player.name} ❤️ Dokter pribadi kamu siap merawatmu tiap hari! Jangan sampai kecapekan kerja ya.`;
        else if (rel.pts >= 75)
          greet = `Senang sekali lihat wajahmu hari ini, ${st.player.name}! Kehadiranmu bikin shift klinikku terasa jauh lebih ringan.`;
        else if (hr < 15) greet = 'Selamat datang di Klinik Sehat Tebet! Bagaimana kondisi tubuh dan energi kerjamu hari ini?';
        else greet = 'Sudah hampir sore nih! Pastikan kebersihan terjaga dan jangan telat makan malam ya.';
      } else if (npcId === 'siska') {
        if (rel.isPartner)
          greet = `Hei muse favoritku! Kanvas hari ini rasanya paling cerah karena kamu datang menemani aku melukis 🎨💕`;
        else if (rel.pts >= 75)
          greet = `Wah ${st.player.name}! Pas banget kamu datang, aku baru mau nyeduh matcha sambil nyari ide warna senja bareng kamu!`;
        else if (hr < 10) greet = 'Pagi! Sebelum ke Galeri Seni Sudirman, aku suka nyari aroma kopi pagi di Kafe Senja.';
        else greet = 'Lukisan senja & sawah Nusantara di Galeri lagi dipamerkan lho! Warna mana yang paling kamu suka?';
      } else if (npcId === 'reina') {
        if (rel.isPartner)
          greet = `Hai sayang! Aku barusan selesai merancang rumah cluster impian kita di Perumahan Harmoni Tebet 🏡❤️`;
        else if (rel.pts >= 75)
          greet = `Senang banget lihat kamu mampir, ${st.player.name}! Kalau butuh konsultasi rumah pribadi di Perumahan Harmoni, aku siap bantuin kapan saja.`;
        else greet = 'Selamat datang di Galeri Properti Harmoni Tebet! Kami menyediakan Rumah Cluster & Rumah Impian bebas biaya kos bulanan.';
      } else if (npcId === 'bintang') {
        if (rel.isPartner)
          greet = `Bursa saham boleh fluktuatif, tapi perasaanku ke kamu ${st.player.name} selalu naik 100% tanpa koreksi 💕📈`;
        else if (rel.pts >= 75)
          greet = `Hai ${st.player.name}! Ngopi di Coworking Sudirman yuk, abis beresin analisis di Wisma Nusantara Fintech nih.`;
        else greet = 'Halo! Aku Bintang, Senior Analyst di Wisma Nusantara Fintech. Kalau kerja di divisi Finance atau Data Analyst, kita bakal sekantor!';
      } else if (npcId === 'hana') {
        if (rel.isPartner)
          greet = `Selamat datang di Puncak, sayang ❤️ Teh hijau hangat sudah kuseduh khusus buat menghangatkan hatimu di sini 🍵`;
        else if (rel.pts >= 75)
          greet = `Udara pegunungan paling pas dinikmati bareng kamu, ${st.player.name}. Duduk sebentar yuk di Kedai Teh Puncak!`;
        else greet = 'Selamat datang di Kedai Teh Artisan Puncak! Nikmati teh pegunungan segar & jajanan hangat khas dataran tinggi.';
      } else if (npcId === 'guntur') {
        if (rel.isPartner)
          greet = `Ombak Pantai Senja hari ini keren banget, tapi tetap kalah menawan sama senyum kamu, ${st.player.name} 🌊💕`;
        else if (rel.pts >= 75)
          greet = `Yo ${st.player.name}! Mau ikut latihan selancar atau berburu kelapa muda di tepi pantai bareng aku?`;
        else greet = 'Salam ombak! Aku Guntur, instruktur di Klub Selancar & Diving Senja. Jangan lupa mampir ke dermaga mancing juga!';
      } else if (npcId === 'laras') {
        if (rel.isPartner)
          greet = `Selamat datang pulang, sayang ❤️ Setiap kamu kembali ke Desa Mekar Sari, hatiku rasanya selalu berbunga-bunga.`;
        else if (rel.pts >= 75)
          greet = `Senang banget kamu nyempetin pulang ke Mekar Sari, ${st.player.name}! Sawah di sore hari cantik banget kalau dilihat bareng kamu.`;
        else greet = 'Selamat datang di Desa Mekar Sari! Anak-anak Balai Desa dan SD Harapan pasti senang lihat kakak perantau pulang kampung!';
      } else if (npcId === 'nayla') {
        if (rel.isPartner)
          greet = `Assalamualaikum sayang ❤️ Aku baru selesai merapikan rak novel di perpustakaan sambil nungguin kamu mampir!`;
        else if (rel.pts >= 75)
          greet = `Senang sekali lihat kamu datang, ${st.player.name}! Aku sudah siapkan bacaan menarik sambil duduk santai bareng kamu.`;
        else greet = 'Assalamualaikum! Selamat datang di kawasan literasi Tebet. Lagi cari referensi bacaan atau buku baru hari ini?';
      } else if (npcId === 'mitha') {
        if (rel.isPartner)
          greet = `Hai sayangku ${st.player.name}! Abis ngurus transaksi di Bank Sentral M-Cuan, nanti malam kita nonton film romantis di Bioskop Megaplex yuk? 🎬💕`;
        else if (rel.pts >= 75)
          greet = `Eh ${st.player.name}! Seneng banget ketemu kamu lagi. Jangan lupa sempatkan nabung dan refreshing nonton film ya!`;
        else greet = 'Halo! Aku Mitha, teller di Bank Sentral M-Cuan Sudirman. Malamnya aku sering bersantai di Bioskop Megaplex!';
      } else if (npcId === 'raka_fit') {
        if (rel.isPartner)
          greet = `Hai sayang! Workout hari ini makin semangat karena ada penyemangat terhebat di sebelahku 💪❤️`;
        else if (rel.pts >= 75)
          greet = `Yo ${st.player.name}! Stamina kerjamu makin oke nih sekarang. Yuk latihan bareng di Bugar Gym Tebet!`;
        else greet = 'Salam bugar! Jangan cuma kerja lembur depan layar terus, yuk jaga kebugaran dan postur tubuhmu di Bugar Gym Tebet!';
      } else if (npcId === 'surya') {
        greet = 'Selamat datang! Sebagai General Manager Hotel Grand Sudirman, kami selalu menjaga kenyamanan dan standar pelayanan terbaik di pusat kota.';
      } else if (npcId === 'dimas') {
        if (rel.isPartner)
          greet = `Hai pacarku ${st.player.name}! Server TechNova aman, kopi aman, dan hariku makin lengkap karena ada kamu ☕💕`;
        else if (rel.pts >= 75)
          greet = `Wih ${st.player.name}! Ngopi bareng yuk, serius deh hari ini server kantor aman tapi hati gue yang deg-degan ketemu lo haha.`;
        else if (hr < 11) greet = 'Pagi! Antrian TransJakarta hari ini lumayan padat, untung masih dapet pegangan.';
        else if (hr < 17) greet = 'Bug produksi satu beres, muncul dua lagi. Hidup memang harus dibawa ngopi.';
        else greet = 'Malam gini paling mantap cari sate taichan atau ngobrol santai!';
      } else if (npcId === 'yanti') {
        if (rel.isPartner)
          greet = `Eh sayangku datang ❤️ Mau Mbak ambilin lauk spesial hangat atau duduk ngobrol sebentar di sini?`;
        else greet = 'Eh nak, sudah makan belum? Jangan sampai sakit ya di perantauan, warung Mbak selalu buka!';
      } else if (npcId === 'rina') {
        if (rel.isPartner)
          greet = `Di kantor aku memang tegas sebagai HRD, tapi khusus di depanmu ${st.player.name}, aku cuma ingin jadi pasangan yang selalu mendukungmu 💕`;
        else
          greet = st.career.jobId
            ? `Terus jaga performa KPI kamu ya, ${st.player.name}. Kerja keras tidak akan mengkhianati promosi.`
            : 'Kalau ingin melamar kerja di berbagai gedung perkantoran Sudirman, kirim CV lewat aplikasi KerjaKuy di ponselmu.';
      } else if (npcId === 'ibu') {
        greet = `Aduh nak, akhirnya pulang juga kamu! Ya ampun ${st.player.name}, kok agak kurusan sih di Jakarta? Udah makan belum? Sini duduk dulu, Ibu ambilin sayur lodeh sama sambal kesukaanmu ya.`;
      } else if (npcId === 'ayah') {
        greet = `Lho, ${st.player.name} pulang toh, Nak? Sini duduk di teras dulu sama Ayah. Capek ya kerja di kota? Alhamdulillah kamu sehat, itu sudah bikin Ibu sama Ayah tenang banget.`;
      } else if (npcId === 'hendra') {
        greet = 'Siap, kompleks aman terkendali. Jangan lupa kunci kamar kos kalau pergi ya.';
      } else if (npcId === 'budi') {
        greet = 'Bro! Gimana progres kerjaan hari ini? Jangan lupa healing pas weekend ya!';
      } else {
        greet = 'Orderan lagi ramai nih, kalau butuh ojol langsung panggil dari aplikasi atau ke pangkalan sini ya!';
      }

      const choices: DialogChoice[] = [
        {
          text: '💬 Ngobrol Santai (+Kedekatan)',
          onSelect: () => {
            if (!rel.talkedToday) {
              rel.talkedToday = true;
              const bonus = st.player.needs.hygiene < 35 ? 2 : 6;
              rel.pts += bonus;
              st.player.needs.mood = Math.min(100, st.player.needs.mood + 8);
              toast(`💬 Ngobrol akrab dengan ${npc.name} (+${bonus} Kedekatan)`);
              gainXp(10);
            } else {
              st.player.needs.mood = Math.min(100, st.player.needs.mood + 2);
              toast(`Kamu sudah ngobrol cukup lama dengan ${npc.name} hari ini.`);
            }
            checkStoryProgress();
            setDialog(null);
            refreshHud();
          }
        },
        {
          text: '🗣️ Tanya Cerita & Kabar Sekitar',
          onSelect: () => {
            const loreByNpc: Record<string, string> = {
              alya: 'Aku kerja di Studio Kreatif Nusantara Sudirman! Sambil nyari inspirasi warna senja, biasanya aku suka banget minum Iced Matcha Latte pas sore di Kafe Senja.',
              gabriella: 'Sebagai Creative Producer, aku sering bolak-balik Galeri Seni Kota, Grand Plaza Mall & Kafe Senja di hari kerja. Tapi favoritku tetap Pantai Pasir Putih saat akhir pekan — apalagi kalau ada yang bawain Ikan Kakap Segar atau Es Matcha!',
              nadia: 'Banyak pekerja kantor kelelahan karena lupa makan dua kali sehari atau jarang mandi sore sehabis kena polusi jalan. Kalau butuh vitamin, imun booster, atau check-up penuh, Klinik Sehat Tebet selalu siap membantu!',
              siska: 'Di Galeri Seni Sudirman aku memamerkan lukisan "Senja Jakarta" dan "Sawah Nusantara". Kalau lagi cari kado seni atau Syal Batik, coba cek meja souvenir galeri ya!',
              reina: 'Perumahan Harmoni Tebet di sisi timur kompleks kos punya unit Rumah Cluster mulai Rp 28 juta! Kalau sudah beli, kamu bisa masuk ke Rumah Pribadi, masak gratis, tidur pulih 100%, dan bebas sewa kos selamanya!',
              bintang: 'Koridor Sudirman sekarang ramai dengan 4 gedung kantor berbeda: Menara Nusantara, Studio Kreatif Nusantara, Wisma Nusantara Fintech, dan TechNova HQ. Cek lokasi kantormu setelah diterima kerja ya!',
              hana: 'Kedai Teh Puncak selalu menyajikan teh hijau pegunungan & bandrek hangat untuk pendaki maupun wisatawan yang mampir ke Puncak Pinus atau Observatorium Bintang.',
              guntur: 'Di Pantai Senja sekarang ada Klub Selancar & Diving, Pasar Ikan Pesisir, Coconut Bar, Mercusuar, dan dua dermaga mancing seru!',
              laras: 'Desa Mekar Sari semakin hidup dengan Pasar Rakyat, SD Harapan Mekar Sari, dan Warung Kopi Mbah! Sore hari kunang-kunang sering muncul di pematang sawah. Aku selalu senang tiap kamu pulang menengok keluarga di sini!',
              nayla: 'Perpustakaan Kota Tebet & Toko Buku Aksara di South Avenue dekat Stasiun MRT sekarang buka sampai malam! Cocok banget buat baca buku sambil nambah wawasan.',
              mitha: 'Di Bank Sentral M-Cuan Sudirman kamu bisa konsultasi keuangan, lalu malam harinya bisa melepas penat nonton film di Bioskop Megaplex Sudirman!',
              raka_fit: 'Bugar Gym Tebet dilengkapi alat angkat beban & treadmill modern di dekat stasiun MRT Tebet! Latihan teratur bikin kesehatan pulih dan energi kerja lebih tahan lama.',
              surya: 'Hotel Grand Sudirman menjadi ikon penginapan eksekutif baru di sisi timur koridor bisnis, cocok untuk staycation memulihkan energi 100%!',
              dimas: 'Denger-denger tim IT TechNova HQ lagi banyak proyek keren! Kalau lagi suntuk debugging di kantor, penyelamatku cuma Kopi Susu Gula Aren sama weekend kemah di Puncak Pinus.',
              yanti: 'Rahasia sambal warung Mbak itu digoreng pelan pakai api kecil, nak. Sekali makan di warung Mbak pasti kenyang penuh sampai sore!',
              hendra: 'Kompleks Tebet sekarang nyambung langsung ke Perumahan Harmoni di timur serta Stasiun MRT & KRL di jalur rel selatan!',
              rina: 'Kandidat yang paling menonjol biasanya punya kombinasi Skill, Kerapian, dan Kebersihan diri yang terjaga. Setelah diterima, kamu masuk ke gedung kantor sesuai perusahaanmu di Sudirman!',
              ibu: 'Ibu selalu nyimpen kue lapis pandan sama bumbu sambal di dapur buat kalau-kalau kamu pulang mendadak, Nak. Jangan dipaksain lembur terus ya, kesehatanmu lebih penting dari gaji berapa pun. Kamar kamu juga selalu Ibu sapuin kok.',
              ayah: 'Ayah tiap pagi masih ngecek aliran sawah belakang sama ngopi bareng warga di pos. Kalau kamu lagi mumet mikirin kerjaan kantor, nggak usah malu cerita ke Ayah ya, Nak. Rumah ini selalu terbuka buat kamu pulang.',
              budi: 'Bro, kalau udah penat banget ngejar KPI, naik bus wisata aja ke Pantai Senja buat mancing & menginap di Villa Ombak Senja atau ke Puncak Pinus pas weekend!',
              teguh: 'Stasiun MRT dan KRL sekarang persis berada di tepi jalur rel kereta api lengkap dengan zebra cross penyeberangan! Naik TransJakarta, MRT, KRL, atau OjolGo jadi makin tertata!'
            };
            st.player.needs.mood = Math.min(100, st.player.needs.mood + 4);
            if (!rel.talkedToday) {
              rel.pts += 2;
            }
            AUDIO.sfx('click');
            setDialog({
              npcId: npc.id,
              name: npc.name,
              meta: `Umur ${npc.age} thn · ${npc.role}`,
              spec: npc.spec,
              portraitUrl: npc.portraitUrl,
              accentColor: npc.accentColor,
              text: loreByNpc[npcId] || 'Tetap jaga kesehatan dan semangat menjalani hari ya!',
              choices: [
                {
                  text: '✨ Wah, info menarik! (+Mood)',
                  onSelect: () => {
                    checkStoryProgress();
                    setDialog(null);
                    refreshHud();
                  }
                }
              ]
            });
          }
        }
      ];

      const giftable = Object.keys(st.inventory).filter((k) => st.inventory[k] > 0);
      if (giftable.length > 0 && !rel.giftedToday) {
        choices.push({
          text: '🎁 Beri Hadiah',
          onSelect: () => {
            setDialog(null);
            setModal({ type: 'gift', npcId });
          }
        });
      }

      if (npc.romanceable) {
        choices.push({
          text: '☕ Ajak Nongkrong / Makan (Rp 35.000)',
          onSelect: () => {
            if (!payMoney(35000, `Nongkrong bareng ${npc.name}`)) return;
            rel.pts += 12;
            st.player.needs.mood = Math.min(100, st.player.needs.mood + 24);
            st.player.needs.hunger = Math.min(100, st.player.needs.hunger + 20);
            st.player.needs.thirst = Math.min(100, st.player.needs.thirst + 25);
            st.timeMin += 60;
            AUDIO.sfx('click');
            gainXp(18);
            checkStoryProgress();
            setDialog({
              npcId: npc.id,
              name: npc.name,
              meta: `${getRelStage(rel.pts, rel.isPartner)} (${rel.pts})`,
              spec: npc.spec,
              portraitUrl: npc.portraitUrl,
              accentColor: npc.accentColor,
              text: 'Seru banget ngobrol panjang sambil ngopi bareng kamu! Kapan-kapan kita nongkrong lagi ya.',
              choices: [{ text: 'Pasti! (+12 Kedekatan & +Mood)', onSelect: () => setDialog(null) }]
            });
            refreshHud();
          }
        });

        if (rel.pts >= 65 && rel.pts < 100 && !rel.isPartner) {
          choices.push({
            text: '💖 Ajak Kencan Spesial! (+15 Kedekatan)',
            onSelect: () => {
              if (st.player.needs.hygiene < 35) {
                setDialog({
                  npcId: npc.id,
                  name: npc.name,
                  meta: 'Peringatan Kebersihan',
                  spec: npc.spec,
                  portraitUrl: npc.portraitUrl,
                  accentColor: npc.accentColor,
                  text: `Eh ${st.player.name}, kamu baru habis kerja atau kehujanan ya? Mandi dulu biar wangi sebelum kencan spesial kita ya!`,
                  choices: [{ text: '🧼 Siap, aku mandi dulu!', onSelect: () => setDialog(null) }]
                });
                return;
              }
              st.timeMin += 75;
              rel.pts += 15;
              st.player.needs.mood = Math.min(100, st.player.needs.mood + 30);
              AUDIO.sfx('transit');
              gainXp(25);
              checkStoryProgress();
              setDialog({
                npcId: npc.id,
                name: `Kencan Spesial: ${npc.name}`,
                meta: `${getRelStage(rel.pts, rel.isPartner)} (${rel.pts}/100)`,
                spec: npc.spec,
                portraitUrl: npc.portraitUrl,
                accentColor: npc.accentColor,
                text: `Lampu senja mulai menyala hangat di sekitar kita. ${npc.name} tersenyum tulus: "Aku nyaman banget tiap jalan berdua sama kamu, ${st.player.name}. Nanti kalau kita sudah makin dekat (Kedekatan 100), ada hal penting yang pengen aku dengar langsung dari kamu..."`,
                choices: [{ text: '💖 "Aku juga makin sayang sama kamu!"', onSelect: () => setDialog(null) }]
              });
              refreshHud();
            }
          });
        }

        if (rel.pts >= 100 && !rel.isPartner) {
          choices.push({
            text: '💑 Ajak Pacaran Resmi! (Kedekatan 100)',
            onSelect: () => {
              if (st.player.needs.hygiene < 35) {
                setDialog({
                  npcId: npc.id,
                  name: npc.name,
                  meta: 'Persiapan Momen Spesial',
                  spec: npc.spec,
                  portraitUrl: npc.portraitUrl,
                  accentColor: npc.accentColor,
                  text: `Ehh ${st.player.name}, momen spesial ini terasa lebih berkesan kalau kamu mandi & dandan rapi dulu!`,
                  choices: [{ text: '🧼 Aku mandi dulu sebentar!', onSelect: () => setDialog(null) }]
                });
                return;
              }
              st.timeMin += 60;
              setDialog({
                npcId: npc.id,
                name: `Momen Pengakuan: ${npc.name}`,
                meta: '❤️ Kedekatan Maksimal 100+',
                spec: npc.spec,
                portraitUrl: npc.portraitUrl,
                accentColor: npc.accentColor,
                text: `${npc.name} menatapmu lekat dengan pipi bersemu merah di bawah cahaya senja. "${st.player.name}... selama ini kita sudah melewati banyak hal bersama. Jadi... apa yang mau kamu katakan padaku hari ini?"`,
                choices: [
                  {
                    text: '💑 "Maukah kamu jadi pacar resmiku, hari ini dan seterusnya?"',
                    onSelect: () => {
                      rel.isPartner = true;
                      rel.dateDone = true;
                      rel.pts = Math.max(100, rel.pts + 10);
                      st.player.needs.mood = 100;
                      addSocialPost(`Resmi berpacaran dengan ${npc.name} 💕✨ Terima kasih telah mewarnai perjalananku!`);
                      pushChatMessage(
                        npcId,
                        npc.name,
                        `Hari ini hari paling bahagia buatku, ${st.player.name} ❤️ Sekarang kita resmi pacaran ya! 💕`
                      );
                      AUDIO.sfx('cash');
                      toast(`💑 Selamat! Kamu & ${npc.name} resmi berpacaran!`);
                      gainXp(50);
                      checkStoryProgress();
                      setDialog({
                        npcId: npc.id,
                        name: npc.name,
                        meta: '💑 PACAR RESMI!',
                        spec: npc.spec,
                        portraitUrl: npc.portraitUrl,
                        accentColor: npc.accentColor,
                        text: 'Ya!! Dengan sepenuh hati aku mau jadi pacarmu! Mulai hari ini kita hadapi semua suka duka bersama-sama ya! ❤️💕',
                        choices: [{ text: '❤️ Peluk hangat & tersenyum bahagia', onSelect: () => setDialog(null) }]
                      });
                      refreshHud();
                    }
                  },
                  {
                    text: '😊 "Aku cuma ingin bilang terima kasih sudah selalu ada."',
                    onSelect: () => {
                      rel.pts += 2;
                      setDialog(null);
                      refreshHud();
                    }
                  }
                ]
              });
            }
          });
        }

        if (rel.isPartner) {
          const isFollowing = st.flags.followingPartnerId === npc.id;
          choices.push({
            text: isFollowing ? '🏡 Istirahat Dulu (Berhenti Mengikuti)' : '💑 Ajak Jalan Bareng (Ikut Aku!)',
            onSelect: () => {
              setDialog(null);
              toggleFollowPartner(npc.id);
            }
          });
          choices.push({
            text: '💕 Kencan Romantis Pacar',
            onSelect: () => {
              st.timeMin += 60;
              rel.pts += 5;
              st.player.needs.mood = Math.min(100, st.player.needs.mood + 35);
              st.player.needs.energy = Math.min(100, st.player.needs.energy + 15);
              AUDIO.sfx('transit');
              gainXp(18);
              toast(`💕 Kencan manis bersama ${npc.name}! (+Mood +Energi)`);
              setDialog({
                npcId: npc.id,
                name: `${npc.name} (Pacar Resmi)`,
                meta: `💕 Kencan Bahagia`,
                spec: npc.spec,
                portraitUrl: npc.portraitUrl,
                accentColor: npc.accentColor,
                text: `Gandengan tangan dan obrolan hangat bersama kamu membuat semua rasa lelahku langsung hilang, ${st.player.name} ❤️`,
                choices: [{ text: '💕 Sayang kamu terus!', onSelect: () => setDialog(null) }]
              });
              refreshHud();
            }
          });
        }
      }

      if (npcId === 'yanti') {
        choices.push({
          text: '🍛 Buka Menu Warung',
          onSelect: () => {
            setDialog(null);
            setModal({ type: 'shop', shopType: 'warung' });
          }
        });
      } else if (npcId === 'reina') {
        choices.push({
          text: '🏡 Buka Galeri Properti Harmoni',
          onSelect: () => {
            setDialog(null);
            setModal({ type: 'property_shop' });
          }
        });
      } else if (npcId === 'nadia') {
        choices.push({
          text: '🩺 Check-Up Kesehatan (Rp 35.000)',
          onSelect: () => {
            setDialog(null);
            runActionRef.current('clinic_checkup');
          }
        });
        choices.push({
          text: '💊 Buka Apotek Klinik Sehat',
          onSelect: () => {
            setDialog(null);
            setModal({ type: 'shop', shopType: 'klinik' });
          }
        });
      } else if (npcId === 'ibu') {
        choices.push({
          text: 'Makan masakan rumah buatan Ibu (Gratis · Kenyang 100%)',
          onSelect: () => {
            setDialog(null);
            runActionRef.current('ibu_cook');
          }
        });
        choices.push({
          text: 'Minta doa restu & pelukan Ibu (+Mood & Kedekatan)',
          onSelect: () => {
            rel.pts += 5;
            st.player.needs.mood = Math.min(100, st.player.needs.mood + 18);
            st.player.needs.energy = Math.min(100, st.player.needs.energy + 12);
            st.player.needs.health = Math.min(100, st.player.needs.health + 8);
            toast('Doa Ibu bikin hati terasa jauh lebih tenang dan semangat lagi.');
            setDialog(null);
            refreshHud();
          }
        });
      } else if (npcId === 'ayah') {
        choices.push({
          text: 'Ngopi bareng di teras & minta nasihat Ayah (+Mood)',
          onSelect: () => {
            rel.pts += 5;
            st.player.needs.mood = Math.min(100, st.player.needs.mood + 14);
            st.player.needs.energy = Math.min(100, st.player.needs.energy + 12);
            toast('Ayah: "Yang penting jujur, sabar, dan jangan lupa jaga badan ya, Nak."');
            setDialog(null);
            refreshHud();
          }
        });
      }

      choices.push({ text: 'Sampai jumpa', onSelect: () => setDialog(null) });

      setDialog({
        npcId: npc.id,
        name: npc.name,
        meta: `Umur ${npc.age} thn · ${npc.role} · ${getRelStage(rel.pts, rel.isPartner)} (${rel.pts})`,
        spec: npc.spec,
        portraitUrl: npc.portraitUrl,
        accentColor: npc.accentColor,
        text: greet,
        choices
      });
    },
    [addSocialPost, checkStoryProgress, gainXp, payMoney, pushChatMessage, refreshHud, startInterview, toast, toggleFollowPartner]
  );

  const talkToAmbient = useCallback(
    (amb: AmbientActor) => {
      const st = stateRef.current;
      if (!st) return;
      if (!st.flags.metCitizens) st.flags.metCitizens = [];
      const isNewMet = !st.flags.metCitizens.includes(amb.name);
      if (isNewMet) {
        st.flags.metCitizens.push(amb.name);
        gainXp(6);
        toast(`🤝 Kenalan baru: ${amb.name}! (${st.flags.metCitizens.length} warga disapa)`);
      }

      const lines =
        amb.dialogLines && amb.dialogLines.length > 0
          ? amb.dialogLines
          : ['Halo! Semoga harimu di Jakarta lancar ya!'];
      const baseIdx = Math.floor((st.day + st.timeMin / 30) % lines.length);
      const pick = lines[baseIdx];
      const nextPick = lines[(baseIdx + 1) % lines.length];
      const tipText =
        amb.tipLine ||
        'Tips warga: Sering cek aplikasi KerjaKuy & Relasi di ponsel biar makin banyak peluang karier dan kenalan baru!';

      st.player.needs.mood = Math.min(100, st.player.needs.mood + 2);
      gainXp(4);
      refreshHud();

      const ageLabel = amb.age ? `Umur ${amb.age} thn · ` : '';
      setDialog({
        name: amb.name,
        meta: `${ageLabel}${amb.role || 'Warga Metropolitan'} · Kenalan Kota`,
        spec: amb.spec,
        portraitUrl: amb.portraitUrl,
        accentColor: amb.accentColor || '#ffd166',
        text: pick,
        choices: [
          {
            text: '💬 Ngobrol Akrab (+Mood & +XP)',
            onSelect: () => {
              st.player.needs.mood = Math.min(100, st.player.needs.mood + 4);
              gainXp(5);
              AUDIO.sfx('click');
              setDialog({
                name: amb.name,
                meta: `${ageLabel}${amb.role || 'Warga Metropolitan'} · Obrolan Hangat`,
                spec: amb.spec,
                portraitUrl: amb.portraitUrl,
                accentColor: amb.accentColor || '#ffd166',
                text:
                  nextPick !== pick
                    ? `${nextPick} Senang bisa ngobrol sebentar sama kamu di sela kesibukan kota!`
                    : `Haha betul banget! Semangat terus ngejar targetmu di Jakarta ya, jangan lupa jaga makan dan tidur.`,
                choices: [{ text: '😊 Semangat juga ya!', onSelect: () => setDialog(null) }]
              });
              refreshHud();
            }
          },
          {
            text: '💡 Tanya Tips & Gosip Area',
            onSelect: () => {
              AUDIO.sfx('click');
              setDialog({
                name: amb.name,
                meta: `Tips dari ${amb.name}${amb.age ? ` (${amb.age} thn)` : ''}`,
                spec: amb.spec,
                portraitUrl: amb.portraitUrl,
                accentColor: amb.accentColor || '#ffd166',
                text: tipText,
                choices: [{ text: 'Terima kasih infonya!', onSelect: () => setDialog(null) }]
              });
            }
          },
          { text: 'Sampai jumpa', onSelect: () => setDialog(null) }
        ]
      });
    },
    [gainXp, refreshHud, toast]
  );

  const runAction = useCallback(
    (actionId: string, actionArg?: string) => {
      const st = stateRef.current;
      if (!st) return;

      const enterInterior = (id: string) => {
        const pos = MAPS[id]?.exitPos || { x: 6, y: 8 };
        enterMap(id, pos.x, pos.y, 'up');
      };

      switch (actionId) {
        case 'enter_kos':
        case 'enter_kamar_kos':
          enterInterior('kamar_kos');
          break;
        case 'exit_kamar_kos':
          enterMap('distrik_kos', 7, 12, 'down');
          break;
        case 'enter_kamar_mandi_kos':
          enterInterior('kamar_mandi_kos');
          break;
        case 'exit_kamar_mandi_kos':
          enterMap('kamar_kos', 10, 8, 'down');
          break;
        case 'enter_warung_madura':
          enterInterior('warung_madura');
          break;
        case 'exit_warung_madura':
          enterMap('distrik_kos', 56, 11, 'down');
          break;
        case 'enter_kantor_properti':
          enterInterior('kantor_properti');
          break;
        case 'exit_kantor_properti':
          enterMap('distrik_kos', 77, 12, 'down');
          break;
        case 'enter_rumah_pribadi':
          if (!st.ownedAssets.includes('rumah_cluster') && !st.ownedAssets.includes('rumah')) {
            AUDIO.sfx('warn');
            toast('🔒 Kamu belum memiliki Rumah Cluster / Rumah Impian! Kunjungi Galeri Properti Harmoni di sebelah kiri.');
            return;
          }
          enterInterior('rumah_pribadi');
          break;
        case 'exit_rumah_pribadi':
          enterMap('distrik_kos', 90, 12, 'down');
          break;
        case 'enter_apartemen':
          lastAptDoorRef.current = { x: 15, y: 44 };
          enterInterior('apartemen');
          break;
        case 'enter_apartemen_2':
          lastAptDoorRef.current = { x: 39, y: 44 };
          enterInterior('apartemen');
          break;
        case 'exit_apartemen':
          enterMap('distrik_kos', lastAptDoorRef.current.x, lastAptDoorRef.current.y, 'down');
          break;
        case 'enter_kamar_apartemen':
          enterInterior('kamar_apartemen');
          break;
        case 'exit_kamar_apartemen':
          enterMap('apartemen', 11, 4, 'down');
          break;
        case 'enter_warung':
          enterInterior('warung');
          break;
        case 'exit_warung':
          enterMap('distrik_kos', 20, 12, 'down');
          break;
        case 'enter_mart':
        case 'enter_minimarket':
          enterInterior('minimarket');
          break;
        case 'exit_minimarket':
          enterMap('distrik_kos', 32, 12, 'down');
          break;
        case 'enter_klinik':
          enterInterior('klinik');
          break;
        case 'exit_klinik':
          enterMap('distrik_kos', 45, 12, 'down');
          break;
        case 'enter_florist':
        case 'enter_toko_bunga':
          enterInterior('toko_bunga');
          break;
        case 'exit_toko_bunga':
          enterMap('distrik_kos', 33, 27, 'down');
          break;
        case 'enter_kafe':
          enterInterior('kafe');
          break;
        case 'exit_kafe':
          enterMap('distrik_kos', 21, 27, 'down');
          break;
        case 'enter_kantor':
          enterInterior('kantor');
          break;
        case 'exit_kantor':
          enterMap('pusat_kota', 10, 15, 'down');
          break;
        case 'enter_kantor_kreatif':
          enterInterior('kantor_kreatif');
          break;
        case 'exit_kantor_kreatif':
          enterMap('pusat_kota', 26, 15, 'down');
          break;
        case 'enter_mall':
          enterInterior('mall');
          break;
        case 'exit_mall':
          enterMap('pusat_kota', 43, 15, 'down');
          break;
        case 'enter_kantor_fintech':
          enterInterior('kantor_fintech');
          break;
        case 'exit_kantor_fintech':
          enterMap('pusat_kota', 60, 15, 'down');
          break;
        case 'enter_kantor_technova':
          enterInterior('kantor_technova');
          break;
        case 'exit_kantor_technova':
          enterMap('pusat_kota', 76, 15, 'down');
          break;
        case 'enter_resto_technova':
          enterInterior('resto_technova');
          break;
        case 'exit_resto_technova':
          enterMap('pusat_kota', 91, 13, 'down');
          break;
        case 'enter_galeri':
          enterInterior('galeri');
          break;
        case 'exit_galeri':
          enterMap('pusat_kota', 104, 13, 'down');
          break;
        case 'enter_coworking_kota':
          enterInterior('coworking_kota');
          break;
        case 'exit_coworking_kota':
          enterMap('pusat_kota', 65, 32, 'down');
          break;
        case 'enter_villa_kabut':
          enterInterior('villa_kabut');
          break;
        case 'exit_villa_kabut':
          enterMap('puncak_gunung', 14, 11, 'down');
          break;
        case 'enter_kedai_teh':
          enterInterior('kedai_teh');
          break;
        case 'exit_kedai_teh':
          enterMap('puncak_gunung', 50, 12, 'down');
          break;
        case 'enter_pos_pendakian':
          enterInterior('pos_pendakian');
          break;
        case 'exit_pos_pendakian':
          enterMap('puncak_gunung', 74, 12, 'down');
          break;
        case 'enter_warung_pantai':
          enterInterior('warung_pantai');
          break;
        case 'exit_warung_pantai':
          enterMap('pantai_senja', 16, 11, 'down');
          break;
        case 'enter_club_pantai':
          enterInterior('club_pantai');
          break;
        case 'exit_club_pantai':
          enterMap('pantai_senja', 40, 11, 'down');
          break;
        case 'enter_pasar_pantai':
          enterInterior('pasar_pantai');
          break;
        case 'exit_pasar_pantai':
          enterMap('pantai_senja', 58, 11, 'down');
          break;
        case 'enter_rumah_keluarga':
          enterInterior('rumah_keluarga');
          break;
        case 'exit_rumah_keluarga':
          enterMap('kampung_halaman', 11, 13, 'down');
          break;
        case 'enter_dapur_keluarga':
          enterInterior('dapur_keluarga');
          break;
        case 'exit_dapur_keluarga':
          enterMap('rumah_keluarga', 5, 4, 'down');
          break;
        case 'enter_kamar_keluarga':
          enterInterior('kamar_keluarga');
          break;
        case 'exit_kamar_keluarga':
          enterMap('rumah_keluarga', 11, 4, 'down');
          break;
        case 'enter_balai_desa':
          enterInterior('balai_desa');
          break;
        case 'exit_balai_desa':
          enterMap('kampung_halaman', 31, 12, 'down');
          break;
        case 'enter_pasar_desa':
          enterInterior('pasar_desa');
          break;
        case 'exit_pasar_desa':
          enterMap('kampung_halaman', 65, 12, 'down');
          break;
        case 'enter_kopi_desa':
          enterInterior('kopi_desa');
          break;
        case 'exit_kopi_desa':
          enterMap('kampung_halaman', 80, 12, 'down');
          break;
        case 'enter_gym':
          enterInterior('gym');
          break;
        case 'exit_gym':
          enterMap('distrik_kos', 69, 44, 'down');
          break;
        case 'enter_perpustakaan':
          enterInterior('perpustakaan');
          break;
        case 'exit_perpustakaan':
          enterMap('distrik_kos', 82, 44, 'down');
          break;
        case 'enter_toko_buku':
          enterInterior('toko_buku');
          break;
        case 'exit_toko_buku':
          enterMap('distrik_kos', 94, 44, 'down');
          break;
        case 'enter_hotel_sudirman':
          enterInterior('hotel_sudirman');
          break;
        case 'exit_hotel_sudirman':
          enterMap('pusat_kota', 118, 14, 'down');
          break;
        case 'enter_kamar_hotel':
          enterInterior('kamar_hotel');
          break;
        case 'exit_kamar_hotel':
          enterMap('hotel_sudirman', 11, 4, 'down');
          break;
        case 'enter_bank_pusat':
          enterInterior('bank_pusat');
          break;
        case 'exit_bank_pusat':
          enterMap('pusat_kota', 8, 32, 'down');
          break;
        case 'enter_bioskop':
          enterInterior('bioskop');
          break;
        case 'exit_bioskop':
          enterMap('pusat_kota', 104, 31, 'down');
          break;
        case 'enter_teater_bioskop':
          enterInterior('teater_bioskop');
          break;
        case 'exit_teater_bioskop':
          enterMap('bioskop', 9, 5, 'down');
          break;
        case 'enter_pasar_puncak':
          enterInterior('pasar_puncak');
          break;
        case 'exit_pasar_puncak':
          enterMap('puncak_gunung', 61, 11, 'down');
          break;
        case 'enter_kafe_pantai':
          enterInterior('kafe_pantai');
          break;
        case 'exit_kafe_pantai':
          enterMap('pantai_senja', 69, 10, 'down');
          break;
        case 'enter_resort_pantai':
          enterInterior('resort_pantai');
          break;
        case 'exit_resort_pantai':
          enterMap('pantai_senja', 89, 10, 'down');
          break;
        case 'enter_sekolah_desa':
          enterInterior('sekolah_desa');
          break;
        case 'exit_sekolah_desa':
          enterMap('kampung_halaman', 92, 11, 'down');
          break;
        case 'talk_partner':
          if (actionArg || st.flags.followingPartnerId) {
            talkToNPC(actionArg || st.flags.followingPartnerId!);
          }
          break;
        case 'property_shop':
          setModal({ type: 'property_shop' });
          break;
        case 'house_cook':
          st.player.needs.hunger = 100;
          st.player.needs.thirst = Math.min(100, st.player.needs.thirst + 35);
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 22);
          st.timeMin += 20;
          AUDIO.sfx('click');
          toast('🍳 Masakan dapur rumah sendiri gratis & langsung kenyang 100%!');
          gainXp(12);
          refreshHud();
          break;
        case 'apartemen_info':
          setDialog({
            name: 'Rani (Concierge Apartemen)',
            meta: 'Apartemen Asri Tebet',
            spec: { skin: '#f2c8a8', hair: '#2b1e1a', shirt: '#2a4159', pants: '#1c2430', longHair: true },
            accentColor: '#74c0fc',
            text: st.ownedAssets.includes('apartemen')
              ? 'Selamat datang kembali, Pemilik Unit Penthouse! Seluruh fasilitas suite—dapur modern, kamar mandi, dan ranjang mewah—siap digunakan kapan saja.'
              : 'Selamat datang di Lobby Apartemen Asri! Kamu bebas bersantai di sofa lobby, jajan di vending machine, atau ngopi. Untuk menggunakan Unit Suite pribadi di sebelah kanan, tebus Down Payment Apartemen di Showroom Grand Plaza Mall!',
            choices: [{ text: 'Siap, terima kasih!', onSelect: () => setDialog(null) }]
          });
          break;
        case 'apartemen_cook':
          if (!st.ownedAssets.includes('apartemen')) {
            AUDIO.sfx('warn');
            toast('🔒 Dapur Unit Suite khusus pemilik Apartemen! Tebus DP Apartemen di Grand Plaza Mall.');
            return;
          }
          st.player.needs.hunger = 100;
          st.player.needs.thirst = Math.min(100, st.player.needs.thirst + 35);
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 22);
          st.timeMin += 20;
          AUDIO.sfx('click');
          toast('🍳 Masak praktis di Pantry Apartemen langsung kenyang 100%!');
          gainXp(12);
          refreshHud();
          break;
        case 'apartemen_shower':
          if (!st.ownedAssets.includes('apartemen')) {
            AUDIO.sfx('warn');
            toast('🔒 Kamar mandi Suite khusus pemilik unit Apartemen!');
            return;
          }
          st.player.needs.hygiene = 100;
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 12);
          st.timeMin += 18;
          dirtyAlertShownRef.current = false;
          AUDIO.sfx('click');
          toast('🚿 Segar di suite apartemen! Kebersihan 100%!');
          refreshHud();
          break;
        case 'laundry':
          if (payMoney(15000, 'Laundry Kilat')) {
            st.player.needs.hygiene = Math.min(100, st.player.needs.hygiene + 40);
            st.player.needs.mood = Math.min(100, st.player.needs.mood + 12);
            st.timeMin += 15;
            AUDIO.sfx('cash');
            toast('👕 Pakaian wangi & bersih seperti baru!');
            gainXp(6);
            refreshHud();
          }
          break;
        case 'kos_fridge':
          st.player.needs.thirst = Math.min(100, st.player.needs.thirst + 18);
          st.player.needs.hunger = Math.min(100, st.player.needs.hunger + 8);
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 5);
          st.timeMin += 5;
          AUDIO.sfx('click');
          toast('🧊 Minum air dingin & cemilan ringan dari kulkas kos (+Haus +Mood).');
          refreshHud();
          break;
        case 'warung_water':
          st.player.needs.thirst = Math.min(100, st.player.needs.thirst + 26);
          st.timeMin += 5;
          AUDIO.sfx('click');
          toast('💧 Segar! Air minum gratis membantu meredakan dahaga.');
          refreshHud();
          break;
        case 'read_bookshelf':
          if (st.player.needs.energy < 10) {
            toast('⚡ Terlalu mengantuk untuk membaca!');
            return;
          }
          st.player.needs.energy = Math.max(0, st.player.needs.energy - 8);
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 6);
          st.timeMin += 25;
          AUDIO.sfx('click');
          toast('📚 Membaca artikel desain & tips karier (+10 XP, +Mood).');
          gainXp(10);
          break;
        case 'bulletin':
          gainXp(5);
          setDialog({
            name: actionArg === 'sudirman' ? 'Papan Info CBD Sudirman' : 'Papan Info Warga Tebet',
            meta: 'Berita & Peluang Kota',
            spec: { skin: '#e8b994', hair: '#2a2220', shirt: '#4582b8', pants: '#2d3748' },
            accentColor: '#4ecdc4',
            text:
              actionArg === 'sudirman'
                ? 'Info Sudirman: Menara Nusantara rutin memanggil pelamar KerjaKuy setelah ±90 menit. Jaga kebersihan sebelum interview dengan Bu Rina! Untuk Gabriella, siang hari dia sering mengurus event di Grand Plaza Mall lalu sore di trotoar depan Mall.'
                : 'Info Warga Tebet: Pagi (<09:00) Gabriella suka ngopi di Kafe Senja sebelum ke Grand Plaza Mall. Sore (≥17:00) giliran Alya bersantai di Kafe Senja, sementara Dimas sering di Halte TJ pagi & kuliner malam Sudirman.',
            choices: [{ text: 'Catat infonya!', onSelect: () => setDialog(null) }]
          });
          break;
        case 'vending':
          if (payMoney(8000, 'Minuman Mesin Otomatis')) {
            st.player.needs.thirst = Math.min(100, st.player.needs.thirst + 30);
            st.player.needs.mood = Math.min(100, st.player.needs.mood + 8);
            st.timeMin += 5;
            AUDIO.sfx('cash');
            toast('🥤 *Klunting!* Minuman kaleng dingin langsung menyegarkan!');
            gainXp(5);
          }
          break;
        case 'atm':
          setModal({ type: 'atm' });
          break;
        case 'arcade':
        case 'play_arcade':
          if (st.player.needs.energy < 12) {
            toast('⚡ Energi terlalu rendah untuk main game arcade!');
            return;
          }
          if (payMoney(10000, 'Main Arcade Retro')) {
            st.player.needs.energy -= 8;
            st.player.needs.mood = Math.min(100, st.player.needs.mood + 24);
            st.timeMin += 20;
            AUDIO.sfx('cash');
            toast('🕹️ Skor Tinggi! Seru banget main arcade retro (+24 Mood, +12 XP)!');
            gainXp(12);
          }
          break;
        case 'fountain_wish':
          if (payMoney(5000, 'Lempar Koin Air Mancur')) {
            const lucky = Math.random() < 0.35;
            st.player.needs.mood = Math.min(100, st.player.needs.mood + (lucky ? 25 : 14));
            st.timeMin += 10;
            if (lucky) {
              st.finances.cash += 15000;
              logTx('Keberuntungan Air Mancur', 15000);
              toast('⛲✨ Keberuntungan! Kamu menemukan koin langka senilai Rp 15.000 & +25 Mood!');
            } else {
              toast('⛲ Kamu melempar koin harapan di kolam taman. Hati terasa tenang (+14 Mood, +8 XP).');
            }
            AUDIO.sfx('transit');
            gainXp(8);
          }
          break;
        case 'transit':
        case 'transit_hub': {
          const hub = (actionArg as 'tj' | 'mrt' | 'krl' | 'terminal' | 'ojol') || 'tj';
          const defaultDest: DestMapId =
            st.mapId === 'distrik_kos'
              ? 'pusat_kota'
              : st.mapId === 'pusat_kota'
              ? 'distrik_kos'
              : 'distrik_kos';
          setModal({ type: 'transit', hubMode: hub, destMap: defaultDest });
          break;
        }
        case 'transit_tj_pusat':
          setModal({ type: 'transit', hubMode: 'tj', destMap: 'pusat_kota' });
          break;
        case 'transit_mrt_pusat':
          setModal({ type: 'transit', hubMode: 'mrt', destMap: 'pusat_kota' });
          break;
        case 'transit_ojol_pusat':
          setModal({ type: 'transit', hubMode: 'ojol', destMap: 'pusat_kota' });
          break;
        case 'transit_tj_kos':
          setModal({ type: 'transit', hubMode: 'tj', destMap: 'distrik_kos' });
          break;
        case 'transit_mrt_kos':
          setModal({ type: 'transit', hubMode: 'mrt', destMap: 'distrik_kos' });
          break;
        case 'transit_krl_kos':
          setModal({ type: 'transit', hubMode: 'krl', destMap: 'distrik_kos' });
          break;
        case 'transit_vacation':
          setModal({ type: 'transit', hubMode: 'terminal', destMap: 'distrik_kos' });
          break;
        case 'highway':
          setModal({ type: 'highway', targetMap: (actionArg as 'pusat_kota' | 'distrik_kos') || 'pusat_kota' });
          break;
        case 'highway_pusat':
          setModal({ type: 'highway', targetMap: 'pusat_kota' });
          break;
        case 'highway_kos':
          setModal({ type: 'highway', targetMap: 'distrik_kos' });
          break;
        case 'fish':
        case 'fish_ocean':
          setModal({
            type: 'fishing',
            cursor: 12,
            dir: 1,
            targetStart: 36 + Math.random() * 24,
            targetWidth: 24,
            phase: 'casting'
          });
          break;
        case 'hot_spring_bath':
        case 'hotspot_bath':
          st.player.needs.hygiene = 100;
          st.player.needs.energy = Math.min(100, st.player.needs.energy + 30);
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 25);
          st.timeMin += 35;
          dirtyAlertShownRef.current = false;
          AUDIO.sfx('transit');
          toast('♨️ Segar sekali! Berendam Air Panas Alami memulihkan Kebersihan 100%!');
          gainXp(15);
          refreshHud();
          break;
        case 'campfire_warm':
        case 'campfire':
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 22);
          st.player.needs.energy = Math.min(100, st.player.needs.energy + 15);
          st.timeMin += 30;
          AUDIO.sfx('click');
          toast('🔥 Menghangatkan diri di api unggun membuat hati tenang (+Mood +Energi).');
          gainXp(10);
          refreshHud();
          break;
        case 'villa_rest':
          st.player.needs.energy = Math.min(100, st.player.needs.energy + 40);
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 22);
          st.timeMin += 45;
          AUDIO.sfx('click');
          toast('🛏️ Istirahat sejenak di Villa Kabut (+40 Energi, +22 Mood)!');
          gainXp(10);
          refreshHud();
          break;
        case 'mountain_view':
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 24);
          st.timeMin += 25;
          AUDIO.sfx('transit');
          toast('🏔️ Pemandangan sunrise & kabut pinus yang memukau! (+24 Mood +16 XP)');
          gainXp(16);
          break;
        case 'beach_relax':
        case 'sunset_relax':
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 24);
          st.player.needs.energy = Math.min(100, st.player.needs.energy + 16);
          st.timeMin += 30;
          AUDIO.sfx('click');
          toast('🏖️ Angin laut & deburan ombak membuat stres kota hilang (+Mood +Energi).');
          gainXp(12);
          break;
        case 'kampung_sawah_relax':
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 22);
          st.player.needs.energy = Math.min(100, st.player.needs.energy + 14);
          st.timeMin += 25;
          AUDIO.sfx('click');
          toast('🌾 Angin sawah Desa Mekar Sari bikin hati damai (+22 Mood, +14 Energi)!');
          gainXp(12);
          refreshHud();
          break;
        case 'clinic_checkup':
          if (!payMoney(35000, 'Check-Up Klinik Sehat Tebet')) return;
          st.player.needs.health = 100;
          st.player.needs.energy = Math.min(100, st.player.needs.energy + 25);
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 15);
          st.timeMin += 30;
          if (st.relations.nadia) st.relations.nadia.pts += 4;
          AUDIO.sfx('cash');
          toast('🩺 Kondisi prima! Kesehatan pulih 100%, Energi +25, Mood +15!');
          gainXp(16);
          checkStoryProgress();
          refreshHud();
          break;
        case 'family_meal':
        case 'ibu_cook':
          st.player.needs.hunger = 100;
          st.player.needs.thirst = Math.min(100, st.player.needs.thirst + 45);
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 30);
          st.player.needs.energy = Math.min(100, st.player.needs.energy + 20);
          st.timeMin += 25;
          if (st.relations.ibu) st.relations.ibu.pts += 4;
          AUDIO.sfx('click');
          toast('🍲 Masakan hangat Ibu selalu bikin kenyang 100% dan hati damai!');
          gainXp(18);
          checkStoryProgress();
          refreshHud();
          break;
        case 'family_sleep':
        case 'sleep_kampung':
          st.player.needs.energy = 100;
          st.player.needs.health = 100;
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 28);
          AUDIO.sfx('door');
          advanceNextDay(false, true);
          toast('🌾 Pagi yang damai di Desa Mekar Sari! Energi & Kesehatan penuh 100%!');
          break;
        case 'sleep_villa':
          st.player.needs.energy = 100;
          st.player.needs.health = 100;
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 26);
          AUDIO.sfx('door');
          advanceNextDay(false, false);
          toast('🏔️ Tidur nyenyak di Kabin Villa Kabut! Energi & Kesehatan penuh 100%!');
          break;
        case 'kampung_balai':
          if (st.player.needs.energy < 14) {
            toast('⚡ Istirahat dulu di Rumah Keluarga sebelum ikut gotong royong!');
            return;
          }
          st.player.needs.energy -= 12;
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 18);
          st.timeMin += 40;
          if (st.relations.laras) st.relations.laras.pts += 5;
          AUDIO.sfx('click');
          toast('🏡 Ikut kerja bakti & mengajar di Balai Desa bersama Laras (+XP +Mood)!');
          gainXp(22);
          checkStoryProgress();
          refreshHud();
          break;
        case 'kampung_river':
          st.player.needs.hygiene = Math.min(100, st.player.needs.hygiene + 35);
          st.player.needs.thirst = Math.min(100, st.player.needs.thirst + 12);
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 16);
          st.timeMin += 15;
          AUDIO.sfx('click');
          toast('🌊 Air sungai pegunungan desa yang jernih & menyegarkan!');
          gainXp(10);
          refreshHud();
          break;
        case 'gallery_art':
        case 'appreciate_art':
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 22);
          st.player.needs.energy = Math.max(0, st.player.needs.energy - 4);
          st.timeMin += 20;
          if (st.relations.siska) st.relations.siska.pts += 3;
          AUDIO.sfx('click');
          toast('🖼️ Mengagumi lukisan indah di Galeri Seni Kota (+22 Mood, +16 XP)!');
          gainXp(16);
          checkStoryProgress();
          refreshHud();
          break;
        case 'lighthouse_view':
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 28);
          st.player.needs.energy = Math.max(0, st.player.needs.energy - 5);
          st.timeMin += 25;
          AUDIO.sfx('transit');
          toast('🗼 Angin samudra dari puncak Mercusuar Senja luar biasa! (+28 Mood, +20 XP)');
          gainXp(20);
          refreshHud();
          break;
        case 'tea_walk':
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 22);
          st.player.needs.energy = Math.max(0, st.player.needs.energy - 6);
          st.timeMin += 25;
          AUDIO.sfx('click');
          toast('🍃 Berjalan di antara hamparan kebun teh hijau yang harum! (+22 Mood, +18 XP)');
          gainXp(18);
          refreshHud();
          break;
        case 'sit':
          st.player.pose = 'sit';
          st.player.needs.energy = Math.min(100, st.player.needs.energy + 12);
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 14);
          st.timeMin += 25;
          AUDIO.sfx('click');
          toast(`☕ Duduk santai di ${actionArg || 'Bangku'}. (+Energi & +Mood)`);
          refreshHud();
          break;
        case 'basketball':
        case 'sport':
          if (st.player.needs.energy < 20) {
            toast('⚡ Energi terlalu rendah untuk olahraga!');
            return;
          }
          st.player.needs.energy -= 18;
          st.player.needs.thirst = Math.max(0, st.player.needs.thirst - 15);
          st.player.needs.hygiene = Math.max(0, st.player.needs.hygiene - 18);
          st.player.needs.health = Math.min(100, st.player.needs.health + 15);
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 20);
          st.timeMin += 45;
          AUDIO.sfx('click');
          toast('🏀 Main basket seru! Kesehatan, Mood & XP naik!');
          gainXp(14);
          break;
        case 'gym_workout':
          if (st.player.needs.energy < 22) {
            toast('⚡ Energi terlalu rendah untuk latihan gym! Istirahat atau makan dulu.');
            return;
          }
          st.player.needs.energy -= 20;
          st.player.needs.thirst = Math.max(0, st.player.needs.thirst - 16);
          st.player.needs.hygiene = Math.max(0, st.player.needs.hygiene - 18);
          st.player.needs.health = Math.min(100, st.player.needs.health + 22);
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 24);
          st.timeMin += 45;
          if (st.relations.raka_fit) st.relations.raka_fit.pts += 4;
          AUDIO.sfx('click');
          toast('🏋️ Latihan gym selesai! (+22 Kesehatan, +24 Mood, +18 XP)');
          gainXp(18);
          refreshHud();
          break;
        case 'bank_consult':
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 16);
          st.timeMin += 25;
          if (st.relations.mitha) st.relations.mitha.pts += 4;
          AUDIO.sfx('click');
          toast('🏦 Konsultasi finansial di Bank Sentral M-Cuan! (+16 Mood, +15 XP)');
          gainXp(15);
          refreshHud();
          break;
        case 'watch_cinema':
          if (!payMoney(45000, 'Tiket Bioskop Megaplex Sudirman')) return;
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 35);
          st.player.needs.energy = Math.min(100, st.player.needs.energy + 10);
          st.timeMin += 90;
          if (st.relations.mitha) st.relations.mitha.pts += 3;
          AUDIO.sfx('transit');
          toast('🎬 Menonton film layar lebar di Bioskop Megaplex (+35 Mood, +20 XP)!');
          gainXp(20);
          refreshHud();
          break;
        case 'hotel_rest':
          if (!payMoney(120000, 'Staycation Hotel Grand Sudirman')) return;
          st.player.needs.energy = 100;
          st.player.needs.health = 100;
          st.player.needs.hygiene = 100;
          st.player.needs.mood = 100;
          st.timeMin += 90;
          if (st.relations.surya) st.relations.surya.pts += 4;
          AUDIO.sfx('cash');
          toast('🏨 Staycation mewah di Hotel Grand Sudirman! Semua kondisi pulih 100%!');
          gainXp(22);
          refreshHud();
          break;
        case 'resort_rest':
          if (!payMoney(95000, 'Staycation Villa Ombak Senja')) return;
          st.player.needs.energy = 100;
          st.player.needs.health = 100;
          st.player.needs.hygiene = 100;
          st.player.needs.mood = 100;
          st.timeMin += 90;
          AUDIO.sfx('cash');
          toast('🏖️ Menginap nyaman di Villa Ombak Senja! Energi & Mood penuh 100%!');
          gainXp(20);
          refreshHud();
          break;
        case 'sleep':
          if (st.mapId === 'apartemen' && !st.ownedAssets.includes('apartemen')) {
            AUDIO.sfx('warn');
            toast('🔒 Ranjang Suite Apartemen khusus pemilik unit! Tebus DP Apartemen di Grand Plaza Mall.');
            return;
          }
          setModal({ type: 'sleep' });
          break;
        case 'wardrobe':
          setModal({ type: 'wardrobe' });
          break;
        case 'desk':
          setModal({ type: 'desk' });
          break;
        case 'shower':
          st.player.needs.hygiene = 100;
          st.player.needs.mood = Math.min(100, st.player.needs.mood + 10);
          st.timeMin += 20;
          dirtyAlertShownRef.current = false;
          AUDIO.sfx('click');
          toast('🚿 Segar! Kebersihan 100%!');
          refreshHud();
          break;
        case 'shop':
          setModal({
            type: 'shop',
            shopType: (actionArg as ShopCategory) || 'warung'
          });
          break;
        case 'mall_shop': {
          const raw = actionArg || 'hp';
          const mapped = raw === 'lifestyle' ? 'hp' : raw;
          setModal({
            type: 'mall_shop',
            cat: mapped as 'hp' | 'outfit' | 'furniture' | 'resto' | 'assets'
          });
          break;
        }
        case 'office_coffee':
          st.player.needs.energy = Math.min(100, st.player.needs.energy + 18);
          st.player.needs.thirst = Math.min(100, st.player.needs.thirst + 22);
          st.timeMin += 10;
          AUDIO.sfx('click');
          toast('☕ Kopi pantry gratis! Lumayan buat nahan ngantuk.');
          refreshHud();
          break;
        case 'talk_rina':
          talkToNPC('rina');
          break;
        case 'office_work': {
          if (!st.career.jobId) {
            toast('🏢 Kamu belum bekerja di sini. Lamar dulu lewat KerjaKuy di Ponsel [E]!');
            return;
          }
          const job = JOBS.find((j) => j.id === st.career.jobId);
          if (!job) return;
          if (st.mapId !== job.officeMapId) {
            toast(`🏢 Kantor ${job.company} berada di ${job.officeName} (Pusat Kota)!`);
            return;
          }
          if (st.weekday >= 5) {
            toast('🗓️ Hari ini akhir pekan (Sabtu/Minggu). Kantor libur!');
            return;
          }
          if (st.career.workedToday) {
            toast('✅ Shift kerja hari ini sudah diselesaikan!');
            return;
          }
          if (st.player.needs.energy < 25) {
            toast('⚡ Energi terlalu rendah untuk mulai bekerja! Minum kopi di pantry dulu.');
            return;
          }
          if (st.timeMin > 1020) {
            toast('⏰ Sudah lewat jam kerja kantor (08:00–17:00).');
            return;
          }
          st.player.pose = 'work';
          setModal({
            type: 'work_minigame',
            job,
            round: 1,
            maxRounds: 3,
            score: 0,
            promptData: buildWorkPrompt(job, 1)
          });
          break;
        }
      }
    },
    [advanceNextDay, checkStoryProgress, enterMap, gainXp, logTx, payMoney, refreshHud, talkToNPC, toast]
  );

  useEffect(() => {
    runActionRef.current = runAction;
  }, [runAction]);

  const handleInteract = useCallback(() => {
    const st = stateRef.current;
    if (!st) return;
    const target = findNearestInteractable(st, partnerFollowerRef.current);
    if (!target) return;
    AUDIO.sfx('click');
    if (target.npcId) talkToNPC(target.npcId);
    else if (target.ambientActor) talkToAmbient(target.ambientActor);
    else if (target.actionId) runAction(target.actionId, target.actionArg);
  }, [runAction, talkToAmbient, talkToNPC]);

  // Bind audio callbacks & init pixel art cache
  useEffect(() => {
    ART.init();
    AUDIO.bindCallbacks(
      () => runningRef.current,
      () => stateRef.current,
      (mapId) => MAPS[mapId]?.outdoor ?? false
    );
  }, []);

  // Responsive stage container scaling + PixiJS WebGL2 engine mount
  useEffect(() => {
    const resizeStage = () => {
      const host = stageHostRef.current;
      if (!host) return;
      const ww = window.innerWidth;
      const wh = window.innerHeight;
      const aspect = VIEW_W / VIEW_H;
      let cw = ww;
      let ch = ww / aspect;
      if (ch > wh) {
        ch = wh;
        cw = ch * aspect;
      }
      host.style.width = `${Math.floor(cw)}px`;
      host.style.height = `${Math.floor(ch)}px`;
    };
    resizeStage();
    window.addEventListener('resize', resizeStage);
    return () => window.removeEventListener('resize', resizeStage);
  }, [started]);

  useEffect(() => {
    if (!started || !stageHostRef.current) return;
    const engine = new PixiGameEngine();
    engineRef.current = engine;
    void engine.mount(stageHostRef.current);
    return () => {
      engine.destroy();
      if (engineRef.current === engine) {
        engineRef.current = null;
      }
    };
  }, [started]);

  const resolveFishingAttempt = useCallback(() => {
    const m = modalRef.current;
    const st = stateRef.current;
    if (!m || m.type !== 'fishing' || m.phase !== 'casting' || !st) return;

    const hit = m.cursor >= m.targetStart && m.cursor <= m.targetStart + m.targetWidth;
    if (hit) {
      const roll = Math.random();
      const catchId = roll < 0.45 ? 'ikan_kakap' : roll < 0.8 ? 'ikan_kerapu' : 'kepiting_emas';
      st.inventory[catchId] = (st.inventory[catchId] || 0) + 1;
      st.flags.fishCaught = (st.flags.fishCaught || 0) + 1;
      st.timeMin += 20;
      st.player.needs.energy = Math.max(0, st.player.needs.energy - 6);
      st.player.needs.mood = Math.min(100, st.player.needs.mood + 16);
      AUDIO.sfx('cash');
      gainXp(18);
      checkStoryProgress();
      toast(`🎣 Dapat ${ITEMS[catchId].name}! Simpan di tas atau jual.`);
      setModal({ ...m, phase: 'caught', catchId });
    } else {
      st.timeMin += 15;
      st.player.needs.energy = Math.max(0, st.player.needs.energy - 4);
      AUDIO.sfx('warn');
      toast('💨 Ikannya lolos! Coba lempar pancing lagi.');
      setModal({ ...m, phase: 'missed' });
    }
    refreshHud();
  }, [checkStoryProgress, gainXp, refreshHud, toast]);

  // Animate fishing minigame cursor when casting
  const isFishingCasting = modal?.type === 'fishing' && modal.phase === 'casting';
  useEffect(() => {
    if (!isFishingCasting) return;
    let rafId = 0;
    let lastTs = performance.now();
    const step = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      setModal((prev) => {
        if (!prev || prev.type !== 'fishing' || prev.phase !== 'casting') return prev;
        let nextCursor = prev.cursor + prev.dir * 86 * dt;
        let nextDir = prev.dir;
        if (nextCursor >= 98) {
          nextCursor = 98;
          nextDir = -1;
        } else if (nextCursor <= 2) {
          nextCursor = 2;
          nextDir = 1;
        }
        return { ...prev, cursor: nextCursor, dir: nextDir };
      });
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [isFishingCasting]);

  // Keyboard listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (!runningRef.current) return;
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
      }
      AUDIO.resume();

      if (k === 'escape') {
        if (phoneRef.current) setPhoneOpen(false);
        else if (modalRef.current) {
          setModal(null);
          if (stateRef.current) stateRef.current.player.pose = 'stand';
        } else if (dialogRef.current) setDialog(null);
        else setModal({ type: 'pause' });
        return;
      }

      if (k === 'e') {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (modalRef.current || dialogRef.current) return;
        setPhoneOpen((prev) => {
          const next = !prev;
          if (next && stateRef.current) {
            AUDIO.sfx('phone');
            stateRef.current.phone.unread = 0;
            refreshHud();
          }
          return next;
        });
        return;
      }

      if (k === 'm') {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (dialogRef.current || phoneRef.current) return;
        if (modalRef.current?.type === 'map') {
          setModal(null);
        } else if (!modalRef.current) {
          AUDIO.sfx('click');
          setModal({ type: 'map' });
        }
        return;
      }

      if (k === 'j') {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (dialogRef.current || phoneRef.current) return;
        if (modalRef.current?.type === 'story') {
          setModal(null);
        } else if (!modalRef.current) {
          AUDIO.sfx('click');
          setModal({ type: 'story' });
        }
        return;
      }

      if (k === ' ') {
        if (!e.repeat) {
          if (dialogRef.current) {
            if (dialogRef.current.choices.length === 1) dialogRef.current.choices[0].onSelect();
            else if (dialogRef.current.choices.length === 0) setDialog(null);
          } else if (modalRef.current?.type === 'fishing' && modalRef.current.phase === 'casting') {
            resolveFishingAttempt();
          } else if (!modalRef.current && !phoneRef.current && !transitRef.current) {
            handleInteract();
          }
        }
        return;
      }

      keysRef.current.add(k);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    const onBlur = () => keysRef.current.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [handleInteract, refreshHud, resolveFishingAttempt]);

  // Main 60fps Game Loop
  useEffect(() => {
    if (!started) return;
    let rafId = 0;
    let lastTs = performance.now();
    let hudTimer = 0;

    const tick = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      const st = stateRef.current;
      if (runningRef.current && st) {
        const frozen = Boolean(modalRef.current || phoneRef.current || dialogRef.current);

        if (transitRef.current) {
          transitRef.current.timer += dt;
          if (transitRef.current.timer >= transitRef.current.duration) {
            const tr = transitRef.current;
            transitRef.current = null;
            enterMap(tr.dest, tr.spawnX, tr.spawnY, 'down');
            toast(`Tiba dengan ${tr.modeLabel}!`);
          }
        } else if (!frozen) {
          const p = st.player;
          const map = MAPS[st.mapId];

          let vx = 0;
          let vy = 0;
          if (keysRef.current.has('w') || keysRef.current.has('arrowup')) vy -= 1;
          if (keysRef.current.has('s') || keysRef.current.has('arrowdown')) vy += 1;
          if (keysRef.current.has('a') || keysRef.current.has('arrowleft')) vx -= 1;
          if (keysRef.current.has('d') || keysRef.current.has('arrowright')) vx += 1;

          if (vx !== 0 || vy !== 0) {
            p.pose = 'stand';
            const len = Math.hypot(vx, vy);
            vx /= len;
            vy /= len;
            const speed = 156 * (p.needs.energy < 15 ? 0.68 : 1);

            if (Math.abs(vx) >= Math.abs(vy)) p.dir = vx < 0 ? 'left' : 'right';
            else p.dir = vy < 0 ? 'up' : 'down';

            const nx = p.x + vx * speed * dt;
            const ny = p.y + vy * speed * dt;
            if (!collidesAt(map, nx, p.y)) {
              p.x = nx;
            } else if (vy === 0) {
              for (const slide of [-6, 6, -12, 12]) {
                if (!collidesAt(map, nx, p.y + slide)) {
                  p.y += Math.sign(slide) * Math.min(Math.abs(slide), speed * dt * 0.75);
                  break;
                }
              }
            }
            if (!collidesAt(map, p.x, ny)) {
              p.y = ny;
            } else if (vx === 0) {
              for (const slide of [-6, 6, -12, 12]) {
                if (!collidesAt(map, p.x + slide, ny)) {
                  p.x += Math.sign(slide) * Math.min(Math.abs(slide), speed * dt * 0.75);
                  break;
                }
              }
            }

            p.animTimer += dt;
            if (p.animTimer >= 0.12) {
              p.animTimer = 0;
              walkStepRef.current = (walkStepRef.current + 1) % 4;
              p.animFrame = [1, 0, 2, 0][walkStepRef.current];
            }
            stepSoundTimerRef.current += dt;
            if (stepSoundTimerRef.current >= 0.28) {
              stepSoundTimerRef.current = 0;
              AUDIO.sfx('step');
            }
            playerVelRef.current = { vx, vy };
            p.needs.energy = Math.max(0, p.needs.energy - 0.14 * dt);
            if (map.outdoor) {
              p.needs.hygiene = Math.max(0, p.needs.hygiene - 0.035 * dt);
            }
          } else {
            playerVelRef.current = { vx: 0, vy: 0 };
            p.animFrame = 0;
            p.animTimer = 0;
            walkStepRef.current = 0;
          }

          // Update follow-along partner companion
          if (st.flags.followingPartnerId) {
            if (!partnerFollowerRef.current || partnerFollowerRef.current.npcId !== st.flags.followingPartnerId) {
              partnerFollowerRef.current = {
                npcId: st.flags.followingPartnerId,
                x: p.x,
                y: p.y,
                dir: p.dir,
                animFrame: 0,
                pose: 'stand'
              };
            }
            const pf = partnerFollowerRef.current;
            const dx = p.x - pf.x;
            const dy = p.y - pf.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 220) {
              pf.x = p.x;
              pf.y = p.y;
              pf.dir = p.dir;
              pf.animFrame = 0;
            } else if (dist > 38) {
              const stepSpd = 148 * dt;
              const mvx = (dx / dist) * stepSpd;
              const mvy = (dy / dist) * stepSpd;
              let moved = false;
              if (!collidesAt(map, pf.x + mvx, pf.y)) {
                pf.x += mvx;
                moved = true;
              }
              if (!collidesAt(map, pf.x, pf.y + mvy)) {
                pf.y += mvy;
                moved = true;
              }
              if (!moved && dist > 130) {
                pf.x = p.x;
                pf.y = p.y;
              }
              pf.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
              pf.pose = 'stand';
              pf.animFrame = [1, 0, 2, 0][Math.floor(ts / 120) % 4];
            } else {
              pf.animFrame = 0;
              pf.pose = p.pose === 'sit' ? 'sit' : 'stand';
              if (dist > 8) {
                pf.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
              } else {
                pf.dir = p.dir;
              }
            }
          } else {
            partnerFollowerRef.current = null;
          }

          const prevMin = Math.floor(st.timeMin);
          st.timeMin += 1.5 * dt;
          const curMin = Math.floor(st.timeMin);

          if (curMin !== prevMin) {
            for (const app of st.career.applications) {
              if (app.status === 'pending' && (st.day > app.appliedDay || curMin - app.appliedMin >= 90)) {
                app.status = 'interview';
                const job = JOBS.find((j) => j.id === app.jobId);
                if (job) {
                  pushChatMessage(
                    'rina',
                    'Bu Rina (HR)',
                    `Halo ${st.player.name}, CV kamu untuk posisi ${job.title} (${job.company}) lolos! Silakan datang ke Meja HRD di Menara Nusantara untuk Interview.`
                  );
                  toast(`📩 Undangan Interview dari ${job.company}! Cek Ponsel [E]`);
                }
              }
            }
            if (curMin >= 1440) {
              advanceNextDay(false);
            }
          }

          p.needs.hunger = Math.max(0, p.needs.hunger - 0.052 * dt);
          p.needs.thirst = Math.max(0, p.needs.thirst - 0.08 * dt);
          p.needs.hygiene = Math.max(0, p.needs.hygiene - 0.088 * dt);
          if (p.needs.hunger < 18 || p.needs.thirst < 18) {
            p.needs.mood = Math.max(0, p.needs.mood - 0.35 * dt);
            p.needs.health = Math.max(0, p.needs.health - 0.2 * dt);
          }
          if (st.weather === 'Hujan' && map.outdoor && !st.ownedAssets.includes('mobil')) {
            p.needs.hygiene = Math.max(0, p.needs.hygiene - 0.09 * dt);
          }
          if (p.needs.hygiene < 35) {
            p.needs.mood = Math.max(0, p.needs.mood - 0.08 * dt);
            if (!dirtyAlertShownRef.current) {
              dirtyAlertShownRef.current = true;
              toast('🧼 Badan mulai lengket & bau keringat! Segera mandi di Kos atau Air Panas.');
            }
          }

          if (p.needs.energy <= 0 || p.needs.health <= 0) {
            AUDIO.sfx('warn');
            toast('😵 Kamu kelelahan dan pingsan! Diantar pulang...');
            st.finances.cash = Math.max(0, st.finances.cash - 50000);
            p.needs.energy = 45;
            p.needs.health = Math.max(40, p.needs.health);
            p.needs.mood = Math.max(20, p.needs.mood - 20);
            advanceNextDay(true);
          }

          if (map.traffic) {
            for (const v of map.traffic) {
              v.x += v.dir * v.speed * dt;
              if (v.dir > 0 && v.x > map.w * TILE + 80) v.x = -120;
              if (v.dir < 0 && v.x < -120) v.x = map.w * TILE + 80;
            }
          }

          if (st.weather === 'Hujan' && map.outdoor) {
            for (const r of rainDropsRef.current) {
              r.y += r.spd * dt;
              r.x -= 45 * dt;
              if (r.y > 270) {
                r.y = -10;
                r.x = Math.random() * 520;
              }
              if (r.x < -10) r.x += 500;
            }
          }
        } else {
          playerVelRef.current = { vx: 0, vy: 0 };
        }

        engineRef.current?.renderFrame(
          minimapRef.current,
          st,
          rainDropsRef.current,
          transitRef.current,
          frozen || Boolean(transitRef.current),
          partnerFollowerRef.current,
          playerVelRef.current
        );

        hudTimer += dt;
        if (hudTimer >= 0.16) {
          hudTimer = 0;
          refreshHud();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [advanceNextDay, enterMap, pushChatMessage, refreshHud, started, toast]);

  const handleStartNew = (name: string, gender: Gender, outfit: OutfitId) => {
    AUDIO.resume();
    AUDIO.sfx('click');
    const st = createInitialState(name, gender, outfit);
    stateRef.current = st;
    runningRef.current = true;
    setStarted(true);
    AUDIO.updateRainAudio();
    saveGameToStorage(st);
    setHasSave(true);
    toast(`✨ Selamat datang di Jakarta, ${st.player.name}!`);
    refreshHud();
  };

  const handleLoadSave = () => {
    AUDIO.resume();
    const loaded = loadGameFromStorage();
    if (!loaded) {
      toast('❌ File save tidak ditemukan.');
      return;
    }
    AUDIO.sfx('click');
    ensureUnstuck(loaded);
    stateRef.current = loaded;
    runningRef.current = true;
    setStarted(true);
    AUDIO.updateRainAudio();
    toast(`💾 Save dimuat! Selamat datang kembali, ${loaded.player.name}!`);
    refreshHud();
  };

  const st = stateRef.current;

  const getObjectiveText = (s: GameState): string => {
    const ch = STORY_CHAPTERS.find((c) => c.chapter === s.story.chapter);
    const apps = s.career.applications;
    if (!s.career.jobId) {
      if (apps.some((a) => a.status === 'interview')) {
        return 'Naik TransJakarta/MRT ke Pusat Kota → Menara Nusantara → Bicara Bu Rina untuk Interview!';
      }
      if (apps.some((a) => a.status === 'pending')) {
        return 'Lamaran terkirim! Jelajahi kota, sapa warga sekitar, & tunggu chat balasan HR.';
      }
      return ch?.goalHint || 'Bicara dengan tetangga kos & lamar pekerjaan lewat Ponsel [E] → KerjaKuy!';
    }
    const job = JOBS.find((j) => j.id === s.career.jobId);
    if (s.weekday < 5 && !s.career.workedToday && s.timeMin < 1050) {
      return `Hari kerja (${job?.title || 'Kantor'})! Masuk ke ${job?.officeName || 'Menara Nusantara'} di Pusat Kota & selesaikan tugas.`;
    }
    return ch && s.story.completed.length < STORY_CHAPTERS.length
      ? ch.goalHint
      : 'Jelajahi Jakarta, beli Rumah Harmoni, atau ajak pacarmu jalan bareng keliling kota!';
  };

  const changeOutfit = (outfitId: OutfitId) => {
    if (!st) return;
    const map: Record<OutfitId, { shirt: string; pants: string; tie: string | null; outfitStyle: NonNullable<PortraitTraits['outfitStyle']> }> = {
      casual_blue: { shirt: '#4582b8', pants: '#2d3748', tie: null, outfitStyle: 'casual' },
      casual_sage: { shirt: '#5b8c73', pants: '#353942', tie: null, outfitStyle: 'hoodie' },
      formal_charcoal: { shirt: '#343844', pants: '#1f222b', tie: '#d45151', outfitStyle: 'blazer' },
      jaket_kulit: { shirt: '#2b2528', pants: '#364152', tie: null, outfitStyle: 'sport' },
      batik_modern: { shirt: '#7d3a3a', pants: '#272933', tie: null, outfitStyle: 'batik' },
      kemeja_linen: { shirt: '#d8ccb8', pants: '#4f463d', tie: null, outfitStyle: 'casual' }
    };
    const chosen = map[outfitId];
    if (!chosen) return;
    st.player.outfit = outfitId;
    st.player.spec.shirt = chosen.shirt;
    st.player.spec.pants = chosen.pants;
    st.player.spec.tie = chosen.tie;
    st.player.spec.portrait = {
      ...(st.player.spec.portrait || {}),
      outfitStyle: chosen.outfitStyle
    };
    toast('👕 Outfit diganti!');
    refreshHud();
  };

  const changeHairStyle = (style: NonNullable<PortraitTraits['hairStyle']>) => {
    if (!st) return;
    st.player.spec.longHair = style === 'wavy' || style === 'bob' || style === 'ponytail' || style === 'bun';
    st.player.spec.portrait = {
      ...(st.player.spec.portrait || {}),
      hairStyle: style
    };
    AUDIO.sfx('click');
    toast('💇 Model rambut diperbarui!');
    refreshHud();
  };

  const changeHairColor = (hex: string) => {
    if (!st) return;
    st.player.spec.hair = hex;
    AUDIO.sfx('click');
    toast('🎨 Warna rambut diperbarui!');
    refreshHud();
  };

  const applyConsumable = (itemId: string) => {
    if (!st) return;
    const it = ITEMS[itemId];
    const n = st.player.needs;
    if (it.hunger) n.hunger = Math.max(0, Math.min(100, n.hunger + it.hunger));
    if (it.thirst) n.thirst = Math.max(0, Math.min(100, n.thirst + it.thirst));
    if (it.mood) n.mood = Math.max(0, Math.min(100, n.mood + it.mood));
    if (it.energy) n.energy = Math.max(0, Math.min(100, n.energy + it.energy));
    refreshHud();
  };

  // Modal Title Resolver
  const getModalTitle = (): string | null => {
    if (!modal) return null;
    switch (modal.type) {
      case 'highway':
        return '🛣️ Jalan Tol & Arteri Utama';
      case 'transit':
        return '🚉 Mesin Tiket & Transportasi Umum';
      case 'tap_emoney':
        return '💳 Tap In Kartu E-Money Stasiun';
      case 'shop': {
        const titles: Record<string, string> = {
          warung: '🍛 Warung Makan Mbak Yanti',
          mart: '🏪 MartKu 24 Jam',
          kafe: '☕ Kafe Senja',
          kuliner: '🍢 Area Kuliner Malam',
          resto: '🍽️ Restoran Nusantara',
          mall_food: '🍱 Resto & Food Court Grand Plaza',
          gorengan: '🍢 Gerobak Gorengan & Es Doger',
          puncak: '☕ Warung Kopi Kabut Puncak',
          pantai: '🐟 Warung Seafood Pesisir',
          florist: '💐 Toko Bunga Floria',
          klinik: '💊 Apotek Klinik Sehat Tebet',
          galeri: '🎨 Souvenir Galeri Seni Kota',
          kampung: '🏮 Angkringan Lesehan Desa Mekar Sari'
        };
        return titles[modal.shopType] || 'Toko';
      }
      case 'mall_shop':
        return '🛍️ Grand Plaza Mall Jakarta';
      case 'property_shop':
        return '🏡 Galeri Properti Perumahan Harmoni Tebet';
      case 'atm':
        return '🏧 Mesin ATM Bank M-Cuan';
      case 'bag':
        return '🎒 Isi Tas';
      case 'sleep':
        return st?.mapId === 'rumah_pribadi'
          ? '🛏️ Tidur di Rumah Pribadi Harmoni'
          : st?.mapId === 'apartemen'
          ? '🛏️ Tidur di Suite Apartemen Asri'
          : '🛏️ Tidur di Kamar Kos';
      case 'wardrobe':
        return '👔 Lemari Pakaian & Salon Rambut';
      case 'desk':
        return '💻 Meja Kerja Pribadi';
      case 'map':
        return '🗺️ Peta Kota & Panduan Lokasi';
      case 'story':
        return '📖 Jurnal Alur Cerita Utama (7 Bab)';
      case 'fishing':
        return '🎣 Dermaga Memancing Pantai Senja';
      case 'work_minigame':
        return '💼 Tugas Kantor Aktif';
      case 'work_done':
        return '✅ Shift Kerja Selesai';
      case 'gift': {
        const npc = NPCS.find((n) => n.id === modal.npcId);
        return `🎁 Hadiah untuk ${npc?.name || 'NPC'}`;
      }
      case 'status':
        return '👤 Profil, Level & Alur Cerita';
      case 'pause':
        return '⚙️ Menu Permainan & Audio';
    }
  };

  return (
    <div className="relative flex h-screen w-screen items-center justify-center bg-[radial-gradient(circle_at_center,#1e1a2b_0%,#0b0912_100%)] overflow-hidden">
      <div
        ref={stageHostRef}
        className="relative overflow-hidden border-2 border-[#3b302b] bg-[#1a1514] shadow-[0_20px_60px_rgba(0,0,0,0.7)]"
      />

      {!started && (
        <TitleScreen hasSave={hasSave} onStartNew={handleStartNew} onLoadSave={handleLoadSave} />
      )}

      {started && st && (
        <>
          <HudOverlay
            state={st}
            objectiveText={getObjectiveText(st)}
            toasts={toasts}
            touchEnabled={touchEnabled}
            minimapRef={minimapRef}
            onOpenPhone={() => {
              AUDIO.sfx('phone');
              st.phone.unread = 0;
              setPhoneOpen(true);
              refreshHud();
            }}
            onOpenNotifications={() => {
              AUDIO.sfx('phone');
              st.phone.unread = 0;
              setPhoneOpen(true);
              refreshHud();
            }}
            onOpenCalendar={() => {
              AUDIO.sfx('click');
              setModal({ type: 'status' });
            }}
            onOpenBag={() => setModal({ type: 'bag' })}
            onOpenStatus={() => setModal({ type: 'status' })}
            onOpenStory={() => {
              AUDIO.sfx('click');
              setModal({ type: 'story' });
            }}
            onOpenMap={() => setModal({ type: 'map' })}
            onOpenPause={() => setModal({ type: 'pause' })}
            onToggleTouch={() => setTouchEnabled((v) => !v)}
            onInteract={handleInteract}
            onInteractPartner={() => {
              if (st.flags.followingPartnerId) {
                AUDIO.sfx('click');
                talkToNPC(st.flags.followingPartnerId);
              }
            }}
            onTouchDir={(dir, pressed) => {
              AUDIO.resume();
              if (pressed) keysRef.current.add(dir);
              else keysRef.current.delete(dir);
            }}
          />

          <DialogOverlay dialog={dialog} />

          <ModalOverlay
            title={getModalTitle()}
            wide={modal?.type === 'map'}
            onClose={() => {
              setModal(null);
              if (st) st.player.pose = 'stand';
            }}
          >
            {/* HIGHWAY GUARD */}
            {modal?.type === 'highway' && (
              <div className="space-y-3 text-sm">
                <p className="leading-relaxed">
                  Jarak antar wilayah terpisah jalan raya padat sejauh belasan kilometer — kamu{' '}
                  <strong>tidak bisa berjalan kaki</strong> langsung ke{' '}
                  {modal.targetMap === 'pusat_kota' ? 'Pusat Kota' : 'Kawasan Kos'}.
                </p>
                <p className="text-xs text-[#9be0d6]">
                  Gunakan <strong>Halte TransJakarta</strong>, <strong>Terminal Bus</strong>,{' '}
                  <strong>Stasiun MRT/KRL</strong>, <strong>Ojol</strong>, atau Kendaraan Pribadi!
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {st.ownedAssets.includes('motor') && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          if (!payMoney(3000, 'Bensin Motor')) return;
                          startTransitCutscene(modal.targetMap, 'ojol', 'Motor Matic', 'ojol');
                        }}
                        className="cursor-pointer rounded bg-[#2f7d5d] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#3b9972]"
                      >
                        🛵 Motor ke {modal.targetMap === 'pusat_kota' ? 'Sudirman' : 'Tebet'} (Rp 3.000)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!payMoney(12000, 'Bensin Mudik Motor')) return;
                          startTransitCutscene('kampung_halaman', 'ojol', 'Motor Mudik', 'ojol');
                        }}
                        className="cursor-pointer rounded bg-[#9a6b24] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#b8802b]"
                      >
                        🌾 Motor ke Kampung Halaman (Rp 12.000)
                      </button>
                    </>
                  )}
                  {st.ownedAssets.includes('mobil') && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          if (!payMoney(5000, 'Bensin Mobil')) return;
                          startTransitCutscene(modal.targetMap, 'car', 'Mobil Pribadi', 'car_#d6dde8');
                        }}
                        className="cursor-pointer rounded bg-[#2f7d5d] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#3b9972]"
                      >
                        🚗 Mobil ke {modal.targetMap === 'pusat_kota' ? 'Sudirman' : 'Tebet'} (Rp 5.000)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!payMoney(20000, 'Bensin Tol Mudik Mobil')) return;
                          startTransitCutscene('kampung_halaman', 'car', 'Mobil Mudik Tol', 'car_#d6dde8');
                        }}
                        className="cursor-pointer rounded bg-[#9a6b24] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#b8802b]"
                      >
                        🌾 Mobil ke Kampung Halaman (Rp 20.000)
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="cursor-pointer rounded bg-[#475469] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Mengerti
                  </button>
                </div>
              </div>
            )}

            {/* STORY JOURNAL MODAL */}
            {modal?.type === 'story' && (
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between rounded border border-[#8c5a3c] bg-[#1a1314] px-3 py-2">
                  <div>
                    <div className="font-bold text-[#ffd166]">Progres Alur Cerita Utama</div>
                    <div className="text-[11px] text-[#d9c7b4]">
                      Ikuti alur dari perantau kos hingga puncak karier, asmara & pulang kampung.
                    </div>
                  </div>
                  <span className="shrink-0 rounded bg-[#2f7d5d] px-2.5 py-1 font-bold text-white font-mono-num">
                    {st.story.completed.length} / {STORY_CHAPTERS.length} Bab
                  </span>
                </div>

                <div className="space-y-2">
                  {STORY_CHAPTERS.map((ch) => {
                    const isDone = st.story.completed.includes(`ch${ch.chapter}`);
                    const isActive = !isDone && st.story.chapter === ch.chapter;
                    return (
                      <div
                        key={ch.chapter}
                        className={`rounded-lg border p-3 ${
                          isDone
                            ? 'border-[#46a05e] bg-[#1a2c22]'
                            : isActive
                            ? 'border-[#ffd166] bg-[#36281c]'
                            : 'border-[#5a3c2c] bg-[#221817] opacity-80'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#ffd166]">{ch.title}</span>
                          <span
                            className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-bold ${
                              isDone
                                ? 'bg-[#2f7d5d] text-white'
                                : isActive
                                ? 'bg-[#f0b429] text-[#221308]'
                                : 'bg-[#362a27] text-[#cbb6a0]'
                            }`}
                          >
                            {isDone ? '✅ Selesai' : isActive ? '🔥 Aktif' : '🔒 Berikutnya'}
                          </span>
                        </div>
                        <p className="mt-1 leading-relaxed text-[#dfd0be]">{ch.summary}</p>
                        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-1.5 text-[11px]">
                          <span className="text-[#9be0d6]">
                            🎯 <strong>{ch.goalHint}</strong>
                          </span>
                          <span className="font-mono-num text-[#ffe08a]">
                            Hadiah: {rp(ch.rewardCash)} + {ch.rewardXp} XP
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* MAP GUIDE MODAL */}
            {modal?.type === 'map' &&
              (() => {
                const currentRegion = resolveMapRegion(st.mapId);
                const spotNames: Record<string, string> = {
                  kamar_kos: 'Dalam Kamar Kos Mawar (Tebet)',
                  kantor_properti: 'Dalam Galeri Properti Harmoni (Tebet)',
                  rumah_pribadi: 'Dalam Rumah Pribadi Harmoni (Tebet)',
                  apartemen: 'Dalam Lobby & Suite Apartemen Asri (Tebet)',
                  kafe: 'Dalam Kafe Senja (Tebet)',
                  klinik: 'Dalam Klinik Sehat (Tebet)',
                  toko_bunga: 'Dalam Toko Bunga Floria (Tebet)',
                  minimarket: 'Dalam MartKu 24 Jam (Tebet)',
                  mall: 'Dalam Grand Plaza Mall (Sudirman)',
                  kantor: 'Dalam Menara Nusantara (Sudirman)',
                  kantor_kreatif: 'Dalam Studio Kreatif Nusantara (Sudirman)',
                  kantor_fintech: 'Dalam Wisma Nusantara Fintech (Sudirman)',
                  kantor_technova: 'Dalam TechNova HQ (Sudirman)',
                  coworking_kota: 'Dalam Coworking & Kopi Sudirman',
                  resto_technova: 'Dalam Resto & Lounge TechNova (Sudirman)',
                  galeri: 'Dalam Galeri Seni Kota (Sudirman)',
                  warung: 'Dalam Warung Mbak Yanti (Tebet)',
                  distrik_kos: 'Area Luar Kawasan Kos & Perumahan Tebet',
                  pusat_kota: 'Trotoar / Koridor Bisnis Sudirman',
                  puncak_gunung: 'Puncak Pinus & Kebun Teh',
                  villa_kabut: 'Dalam Villa & Warung Kabut (Puncak)',
                  kedai_teh: 'Dalam Kedai Teh Artisan Puncak',
                  pos_pendakian: 'Dalam Pos Pendakian & Observatorium (Puncak)',
                  pantai_senja: 'Pantai Pasir Putih & Mercusuar',
                  warung_pantai: 'Dalam Warung Seafood Pesisir (Pantai)',
                  club_pantai: 'Dalam Klub Selancar & Diving (Pantai)',
                  pasar_pantai: 'Dalam Pasar Ikan & Suvenir (Pantai)',
                  kampung_halaman: 'Desa Mekar Sari (Kampung Halaman)',
                  rumah_keluarga: 'Dalam Rumah Keluarga (Mekar Sari)',
                  balai_desa: 'Dalam Balai Desa Mekar Sari',
                  pasar_desa: 'Dalam Pasar Rakyat Mekar Sari',
                  kopi_desa: 'Dalam Warung Kopi Mbah (Mekar Sari)',
                  gym: 'Dalam Bugar Gym Tebet',
                  perpustakaan: 'Dalam Perpustakaan Kota Tebet',
                  toko_buku: 'Dalam Toko Buku Aksara Tebet',
                  bank_pusat: 'Dalam Bank Sentral M-Cuan Sudirman',
                  bioskop: 'Dalam Bioskop Megaplex Sudirman',
                  hotel_sudirman: 'Dalam Hotel Grand Sudirman',
                  pasar_puncak: 'Dalam Pasar Buah & Oleh-Oleh Puncak',
                  kafe_pantai: 'Dalam Sunset Gelato & Beach Bar',
                  resort_pantai: 'Dalam Villa Ombak Senja',
                  sekolah_desa: 'Dalam SD Harapan Mekar Sari'
                };
                return <WorldMapPanel state={st} currentRegion={currentRegion} spotNames={spotNames} />;
              })()}

            {/* FISHING MINIGAME MODAL */}
            {modal?.type === 'fishing' &&
              (() => {
                const caughtItem = modal.catchId ? ITEMS[modal.catchId] : null;
                return (
                  <div className="space-y-3 text-xs">
                    <p className="leading-relaxed text-[#dfd0be]">
                      Arahkan kail pas di area hijau lalu tekan <strong>SPACE</strong> atau klik tombol tarik!
                      Hasil tangkapan bisa dijual atau dimasak/dikonsumsi dari Tas.
                    </p>
                    <div className="rounded-lg border-2 border-[#754e35] bg-[#151a24] p-3">
                      <div className="relative h-7 w-full overflow-hidden rounded border border-[#4a6280] bg-[#1b2c40]">
                        <div
                          className="absolute top-0 bottom-0 bg-[#3da35d]/80 border-x border-[#9ef0b5]"
                          style={{
                            left: `${modal.targetStart}%`,
                            width: `${modal.targetWidth}%`
                          }}
                        />
                        <div
                          className="absolute top-0 bottom-0 w-1.5 -translate-x-1/2 bg-[#ffd166] shadow-[0_0_8px_#ffd166]"
                          style={{ left: `${modal.cursor}%` }}
                        />
                      </div>
                      <div className="mt-2 flex justify-between text-[11px] text-[#9be0d6] font-mono-num">
                        <span>Total Tangkapan: {st.flags.fishCaught || 0} ekor</span>
                        <span>Energi: {Math.round(st.player.needs.energy)}/100</span>
                      </div>
                    </div>

                    {modal.phase === 'casting' && (
                      <button
                        type="button"
                        onClick={resolveFishingAttempt}
                        className="w-full cursor-pointer rounded bg-[#2f7d5d] py-2.5 text-sm font-extrabold text-white hover:bg-[#3b9972]"
                      >
                        🎣 Tarik Pancing! [SPACE]
                      </button>
                    )}

                    {modal.phase === 'caught' && caughtItem && (
                      <div className="space-y-2 rounded-lg border border-[#46a05e] bg-[#1c3024] p-3">
                        <div className="text-sm font-bold text-[#9ef0b5]">
                          🎉 Berhasil Menangkap {caughtItem.name}!
                        </div>
                        <p className="text-[#d6f5df]">
                          {caughtItem.desc} · Harga Jual: <strong className="font-mono-num">{rp(caughtItem.price)}</strong>
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setModal({
                                type: 'fishing',
                                cursor: 10,
                                dir: 1,
                                targetStart: 25 + Math.random() * 45,
                                targetWidth: 24,
                                phase: 'casting'
                              })
                            }
                            className="cursor-pointer rounded bg-[#2f7d5d] px-3 py-1.5 font-bold text-white"
                          >
                            🎣 Mancing Lagi
                          </button>
                          <button
                            type="button"
                            onClick={() => setModal(null)}
                            className="cursor-pointer rounded bg-[#475469] px-3 py-1.5 font-semibold text-white"
                          >
                            Tutup
                          </button>
                        </div>
                      </div>
                    )}

                    {modal.phase === 'missed' && (
                      <div className="space-y-2 rounded-lg border border-[#b55b4e] bg-[#361d1c] p-3">
                        <div className="text-sm font-bold text-[#ffaba1]">💨 Ikannya Lepas!</div>
                        <p className="text-[#f0cfc9]">Tunggu momen kail menyentuh zona hijau sebelum menarik.</p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setModal({
                                type: 'fishing',
                                cursor: 10,
                                dir: 1,
                                targetStart: 25 + Math.random() * 45,
                                targetWidth: 24,
                                phase: 'casting'
                              })
                            }
                            className="cursor-pointer rounded bg-[#2f7d5d] px-3 py-1.5 font-bold text-white"
                          >
                            🎣 Lempar Ulang
                          </button>
                          <button
                            type="button"
                            onClick={() => setModal(null)}
                            className="cursor-pointer rounded bg-[#475469] px-3 py-1.5 font-semibold text-white"
                          >
                            Tutup
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

            {/* TRANSIT MODAL */}
            {modal?.type === 'transit' &&
              (() => {
                const allDestinations: { id: DestMapId; label: string; short: string; vacation: boolean; krlOk: boolean }[] = [
                  { id: 'distrik_kos', label: 'Kawasan Kos (Tebet)', short: '🏠 Kos Tebet', vacation: false, krlOk: true },
                  { id: 'pusat_kota', label: 'Pusat Kota (Sudirman)', short: '🏙️ Pusat Kota', vacation: false, krlOk: true },
                  { id: 'kampung_halaman', label: 'Desa Mekar Sari (Kampung Halaman)', short: '🌾 Pulang Kampung', vacation: true, krlOk: true },
                  { id: 'puncak_gunung', label: 'Puncak Pinus & Kebun Teh', short: '🏔️ Gunung', vacation: true, krlOk: false },
                  { id: 'pantai_senja', label: 'Pantai Pasir Putih & Mercusuar', short: '🏖️ Pantai', vacation: true, krlOk: false }
                ];
                const isUrbanOnly = modal.hubMode === 'tj' || modal.hubMode === 'mrt';
                const availableDestinations = allDestinations.filter((d) => {
                  if (d.id === st.mapId) return false;
                  if (isUrbanOnly && d.vacation) return false;
                  if (modal.hubMode === 'krl' && !d.krlOk) return false;
                  return true;
                });
                const currentDest =
                  availableDestinations.find((d) => d.id === modal.destMap) ||
                  availableDestinations[0] ||
                  allDestinations[0];
                const rainMult = st.weather === 'Hujan' ? 6000 : 0;
                const rushHour =
                  (st.timeMin >= 420 && st.timeMin <= 540) || (st.timeMin >= 1020 && st.timeMin <= 1140);
                const isKampung = currentDest.id === 'kampung_halaman';

                const hubMeta: Record<string, { title: string; info: string }> = {
                  tj: {
                    title: 'Halte TransJakarta (Busway)',
                    info: 'Khusus rute Busway TransJakarta (Tebet ↔ Sudirman). Turun di Halte TJ tujuan.'
                  },
                  mrt: {
                    title: 'Stasiun MRT Jakarta',
                    info: 'Khusus kereta cepat MRT Jakarta lintas stasiun bawah/layang kota.'
                  },
                  krl: {
                    title: 'Stasiun KRL Commuter & Jalur Pedesaan',
                    info: 'Kereta rel listrik melayani rute Tebet ↔ Sudirman ↔ Desa Mekar Sari (Pulang Kampung)!'
                  },
                  terminal: {
                    title: 'Terminal Bus Kota, Wisata & Mudik',
                    info: 'Melayani bus kota, bus wisata ke Puncak & Pantai, serta Bus Mudik ke Kampung Halaman Desa Mekar Sari!'
                  },
                  ojol: {
                    title: 'Pangkalan Ojek Online (OjolGo)',
                    info: 'Pesan ojek langsung menuju distrik kota, wisata gunung/pantai, maupun kampung halaman.'
                  }
                };

                const modeMap: Record<
                  'tj' | 'mrt' | 'krl' | 'terminal' | 'ojol',
                  { id: string; name: string; fare: number; wait: number; dur: number; sprite: string; note: string; prefer: 'emoney' | 'cash' }
                > = {
                  tj: {
                    id: 'tj',
                    name: '🚌 TransJakarta (BRT)',
                    fare: 3500,
                    wait: 8,
                    dur: 24,
                    sprite: 'bus',
                    note: 'Jalur busway khusus dalam kota, ekonomis & nyaman.',
                    prefer: 'emoney'
                  },
                  mrt: {
                    id: 'mrt',
                    name: '🚇 Kereta MRT Jakarta',
                    fare: 8000,
                    wait: 4,
                    dur: 14,
                    sprite: 'mrt',
                    note: 'Kereta cepat tepat waktu bebas macet dari Stasiun MRT.',
                    prefer: 'emoney'
                  },
                  krl: {
                    id: 'krl',
                    name: isKampung ? '🚆 KRL Jalur Pedesaan Mekar Sari' : '🚆 Kereta KRL Commuter',
                    fare: isKampung ? 8000 : 4000,
                    wait: 8,
                    dur: isKampung ? 35 : 20,
                    sprite: 'krl',
                    note: isKampung
                      ? 'Kereta nyaman menuju Stasiun KRL Desa Mekar Sari.'
                      : rushHour
                      ? '⚠️ Jam sibuk kereta agak padat (-Mood sedikit).'
                      : 'Kereta komuter rel besi tarif paling hemat.',
                    prefer: 'emoney'
                  },
                  terminal: isKampung
                    ? {
                        id: 'terminal',
                        name: '🚌 Bus Mudik Antar-Kota',
                        fare: 22000,
                        wait: 10,
                        dur: 50,
                        sprite: 'travel',
                        note: 'Bus nyaman langsung ke Terminal Desa Mekar Sari (Kampung Halaman).',
                        prefer: 'emoney'
                      }
                    : currentDest.vacation
                    ? {
                        id: 'terminal',
                        name: '🚌 Bus Wisata / Pariwisata',
                        fare: 15000,
                        wait: 8,
                        dur: 45,
                        sprite: 'travel',
                        note: 'Bus AC pariwisata dari Terminal Bus menuju Gunung/Pantai.',
                        prefer: 'emoney'
                      }
                    : {
                        id: 'terminal',
                        name: '🚌 Bus Kota Terminal',
                        fare: 6000,
                        wait: 7,
                        dur: 22,
                        sprite: 'travel',
                        note: 'Bus besar antar-terminal Tebet ↔ Sudirman.',
                        prefer: 'emoney'
                      },
                  ojol: {
                    id: 'ojol',
                    name: isKampung
                      ? '🛵 OjolGo Mudik Kampung'
                      : currentDest.vacation
                      ? '🛵 OjolGo Jarak Jauh'
                      : '🛵 Ojek Online (OjolGo)',
                    fare: (isKampung ? 45000 : currentDest.vacation ? 32000 : 18000) + rainMult,
                    wait: 3,
                    dur: isKampung ? 40 : currentDest.vacation ? 30 : 12,
                    sprite: 'ojol',
                    note: st.weather === 'Hujan' ? 'Tarif naik sedikit karena hujan!' : 'Langsung antar cepat menuju tujuan.',
                    prefer: 'cash'
                  }
                };

                const activeMode = modeMap[modal.hubMode];
                const meta = hubMeta[modal.hubMode] || hubMeta.tj;

                return (
                  <div className="space-y-3">
                    <div className="rounded-md border border-[#4ecdc4]/40 bg-[#142229] px-3 py-2 text-xs">
                      <div className="font-bold text-[#8be8fa]">{meta.title}</div>
                      <p className="mt-0.5 text-[11px] text-[#c8e8e6]">{meta.info}</p>
                    </div>

                    <div>
                      <div className="mb-1.5 text-[11px] font-bold text-[#ffd166]">Pilih Tujuan Perjalanan:</div>
                      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                        {availableDestinations.map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => setModal({ ...modal, destMap: d.id })}
                            className={`cursor-pointer rounded border px-2 py-1.5 text-[11px] font-bold transition ${
                              currentDest.id === d.id
                                ? 'border-[#ffd166] bg-[#573c25] text-[#ffd166]'
                                : 'border-[#6d4933] bg-[#2a1d1b] text-[#e8d9c8] hover:border-[#a87549]'
                            }`}
                          >
                            {d.short}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap justify-between gap-2 rounded-md bg-[#1b1416] px-3 py-2 text-xs font-mono-num">
                      <span>
                        Tujuan: <strong>{currentDest.label}</strong>
                      </span>
                      <span>
                        E-Money: <strong className="text-[#ffd166]">{rp(st.finances.emoney)}</strong> | Tunai:{' '}
                        <strong>{rp(st.finances.cash)}</strong>
                      </span>
                    </div>

                    <div className="flex flex-col justify-between gap-3 rounded-lg border-2 border-[#ffd166] bg-[#322320] p-3.5">
                      <div>
                        <h4 className="m-0 text-sm font-bold text-[#ffe08a]">{activeMode.name}</h4>
                        <p className="mt-1 text-xs text-[#d6c3af]">{activeMode.note}</p>
                        <p className="mt-1.5 text-xs font-mono-num">
                          Tarif: <strong className="text-[#80ed99]">{rp(activeMode.fare)}</strong> · Tunggu {activeMode.wait}m ·
                          Durasi {activeMode.dur}m
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (activeMode.prefer === 'emoney') {
                            // Launch interactive drag-to-tap E-Money gate minigame!
                            setModal({
                              type: 'tap_emoney',
                              destId: currentDest.id,
                              destLabel: currentDest.label,
                              modeId: activeMode.id,
                              modeName: activeMode.name,
                              sprite: activeMode.sprite,
                              fare: activeMode.fare,
                              wait: activeMode.wait,
                              dur: activeMode.dur,
                              rushPenalty: activeMode.id === 'krl' && rushHour
                            });
                            return;
                          }
                          if (!payMoney(activeMode.fare, `Naik ${activeMode.name}`, activeMode.prefer)) return;
                          AUDIO.sfx('transit');
                          st.timeMin += activeMode.wait + activeMode.dur;
                          if (st.timeMin >= 1440) {
                            setModal(null);
                            advanceNextDay(false);
                            return;
                          }
                          startTransitCutscene(currentDest.id, activeMode.id, activeMode.name, activeMode.sprite);
                        }}
                        className="cursor-pointer rounded bg-[#2f7d5d] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#3b9972]"
                      >
                        {activeMode.prefer === 'cash' ? 'Pesan & Berangkat' : 'Menuju Gerbang Tap E-Money'} ({rp(activeMode.fare)})
                      </button>
                    </div>
                  </div>
                );
              })()}

            {/* INTERACTIVE DRAG-TO-TAP E-MONEY GATE */}
            {modal?.type === 'tap_emoney' && (
              <TapEmoneyGate
                modeLabel={modal.modeName}
                destLabel={modal.destLabel}
                fare={modal.fare}
                emoneyBalance={st.finances.emoney}
                cashBalance={st.finances.cash}
                bankBalance={st.finances.bank}
                onTopUp={() => {
                  if (st.finances.bank >= 50000) st.finances.bank -= 50000;
                  else if (st.finances.cash >= 50000) st.finances.cash -= 50000;
                  else {
                    toast('❌ Saldo Bank & Tunai kurang!');
                    return;
                  }
                  st.finances.emoney += 50000;
                  logTx('Top-Up E-Money Stasiun', -50000);
                  AUDIO.sfx('cash');
                  toast('💳 Saldo E-Money bertambah Rp 50.000!');
                  refreshHud();
                }}
                onTapSuccess={() => {
                  if (st.finances.emoney < modal.fare) return;
                  st.finances.emoney -= modal.fare;
                  logTx(`Tap In ${modal.modeName}`, -modal.fare);
                  AUDIO.sfx('tap');
                  st.timeMin += modal.wait + modal.dur;
                  if (modal.rushPenalty) {
                    st.player.needs.mood = Math.max(0, st.player.needs.mood - 6);
                    st.player.needs.energy = Math.max(0, st.player.needs.energy - 5);
                  }
                  if (st.timeMin >= 1440) {
                    setModal(null);
                    advanceNextDay(false);
                    return;
                  }
                  toast(`✅ Tap E-Money berhasil! Sisa saldo ${rp(st.finances.emoney)}`);
                  startTransitCutscene(modal.destId, modal.modeId, modal.modeName, modal.sprite);
                }}
                onCancel={() => setModal(null)}
              />
            )}

            {/* SHOP MODAL */}
            {modal?.type === 'shop' &&
              (() => {
                const lists: Record<string, string[]> = {
                  warung: ['nasi_uduk', 'ayam_geprek', 'indomie_telor', 'es_teh', 'air_mineral'],
                  mart: ['air_mineral', 'kopi_aren', 'matcha_latte', 'roti_bakar', 'bunga', 'sketchbook'],
                  kafe: ['kopi_aren', 'matcha_latte', 'roti_bakar', 'kue_lapis'],
                  kuliner: ['sate_taichan', 'ayam_geprek', 'kopi_aren', 'es_teh'],
                  resto: ['ramen_spesial', 'sushi_platter', 'bento_mall', 'ayam_geprek', 'matcha_parfait'],
                  mall_food: ['ramen_spesial', 'sushi_platter', 'bento_mall', 'matcha_parfait', 'boba_brown_sugar', 'matcha_latte'],
                  gorengan: ['gorengan_mix', 'risoles_mayo', 'pisang_goreng', 'es_doger', 'es_teh'],
                  puncak: ['bandrek_hangat', 'teh_hijau', 'jagung_bakar', 'indomie_telor', 'kopi_aren'],
                  pantai: ['ikan_bakar', 'es_kelapa', 'gorengan_mix', 'air_mineral'],
                  florist: ['buket_mawar', 'bunga', 'batik_syal'],
                  klinik: ['vitamin_c', 'jamu_ibu', 'teh_hijau', 'air_mineral'],
                  galeri: ['sketchbook', 'batik_syal', 'bunga', 'matcha_latte'],
                  kampung: ['nasi_kucing_kampung', 'kue_lapis', 'jamu_ibu', 'bandrek_hangat', 'es_teh']
                };
                const ids = lists[modal.shopType] || lists.warung;
                return (
                  <div className="space-y-3">
                    <div className="text-xs font-mono-num">
                      Tunai: <strong>{rp(st.finances.cash)}</strong> | Bank: <strong>{rp(st.finances.bank)}</strong>
                    </div>
                    {modal.shopType === 'mart' && (
                      <div className="flex items-center justify-between rounded-md bg-[#1c2533] p-2.5 text-xs">
                        <span>
                          💳 Saldo E-Money: <strong className="text-[#ffd166] font-mono-num">{rp(st.finances.emoney)}</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (st.finances.bank < 50000 && st.finances.cash < 50000) {
                              toast('❌ Saldo kurang!');
                              return;
                            }
                            if (st.finances.bank >= 50000) st.finances.bank -= 50000;
                            else st.finances.cash -= 50000;
                            st.finances.emoney += 50000;
                            logTx('Top-Up E-Money', -50000);
                            AUDIO.sfx('cash');
                            toast('💳 E-Money bertambah Rp 50.000!');
                            refreshHud();
                          }}
                          className="cursor-pointer rounded bg-[#2f7d5d] px-3 py-1 text-xs font-bold text-white"
                        >
                          Top-Up Rp 50.000
                        </button>
                      </div>
                    )}
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {ids.map((id) => {
                        const it = ITEMS[id];
                        return (
                          <div key={id} className="flex flex-col justify-between gap-2 rounded-lg border border-[#754e35] bg-[#322320] p-3">
                            <div>
                              <h4 className="m-0 text-sm font-bold text-[#ffe08a]">
                                {it.name} — <span className="text-[#80ed99] font-mono-num">{rp(it.price)}</span>
                              </h4>
                              <p className="mt-1 text-xs text-[#d6c3af]">{it.desc}</p>
                            </div>
                            <div className="flex gap-2">
                              {it.type !== 'gift' && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!payMoney(it.price, `Beli ${it.name}`)) return;
                                    applyConsumable(id);
                                    AUDIO.sfx('cash');
                                    toast(`😋 Menikmati ${it.name}!`);
                                    st.timeMin += 15;
                                    setModal(null);
                                  }}
                                  className="cursor-pointer rounded bg-[#2f7d5d] px-2.5 py-1.5 text-xs font-bold text-white"
                                >
                                  Beli & Santap
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  if (!payMoney(it.price, `Beli ${it.name}`)) return;
                                  st.inventory[id] = (st.inventory[id] || 0) + 1;
                                  AUDIO.sfx('cash');
                                  toast(`🎒 ${it.name} masuk ke tas!`);
                                  refreshHud();
                                }}
                                className="cursor-pointer rounded bg-[#475469] px-2.5 py-1.5 text-xs font-semibold text-white"
                              >
                                Simpan ke Tas
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

            {/* MALL SHOP (HP, BAJU, FURNITUR, RESTO, KENDARAAN/PROPERTI) */}
            {modal?.type === 'mall_shop' &&
              (() => {
                const activeCat = modal.cat === 'lifestyle' ? 'hp' : modal.cat;
                const tabs: { id: 'hp' | 'outfit' | 'furniture' | 'resto' | 'assets'; label: string }[] = [
                  { id: 'hp', label: 'HP & Gadget' },
                  { id: 'outfit', label: 'Baju & Gaya' },
                  { id: 'furniture', label: 'Furnitur' },
                  { id: 'resto', label: 'Resto Mall' },
                  { id: 'assets', label: 'Kendaraan & Properti' }
                ];
                const assetsForTab =
                  activeCat === 'hp'
                    ? MALL_ASSETS.filter((a) => a.category === 'hp')
                    : activeCat === 'outfit'
                    ? MALL_ASSETS.filter((a) => a.category === 'outfit')
                    : activeCat === 'furniture'
                    ? MALL_ASSETS.filter((a) => a.category === 'furniture')
                    : activeCat === 'assets'
                    ? MALL_ASSETS.filter((a) => a.category === 'vehicle' || a.category === 'property')
                    : [];
                const restoIds = [
                  'ramen_spesial',
                  'sushi_platter',
                  'bento_mall',
                  'matcha_parfait',
                  'boba_brown_sugar',
                  'matcha_latte'
                ] as const;
                const currentPhoneTier = st.flags.phoneTier || 'retak';
                const phoneTierRank: Record<string, number> = { retak: 0, standar: 1, flagship: 2 };

                return (
                  <div className="space-y-3">
                    {/* Category Tabs */}
                    <div className="flex flex-wrap gap-1.5 border-b border-[#5b4133] pb-2.5">
                      {tabs.map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setModal({ type: 'mall_shop', cat: tab.id })}
                          className={`cursor-pointer rounded px-2.5 py-1.5 text-[11px] font-bold transition ${
                            activeCat === tab.id
                              ? 'bg-[#b57b3d] text-[#fff8e7] shadow-sm'
                              : 'border border-[#5c4334] bg-[#2a1f1c] text-[#d6c3af] hover:border-[#b57b3d]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-num">
                      <span>
                        Bank: <strong className="text-[#8be2ff]">{rp(st.finances.bank)}</strong> | Tunai:{' '}
                        <strong className="text-[#b7f09c]">{rp(st.finances.cash)}</strong>
                      </span>
                      {activeCat === 'hp' && (
                        <span className="text-[11px] text-[#f0cfa0]">
                          HP Aktif:{' '}
                          <strong>
                            {currentPhoneTier === 'flagship'
                              ? 'NusaPhone Pro Titanium'
                              : currentPhoneTier === 'standar'
                              ? 'HP Android Mulus'
                              : 'HP Layar Retak (Merintis)'}
                          </strong>
                        </span>
                      )}
                    </div>

                    {/* Resto Mall Tab */}
                    {activeCat === 'resto' ? (
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {restoIds.map((rid) => {
                          const it = ITEMS[rid];
                          return (
                            <div
                              key={rid}
                              className="flex flex-col justify-between gap-2 rounded-md border border-[#6e4c36] bg-[#2d211d] p-3"
                            >
                              <div>
                                <h4 className="m-0 text-sm font-bold text-[#f6d99a]">{it.name}</h4>
                                <p className="mt-1 text-xs text-[#d6c3af]">{it.desc}</p>
                                <p className="mt-1 text-xs font-bold text-[#80ed99] font-mono-num">{rp(it.price)}</p>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!payMoney(it.price, `Resto Mall: ${it.name}`)) return;
                                    applyConsumable(rid);
                                    st.timeMin += 20;
                                    AUDIO.sfx('cash');
                                    toast(`🍜 Menikmati ${it.name} di Resto Mall!`);
                                    refreshHud();
                                  }}
                                  className="cursor-pointer rounded bg-[#2f7d5d] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#3b9972]"
                                >
                                  Makan di Tempat
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!payMoney(it.price, `Bungkus ${it.name}`)) return;
                                    st.inventory[rid] = (st.inventory[rid] || 0) + 1;
                                    AUDIO.sfx('cash');
                                    toast(`🎒 ${it.name} masuk ke tas!`);
                                    refreshHud();
                                  }}
                                  className="cursor-pointer rounded bg-[#475469] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#576780]"
                                >
                                  Bungkus
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {assetsForTab.map((a) => {
                          const owned =
                            a.type === 'phone' && a.phoneTierVal
                              ? phoneTierRank[currentPhoneTier] >= phoneTierRank[a.phoneTierVal]
                              : st.ownedAssets.includes(a.id);
                          return (
                            <div
                              key={a.id}
                              className="flex flex-col justify-between gap-2 rounded-md border border-[#6e4c36] bg-[#2d211d] p-3"
                            >
                              <div>
                                <h4 className="m-0 text-sm font-bold text-[#f6d99a]">{a.name}</h4>
                                <p className="mt-1 text-xs text-[#d6c3af]">{a.desc}</p>
                                <p className="mt-1 text-xs font-bold text-[#ffd166] font-mono-num">{rp(a.price)}</p>
                              </div>
                              <button
                                type="button"
                                disabled={owned}
                                onClick={() => {
                                  if (!payMoney(a.price, `Beli ${a.name}`, 'bank')) return;
                                  if (!st.ownedAssets.includes(a.id)) st.ownedAssets.push(a.id);
                                  if (a.type === 'outfit' && a.outfitVal) changeOutfit(a.outfitVal);
                                  if (a.type === 'phone' && a.phoneTierVal) {
                                    st.flags.phoneTier = a.phoneTierVal;
                                  }
                                  if (a.id === 'rumah_cluster' || a.id === 'rumah') {
                                    st.flags.homeMapId = 'rumah_pribadi';
                                  }
                                  if (a.category === 'furniture') {
                                    st.player.needs.mood = Math.min(100, st.player.needs.mood + 14);
                                  }
                                  AUDIO.sfx('cash');
                                  toast(
                                    a.type === 'phone'
                                      ? `📱 Selamat! Ponsel kamu sekarang ${a.name}!`
                                      : `🎉 Selamat! Kamu sekarang memiliki ${a.name}!`
                                  );
                                  addSocialPost(`${st.player.name} baru saja membeli ${a.name}! Kerja keras membuahkan hasil 💪`);
                                  gainXp(25);
                                  checkStoryProgress();
                                  refreshHud();
                                }}
                                className="cursor-pointer rounded bg-[#2f7d5d] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#3b9972] disabled:cursor-not-allowed disabled:bg-[#3d3835] disabled:text-[#9c928c]"
                              >
                                {owned ? '✓ Sudah Dimiliki' : 'Beli Sekarang'}
                              </button>
                            </div>
                          );
                        })}

                        {activeCat === 'outfit' &&
                          (['sketchbook', 'keycap', 'bunga'] as const).map((gid) => {
                            const g = ITEMS[gid];
                            return (
                              <div
                                key={gid}
                                className="flex flex-col justify-between gap-2 rounded-md border border-[#6e4c36] bg-[#2d211d] p-3"
                              >
                                <div>
                                  <h4 className="m-0 text-sm font-bold text-[#f6d99a]">{g.name}</h4>
                                  <p className="mt-1 text-xs text-[#d6c3af]">{g.desc}</p>
                                  <p className="mt-1 text-xs font-bold text-[#ffd166] font-mono-num">{rp(g.price)}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!payMoney(g.price, `Beli ${g.name}`)) return;
                                    st.inventory[gid] = (st.inventory[gid] || 0) + 1;
                                    AUDIO.sfx('cash');
                                    toast(`🎒 ${g.name} masuk ke tas!`);
                                    refreshHud();
                                  }}
                                  className="cursor-pointer rounded bg-[#475469] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#576780]"
                                >
                                  Beli Kado ke Tas
                                </button>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                );
              })()}

            {/* PROPERTY SHOP MODAL (PERUMAHAN HARMONI TEBET) */}
            {modal?.type === 'property_shop' &&
              (() => {
                const houses = MALL_ASSETS.filter((a) => a.id === 'rumah_cluster' || a.id === 'rumah');
                const ownsHouse = st.ownedAssets.includes('rumah_cluster') || st.ownedAssets.includes('rumah');
                return (
                  <div className="space-y-3 text-xs">
                    <div className="rounded-lg border border-[#4ecdc4]/40 bg-[#142229] p-3 text-[#d6f5f2]">
                      <div className="font-bold text-[#8be8fa]">🏡 Keuntungan Memiliki Rumah Pribadi di Perumahan Harmoni:</div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[11px]">
                        <li>Bebas tagihan sewa Kos Rp 650.000 selamanya!</li>
                        <li>Pintu Rumah Pribadi di sisi timur Perumahan Harmoni Tebet langsung terbuka untuk dimasuki.</li>
                        <li>Dapur pribadi gratis untuk masak kenyang 100% & tidur pulih 100% Energi!</li>
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono-num">
                      <span>
                        Saldo Bank: <strong className="text-[#72b6f5]">{rp(st.finances.bank)}</strong> | Tunai:{' '}
                        <strong className="text-[#80ed99]">{rp(st.finances.cash)}</strong>
                      </span>
                      {ownsHouse && (
                        <button
                          type="button"
                          onClick={() => {
                            st.flags.homeMapId = st.flags.homeMapId === 'rumah_pribadi' ? 'kamar_kos' : 'rumah_pribadi';
                            AUDIO.sfx('click');
                            toast(
                              st.flags.homeMapId === 'rumah_pribadi'
                                ? '🏡 Rumah Pribadi Harmoni dijadikan tempat tinggal utama!'
                                : '🏠 Kamar Kos Mawar dijadikan tempat tinggal utama.'
                            );
                            refreshHud();
                          }}
                          className="cursor-pointer rounded bg-[#366b96] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#4484b8]"
                        >
                          Tempat Bangun Pagi: {st.flags.homeMapId === 'rumah_pribadi' ? 'Rumah Pribadi' : 'Kamar Kos'}
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {houses.map((a) => {
                        const owned = st.ownedAssets.includes(a.id);
                        return (
                          <div key={a.id} className="flex flex-col justify-between gap-2 rounded-lg border border-[#754e35] bg-[#322320] p-3">
                            <div>
                              <h4 className="m-0 text-sm font-bold text-[#ffe08a]">{a.name}</h4>
                              <p className="mt-1 text-xs text-[#d6c3af]">{a.desc}</p>
                              <p className="mt-1 text-xs font-bold text-[#ffd166] font-mono-num">{rp(a.price)}</p>
                            </div>
                            <button
                              type="button"
                              disabled={owned}
                              onClick={() => {
                                if (!payMoney(a.price, `Beli ${a.name}`, 'bank')) return;
                                st.ownedAssets.push(a.id);
                                st.flags.homeMapId = 'rumah_pribadi';
                                if (st.relations.reina) st.relations.reina.pts += 12;
                                AUDIO.sfx('cash');
                                toast(`🏡 Selamat! Kunci ${a.name} resmi menjadi milikmu!`);
                                addSocialPost(`Resmi punya rumah sendiri di Perumahan Harmoni Tebet! Bebas biaya kos 🏡🎉`);
                                gainXp(45);
                                checkStoryProgress();
                                refreshHud();
                              }}
                              className="cursor-pointer rounded bg-[#2f7d5d] px-3 py-1.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:bg-[#444] disabled:text-[#999]"
                            >
                              {owned ? '✓ Sudah Dimiliki' : 'Beli & Pindah Rumah'}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

            {/* ATM MODAL */}
            {modal?.type === 'atm' && (
              <div className="space-y-3 text-xs">
                <div className="flex flex-wrap justify-between gap-2 rounded-lg bg-[#1c2533] p-3 font-mono-num">
                  <span>Tunai: <strong className="text-[#80ed99]">{rp(st.finances.cash)}</strong></span>
                  <span>Bank M-Cuan: <strong className="text-[#72b6f5]">{rp(st.finances.bank)}</strong></span>
                  <span>E-Money: <strong className="text-[#ffd166]">{rp(st.finances.emoney)}</strong></span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (st.finances.bank < 100000) {
                        toast('❌ Saldo bank kurang dari Rp 100.000!');
                        return;
                      }
                      st.finances.bank -= 100000;
                      st.finances.cash += 100000;
                      logTx('Tarik Tunai ATM', 0);
                      AUDIO.sfx('cash');
                      toast('💵 Tarik tunai Rp 100.000 berhasil!');
                      refreshHud();
                    }}
                    className="cursor-pointer rounded bg-[#2f7d5d] px-3 py-2 font-bold text-white hover:bg-[#3b9972]"
                  >
                    💵 Tarik Rp 100.000
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (st.finances.cash < 100000) {
                        toast('❌ Uang tunai kurang dari Rp 100.000!');
                        return;
                      }
                      st.finances.cash -= 100000;
                      st.finances.bank += 100000;
                      logTx('Setor Tunai ATM', 0);
                      AUDIO.sfx('cash');
                      toast('🏦 Setor tunai Rp 100.000 berhasil!');
                      refreshHud();
                    }}
                    className="cursor-pointer rounded bg-[#366b96] px-3 py-2 font-bold text-white hover:bg-[#4484b8]"
                  >
                    🏦 Setor Rp 100.000
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (st.finances.bank < 50000) {
                        toast('❌ Saldo bank kurang dari Rp 50.000!');
                        return;
                      }
                      st.finances.bank -= 50000;
                      st.finances.emoney += 50000;
                      logTx('Top-Up E-Money ATM', -50000);
                      AUDIO.sfx('cash');
                      toast('💳 Top-Up E-Money Rp 50.000 berhasil!');
                      refreshHud();
                    }}
                    className="cursor-pointer rounded bg-[#9a6b24] px-3 py-2 font-bold text-white hover:bg-[#b8802b]"
                  >
                    💳 Top-Up E-Money 50rb
                  </button>
                </div>
              </div>
            )}

            {/* BAG MODAL */}
            {modal?.type === 'bag' &&
              (() => {
                const keys = Object.keys(st.inventory).filter((k) => st.inventory[k] > 0 && ITEMS[k]);
                if (keys.length === 0) {
                  return <p className="text-sm text-[#d6c3af]">Tas kamu masih kosong. Belanja makanan, kado, atau memancing di pantai!</p>;
                }
                const seafoodIds = new Set(['ikan_kakap', 'ikan_kerapu', 'kepiting_emas']);
                return (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {keys.map((k) => {
                      const it = ITEMS[k];
                      const isSeafood = seafoodIds.has(k);
                      return (
                        <div key={k} className="flex flex-col justify-between gap-2 rounded-lg border border-[#754e35] bg-[#322320] p-3">
                          <div>
                            <h4 className="m-0 text-sm font-bold text-[#ffe08a]">
                              {it.name} (x{st.inventory[k]})
                            </h4>
                            <p className="mt-1 text-xs text-[#d6c3af]">{it.desc}</p>
                          </div>
                          {it.type !== 'gift' ? (
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  st.inventory[k]--;
                                  applyConsumable(k);
                                  AUDIO.sfx('click');
                                  toast(`😋 Menggunakan ${it.name}`);
                                  refreshHud();
                                }}
                                className="cursor-pointer rounded bg-[#2f7d5d] px-3 py-1.5 text-xs font-bold text-white"
                              >
                                {isSeafood ? '🍳 Masak & Santap' : 'Konsumsi'}
                              </button>
                              {isSeafood && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    st.inventory[k]--;
                                    st.finances.cash += it.price;
                                    logTx(`Jual ${it.name}`, it.price);
                                    AUDIO.sfx('cash');
                                    toast(`💰 Terjual +${rp(it.price)}!`);
                                    refreshHud();
                                  }}
                                  className="cursor-pointer rounded bg-[#9a6b24] px-3 py-1.5 text-xs font-bold text-white"
                                >
                                  💰 Jual (+{rp(it.price)})
                                </button>
                              )}
                            </div>
                          ) : (
                            <span className="text-[11px] text-[#ffd166]">
                              Berikan langsung saat bicara dengan NPC!
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })()}

            {/* SLEEP MODAL */}
            {modal?.type === 'sleep' && (
              <div className="space-y-3 text-sm">
                <p>Tidur sekarang akan memulihkan energi & mengakhiri hari ini menuju besok pagi (06:30).</p>
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const inOwnHouse = st.mapId === 'rumah_pribadi';
                      const inOwnApt = st.mapId === 'apartemen';
                      if (inOwnHouse) st.flags.homeMapId = 'rumah_pribadi';
                      setModal(null);
                      const luxury = inOwnHouse || inOwnApt;
                      const furnCount = ['furnitur_kos', 'furn_meja', 'furn_sofa', 'furn_lampu', 'furn_monstera', 'furn_tv'].filter((fid) =>
                        st.ownedAssets.includes(fid)
                      ).length;
                      const bonus = luxury || furnCount >= 2 || st.ownedAssets.includes('furnitur_kos') ? 100 : 88;
                      st.player.needs.energy = bonus;
                      st.player.needs.health = Math.min(100, st.player.needs.health + (luxury ? 25 : 15 + Math.min(10, furnCount * 2)));
                      st.player.needs.mood = Math.min(
                        100,
                        st.player.needs.mood + (luxury ? 28 : 10 + Math.min(24, furnCount * 5))
                      );
                      AUDIO.sfx('door');
                      advanceNextDay(false);
                      toast(
                        inOwnHouse
                          ? '🏡 Selamat pagi di Rumah Pribadi Harmoni! Energi 100%.'
                          : inOwnApt
                          ? '🏢 Selamat pagi dari Suite Apartemen Asri! Energi 100%.'
                          : furnCount > 0
                          ? `☀️ Kamar makin nyaman (${furnCount} furnitur)! Energi ${bonus}%.`
                          : '☀️ Pagi yang baru di Jakarta! Progres tersimpan.'
                      );
                    }}
                    className="cursor-pointer rounded bg-[#2f7d5d] px-4 py-2 text-xs font-bold text-white"
                  >
                    💤 Tidur Hingga Pagi
                  </button>
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="cursor-pointer rounded bg-[#475469] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}

            {/* WARDROBE & HAIR SALON MODAL */}
            {modal?.type === 'wardrobe' && (() => {
              const currentHair = st.player.spec.portrait?.hairStyle || (st.player.spec.longHair ? 'wavy' : 'short');
              const hairStyles: { id: NonNullable<PortraitTraits['hairStyle']>; label: string }[] = [
                { id: 'short', label: 'Pendek Rapi' },
                { id: 'side', label: 'Belah Samping' },
                { id: 'spiky', label: 'Spiky Urban' },
                { id: 'bob', label: 'Bob Modern' },
                { id: 'ponytail', label: 'Ponytail' },
                { id: 'wavy', label: 'Gelombang Panjang' },
                { id: 'bun', label: 'Cepol / Bun' }
              ];
              const hairColors: { hex: string; name: string }[] = [
                { hex: '#1f1a18', name: 'Hitam' },
                { hex: '#3d281f', name: 'Coklat Tua' },
                { hex: '#6e4730', name: 'Kastanye' },
                { hex: '#9e7348', name: 'Caramel' },
                { hex: '#543554', name: 'Plum Gelap' },
                { hex: '#2e4a5b', name: 'Navy Ash' },
                { hex: '#a89f97', name: 'Silver Ash' }
              ];
              const outfits: { id: OutfitId; name: string; unlocked: boolean }[] = [
                { id: 'casual_blue', name: 'Kemeja Biru Muda', unlocked: true },
                { id: 'casual_sage', name: 'Kaos & Jaket Sage', unlocked: true },
                { id: 'formal_charcoal', name: 'Setelan Smart Casual', unlocked: st.ownedAssets.includes('outfit_smart') || st.player.outfit === 'formal_charcoal' },
                { id: 'jaket_kulit', name: 'Jaket Kulit Street', unlocked: st.ownedAssets.includes('outfit_jaket') || st.player.outfit === 'jaket_kulit' },
                { id: 'batik_modern', name: 'Batik Modern Elegan', unlocked: st.ownedAssets.includes('outfit_batik') || st.player.outfit === 'batik_modern' },
                { id: 'kemeja_linen', name: 'Kemeja Linen Santai', unlocked: st.ownedAssets.includes('outfit_linen') || st.player.outfit === 'kemeja_linen' }
              ];
              return (
                <div className="space-y-4">
                  {/* Live Character Preview */}
                  <div className="flex items-center gap-3 rounded-md border border-[#6e4c36] bg-[#241b18] p-2.5">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded border border-[#b58150] bg-[#141016]">
                      <AnimePortrait name={st.player.name} spec={st.player.spec} compact />
                    </div>
                    <div className="text-xs">
                      <div className="font-bold text-[#f6d99a]">{st.player.name}</div>
                      <div className="mt-0.5 text-[11px] text-[#c9b7a3]">
                        Perubahan baju & model rambut langsung terlihat pada karaktermu di dunia game!
                      </div>
                    </div>
                  </div>

                  {/* Outfits */}
                  <div>
                    <div className="mb-1.5 text-[11px] font-bold text-[#f0cfa0]">Koleksi Baju</div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {outfits.map((o) => (
                        <div key={o.id} className="flex flex-col justify-between gap-2 rounded-md border border-[#6e4c36] bg-[#2d211d] p-2.5">
                          <div className="text-xs font-bold text-[#f6d99a]">{o.name}</div>
                          <button
                            type="button"
                            disabled={!o.unlocked}
                            onClick={() => changeOutfit(o.id)}
                            className="cursor-pointer rounded bg-[#2f7d5d] px-2.5 py-1 text-[11px] font-bold text-white disabled:cursor-not-allowed disabled:bg-[#3e3835] disabled:text-[#9c928c]"
                          >
                            {o.unlocked ? (st.player.outfit === o.id ? '✓ Dipakai' : 'Pakai') : 'Di Mall'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Hair Style */}
                  <div>
                    <div className="mb-1.5 text-[11px] font-bold text-[#f0cfa0]">Model Rambut</div>
                    <div className="flex flex-wrap gap-1.5">
                      {hairStyles.map((hs) => (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => changeHairStyle(hs.id)}
                          className={`cursor-pointer rounded px-2.5 py-1.5 text-[11px] font-bold transition ${
                            currentHair === hs.id
                              ? 'bg-[#b57b3d] text-[#fff8e7]'
                              : 'border border-[#5c4334] bg-[#2a1f1c] text-[#e6d7c3] hover:border-[#b57b3d]'
                          }`}
                        >
                          {hs.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Hair Color */}
                  <div>
                    <div className="mb-1.5 text-[11px] font-bold text-[#f0cfa0]">Warna Rambut</div>
                    <div className="flex flex-wrap gap-2">
                      {hairColors.map((hc) => (
                        <button
                          key={hc.hex}
                          type="button"
                          title={hc.name}
                          onClick={() => changeHairColor(hc.hex)}
                          className={`flex cursor-pointer items-center gap-1.5 rounded border px-2 py-1 text-[10.5px] font-semibold transition ${
                            st.player.spec.hair.toLowerCase() === hc.hex.toLowerCase()
                              ? 'border-[#ffd166] bg-[#3f2d21] text-[#ffd166]'
                              : 'border-[#5c4334] bg-[#241b18] text-[#d6c3af]'
                          }`}
                        >
                          <span
                            className="inline-block h-3.5 w-3.5 rounded-full border border-white/40"
                            style={{ backgroundColor: hc.hex }}
                          />
                          <span>{hc.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* DESK MODAL */}
            {modal?.type === 'desk' &&
              (() => {
                const hasLaptop = st.ownedAssets.includes('laptop');
                return (
                  <div className="space-y-3">
                    <p className="text-xs text-[#d6c3af]">
                      Gunakan komputer untuk kerja sampingan (freelance) atau tingkatkan keahlian kariermu.
                    </p>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <div className="flex flex-col justify-between gap-2 rounded-lg border border-[#754e35] bg-[#322320] p-3">
                        <div>
                          <h4 className="m-0 text-sm font-bold text-[#ffe08a]">📝 Kerja Sampingan</h4>
                          <p className="mt-1 text-xs text-[#d6c3af]">
                            {hasLaptop
                              ? 'Laptop Pro aktif! Proyek desain/coding (+Rp 120.000, -25 Energi)'
                              : 'Entry data ringan di PC kos (+Rp 45.000, -25 Energi)'}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={st.career.freelanceToday}
                          onClick={() => {
                            if (st.player.needs.energy < 25) {
                              toast('⚡ Terlalu lelah untuk freelance!');
                              return;
                            }
                            const pay = hasLaptop ? 120000 : 45000;
                            st.career.freelanceToday = true;
                            st.player.needs.energy -= 25;
                            st.player.needs.hunger = Math.max(0, st.player.needs.hunger - 10);
                            st.timeMin += 90;
                            st.finances.bank += pay;
                            logTx('Pendapatan Freelance', pay);
                            AUDIO.sfx('cash');
                            toast(`💻 Proyek selesai! +${rp(pay)} masuk rekening!`);
                            gainXp(18);
                            setModal(null);
                            refreshHud();
                          }}
                          className="cursor-pointer rounded bg-[#2f7d5d] px-3 py-1.5 text-xs font-bold text-white disabled:cursor-not-allowed disabled:bg-[#444] disabled:text-[#999]"
                        >
                          {st.career.freelanceToday ? 'Sudah selesai hari ini' : 'Kerjakan Proyek (90 mnt)'}
                        </button>
                      </div>

                      <div className="flex flex-col justify-between gap-2 rounded-lg border border-[#754e35] bg-[#322320] p-3">
                        <div>
                          <h4 className="m-0 text-sm font-bold text-[#ffe08a]">📚 Belajar Skill Korporat</h4>
                          <p className="mt-1 text-xs text-[#d6c3af]">
                            Tingkatkan Pengalaman Kerja (+1 Exp Kerja, -20 Energi) untuk membuka lowongan gaji tinggi!
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (st.player.needs.energy < 20) {
                              toast('⚡ Energi kurang untuk belajar!');
                              return;
                            }
                            st.player.needs.energy -= 20;
                            st.player.expWork += 1;
                            st.timeMin += 60;
                            AUDIO.sfx('click');
                            toast(`📚 Pengalaman & skill bertambah! (Total Exp Kerja: ${st.player.expWork})`);
                            gainXp(15);
                            setModal(null);
                            refreshHud();
                          }}
                          className="cursor-pointer rounded bg-[#475469] px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          Belajar Online (60 mnt)
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}

            {/* WORK MINIGAME MODAL */}
            {modal?.type === 'work_minigame' &&
              (() => {
                const submitAnswer = (ok: boolean) => {
                  if (ok) AUDIO.sfx('cash');
                  else AUDIO.sfx('warn');
                  const nextScore = modal.score + (ok ? 1 : 0);
                  const nextRound = modal.round + 1;

                  if (nextRound > modal.maxRounds) {
                    const job = modal.job;
                    st.career.workedToday = true;
                    st.career.daysWorkedThisMonth += 1;
                    st.player.expWork += 1;
                    st.player.pose = 'stand';
                    const kpiGain = 12 + nextScore * 10 + (st.player.needs.hygiene > 60 ? 5 : 0);
                    st.career.kpi += kpiGain;

                    const allowance = job.dailyAllowance + nextScore * 15000;
                    st.finances.cash += allowance;
                    logTx(`Uang Makan & Bonus (${job.title})`, allowance);

                    st.player.needs.energy = Math.max(0, st.player.needs.energy - 34);
                    st.player.needs.hunger = Math.max(0, st.player.needs.hunger - 22);
                    st.player.needs.thirst = Math.max(0, st.player.needs.thirst - 22);
                    st.player.needs.hygiene = Math.max(0, st.player.needs.hygiene - 18);
                    st.player.needs.mood = Math.max(0, st.player.needs.mood - 10);
                    st.timeMin += 240;

                    let promotedLevel: number | null = null;
                    if (st.career.kpi >= 100 && st.career.level < 3) {
                      st.career.level += 1;
                      st.career.kpi = 0;
                      promotedLevel = st.career.level;
                      pushChatMessage(
                        'rina',
                        'Bu Rina (HR)',
                        `Selamat ${st.player.name}! KPI kamu luar biasa. Kamu resmi dipromosikan ke Level ${st.career.level}!`
                      );
                    }

                    gainXp(22 + nextScore * 6);
                    checkStoryProgress();
                    setModal({
                      type: 'work_done',
                      score: nextScore,
                      allowance,
                      kpiGain,
                      daysWorked: st.career.daysWorkedThisMonth,
                      promotedLevel
                    });
                    refreshHud();
                    return;
                  }

                  setModal({
                    ...modal,
                    round: nextRound,
                    score: nextScore,
                    promptData: buildWorkPrompt(modal.job, nextRound)
                  });
                };

                const pd = modal.promptData;
                return (
                  <div className="space-y-3">
                    <div className="text-xs text-[#9be0d6] font-mono-num">
                      Posisi: <strong>{modal.job.title}</strong> · Tugas {modal.round}/{modal.maxRounds} · Skor:{' '}
                      <strong>{modal.score}</strong>
                    </div>

                    {pd.kind === 'data' && (
                      <>
                        <div className="rounded-lg border border-[#2e3752] bg-[#1c2333] p-3 text-xs">
                          <h4 className="mb-1 font-bold text-[#ffd166]">📄 Verifikasi Dokumen Keuangan</h4>
                          <p>
                            Kode Referensi: <strong>{pd.inv}</strong>
                            <br />
                            Nominal yang harus diinput:{' '}
                            <strong className="text-[#ffd166] font-mono-num">{rp(pd.amt)}</strong>
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {pd.options.map((v, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => submitAnswer(v === pd.amt)}
                              className="cursor-pointer rounded bg-[#2f7d5d] px-3 py-1.5 text-xs font-bold text-white font-mono-num"
                            >
                              {rp(v)}
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {pd.kind === 'email' && (
                      <>
                        <div className="rounded-lg border border-[#2e3752] bg-[#1c2333] p-3 text-xs">
                          <h4 className="mb-1 font-bold text-[#ffd166]">📧 Inbox Masuk</h4>
                          <p>{pd.question}</p>
                        </div>
                        <div className="flex flex-col gap-2">
                          {pd.options.map((o, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => submitAnswer(o.ok)}
                              className="cursor-pointer rounded border border-[#c78b52] bg-[#4e3224] px-3 py-2 text-left text-xs font-semibold text-[#fff5e1] hover:bg-[#6b4431]"
                            >
                              {o.text}
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {pd.kind === 'pattern' && (
                      <>
                        <div className="rounded-lg border border-[#2e3752] bg-[#1c2333] p-3 text-xs">
                          <h4 className="mb-1 font-bold text-[#ffd166]">💻 Susun Komponen / Logika</h4>
                          <p>
                            Target Urutan: <strong className="text-[#ffd166]">{pd.targetStr}</strong>
                          </p>
                        </div>
                        <div className="flex flex-col gap-2">
                          {pd.options.map((o, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => submitAnswer(o.ok)}
                              className="cursor-pointer rounded border border-[#c78b52] bg-[#4e3224] px-3 py-2 text-left text-xs font-semibold text-[#fff5e1] hover:bg-[#6b4431]"
                            >
                              {o.text}
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                );
              })()}

            {/* WORK DONE SUMMARY */}
            {modal?.type === 'work_done' && (
              <div className="space-y-2 text-sm">
                <p>
                  Tugas selesai dengan akurasi <strong>{modal.score}/3</strong>!
                </p>
                <p>
                  💵 Uang Makan & Bonus Langsung:{' '}
                  <strong className="text-[#80ed99] font-mono-num">+{rp(modal.allowance)}</strong>
                </p>
                <p>
                  📈 KPI Kantor: <strong>+{modal.kpiGain}</strong> (Total: {st.career.kpi}/100)
                </p>
                <p>
                  📅 Hari kerja bulan ini: <strong>{modal.daysWorked} hari</strong> (Gaji pokok cair tgl 25!)
                </p>
                {modal.promotedLevel && (
                  <p className="font-bold text-[#80ed99]">
                    🌟 PROMOSI! Kamu naik menjadi Level {modal.promotedLevel} (+20% Gaji Bulanan)!
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="mt-2 cursor-pointer rounded bg-[#2f7d5d] px-4 py-1.5 text-xs font-bold text-white"
                >
                  Tutup
                </button>
              </div>
            )}

            {/* GIFT MODAL */}
            {modal?.type === 'gift' &&
              (() => {
                const npc = NPCS.find((n) => n.id === modal.npcId);
                if (!npc) return null;
                const giftable = Object.keys(st.inventory).filter((k) => st.inventory[k] > 0);
                return (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {giftable.map((k) => (
                      <div key={k} className="flex flex-col justify-between gap-2 rounded-lg border border-[#754e35] bg-[#322320] p-3">
                        <h4 className="m-0 text-sm font-bold text-[#ffe08a]">
                          {ITEMS[k].name} (x{st.inventory[k]})
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            const rel = st.relations[npc.id];
                            st.inventory[k]--;
                            rel.giftedToday = true;
                            const bdayMult =
                              npc.birthday && npc.birthday.day === st.day && npc.birthday.month === st.month ? 2 : 1;
                            let pts = 8;
                            let react = `Terima kasih banyak, ${st.player.name}! Aku menghargainya.`;
                            if (npc.likes.includes(k)) {
                              pts = 18 * bdayMult;
                              react = `Wah!! ${ITEMS[k].name} favoritku! Kamu perhatian banget sih, makasih!! ❤️`;
                            } else if (npc.dislikes?.includes(k)) {
                              pts = -4;
                              react = 'Oh... makasih ya, tapi sebenarnya aku kurang cocok sama ini.';
                            }
                            rel.pts = Math.max(0, rel.pts + pts);
                            st.player.needs.mood = Math.min(100, st.player.needs.mood + 12);
                            AUDIO.sfx('cash');
                            gainXp(14);
                            checkStoryProgress();
                            setModal(null);
                            setDialog({
                              npcId: npc.id,
                              name: npc.name,
                              meta: `${getRelStage(rel.pts, rel.isPartner)} (${rel.pts})`,
                              spec: npc.spec,
                              portraitUrl: npc.portraitUrl,
                              accentColor: npc.accentColor,
                              text: react,
                              choices: [{ text: 'Sama-sama!', onSelect: () => setDialog(null) }]
                            });
                            refreshHud();
                          }}
                          className="cursor-pointer rounded bg-[#2f7d5d] px-3 py-1.5 text-xs font-bold text-white"
                        >
                          Berikan
                        </button>
                      </div>
                    ))}
                  </div>
                );
              })()}

            {/* STATUS MODAL */}
            {modal?.type === 'status' &&
              (() => {
                const job = st.career.jobId ? JOBS.find((j) => j.id === st.career.jobId) : null;
                const activeCh =
                  STORY_CHAPTERS.find((c) => c.chapter === st.story.chapter) ||
                  STORY_CHAPTERS[STORY_CHAPTERS.length - 1];
                const xpPct = Math.min(100, Math.round((st.player.xp / Math.max(1, st.player.xpNext)) * 100));
                return (
                  <div className="space-y-3">
                    <div className="rounded-lg border border-[#8c5a3c] bg-[#2a1d1b] p-3 text-xs space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="m-0 text-sm font-bold text-[#ffd166]">
                          🌟 {st.player.name} — Level {st.player.level}
                        </h4>
                        <span className="font-mono-num text-[#ffe08a]">
                          XP {st.player.xp} / {st.player.xpNext}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded bg-[#140e12] border border-[#594132]">
                        <div className="h-full bg-[#ffd166]" style={{ width: `${xpPct}%` }} />
                      </div>
                      <div className="border-t border-white/10 pt-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-bold text-[#9be0d6]">📖 {activeCh.title}</div>
                          <button
                            type="button"
                            onClick={() => setModal({ type: 'story' })}
                            className="cursor-pointer rounded bg-[#4e3627] px-2 py-0.5 text-[10.5px] font-bold text-[#ffd166] hover:bg-[#664633]"
                          >
                            Lihat 7 Bab ▶
                          </button>
                        </div>
                        <p className="mt-0.5 text-[#dfd0be]">{activeCh.summary}</p>
                        <p className="mt-1 text-[#ffd166]">
                          Target: <strong>{activeCh.goalHint}</strong> (Hadiah: {rp(activeCh.rewardCash)} + {activeCh.rewardXp} XP)
                        </p>
                      </div>
                    </div>

                    <div className="rounded-lg border border-[#8c5a3c] bg-[#2f211e] p-3 text-xs space-y-1.5">
                      <h4 className="m-0 text-sm font-bold text-[#ffd166]">
                        💼 Status Karier
                      </h4>
                      <p>
                        {job ? (
                          <>
                            <strong>{job.title}</strong> di {job.company} (Level {st.career.level})
                            <br />
                            Gaji Pokok: {rp(job.salary * (1 + (st.career.level - 1) * 0.2))}/bln · KPI:{' '}
                            {st.career.kpi}/100
                          </>
                        ) : (
                          'Belum Bekerja (Cari lewat KerjaKuy di Ponsel!)'
                        )}
                      </p>
                      <p>
                        Pengalaman Kerja: <strong>{st.player.expWork}</strong> · Aset:{' '}
                        <strong>{st.ownedAssets.length ? st.ownedAssets.join(', ') : 'Belum ada'}</strong>
                      </p>
                      {job && (
                        <button
                          type="button"
                          onClick={() => {
                            st.career.jobId = null;
                            st.career.kpi = 0;
                            toast('📝 Kamu resmi resign. Siap melamar tantangan baru!');
                            setModal(null);
                            refreshHud();
                          }}
                          className="mt-1 cursor-pointer rounded border border-[#df6767] bg-[#8f3030] px-3 py-1.5 text-xs font-bold text-white"
                        >
                          Mengundurkan Diri (Resign)
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-[#ffd166]">❤️ Hubungan Sosial, Keluarga & Love Interest</h4>
                      <span className="rounded bg-[#2b1f1c] px-2 py-0.5 text-[11px] font-semibold text-[#ffe08a]">
                        Warga Disapa: {(st.flags.metCitizens || []).length}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {NPCS.map((n) => {
                        const r = st.relations[n.id];
                        const pct = Math.max(0, Math.min(100, r.pts));
                        return (
                          <div
                            key={n.id}
                            className={`flex items-center gap-2.5 rounded-lg border p-2.5 text-xs ${
                              r.isPartner
                                ? 'border-[#f06595] bg-[#361d2b]'
                                : 'border-[#754e35] bg-[#322320]'
                            }`}
                          >
                            {n.portraitUrl ? (
                              <img
                                src={n.portraitUrl}
                                alt={n.name}
                                className="h-11 w-11 shrink-0 rounded-lg border border-[#a8754d] object-cover object-top"
                              />
                            ) : (
                              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#a8754d]">
                                <AnimePortrait name={n.name} accent={n.accentColor} spec={n.spec} compact />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="truncate font-bold text-[#ffe08a]">
                                {n.name} {r.isPartner ? '💑' : n.romanceable ? '💕' : '🏡'}
                              </div>
                              <div className="truncate text-[11px] text-[#9be0d6]">
                                {n.role} · Umur {n.age} thn
                              </div>
                              <div className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-[#d6c3af]">
                                {n.bio}
                              </div>
                              <div className="mt-1 flex items-center justify-between text-[11px] font-bold text-[#ffd166]">
                                <span>{getRelStage(r.pts, r.isPartner)}</span>
                                <span>{r.pts}/100</span>
                              </div>
                              <div className="mt-1 h-1.5 overflow-hidden rounded bg-[#1b1210]">
                                <div
                                  className="h-full rounded bg-gradient-to-r from-[#ff7aa2] to-[#ffd166]"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}

            {/* PAUSE & AUDIO MODAL */}
            {modal?.type === 'pause' && (
              <div className="space-y-3 text-xs">
                <div className="rounded-lg border border-[#754e35] bg-[#322320] p-3 space-y-2">
                  <h4 className="m-0 text-sm font-bold text-[#ffe08a]">🔊 Pengaturan Audio</h4>
                  <label className="flex items-center justify-between gap-3">
                    <span>Volume Musik BGM</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={audioUi.bgm}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        AUDIO.setVolumes(v, audioUi.sfx, audioUi.muted);
                        setAudioUi({ ...audioUi, bgm: v });
                      }}
                    />
                  </label>
                  <label className="flex items-center justify-between gap-3">
                    <span>Volume Efek SFX</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={audioUi.sfx}
                      onChange={(e) => {
                        const v = parseFloat(e.target.value);
                        AUDIO.setVolumes(audioUi.bgm, v, audioUi.muted);
                        setAudioUi({ ...audioUi, sfx: v });
                      }}
                    />
                  </label>
                  <label className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      checked={audioUi.muted}
                      onChange={(e) => {
                        const m = e.target.checked;
                        AUDIO.setVolumes(audioUi.bgm, audioUi.sfx, m);
                        setAudioUi({ ...audioUi, muted: m });
                      }}
                    />
                    <span>Matikan Semua Suara (Mute)</span>
                  </label>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      saveGameToStorage(st);
                      setHasSave(true);
                      toast('💾 Game berhasil disimpan!');
                      setModal(null);
                    }}
                    className="cursor-pointer rounded bg-[#2f7d5d] px-3 py-2 text-xs font-bold text-white"
                  >
                    💾 Simpan Game
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const loaded = loadGameFromStorage();
                      if (!loaded) {
                        toast('❌ Belum ada save data.');
                        return;
                      }
                      stateRef.current = loaded;
                      AUDIO.updateRainAudio();
                      toast('📂 Save terakhir dimuat!');
                      setModal(null);
                      refreshHud();
                    }}
                    className="cursor-pointer rounded bg-[#475469] px-3 py-2 text-xs font-semibold text-white"
                  >
                    📂 Muat Save Terakhir
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      runningRef.current = false;
                      setModal(null);
                      setDialog(null);
                      setPhoneOpen(false);
                      setStarted(false);
                    }}
                    className="cursor-pointer rounded border border-[#df6767] bg-[#8f3030] px-3 py-2 text-xs font-bold text-white"
                  >
                    🏠 Kembali ke Layar Awal
                  </button>
                </div>
              </div>
            )}
          </ModalOverlay>

          {/* SMARTPHONE OVERLAY */}
          <SmartphoneOverlay
            open={phoneOpen}
            state={st}
            phoneTier={st.flags.phoneTier || 'retak'}
            onClose={() => setPhoneOpen(false)}
            onLikePost={(postId) => {
              const post = st.phone.socialPosts.find((p) => p.id === postId);
              if (!post) return;
              post.liked = !post.liked;
              post.likes += post.liked ? 1 : -1;
              AUDIO.sfx('click');
              refreshHud();
            }}
            onPublishPost={(text) => {
              if (st.phone.postedToday) return;
              st.phone.postedToday = true;
              addSocialPost(text);
              st.player.needs.mood = Math.min(100, st.player.needs.mood + 10);
              AUDIO.sfx('phone');
              toast('📸 Update diposting ke KicauGram! (+10 Mood)');
              refreshHud();
            }}
            onApplyJob={(jobId) => {
              const job = JOBS.find((j) => j.id === jobId);
              if (!job) return;
              st.career.applications.push({
                jobId,
                status: 'pending',
                appliedDay: st.day,
                appliedMin: Math.floor(st.timeMin)
              });
              AUDIO.sfx('phone');
              toast(`📩 Lamaran untuk ${job.title} terkirim! Tunggu kabar dari Bu Rina (HR).`);
              gainXp(10);
              checkStoryProgress();
              refreshHud();
            }}
            onChooseChat={(contactId, playerText, npcReply, ptsGain, moodGain) => {
              if (!st.phone.chats[contactId]) st.phone.chats[contactId] = [];
              st.phone.chats[contactId].push({
                from: st.player.name,
                text: playerText,
                isPlayer: true,
                time: formatClock(st.timeMin)
              });
              AUDIO.sfx('click');

              window.setTimeout(() => {
                if (!stateRef.current) return;
                stateRef.current.phone.chats[contactId].push({
                  from: NPCS.find((n) => n.id === contactId)?.name || contactId,
                  text: npcReply,
                  time: formatClock(stateRef.current.timeMin)
                });
                if (stateRef.current.relations[contactId]) {
                  stateRef.current.relations[contactId].pts += ptsGain;
                }
                stateRef.current.player.needs.mood = Math.min(100, stateRef.current.player.needs.mood + moodGain);
                AUDIO.sfx('phone');
                checkStoryProgress();
                refreshHud();
              }, 420);
              refreshHud();
            }}
            onBankAction={(action) => {
              if (action === 'withdraw') {
                if (st.finances.bank < 100000) {
                  toast('❌ Saldo bank kurang dari Rp 100.000!');
                  return;
                }
                st.finances.bank -= 100000;
                st.finances.cash += 100000;
                logTx('Tarik Tunai ATM', 0);
                toast('💵 Tarik tunai Rp 100.000 berhasil!');
              } else if (action === 'deposit') {
                if (st.finances.cash < 100000) {
                  toast('❌ Uang tunai kurang dari Rp 100.000!');
                  return;
                }
                st.finances.cash -= 100000;
                st.finances.bank += 100000;
                logTx('Setor Tunai ke Bank', 0);
                toast('🏦 Setor tunai Rp 100.000 berhasil!');
              } else if (action === 'topup') {
                if (st.finances.bank < 50000) {
                  toast('❌ Saldo bank kurang dari Rp 50.000!');
                  return;
                }
                st.finances.bank -= 50000;
                st.finances.emoney += 50000;
                logTx('Top-Up E-Money via M-Cuan', -50000);
                toast('💳 E-Money bertambah Rp 50.000!');
              }
              AUDIO.sfx('cash');
              refreshHud();
            }}
            onOrderOjolRide={(destMap, fare) => {
              if (!payMoney(fare, 'Naik OjolGo')) return;
              AUDIO.sfx('transit');
              st.timeMin += 15;
              if (st.timeMin >= 1440) {
                setPhoneOpen(false);
                advanceNextDay(false);
                return;
              }
              startTransitCutscene(destMap, 'ojol', 'OjolGo', 'ojol');
            }}
            onOrderOjolFood={(itemId, totalCost) => {
              if (!payMoney(totalCost, `OjolFood: ${ITEMS[itemId].name}`)) return;
              st.inventory[itemId] = (st.inventory[itemId] || 0) + 1;
              AUDIO.sfx('cash');
              toast(`🛵 ${ITEMS[itemId].name} diantar ke tas kamu!`);
              refreshHud();
            }}
            onToggleFollowPartner={toggleFollowPartner}
          />
        </>
      )}
    </div>
  );
}
