import React, { useEffect, useRef, useState } from 'react';
import { MAP_GUIDE_LOCATIONS, NPCS } from '../game/data';
import { MAPS } from '../game/maps';
import { GameState } from '../game/types';

interface WorldMapPanelProps {
  state: GameState;
  currentRegion: string;
  spotNames: Record<string, string>;
}

const REGION_TABS: { id: string; label: string; short: string }[] = [
  { id: 'distrik_kos', label: 'Tebet (Kos)', short: 'Tebet' },
  { id: 'pusat_kota', label: 'Sudirman (Kota)', short: 'Sudirman' },
  { id: 'kampung_halaman', label: 'Kampung Halaman', short: 'Kampung' },
  { id: 'puncak_gunung', label: 'Puncak Pinus', short: 'Puncak' },
  { id: 'pantai_senja', label: 'Pantai Senja', short: 'Pantai' }
];

export function resolveMapRegion(mapId: string): string {
  switch (mapId) {
    case 'kamar_kos':
    case 'warung':
    case 'minimarket':
    case 'kafe':
    case 'klinik':
    case 'toko_bunga':
    case 'kantor_properti':
    case 'rumah_pribadi':
    case 'apartemen':
    case 'gym':
    case 'perpustakaan':
    case 'toko_buku':
      return 'distrik_kos';
    case 'kantor':
    case 'kantor_kreatif':
    case 'kantor_fintech':
    case 'kantor_technova':
    case 'coworking_kota':
    case 'mall':
    case 'galeri':
    case 'resto_technova':
    case 'bank_pusat':
    case 'bioskop':
    case 'hotel_sudirman':
      return 'pusat_kota';
    case 'rumah_keluarga':
    case 'balai_desa':
    case 'pasar_desa':
    case 'kopi_desa':
    case 'sekolah_desa':
      return 'kampung_halaman';
    case 'villa_kabut':
    case 'kedai_teh':
    case 'pos_pendakian':
    case 'pasar_puncak':
      return 'puncak_gunung';
    case 'warung_pantai':
    case 'club_pantai':
    case 'pasar_pantai':
    case 'kafe_pantai':
    case 'resort_pantai':
      return 'pantai_senja';
    default:
      return mapId;
  }
}

const INTERIOR_PARENT_BUILDING: Record<string, string> = {
  kamar_kos: 'kos',
  warung: 'warung',
  minimarket: 'mart',
  klinik: 'klinik',
  toko_bunga: 'toko_bunga',
  kafe: 'kafe',
  kantor_properti: 'kantor_properti',
  rumah_pribadi: 'rumah_pribadi',
  apartemen: 'apartemen',
  kantor: 'kantor',
  kantor_kreatif: 'kantor_kreatif',
  kantor_fintech: 'kantor_fintech',
  kantor_technova: 'kantor_technova',
  coworking_kota: 'coworking_kota',
  mall: 'mall',
  resto_technova: 'resto_technova',
  galeri: 'galeri',
  rumah_keluarga: 'rumah_keluarga',
  balai_desa: 'balai_desa',
  pasar_desa: 'pasar_desa',
  kopi_desa: 'kopi_desa',
  villa_kabut: 'villa_kabut',
  kedai_teh: 'kedai_teh',
  pos_pendakian: 'pos_pendakian',
  warung_pantai: 'warung_pantai',
  club_pantai: 'club_pantai',
  pasar_pantai: 'pasar_pantai',
  gym: 'gym_tebet',
  perpustakaan: 'perpus_tebet',
  toko_buku: 'toko_buku',
  bank_pusat: 'bank_pusat',
  bioskop: 'bioskop_kota',
  hotel_sudirman: 'hotel_sudirman',
  pasar_puncak: 'pasar_puncak',
  kafe_pantai: 'kafe_pantai',
  resort_pantai: 'resort_pantai',
  sekolah_desa: 'sekolah_desa'
};

function shortenLabel(name: string): string {
  return name
    .replace('WARUNG MBAK YANTI', 'WARUNG YANTI')
    .replace('KOS MAWAR INDAH', 'KOS MAWAR')
    .replace('MARTKU 24 JAM', 'MARTKU')
    .replace('MARTKU 24H', 'MARTKU')
    .replace('KLINIK SEHAT TEBET', 'KLINIK TEBET')
    .replace('TOKO BUNGA FLORIA', 'TOKO BUNGA')
    .replace('GALERI PROPERTI HARMONI', 'GALERI PROP')
    .replace('RUMAH PRIBADI HARMONI', 'RUMAH PRIBADI')
    .replace('APARTEMEN TEBET BARU', 'APT BARU')
    .replace('APARTEMEN ASRI', 'APT ASRI')
    .replace('MENARA NUSANTARA', 'MENARA')
    .replace('STUDIO KREATIF NUSANTARA', 'KREATIF')
    .replace('WISMA NUSANTARA FINTECH', 'FINTECH')
    .replace('TECHNOVA HQ', 'TECHNOVA')
    .replace('COWORKING SUDIRMAN', 'COWORKING')
    .replace('GRAND PLAZA MALL', 'GRAND PLAZA')
    .replace('RESTO & LOUNGE TECHNOVA', 'RESTO TECH')
    .replace('RESTO & TECHNOVA', 'RESTO TECH')
    .replace('GALERI SENI KOTA', 'GALERI SENI')
    .replace('BALAI DESA MEKAR SARI', 'BALAI DESA')
    .replace('PASAR RAKYAT MEKAR SARI', 'PASAR DESA')
    .replace('WARUNG KOPI MBAH', 'WARKOP MBAH')
    .replace('ANGKRINGAN LESEHAN', 'ANGKRINGAN')
    .replace('ANGKRINGAN KAMPUNG', 'ANGKRINGAN')
    .replace('VILLA & WARUNG KABUT', 'VILLA KABUT')
    .replace('KEDAI TEH PUNCAK', 'KEDAI TEH')
    .replace('POS PENDAKIAN & OBSERVATORIUM', 'POS & TELESKOP')
    .replace('WARUNG SEAFOOD PESISIR', 'WARUNG PESISIR')
    .replace('KLUB SELANCAR & DIVING', 'KLUB SELANCAR')
    .replace('PASAR IKAN & SUVENIR', 'PASAR PANTAI')
    .replace('MERCUSUAR PANTAI SENJA', 'MERCUSUAR')
    .replace('MERCUSUAR SENJA', 'MERCUSUAR')
    .replace('BUGAR GYM TEBET', 'BUGAR GYM')
    .replace('PERPUSTAKAAN KOTA TEBET', 'PERPUSTAKAAN')
    .replace('TOKO BUKU AKSARA', 'TOKO BUKU')
    .replace('RUKO KULINER NUSANTARA', 'RUKO TEBET')
    .replace('HOTEL GRAND SUDIRMAN', 'HOTEL GRAND')
    .replace('BANK SENTRAL M-CUAN', 'BANK M-CUAN')
    .replace('BIOSKOP MEGAPLEX SUDIRMAN', 'BIOSKOP')
    .replace('LODGE HUTAN PINUS', 'LODGE PINUS')
    .replace('PASAR BUAH & OLEH-OLEH', 'PASAR BUAH')
    .replace('KEBUN & KAFE STROBERI', 'STROBERI')
    .replace('SUNSET GELATO & BEACH BAR', 'GELATO BAR')
    .replace('VILLA OMBAK SENJA', 'VILLA SENJA')
    .replace('SD HARAPAN MEKAR SARI', 'SD DESA')
    .replace('LUMBUNG PADI MAKMUR', 'LUMBUNG')
    .replace('SURAU AS-SALAM', 'SURAU');
}

export const WorldMapPanel: React.FC<WorldMapPanelProps> = ({ state, currentRegion, spotNames }) => {
  const [selectedRegion, setSelectedRegion] = useState<string>(() =>
    MAPS[currentRegion] ? currentRegion : 'distrik_kos'
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wknd = state.weekday >= 5;
  const trackedIds = [
    'reina',
    'gabriella',
    'alya',
    'nayla',
    'mitha',
    'bintang',
    'nadia',
    'siska',
    'hana',
    'laras',
    'guntur',
    'raka_fit',
    'surya',
    'rina',
    'yanti',
    'dimas',
    'ibu',
    'ayah'
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    const map = MAPS[selectedRegion];
    if (!canvas || !map) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const padX = 14;
    const padY = 14;
    const scale = Math.min((W - padX * 2) / map.w, (H - padY * 2) / map.h);
    const ox = Math.floor((W - map.w * scale) / 2);
    const oy = Math.floor((H - map.h * scale) / 2);

    ctx.fillStyle = '#120e14';
    ctx.fillRect(0, 0, W, H);

    // Subtle map frame
    ctx.fillStyle = '#1d161d';
    ctx.fillRect(ox - 3, oy - 3, map.w * scale + 6, map.h * scale + 6);

    const tileColor = (t: string): string => {
      switch (t) {
        case 'grass_0':
          return '#4f8541';
        case 'grass_1':
          return '#467a39';
        case 'grass_2':
          return '#58904a';
        case 'tea_field':
          return '#2f6e39';
        case 'paddy_field':
          return '#7fb347';
        case 'sidewalk':
          return '#b6b0a6';
        case 'sidewalk_tactile':
          return '#c4bca6';
        case 'path':
          return '#cbb289';
        case 'road':
          return '#3f4552';
        case 'road_dash':
          return '#545c6c';
        case 'zebra':
          return '#d4d8e0';
        case 'busway':
          return '#9b3636';
        case 'rail_track':
          return '#5a4336';
        case 'water':
          return '#2e6da4';
        case 'ocean_water':
          return '#2178a8';
        case 'irrigation_canal':
          return '#3f8eb8';
        case 'sand':
          return '#ebd59b';
        case 'wood_pier':
        case 'wooden_bridge':
          return '#9e6b3f';
        case 'court':
          return '#a65c3e';
        default:
          return '#548248';
      }
    };

    // Draw Ground
    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        ctx.fillStyle = tileColor(map.ground[y][x]);
        ctx.fillRect(
          ox + Math.floor(x * scale),
          oy + Math.floor(y * scale),
          Math.ceil(scale) + 0.3,
          Math.ceil(scale) + 0.3
        );
      }
    }

    // Draw Trees as dark foliage dots
    if (map.trees) {
      for (const [tx, ty] of map.trees) {
        ctx.fillStyle = '#254d29';
        ctx.beginPath();
        ctx.arc(ox + (tx + 0.5) * scale, oy + (ty + 0.5) * scale, Math.max(2.2, scale * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Draw Notable Props (Transit + Landmarks)
    for (const p of map.props) {
      const px = ox + p.x * scale;
      const py = oy + p.y * scale;
      const pw = (p.w || 1) * scale;
      const ph = (p.h || 1) * scale;

      if (p.type === 'shelter_tj') {
        ctx.fillStyle = '#2271b3';
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeStyle = '#9be0ff';
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py, pw, ph);
      } else if (p.type === 'terminal_bus') {
        ctx.fillStyle = '#b8761c';
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeStyle = '#ffe08a';
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py, pw, ph);
      } else if (p.type === 'station_mrt') {
        ctx.fillStyle = '#1b7a78';
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeStyle = '#9ef5e8';
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py, pw, ph);
      } else if (p.type === 'station_krl') {
        ctx.fillStyle = '#9e2a2b';
        ctx.fillRect(px, py, pw, ph);
        ctx.strokeStyle = '#ffb3b3';
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py, pw, ph);
      } else if (p.type === 'ojol_sign') {
        ctx.fillStyle = '#2f9e44';
        ctx.beginPath();
        ctx.arc(px + scale * 0.5, py + scale * 0.5, Math.max(3, scale * 0.55), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.type === 'kuliner_stall' || p.type === 'wooden_gazebo' || p.type === 'hot_spring' || p.type === 'campfire_pit') {
        ctx.fillStyle = p.type === 'hot_spring' ? '#66d9e8' : p.type === 'campfire_pit' ? '#ff922b' : '#c98449';
        ctx.fillRect(px, py, Math.max(3, pw), Math.max(3, ph));
      }
    }

    // Draw Buildings with crisp labels
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const b of map.buildings) {
      const bx = ox + b.x * scale;
      const by = oy + b.y * scale;
      const bw = b.w * scale;
      const bh = b.h * scale;
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(bx + 2, by + 2, bw, bh);
      ctx.fillStyle = b.roof;
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = '#ffe6b8';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx, by, bw, bh);

      if (b.door) {
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(ox + b.door.x * scale + scale * 0.15, oy + b.door.y * scale + scale * 0.25, Math.max(3, scale * 0.7), Math.max(3, scale * 0.6));
      }

      const short = shortenLabel(b.name.toUpperCase());
      ctx.font = 'bold 8.5px monospace';
      const tw = ctx.measureText(short).width;
      const labelY = Math.max(oy + 7, by + bh * 0.48);
      ctx.fillStyle = 'rgba(18, 12, 16, 0.84)';
      ctx.fillRect(bx + bw / 2 - tw / 2 - 3, labelY - 6, tw + 6, 12);
      ctx.fillStyle = '#ffebc2';
      ctx.fillText(short, bx + bw / 2, labelY + 0.5);
    }

    // Transit labels
    for (const p of map.props) {
      if (
        p.type === 'shelter_tj' ||
        p.type === 'terminal_bus' ||
        p.type === 'station_mrt' ||
        p.type === 'station_krl' ||
        p.type === 'ojol_sign'
      ) {
        const tag =
          p.type === 'shelter_tj'
            ? 'TJ'
            : p.type === 'terminal_bus'
            ? 'TERM'
            : p.type === 'station_mrt'
            ? 'MRT'
            : p.type === 'station_krl'
            ? 'KRL'
            : 'OJOL';
        const cx = ox + (p.x + (p.w || 1) * 0.5) * scale;
        const cy = oy + (p.y + (p.h || 1) * 0.5) * scale;
        ctx.font = 'bold 8px monospace';
        const tw = ctx.measureText(tag).width;
        ctx.fillStyle = 'rgba(10, 12, 18, 0.88)';
        ctx.fillRect(cx - tw / 2 - 3, cy - 5, tw + 6, 10);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(tag, cx, cy + 0.5);
      }
    }

    // Draw Active NPCs in this region (both outdoor and inside region buildings)
    const npcMarkers: { name: string; gx: number; gy: number; romance: boolean }[] = [];
    for (const npc of NPCS) {
      if (state.flags.followingPartnerId === npc.id) continue;
      const pos = npc.schedule(state.timeMin, wknd);
      if (pos.map === selectedRegion) {
        npcMarkers.push({ name: npc.name, gx: pos.x, gy: pos.y, romance: npc.romanceable });
      } else if (resolveMapRegion(pos.map) === selectedRegion) {
        const parentId = INTERIOR_PARENT_BUILDING[pos.map];
        const b = map.buildings.find((bd) => bd.id === parentId);
        if (b) {
          npcMarkers.push({
            name: npc.name,
            gx: b.x + b.w * 0.5,
            gy: b.y + b.h + 0.8,
            romance: npc.romanceable
          });
        }
      }
    }

    npcMarkers.forEach((m, idx) => {
      const mx = ox + (m.gx + ((idx % 3) - 1) * 0.45) * scale;
      const my = oy + m.gy * scale;
      ctx.fillStyle = m.romance ? '#ff7aa2' : '#74e888';
      ctx.beginPath();
      ctx.arc(mx, my, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#181014';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      const shortName = m.name.replace(' (Bu Ratna)', '').replace(' (Pak Darma)', '');
      ctx.font = 'bold 8px sans-serif';
      const tw = ctx.measureText(shortName).width;
      ctx.fillStyle = 'rgba(20, 14, 18, 0.86)';
      ctx.fillRect(mx - tw / 2 - 2, my - 14, tw + 4, 10);
      ctx.fillStyle = m.romance ? '#ffd1e3' : '#c8ffd2';
      ctx.fillText(shortName, mx, my - 9);
    });

    // Draw Player Position if in selectedRegion
    if (currentRegion === selectedRegion) {
      let pgx = state.player.x / 32;
      let pgy = state.player.y / 32;
      if (state.mapId !== selectedRegion) {
        const parentId = INTERIOR_PARENT_BUILDING[state.mapId];
        const b = map.buildings.find((bd) => bd.id === parentId);
        if (b) {
          pgx = b.door ? b.door.x + 0.5 : b.x + b.w * 0.5;
          pgy = b.door ? b.door.y + 0.7 : b.y + b.h;
        }
      }
      const px = ox + pgx * scale;
      const py = oy + pgy * scale;

      ctx.fillStyle = 'rgba(255, 209, 102, 0.32)';
      ctx.beginPath();
      ctx.arc(px, py, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#24140a';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.font = 'bold 9px monospace';
      const tw = ctx.measureText('KAMU').width;
      ctx.fillStyle = '#ffd166';
      ctx.fillRect(px - tw / 2 - 3, py + 7, tw + 6, 11);
      ctx.fillStyle = '#211309';
      ctx.fillText('KAMU', px, py + 12.5);
    }
  }, [currentRegion, selectedRegion, state.mapId, state.player.x, state.player.y, state.timeMin, wknd]);

  return (
    <div className="space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-[#8c5a3c] bg-[#1a1314] px-3 py-2 text-[#ffe6be]">
        <span>
          Posisi kamu sekarang: <strong className="text-[#ffd166]">{spotNames[state.mapId] || state.mapId}</strong>
        </span>
        <span className="text-[11px] text-[#9be0d6]">Klik nama karakter di bawah untuk melihat petanya</span>
      </div>

      {/* Interactive Region Map Viewer */}
      <div className="rounded-lg border-2 border-[#8c5a3c] bg-[#171115] p-2.5">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {REGION_TABS.map((tab) => {
            const active = selectedRegion === tab.id;
            const playerHere = currentRegion === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedRegion(tab.id)}
                className={`cursor-pointer rounded border px-2.5 py-1 text-[11px] font-bold transition ${
                  active
                    ? 'border-[#ffd166] bg-[#5c3d24] text-[#ffe9b8]'
                    : 'border-[#4a3228] bg-[#241918] text-[#cbb6a0] hover:border-[#8c5a3c] hover:text-white'
                }`}
              >
                {playerHere ? '📍 ' : ''}
                {tab.label}
              </button>
            );
          })}
        </div>

        <canvas
          ref={canvasRef}
          width={640}
          height={350}
          className="block w-full rounded border border-[#4a3228] bg-[#120e14]"
        />

        <div className="mt-2 flex flex-wrap items-center gap-3 text-[10px] text-[#d9c7b4]">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#ffd166]" /> Posisi Kamu
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#ff7aa2]" /> NPC Romansa
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#74e888]" /> NPC Warga / Keluarga
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#2271b3]" /> TJ / MRT / KRL / Terminal
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#2178a8]" /> Air / Sungai / Laut
          </span>
        </div>
      </div>

      {/* Live Character Locations */}
      <div className="rounded-lg border border-[#754e35] bg-[#241918] p-2.5">
        <div className="mb-1.5 font-bold text-[#ffd166]">📍 Posisi Karakter Penting Sekarang (Klik untuk Fokus Peta):</div>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {trackedIds.map((nid) => {
            const npc = NPCS.find((n) => n.id === nid);
            if (!npc) return null;
            const pos = npc.schedule(state.timeMin, wknd);
            const region = resolveMapRegion(pos.map);
            return (
              <button
                key={npc.id}
                type="button"
                onClick={() => setSelectedRegion(region)}
                className="flex cursor-pointer items-center justify-between gap-2 rounded border border-[#4a3228] bg-[#181113] px-2.5 py-1.5 text-left transition hover:border-[#ffd166]"
              >
                <span className="font-bold text-[#ffe5b4]">
                  {npc.romanceable ? '💕 ' : '👤 '}
                  {npc.name}
                </span>
                <span className="text-right text-[11px] text-[#9be0d6]">
                  {spotNames[pos.map] || pos.map}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Detailed District Guide Cards */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {MAP_GUIDE_LOCATIONS.map((entry) => {
          const isHere = entry.mapId === currentRegion;
          return (
            <div
              key={entry.mapId}
              className={`rounded-lg border p-3 ${
                isHere ? 'border-[#ffd166] bg-[#36281c]' : 'border-[#6d4933] bg-[#2a1e1b]'
              }`}
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="font-bold text-[#ffd166]">{entry.title}</span>
                <span className="shrink-0 rounded bg-[#181210] px-1.5 py-0.5 text-[10px] font-bold text-[#9be0d6]">
                  {isHere ? '📍 Posisi Saat Ini' : entry.badge}
                </span>
              </div>
              <p className="mb-2 text-[11px] leading-relaxed text-[#d9c7b4]">{entry.desc}</p>
              <ul className="space-y-1 text-[11px] text-[#f5e7d5]">
                {entry.landmarks.map((lm, i) => (
                  <li key={i} className="leading-snug">
                    • {lm}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
};
