import { AmbientActor, BuildingDef, GameMap, InteractableDef, PropDef } from './types';

function makeGrid(w: number, h: number, fill: string): string[][] {
  return Array.from({ length: h }, () => Array<string>(w).fill(fill));
}

function makeColGrid(w: number, h: number, fill = 0): number[][] {
  return Array.from({ length: h }, () => Array<number>(w).fill(fill));
}

function fillRect<T>(grid: T[][], x: number, y: number, w: number, h: number, val: T) {
  for (let j = y; j < y + h; j++) {
    if (j < 0 || j >= grid.length) continue;
    for (let i = x; i < x + w; i++) {
      if (i < 0 || i >= grid[0].length) continue;
      grid[j][i] = val;
    }
  }
}

function stampBuildings(buildings: BuildingDef[], col: number[][]) {
  buildings.forEach((b) => {
    fillRect(col, b.x, b.y, b.w, b.h, 1);
    if (b.door && col[b.door.y]) {
      col[b.door.y][b.door.x] = 0;
      if (col[b.door.y + 1]) col[b.door.y + 1][b.door.x] = 0;
    }
  });
}

function stampTrees(trees: [number, number][], col: number[][]) {
  trees.forEach(([tx, ty]) => {
    if (col[ty]?.[tx] !== undefined) col[ty][tx] = 1;
  });
}

function stampProps(props: PropDef[], col: number[][]) {
  props.forEach((p) => {
    if (p.solid) fillRect(col, p.x, p.y, p.w || 1, p.h || 1, 1);
  });
}

export function buildWorldMaps(): Record<string, GameMap> {
  const maps: Record<string, GameMap> = {};

  // ============================================================================
  // MAP 1: distrik_kos (114 x 56) — Tebet Residence + Perumahan Harmoni
  // ============================================================================
  {
    const w = 114;
    const h = 56;
    const ground = makeGrid(w, h, 'grass_0');
    const col = makeColGrid(w, h, 0);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if ((x * 7 + y * 13) % 9 === 0) ground[y][x] = 'grass_1';
        else if ((x * 5 + y * 3) % 13 === 0) ground[y][x] = 'grass_2';
      }
    }

    // Northern residential sidewalk & main local street
    fillRect(ground, 0, 12, w, 3, 'sidewalk');
    fillRect(ground, 0, 15, w, 3, 'road');
    fillRect(ground, 0, 16, w, 1, 'road_dash');
    for (const zx of [13, 29, 50, 65, 81, 96]) {
      fillRect(ground, zx, 15, 2, 3, 'zebra');
    }

    // Central Tebet Park (x: 52..67, y: 3..11)
    fillRect(ground, 52, 4, 15, 8, 'grass_1');
    fillRect(ground, 54, 6, 11, 5, 'path');

    // Perumahan Harmoni Avenue & Sidewalks (x: 70..112)
    fillRect(ground, 70, 11, 42, 3, 'sidewalk');
    fillRect(ground, 69, 18, 2, 12, 'sidewalk');
    fillRect(ground, 71, 18, 40, 11, 'grass_1');
    fillRect(ground, 73, 19, 14, 8, 'path');
    fillRect(ground, 76, 21, 5, 3, 'water');
    fillRect(col, 76, 21, 5, 3, 1);

    // Mid-district West/Center parks, Kafe Senja, Floria, Laundry & Court (y: 18..28)
    fillRect(ground, 2, 18, 12, 10, 'grass_0');
    fillRect(ground, 4, 19, 8, 7, 'path');
    fillRect(ground, 6, 21, 3, 3, 'water');
    fillRect(col, 6, 21, 3, 3, 1);
    fillRect(ground, 14, 18, 2, 10, 'path');
    fillRect(ground, 26, 18, 3, 10, 'path');
    fillRect(ground, 46, 18, 22, 10, 'path');
    fillRect(ground, 54, 19, 6, 3, 'grass_1');
    fillRect(ground, 50, 22, 14, 6, 'court');

    // Perumahan Harmoni South Boulevard
    fillRect(ground, 0, 29, w, 3, 'sidewalk');
    fillRect(ground, 0, 31, w, 1, 'sidewalk_tactile');

    // Main Busway & City Boulevard
    fillRect(ground, 0, 32, w, 1, 'busway');
    fillRect(ground, 0, 33, w, 3, 'road');
    fillRect(ground, 0, 34, w, 1, 'road_dash');
    fillRect(ground, 0, 36, w, 2, 'sidewalk');
    for (const zx of [7, 25, 39, 53, 70, 88]) {
      fillRect(ground, zx, 32, 2, 4, 'zebra');
    }

    // Southern Apartments, Front Avenue, New Tebet Civic Strip & Rail Corridor (y: 38..55)
    fillRect(ground, 4, 38, 60, 8, 'grass_1');
    fillRect(ground, 64, 38, 48, 8, 'path');
    // Paved walkways from main sidewalk down to Apartemen front promenade & stations
    fillRect(ground, 5, 37, 3, 8, 'sidewalk');
    fillRect(ground, 24, 37, 7, 9, 'sidewalk');
    fillRect(ground, 26, 38, 3, 6, 'path');
    fillRect(ground, 48, 37, 15, 9, 'sidewalk');
    fillRect(ground, 54, 38, 8, 8, 'path');
    fillRect(ground, 4, 44, 108, 2, 'sidewalk');
    fillRect(ground, 6, 44, 104, 1, 'path');
    fillRect(ground, 14, 43, 3, 2, 'path');
    fillRect(ground, 38, 43, 3, 2, 'path');

    // Rail safety curb & Dual Rail Corridor (MRT & KRL) with pedestrian crossings
    fillRect(ground, 0, 46, w, 1, 'sidewalk_tactile');
    fillRect(ground, 0, 47, w, 2, 'rail_track');
    fillRect(col, 0, 47, w, 2, 1);
    for (const rcx of [61, 96]) {
      fillRect(ground, rcx, 47, 3, 2, 'zebra');
      fillRect(col, rcx, 47, 3, 2, 0);
    }
    fillRect(ground, 0, 49, w, 2, 'sidewalk');
    fillRect(ground, 60, 50, 20, 1, 'sidewalk_tactile');
    fillRect(ground, 0, 51, w, 2, 'rail_track');
    fillRect(col, 0, 51, w, 2, 1);
    fillRect(ground, 0, 53, w, 3, 'grass_2');

    // City edge guard
    fillRect(col, 0, 0, w, 2, 1);

    const buildings: BuildingDef[] = [
      { id: 'kos', x: 3, y: 3, w: 10, h: 8, roof: '#8f3f48', wall: '#d9c5a9', name: 'Kos Mawar Indah', style: 'kos', door: { x: 7, y: 10 } },
      { id: 'warung', x: 16, y: 4, w: 9, h: 7, roof: '#b55635', wall: '#ecd8bd', name: 'Warung Mbak Yanti', style: 'warung', door: { x: 20, y: 10 } },
      { id: 'mart', x: 28, y: 4, w: 9, h: 7, roof: '#2c6cb0', wall: '#e8eef5', name: 'MartKu 24H', style: 'mart', door: { x: 32, y: 10 } },
      { id: 'klinik', x: 41, y: 4, w: 9, h: 7, roof: '#2a8c82', wall: '#f4f8fb', name: 'Klinik Sehat', style: 'clinic', door: { x: 45, y: 10 } },
      { id: 'warung_madura', x: 52, y: 4, w: 8, h: 7, roof: '#b84238', wall: '#f5e8d2', name: 'Warung Madura 24 Jam', style: 'warung_madura', door: { x: 56, y: 10 } },

      // Perumahan Harmoni Tebet (East Zone)
      { id: 'kantor_properti', x: 72, y: 4, w: 10, h: 7, roof: '#2b5954', wall: '#f4efe6', name: 'Galeri Properti Harmoni', style: 'property_office', door: { x: 77, y: 10 } },
      { id: 'rumah_pribadi', x: 86, y: 4, w: 9, h: 7, roof: '#364156', wall: '#f7f2ea', name: 'Rumah Pribadi Harmoni', style: 'house_cluster', door: { x: 90, y: 10 } },
      { id: 'rumah_tetangga_1', x: 99, y: 4, w: 8, h: 7, roof: '#7d4432', wall: '#e6ede6', name: 'Cluster Harmoni B2', style: 'house_neighbor' },
      { id: 'rumah_tetangga_2', x: 91, y: 20, w: 8, h: 7, roof: '#7d4432', wall: '#e6ede6', name: 'Cluster Harmoni C4', style: 'house_neighbor' },
      { id: 'rumah_tetangga_3', x: 102, y: 20, w: 9, h: 7, roof: '#364156', wall: '#f7f2ea', name: 'Cluster Harmoni C5', style: 'house_cluster' },

      // Mid district venues
      { id: 'kafe', x: 16, y: 19, w: 10, h: 7, roof: '#5a3b2e', wall: '#c7a482', name: 'Kafe Senja', style: 'cafe', door: { x: 21, y: 25 } },
      { id: 'toko_bunga', x: 29, y: 20, w: 8, h: 6, roof: '#c96a7e', wall: '#f7ece1', name: 'Toko Bunga Floria', style: 'florist', door: { x: 33, y: 25 } },
      { id: 'laundry', x: 38, y: 19, w: 8, h: 7, roof: '#388ca3', wall: '#e3f2f5', name: 'Laundry Kilat', style: 'laundry', door: { x: 42, y: 25 } },

      // Southern apartemen block & civic lifestyle buildings along avenue
      { id: 'apartemen', x: 8, y: 38, w: 15, h: 6, roof: '#555d73', wall: '#cfd6e0', name: 'Apartemen Asri', style: 'apt', door: { x: 15, y: 43 } },
      { id: 'apartemen_2', x: 32, y: 38, w: 15, h: 6, roof: '#555d73', wall: '#cfd6e0', name: 'Apartemen Tebet Baru', style: 'apt', door: { x: 39, y: 43 } },
      { id: 'gym_tebet', x: 64, y: 38, w: 10, h: 6, roof: '#b83227', wall: '#2b303d', name: 'Bugar Gym Tebet', style: 'gym', door: { x: 69, y: 43 } },
      { id: 'perpus_tebet', x: 77, y: 38, w: 10, h: 6, roof: '#3d5a80', wall: '#f0e6d2', name: 'Perpustakaan Kota Tebet', style: 'library', door: { x: 82, y: 43 } },
      { id: 'toko_buku', x: 90, y: 38, w: 9, h: 6, roof: '#8c4332', wall: '#efe2ce', name: 'Toko Buku Aksara', style: 'bookstore', door: { x: 94, y: 43 } },
      { id: 'ruko_tebet', x: 101, y: 38, w: 10, h: 6, roof: '#6b4226', wall: '#e8d9c5', name: 'Ruko Kuliner Nusantara', style: 'cafe' }
    ];
    stampBuildings(buildings, col);

    const trees: [number, number][] = [
      [1, 3], [14, 5], [26, 5], [39, 5], [66, 5], [70, 5], [84, 5], [97, 5], [109, 5],
      [61, 4], [67, 11], [103, 5], [107, 11], [49, 11], [35, 11],
      [2, 20], [12, 20], [2, 26], [12, 26], [69, 20], [88, 20], [112, 20],
      [5, 22], [9, 25], [76, 20], [81, 20], [94, 20], [102, 20], [108, 24],
      [3, 40], [14, 40], [28, 40], [50, 40], [64, 40], [75, 40], [88, 40], [100, 40], [112, 40]
    ];
    stampTrees(trees, col);

    const props: PropDef[] = [
      { type: 'bulletin_board', x: 13, y: 11, w: 1, h: 1, solid: true, label: 'Papan Pengumuman Tebet' },
      { type: 'park_motor', x: 1, y: 10, w: 1, h: 1, solid: true },
      { type: 'flower_bed', x: 5, y: 11, w: 2, h: 1, solid: true },
      { type: 'bush', x: 24, y: 11, w: 1, h: 1, solid: true },
      { type: 'atm_kiosk', x: 26, y: 11, w: 1, h: 1, solid: true },
      { type: 'vending_machine', x: 37, y: 11, w: 1, h: 1, solid: true },
      { type: 'bush', x: 40, y: 11, w: 1, h: 1, solid: true },
      { type: 'fountain', x: 64, y: 7, w: 2, h: 2, solid: true },
      { type: 'flower_bed', x: 61, y: 7, w: 2, h: 1, solid: true },
      { type: 'flower_bed', x: 67, y: 7, w: 2, h: 1, solid: true },
      { type: 'bench', x: 61, y: 10, w: 2, h: 1, solid: true },
      { type: 'bench', x: 67, y: 10, w: 2, h: 1, solid: true },
      { type: 'flower_bed', x: 73, y: 11, w: 2, h: 1, solid: true },
      { type: 'flower_bed', x: 84, y: 11, w: 2, h: 1, solid: true },
      { type: 'flower_bed', x: 93, y: 11, w: 2, h: 1, solid: true },
      { type: 'bush', x: 99, y: 11, w: 1, h: 1, solid: true },
      { type: 'bench', x: 74, y: 25, w: 2, h: 1, solid: true },
      { type: 'bench', x: 83, y: 25, w: 2, h: 1, solid: true },
      { type: 'stone_lantern', x: 85, y: 20, w: 1, h: 1, solid: true },
      { type: 'stone_lantern', x: 73, y: 20, w: 1, h: 1, solid: true },
      { type: 'lamp', x: 15, y: 12, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 38, y: 12, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 70, y: 12, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 96, y: 12, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 24, y: 29, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 52, y: 29, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 82, y: 29, w: 1, h: 1, solid: false },
      { type: 'kaki_lima_cart', x: 47, y: 20, w: 2, h: 1, solid: true, label: 'Gerobak Gorengan' },
      { type: 'bench', x: 5, y: 20, w: 2, h: 1, solid: true },
      { type: 'bench', x: 9, y: 26, w: 2, h: 1, solid: true },
      { type: 'hoop', x: 56, y: 21, w: 1, h: 1, solid: true },
      { type: 'bush', x: 46, y: 26, w: 1, h: 1, solid: true },
      { type: 'bush', x: 65, y: 26, w: 1, h: 1, solid: true },

      // Apartemen front avenue landscaping & streetlamps
      { type: 'flower_bed', x: 10, y: 45, w: 2, h: 1, solid: true },
      { type: 'flower_bed', x: 19, y: 45, w: 2, h: 1, solid: true },
      { type: 'flower_bed', x: 34, y: 45, w: 2, h: 1, solid: true },
      { type: 'flower_bed', x: 43, y: 45, w: 2, h: 1, solid: true },
      { type: 'bench', x: 26, y: 42, w: 2, h: 1, solid: true },
      { type: 'lamp', x: 8, y: 44, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 23, y: 44, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 31, y: 44, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 47, y: 44, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 60, y: 46, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 64, y: 46, w: 1, h: 1, solid: false },

      // Road & Busway Transit hubs (Upper Boulevard)
      { type: 'shelter_tj', x: 11, y: 30, w: 4, h: 1, solid: true, label: 'Halte TJ Tebet' },
      { type: 'ojol_sign', x: 20, y: 30, w: 1, h: 1, solid: true, label: 'Pangkalan Ojol' },
      { type: 'terminal_bus', x: 31, y: 30, w: 5, h: 1, solid: true, label: 'Terminal Bus Tebet' },

      // Rail Corridor Stations (Directly adjacent to MRT & KRL tracks!)
      { type: 'station_mrt', x: 53, y: 45, w: 5, h: 1, solid: true, label: 'Stasiun MRT Tebet' },
      { type: 'tap_gate', x: 58, y: 45, w: 1, h: 1, solid: false, label: 'Gate E-Money' },
      { type: 'station_krl', x: 66, y: 49, w: 5, h: 1, solid: true, label: 'Stasiun KRL Tebet Baru' },
      { type: 'tap_gate', x: 71, y: 49, w: 1, h: 1, solid: false, label: 'Gate E-Money' },
      // Safety barrier railings separating sidewalks/platforms from live rail tracks
      { type: 'rail_fence', x: 0, y: 46, w: 52, h: 1, solid: false },
      { type: 'rail_fence', x: 65, y: 46, w: 30, h: 1, solid: false },
      { type: 'rail_fence', x: 100, y: 46, w: 16, h: 1, solid: false },
      { type: 'rail_fence', x: 0, y: 50, w: 59, h: 1, solid: false },
      { type: 'rail_fence', x: 73, y: 50, w: 43, h: 1, solid: false }
    ];
    stampProps(props, col);

    const interactables: InteractableDef[] = [
      { x: 7, y: 11, label: 'Masuk Kos Mawar', actionId: 'enter_kos' },
      { x: 20, y: 11, label: 'Masuk Warung Mbak Yanti', actionId: 'enter_warung' },
      { x: 32, y: 11, label: 'Masuk MartKu 24 Jam', actionId: 'enter_mart' },
      { x: 45, y: 11, label: 'Masuk Klinik Sehat Tebet', actionId: 'enter_klinik' },
      { x: 56, y: 11, label: 'Masuk Warung Madura 24 Jam', actionId: 'enter_warung_madura' },
      { x: 77, y: 11, label: 'Masuk Galeri Properti Harmoni', actionId: 'enter_kantor_properti' },
      { x: 90, y: 11, label: 'Masuk Rumah Pribadi Harmoni', actionId: 'enter_rumah_pribadi' },
      { x: 15, y: 44, label: 'Masuk Lobby Apartemen Asri', actionId: 'enter_apartemen' },
      { x: 39, y: 44, label: 'Masuk Apartemen Tebet Baru', actionId: 'enter_apartemen_2' },
      { x: 69, y: 44, label: 'Masuk Bugar Gym Tebet', actionId: 'enter_gym' },
      { x: 82, y: 44, label: 'Masuk Perpustakaan Kota Tebet', actionId: 'enter_perpustakaan' },
      { x: 94, y: 44, label: 'Masuk Toko Buku Aksara', actionId: 'enter_toko_buku' },
      { x: 27, y: 43, label: 'Duduk di Taman Plaza Apartemen (+Mood)', actionId: 'sit', actionArg: 'Plaza Apartemen Asri' },
      { x: 21, y: 26, label: 'Masuk Kafe Senja', actionId: 'enter_kafe' },
      { x: 33, y: 26, label: 'Masuk Toko Bunga Floria', actionId: 'enter_florist' },
      { x: 42, y: 26, label: 'Laundry Kilat (Cuci Baju Rp 15rb)', actionId: 'laundry' },

      { x: 26, y: 12, label: 'ATM M-Cuan (Tarik/Setor/E-Money)', actionId: 'atm' },
      { x: 37, y: 12, label: 'Vending Machine (Minuman Dingin)', actionId: 'vending' },
      { x: 13, y: 12, label: 'Baca Papan Pengumuman Tebet', actionId: 'bulletin' },
      { x: 48, y: 21, label: 'Gerobak Gorengan Bang Udin', actionId: 'shop', actionArg: 'gorengan' },
      { x: 56, y: 23, label: 'Main Basket Santai (+Kesehatan +Mood)', actionId: 'basketball' },
      { x: 64, y: 11, label: 'Duduk di Taman Tengah Tebet', actionId: 'sit', actionArg: 'Taman Tengah' },
      { x: 78, y: 25, label: 'Duduk di Taman Perumahan Harmoni', actionId: 'sit', actionArg: 'Taman Perumahan Harmoni' },
      { x: 7, y: 25, label: 'Duduk di Taman Kolam Tebet', actionId: 'sit', actionArg: 'Taman Kolam' },

      { x: 13, y: 31, label: 'Halte TransJakarta Tebet', actionId: 'transit', actionArg: 'tj' },
      { x: 20, y: 31, label: 'Pangkalan OjolGo Tebet', actionId: 'transit', actionArg: 'ojol' },
      { x: 33, y: 31, label: 'Terminal Bus (Kota / Wisata / Mudik)', actionId: 'transit', actionArg: 'terminal' },
      { x: 55, y: 46, label: 'Stasiun MRT Tebet (Peron Rel)', actionId: 'transit', actionArg: 'mrt' },
      { x: 68, y: 50, label: 'Stasiun KRL Tebet Baru (Peron Rel)', actionId: 'transit', actionArg: 'krl' },

      // Highway guard (East/West boundary if walking far east on road)
      { x: 112, y: 16, label: 'Jalan Tol Menuju Pusat Kota', actionId: 'highway', actionArg: 'pusat_kota' }
    ];

    const ambientActors: AmbientActor[] = [
      {
        id: 'tebet_udin',
        name: 'Bang Udin',
        age: 39,
        role: 'Penjual Gorengan Tebet',
        x: 49,
        y: 21,
        dir: 'left',
        pose: 'stand',
        bubbleText: 'Gorengan anget!',
        accentColor: '#ff922b',
        portraitUrl: '/src/assets/images/anime_teguh_portrait_1796834526560.jpg',
        spec: { skin: '#cf9b74', hair: '#1c1b1a', shirt: '#d9772b', pants: '#232833', apron: true },
        tipLine: 'Menu Spesial Gerobak: Risoles Mayo, Pisang Keju, dan Es Doger cuma ada di gerobak kaki lima ini!',
        dialogLines: ['Bakwan sayur, risoles mayo lumer, sampai es doger seger ready semua nih!', 'Sore-sore abis kerja cocok banget nge-gorengan dulu sebelum pulang kos!']
      },
      {
        id: 'tebet_nina',
        name: 'Nina',
        age: 23,
        role: 'Anak Kos & Desainer Junior',
        x: 19,
        y: 13,
        dir: 'right',
        pose: 'stand',
        patrolAxis: 'x',
        patrolRange: 3,
        accentColor: '#ff8787',
        portraitUrl: '/src/assets/images/anime_girl_casual_1796834527293.jpg',
        spec: { skin: '#f0c4a0', hair: '#4a2e22', shirt: '#f06595', pants: '#2b2d42', longHair: true },
        tipLine: 'Tips Kos: Kalau sudah beli rumah di Perumahan Harmoni sebelah timur, biaya sewa kos bulananmu langsung bebas!',
        dialogLines: ['Katanya di timur jalan ini baru dibuka Perumahan Harmoni lho! Keren banget kalau nanti bisa beli rumah di sana.']
      },
      {
        id: 'tebet_tari',
        name: 'Tari',
        age: 21,
        role: 'Mahasiswi Seni',
        x: 34,
        y: 27,
        dir: 'down',
        pose: 'stand',
        patrolAxis: 'x',
        patrolRange: 2,
        accentColor: '#f783ac',
        portraitUrl: '/src/assets/images/portrait_tebet_student_1796840162059.jpg',
        spec: { skin: '#f0c4a0', hair: '#2e1d1c', shirt: '#faa2c1', pants: '#343a40', longHair: true },
        tipLine: 'Info Floria: Toko Bunga Floria menjual Buket Mawar Spesial yang bikin poin asmara naik drastis!',
        dialogLines: ['Bunga di Toko Floria wangi banget! Cocok buat kejutan ke orang spesial.']
      },
      {
        id: 'tebet_maya',
        name: 'Tante Maya',
        age: 52,
        role: 'Warga Senior Tebet',
        x: 56,
        y: 10,
        dir: 'down',
        pose: 'sit',
        accentColor: '#a9e34b',
        portraitUrl: '/src/assets/images/maya_senior_portrait_1796838190555.jpg',
        spec: { skin: '#e0ad87', hair: '#495057', shirt: '#74b816', pants: '#2b2d42', longHair: true },
        tipLine: 'Tips Kesehatan: Klinik Sehat dr. Nadia selalu buka di sebelah taman. Jangan biarkan badan terlalu lelah!',
        dialogLines: ['Taman Tebet sekarang bersih dan rimbun sekali ya, cocok buat duduk sore hari.']
      },
      {
        id: 'tebet_rizky',
        name: 'Rizky',
        age: 24,
        role: 'Anak Basket Tebet',
        x: 54,
        y: 24,
        dir: 'right',
        pose: 'stand',
        patrolAxis: 'x',
        patrolRange: 4,
        bubbleText: 'Ayo 3-on-3!',
        accentColor: '#74c0fc',
        portraitUrl: '/src/assets/images/anime_guy_ikemen_1796834528125.jpg',
        spec: { skin: '#d8a47f', hair: '#1d1c24', shirt: '#339af0', pants: '#182433' },
        tipLine: 'Tips Stamina: Main basket menaikkan Kesehatan & Mood, cocok buat melepas stres kantor!',
        dialogLines: ['Kalau suntuk mikirin kerjaan, lempar tiga angka di lapangan sini langsung seger!']
      },
      {
        id: 'tebet_slamet',
        name: 'Pak RT Slamet',
        age: 55,
        role: 'Ketua RT Perumahan Harmoni',
        x: 82,
        y: 13,
        dir: 'down',
        pose: 'stand',
        patrolAxis: 'x',
        patrolRange: 4,
        accentColor: '#74c69d',
        portraitUrl: '/src/assets/images/portrait_tebet_slamet_1798725594354.jpg',
        spec: {
          skin: '#c9936b',
          hair: '#5c6370',
          shirt: '#7c5338',
          pants: '#2b2d42',
          glasses: true,
          portrait: { hairStyle: 'short', eyeColor: '#363330', outfitStyle: 'batik', bgTint: '#1f362c' }
        },
        tipLine: 'Info Properti: Kunjungi Galeri Properti Harmoni dan temui Reina untuk membeli Rumah Cluster atau Rumah Impian!',
        dialogLines: ['Selamat datang di kawasan Perumahan Harmoni Tebet! Lingkungan sini tenang, aman, dan bebas banjir.']
      },
      {
        id: 'tebet_reihan',
        name: 'Reihan',
        age: 29,
        role: 'Warga Perumahan Harmoni',
        x: 80,
        y: 25,
        dir: 'left',
        pose: 'sit',
        accentColor: '#4cc9f0',
        portraitUrl: '/src/assets/images/portrait_surya_1798723252770.jpg',
        spec: {
          skin: '#e8b994',
          hair: '#221d1a',
          shirt: '#2b6cb0',
          pants: '#232833',
          portrait: { hairStyle: 'side', eyeColor: '#25446b', outfitStyle: 'hoodie', bgTint: '#1e2c40' }
        },
        tipLine: 'Keuntungan Punya Rumah: Kamu bisa tidur gratis 100% energi, masak di dapur modern, dan bebas tagihan kos!',
        dialogLines: ['Sejak pindah ke cluster Perumahan Harmoni, tiap pagi bisa jogging di taman kolam sebelah rumah!']
      },
      {
        id: 'tebet_nadine',
        name: 'Nadine',
        age: 26,
        role: 'Marketing Perumahan',
        x: 75,
        y: 12,
        dir: 'down',
        pose: 'stand',
        patrolAxis: 'x',
        patrolRange: 2,
        bubbleText: 'Promo Cluster Harmoni!',
        accentColor: '#f783ac',
        portraitUrl: '/src/assets/images/portrait_nayla_1798723251436.jpg',
        spec: {
          skin: '#f2c8a8',
          hair: '#4a2b20',
          shirt: '#0f766e',
          pants: '#1f2937',
          longHair: true,
          portrait: { hairStyle: 'ponytail', eyeColor: '#115e59', outfitStyle: 'blazer', bgTint: '#1a3330' }
        },
        tipLine: 'Info Hunian: Ada 2 pilihan hunian di Perumahan Harmoni—Rumah Cluster Rp 28jt & Rumah Impian Rp 85jt!',
        dialogLines: ['Halo! Tertarik lihat maket rumah pribadi? Masuk saja ke Galeri Properti di belakangku!']
      },
      {
        id: 'tebet_andi_mrt',
        name: 'Petugas Andi',
        age: 31,
        role: 'Petugas Stasiun MRT & KRL Tebet',
        x: 58,
        y: 46,
        dir: 'left',
        pose: 'stand',
        bubbleText: 'Kereta segera tiba!',
        accentColor: '#4ecdc4',
        portraitUrl: '/src/assets/images/portrait_tebet_andi_mrt_1798725595363.jpg',
        spec: {
          skin: '#d8a47f',
          hair: '#1f242e',
          shirt: '#1b7a78',
          pants: '#1e2636',
          cap: '#1b7a78',
          portrait: { hairStyle: 'short', eyeColor: '#115e59', outfitStyle: 'blazer', bgTint: '#142d30' }
        },
        tipLine: 'Info Rel: Stasiun MRT dan Stasiun KRL sekarang berada langsung di tepi peron rel selatan, dan ada zebra crossing penyeberangan!',
        dialogLines: ['Selamat datang di peron rel Tebet! Hati-hati saat melintas di zebra crossing rel menuju peron KRL selatan.']
      }
    ];

    maps.distrik_kos = {
      id: 'distrik_kos',
      name: 'Kawasan Kos & Perumahan Harmoni (Tebet)',
      outdoor: true,
      w,
      h,
      ground,
      col,
      buildings,
      trees,
      props,
      interactables,
      ambientActors,
      traffic: [
        { laneY: 16 * 32 - 8, dir: 1, type: 'car_#d94e4e', x: 140, speed: 150 },
        { laneY: 16 * 32 + 12, dir: -1, type: 'ojol', x: 900, speed: 185 },
        { laneY: 32 * 32 - 10, dir: 1, type: 'bus', x: 240, speed: 125 },
        { laneY: 34 * 32 + 4, dir: -1, type: 'car_#e09f3e', x: 1600, speed: 168 },
        { laneY: 47 * 32 + 2, dir: -1, type: 'mrt', x: 2200, speed: 205 },
        { laneY: 51 * 32 + 2, dir: 1, type: 'krl', x: 180, speed: 190 }
      ]
    };
  }

  // ============================================================================
  // MAP 2: pusat_kota (128 x 54) — Multi-Company CBD Sudirman
  // ============================================================================
  {
    const w = 128;
    const h = 54;
    const ground = makeGrid(w, h, 'grass_0');
    const col = makeColGrid(w, h, 0);

    // Sidewalks & CBD plazas
    fillRect(ground, 0, 13, w, 4, 'sidewalk');
    fillRect(ground, 0, 17, w, 4, 'road');
    fillRect(ground, 0, 18, w, 1, 'road_dash');
    fillRect(ground, 0, 17, w, 1, 'busway');
    for (const zx of [11, 27, 43, 60, 76, 94, 110]) {
      fillRect(ground, zx, 17, 2, 4, 'zebra');
    }
    fillRect(ground, 0, 21, w, 3, 'sidewalk');
    fillRect(ground, 0, 22, w, 1, 'sidewalk_tactile');

    // South Sudirman plazas, courts, culinary & gardens + vertical walkways to rail platforms
    fillRect(ground, 2, 24, 24, 11, 'path');
    fillRect(ground, 16, 25, 6, 4, 'grass_1');
    fillRect(ground, 27, 24, 13, 8, 'court');
    fillRect(ground, 42, 24, 16, 11, 'path');
    fillRect(ground, 24, 24, 3, 11, 'sidewalk');
    fillRect(ground, 57, 24, 3, 11, 'sidewalk');
    fillRect(ground, 72, 24, 54, 11, 'grass_1');
    fillRect(ground, 72, 24, 3, 11, 'sidewalk');
    fillRect(ground, 75, 25, 48, 8, 'path');
    fillRect(ground, 112, 24, 3, 11, 'sidewalk');
    fillRect(ground, 86, 26, 8, 4, 'water');
    fillRect(col, 86, 26, 8, 4, 1);

    // Transit & Rail south corridor (MRT & KRL on platforms directly next to rails + zebra rail crossings)
    fillRect(ground, 0, 35, w, 4, 'sidewalk');
    fillRect(ground, 48, 38, 24, 1, 'sidewalk_tactile');
    fillRect(ground, 0, 39, w, 2, 'rail_track');
    fillRect(col, 0, 39, w, 2, 1);
    for (const rcx of [24, 72]) {
      fillRect(ground, rcx, 39, 3, 2, 'zebra');
      fillRect(col, rcx, 39, 3, 2, 0);
    }
    fillRect(ground, 0, 41, w, 4, 'sidewalk');
    fillRect(ground, 68, 44, 24, 1, 'sidewalk_tactile');
    fillRect(ground, 0, 45, w, 2, 'rail_track');
    fillRect(col, 0, 45, w, 2, 1);
    fillRect(ground, 0, 47, w, 7, 'grass_2');

    fillRect(col, 0, 0, w, 2, 1);

    const buildings: BuildingDef[] = [
      { id: 'kantor', x: 4, y: 4, w: 13, h: 10, roof: '#2a4159', wall: '#5e88b0', name: 'Menara Nusantara', style: 'office', door: { x: 10, y: 13 } },
      { id: 'kantor_kreatif', x: 21, y: 4, w: 11, h: 10, roof: '#2b2d42', wall: '#b5563d', name: 'Studio Kreatif Nusantara', style: 'office_creative', door: { x: 26, y: 13 } },
      { id: 'mall', x: 36, y: 4, w: 14, h: 10, roof: '#4b3b6b', wall: '#dcd8e6', name: 'Grand Plaza Mall', style: 'mall', door: { x: 43, y: 13 } },
      { id: 'kantor_fintech', x: 54, y: 4, w: 12, h: 10, roof: '#1a2238', wall: '#283655', name: 'Wisma Nusantara Fintech', style: 'office_fintech', door: { x: 60, y: 13 } },
      { id: 'kantor_technova', x: 70, y: 4, w: 12, h: 10, roof: '#1c2430', wall: '#334155', name: 'TechNova HQ', style: 'office_technova', door: { x: 76, y: 13 } },
      { id: 'resto_technova', x: 86, y: 4, w: 10, h: 8, roof: '#5a3b2e', wall: '#c7a482', name: 'Resto & Lounge TechNova', style: 'cafe', door: { x: 91, y: 11 } },
      { id: 'galeri', x: 99, y: 4, w: 10, h: 8, roof: '#8c4332', wall: '#efe4d4', name: 'Galeri Seni Kota', style: 'gallery', door: { x: 104, y: 11 } },
      { id: 'hotel_sudirman', x: 112, y: 4, w: 12, h: 10, roof: '#222b3d', wall: '#d9dfe8', name: 'Hotel Grand Sudirman', style: 'hotel', door: { x: 118, y: 13 } },
      { id: 'bank_pusat', x: 3, y: 25, w: 10, h: 7, roof: '#1d4e89', wall: '#e2e8f0', name: 'Bank Sentral M-Cuan', style: 'bank', door: { x: 8, y: 31 } },
      { id: 'coworking_kota', x: 60, y: 24, w: 10, h: 7, roof: '#3a4a5e', wall: '#d9d0c5', name: 'Coworking Sudirman', style: 'coworking', door: { x: 65, y: 30 } },
      { id: 'bioskop_kota', x: 98, y: 24, w: 12, h: 7, roof: '#3d1e4a', wall: '#1f2433', name: 'Bioskop Megaplex Sudirman', style: 'cinema', door: { x: 104, y: 30 } }
    ];
    stampBuildings(buildings, col);

    const trees: [number, number][] = [
      [2, 5], [18, 5], [34, 5], [52, 5], [68, 5], [84, 5], [97, 5], [110, 6], [125, 6],
      [19, 12], [33, 12], [51, 12], [68, 12], [83, 12], [99, 12],
      [2, 24], [10, 24], [24, 24], [40, 24], [58, 24], [73, 25], [90, 24], [105, 24], [116, 25], [73, 33], [116, 33],
      [6, 48], [16, 48], [26, 48], [39, 48], [52, 48], [65, 48], [78, 48], [91, 48], [102, 48], [120, 48]
    ];
    stampTrees(trees, col);

    const props: PropDef[] = [
      { type: 'atm_kiosk', x: 3, y: 14, w: 1, h: 1, solid: true },
      { type: 'flower_bed', x: 6, y: 14, w: 2, h: 1, solid: true },
      { type: 'bulletin_board', x: 18, y: 13, w: 1, h: 1, solid: true, label: 'Papan Info Bisnis' },
      { type: 'flower_bed', x: 38, y: 14, w: 2, h: 1, solid: true },
      { type: 'flower_bed', x: 47, y: 14, w: 2, h: 1, solid: true },
      { type: 'bush', x: 64, y: 14, w: 1, h: 1, solid: true },
      { type: 'bush', x: 80, y: 14, w: 1, h: 1, solid: true },
      { type: 'fountain', x: 18, y: 26, w: 2, h: 2, solid: true },
      { type: 'flower_bed', x: 21, y: 26, w: 2, h: 1, solid: true },
      { type: 'flower_bed', x: 15, y: 28, w: 2, h: 1, solid: true },
      { type: 'bench', x: 15, y: 26, w: 2, h: 1, solid: true },
      { type: 'bench', x: 15, y: 31, w: 2, h: 1, solid: true },
      { type: 'hoop', x: 33, y: 25, w: 1, h: 1, solid: true },
      { type: 'kaki_lima_cart', x: 46, y: 26, w: 2, h: 1, solid: true, label: 'Plaza Kuliner Sate Taichan' },
      { type: 'kaki_lima_cart', x: 52, y: 26, w: 2, h: 1, solid: true, label: 'Dimsum & Minuman' },
      { type: 'bench', x: 78, y: 26, w: 2, h: 1, solid: true },
      { type: 'flower_bed', x: 82, y: 26, w: 2, h: 1, solid: true },
      { type: 'bench', x: 112, y: 28, w: 2, h: 1, solid: true },
      { type: 'lamp', x: 15, y: 14, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 38, y: 14, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 64, y: 14, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 90, y: 14, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 112, y: 14, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 27, y: 21, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 55, y: 21, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 87, y: 21, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 23, y: 38, w: 1, h: 1, solid: false },
      { type: 'lamp', x: 71, y: 38, w: 1, h: 1, solid: false },

      // Boulevard Transit Hubs (Bus & Ojol)
      { type: 'shelter_tj', x: 11, y: 21, w: 4, h: 1, solid: true, label: 'Halte TJ Sudirman' },
      { type: 'ojol_sign', x: 24, y: 21, w: 1, h: 1, solid: true, label: 'OjolGo Sudirman' },
      { type: 'terminal_bus', x: 40, y: 21, w: 5, h: 1, solid: true, label: 'Terminal Bus Sudirman' },

      // Rail Corridor Stations (Directly beside MRT & KRL tracks!)
      { type: 'station_mrt', x: 59, y: 37, w: 5, h: 1, solid: true, label: 'Stasiun MRT Bundaran' },
      { type: 'tap_gate', x: 64, y: 37, w: 1, h: 1, solid: false, label: 'Gate E-Money' },
      { type: 'station_krl', x: 78, y: 43, w: 5, h: 1, solid: true, label: 'Stasiun KRL Sudirman' },
      { type: 'tap_gate', x: 83, y: 43, w: 1, h: 1, solid: false, label: 'Gate E-Money' },
      // Safety barrier railings separating sidewalks/platforms from live rail tracks
      { type: 'rail_fence', x: 0, y: 38, w: 23, h: 1, solid: false },
      { type: 'rail_fence', x: 28, y: 38, w: 30, h: 1, solid: false },
      { type: 'rail_fence', x: 76, y: 38, w: 52, h: 1, solid: false },
      { type: 'rail_fence', x: 0, y: 44, w: 76, h: 1, solid: false },
      { type: 'rail_fence', x: 85, y: 44, w: 43, h: 1, solid: false }
    ];
    stampProps(props, col);

    const interactables: InteractableDef[] = [
      { x: 10, y: 14, label: 'Masuk Menara Nusantara', actionId: 'enter_kantor' },
      { x: 26, y: 14, label: 'Masuk Studio Kreatif Nusantara', actionId: 'enter_kantor_kreatif' },
      { x: 43, y: 14, label: 'Masuk Grand Plaza Mall', actionId: 'enter_mall' },
      { x: 60, y: 14, label: 'Masuk Wisma Nusantara Fintech', actionId: 'enter_kantor_fintech' },
      { x: 76, y: 14, label: 'Masuk TechNova HQ', actionId: 'enter_kantor_technova' },
      { x: 91, y: 12, label: 'Masuk Resto & Lounge TechNova', actionId: 'enter_resto_technova' },
      { x: 104, y: 12, label: 'Masuk Galeri Seni Kota', actionId: 'enter_galeri' },
      { x: 118, y: 14, label: 'Masuk Hotel Grand Sudirman', actionId: 'enter_hotel_sudirman' },
      { x: 8, y: 32, label: 'Masuk Bank Sentral M-Cuan', actionId: 'enter_bank_pusat' },
      { x: 65, y: 31, label: 'Masuk Coworking & Kopi Sudirman', actionId: 'enter_coworking_kota' },
      { x: 104, y: 31, label: 'Masuk Bioskop Megaplex Sudirman', actionId: 'enter_bioskop' },

      { x: 3, y: 15, label: 'ATM M-Cuan Sudirman', actionId: 'atm' },
      { x: 18, y: 14, label: 'Baca Papan Info Karier CBD', actionId: 'bulletin', actionArg: 'sudirman' },
      { x: 33, y: 27, label: 'Main Basket Kota (+Kesehatan +Mood)', actionId: 'basketball' },
      { x: 47, y: 27, label: 'Kuliner Malam Sate Taichan', actionId: 'shop', actionArg: 'kuliner' },
      { x: 53, y: 27, label: 'Gerobak Gorengan & Es Doger', actionId: 'shop', actionArg: 'gorengan' },
      { x: 15, y: 27, label: 'Duduk Santai di Plaza Sudirman', actionId: 'sit', actionArg: 'Plaza Sudirman' },
      { x: 80, y: 27, label: 'Duduk di Taman Kolam Timur CBD', actionId: 'sit', actionArg: 'Taman Timur Sudirman' },

      { x: 13, y: 22, label: 'Halte TransJakarta Sudirman', actionId: 'transit', actionArg: 'tj' },
      { x: 24, y: 22, label: 'Pangkalan OjolGo Sudirman', actionId: 'transit', actionArg: 'ojol' },
      { x: 42, y: 22, label: 'Terminal Bus Sudirman', actionId: 'transit', actionArg: 'terminal' },
      { x: 61, y: 38, label: 'Stasiun MRT Bundaran (Peron Rel)', actionId: 'transit', actionArg: 'mrt' },
      { x: 80, y: 44, label: 'Stasiun KRL Sudirman Baru (Peron Rel)', actionId: 'transit', actionArg: 'krl' },
      { x: 1, y: 18, label: 'Jalan Tol Menuju Tebet', actionId: 'highway', actionArg: 'distrik_kos' }
    ];

    const ambientActors: AmbientActor[] = [
      {
        id: 'kota_ilham',
        name: 'Ilham',
        age: 26,
        role: 'Analis Junior',
        x: 15,
        y: 15,
        dir: 'left',
        pose: 'stand',
        patrolAxis: 'x',
        patrolRange: 4,
        bubbleText: 'Kejar meeting pagi!',
        accentColor: '#74c0fc',
        portraitUrl: '/src/assets/images/portrait_cbd_analyst_1796840161943.jpg',
        spec: { skin: '#ebc09d', hair: '#1d1c24', shirt: '#343a40', pants: '#1f2329', tie: '#d94e4e', glasses: true },
        tipLine: 'Tips Karier: Setiap perusahaan kini punya gedung kantor sendiri di Sudirman—Kreatif Nusantara, Wisma Fintech, hingga TechNova HQ!',
        dialogLines: ['Sekarang kawasan Sudirman jauh lebih megah dengan empat gedung perkantoran utama.', 'Jangan lupa cek gedung tempatmu bekerja sebelum mulai shift ya!']
      },
      {
        id: 'kota_clara',
        name: 'Clara',
        age: 25,
        role: 'Konsultan Brand',
        x: 31,
        y: 15,
        dir: 'left',
        pose: 'stand',
        patrolAxis: 'x',
        patrolRange: 3,
        accentColor: '#e599f7',
        portraitUrl: '/src/assets/images/portrait_mall_fashionista_1796840164075.jpg',
        spec: { skin: '#dca782', hair: '#2b1e1a', shirt: '#6c4975', pants: '#252630', longHair: true },
        tipLine: 'Info Love Interest: Alya di Studio Kreatif Nusantara, Bintang di Wisma Fintech, Mitha di Bioskop Megaplex, dan Dimas di TechNova HQ!',
        dialogLines: ['Grand Plaza Mall, Bioskop Megaplex, dan Studio Kreatif Nusantara dekat sekali dari peron MRT!']
      },
      {
        id: 'kota_dina',
        name: 'Dina',
        age: 24,
        role: 'Komuter MRT',
        x: 56,
        y: 23,
        dir: 'down',
        pose: 'stand',
        accentColor: '#4ecdc4',
        portraitUrl: '/src/assets/images/anime_rina_portrait_1796834526446.jpg',
        spec: { skin: '#e8b994', hair: '#3b241d', shirt: '#2a9d8f', pants: '#264653', longHair: true },
        tipLine: 'Info Transit: Stasiun MRT & Stasiun KRL Sudirman sekarang turun langsung ke peron jalur rel selatan!',
        dialogLines: ['MRT Bundaran tepat waktu terus, tinggal jalan lurus ke selatan lewat zebra crossing!']
      },
      {
        id: 'kota_reno',
        name: 'Reno',
        age: 23,
        role: 'Anak Basket Sudirman',
        x: 35,
        y: 29,
        dir: 'up',
        pose: 'stand',
        patrolAxis: 'x',
        patrolRange: 3,
        bubbleText: 'Tiga angka!',
        accentColor: '#ff922b',
        portraitUrl: '/src/assets/images/portrait_raka_fit_1798723253129.jpg',
        spec: {
          skin: '#d49d74',
          hair: '#1d1c24',
          shirt: '#f76707',
          pants: '#212529',
          portrait: { hairStyle: 'spiky', eyeColor: '#4f2814', outfitStyle: 'sport', bgTint: '#362319' }
        },
        tipLine: 'Tips Sehat: Main basket di lapangan kota ini menaikkan Kesehatan, Mood, sekaligus XP!',
        dialogLines: ['Abis kerja enak banget langsung tanding basket di sini!']
      },
      {
        id: 'kota_kevin',
        name: 'Kevin',
        age: 27,
        role: 'Food Blogger',
        x: 50,
        y: 29,
        dir: 'left',
        pose: 'stand',
        patrolAxis: 'x',
        patrolRange: 2,
        bubbleText: 'Taichan mantap!',
        accentColor: '#ffd43b',
        portraitUrl: '/src/assets/images/manhwa_dimas_1796830799905.jpg',
        spec: {
          skin: '#f0c4a0',
          hair: '#2b1e1a',
          shirt: '#fab005',
          pants: '#2b2d42',
          glasses: true,
          portrait: { hairStyle: 'side', eyeColor: '#453219', outfitStyle: 'casual', bgTint: '#332b19' }
        },
        tipLine: 'Gosip Kuliner: Coworking Sudirman di seberang plaza punya kopi enak dan Wi-Fi super cepat!',
        dialogLines: ['Plaza kuliner malam Sudirman selalu penuh aroma sate taichan dan dimsum hangat!']
      },
      {
        id: 'kota_citra',
        name: 'Citra',
        age: 26,
        role: 'Kurator Muda Galeri',
        x: 102,
        y: 13,
        dir: 'down',
        pose: 'stand',
        accentColor: '#ff9e6d',
        portraitUrl: '/src/assets/images/portrait_reina_1798723282784.jpg',
        spec: {
          skin: '#f0c4a0',
          hair: '#2b1e1a',
          shirt: '#c95f3b',
          pants: '#252630',
          longHair: true,
          portrait: { hairStyle: 'bob', eyeColor: '#6b3226', outfitStyle: 'casual', bgTint: '#36221e' }
        },
        tipLine: 'Tips Galeri: Melihat lukisan di dalam Galeri Seni Kota memberi Mood +22 dan XP gratis lho!',
        dialogLines: ['Masuk aja ke Galeri Seni Kota atau menginap mewah di Hotel Grand Sudirman di sebelah timur!']
      },
      {
        id: 'kota_bimo',
        name: 'Bimo',
        age: 32,
        role: 'Arsitek Gedung',
        x: 79,
        y: 28,
        dir: 'right',
        pose: 'stand',
        patrolAxis: 'x',
        patrolRange: 3,
        accentColor: '#74c0fc',
        portraitUrl: '/src/assets/images/manhwa_budi_1796830801372.jpg',
        spec: {
          skin: '#d8a47f',
          hair: '#221d1a',
          shirt: '#4c6ef5',
          pants: '#212529',
          portrait: { hairStyle: 'short', eyeColor: '#253966', outfitStyle: 'blazer', bgTint: '#1b263d' }
        },
        tipLine: 'Info Properti: Kunjungi Perumahan Harmoni di kawasan Tebet Timur untuk beli rumah impian pertamamu!',
        dialogLines: ['Taman Timur Sudirman ini menyegarkan mata setelah menatap layar monitor seharian di TechNova HQ.']
      },
      {
        id: 'kota_olga',
        name: 'Olga',
        age: 30,
        role: 'Penjual Dimsum',
        x: 55,
        y: 27,
        dir: 'left',
        pose: 'stand',
        accentColor: '#ff8787',
        portraitUrl: '/src/assets/images/anime_yanti_portrait_1796834526673.jpg',
        spec: { skin: '#e8b994', hair: '#2a1d19', shirt: '#e63946', pants: '#2b2d42', apron: true, longHair: true },
        tipLine: 'Promo Malam: Sate Taichan + Lontong bikin kenyang 100% sampai besok pagi!',
        dialogLines: ['Silakan mampir, dimsum & sate taichannya baru matang hangat!']
      },
      {
        id: 'kota_hendri_mrt',
        name: 'Petugas Hendri',
        age: 33,
        role: 'Kepala Peron MRT & KRL Sudirman',
        x: 64,
        y: 38,
        dir: 'down',
        pose: 'stand',
        bubbleText: 'Peron MRT & KRL di sini!',
        accentColor: '#72efdd',
        portraitUrl: '/src/assets/images/manhwa_hendra_1796830801051.jpg',
        spec: {
          skin: '#d8a47f',
          hair: '#1f242e',
          shirt: '#1d4e89',
          pants: '#1a202c',
          cap: '#1d4e89',
          portrait: { hairStyle: 'short', eyeColor: '#1d4e89', outfitStyle: 'blazer', bgTint: '#142438' }
        },
        tipLine: 'Info Stasiun: Jalur MRT ada di peron utara rel, sementara KRL Sudirman Baru berada di peron selatan lewat zebra crossing!',
        dialogLines: ['Stasiun MRT Bundaran dan Stasiun KRL Sudirman siap melayani perjalanan ke Tebet maupun Mekar Sari.']
      }
    ];

    maps.pusat_kota = {
      id: 'pusat_kota',
      name: 'Koridor Bisnis Pusat Kota (Sudirman)',
      outdoor: true,
      w,
      h,
      ground,
      col,
      buildings,
      trees,
      props,
      interactables,
      ambientActors,
      traffic: [
        { laneY: 17 * 32 - 8, dir: 1, type: 'bus', x: 80, speed: 128 },
        { laneY: 18 * 32 + 4, dir: 1, type: 'car_#4b8f72', x: 600, speed: 172 },
        { laneY: 19 * 32 + 8, dir: -1, type: 'car_#e09f3e', x: 1400, speed: 176 },
        { laneY: 19 * 32 + 12, dir: -1, type: 'ojol', x: 360, speed: 195 },
        { laneY: 39 * 32 + 2, dir: -1, type: 'mrt', x: 2050, speed: 205 },
        { laneY: 45 * 32 + 2, dir: 1, type: 'krl', x: 320, speed: 195 }
      ]
    };
  }

  // ============================================================================
  // INTERIORS HELPER
  // ============================================================================
  function makeInterior(
    id: string,
    name: string,
    w: number,
    h: number,
    floorTile: string,
    exitX: number,
    exitY: number,
    exitActionId: string,
    furnitures: PropDef[],
    interactables: InteractableDef[],
    ambientActors: AmbientActor[] = []
  ) {
    const ground = makeGrid(w, h, floorTile);
    const col = makeColGrid(w, h, 0);
    fillRect(ground, 0, 0, w, 2, 'int_wall');
    fillRect(col, 0, 0, w, 2, 1);
    fillRect(col, 0, 0, 1, h, 1);
    fillRect(col, w - 1, 0, 1, h, 1);
    fillRect(col, 0, h - 1, w, 1, 1);
    // Furniture marked solid must participate in the same tile collision grid as room walls.
    // Previously these props were rendered but never stamped, allowing the player to walk through them.
    stampProps(furnitures, col);
    // A real doorway must cut through BOTH the walkable threshold and the south wall.
    // exitY is the interior approach tile; the wall itself is row h - 1.
    // Clear after stamping props so no furniture can accidentally seal the exit.
    const doorwayX = Math.max(1, Math.min(w - 2, exitX));
    if (col[exitY]) col[exitY][doorwayX] = 0;
    if (col[h - 1]) col[h - 1][doorwayX] = 0;
    // Keep only outer cutaway room walls and explicitly solid furniture collidable.
    const list = [...interactables, { x: exitX, y: exitY, label: 'Keluar Bangunan', actionId: exitActionId }];
    maps[id] = {
      id,
      name,
      outdoor: false,
      w,
      h,
      ground,
      col,
      buildings: [],
      trees: [],
      props: furnitures,
      interactables: list,
      traffic: [],
      ambientActors,
      exitPos: { x: exitX, y: exitY }
    };
  }

  // 3. kamar_kos (14x11)
  makeInterior(
    'kamar_kos',
    'Kamar Kos Mawar No. 04',
    14,
    11,
    'studio_tile',
    7,
    9,
    'exit_kamar_kos',
    [
      { type: 'rug_warm', x: 4, y: 5, w: 2, h: 3, solid: false },
      { type: 'bath_mat', x: 10, y: 7, w: 1, h: 2, solid: false },
      { type: 'bed', x: 1, y: 3, w: 3, h: 4, solid: true },
      { type: 'trash_bin', x: 1, y: 7, w: 1, h: 1, solid: true },
      { type: 'shoe_rack', x: 1, y: 8, w: 3, h: 1, solid: true },
      { type: 'desk_pc', x: 5, y: 2, w: 3, h: 2, solid: true },
      { type: 'chair_office', x: 6, y: 4, w: 1, h: 1, solid: false },
      { type: 'wardrobe', x: 8, y: 2, w: 3, h: 2, solid: true },
      { type: 'fridge', x: 11, y: 2, w: 2, h: 2, solid: true },
      { type: 'side_credenza', x: 12, y: 6, w: 1, h: 3, solid: true },
      { type: 'doormat', x: 7, y: 9, w: 1, h: 1, solid: false }
    ],
    [
      { x: 4, y: 5, label: 'Tidur di Kasur (Pulihkan Energi & Ganti Hari)', actionId: 'sleep' },
      { x: 2, y: 7, label: 'Tidur di Kasur', actionId: 'sleep' },
      { x: 6, y: 4, label: 'Meja Kerja / Laptop (Freelance & Belajar)', actionId: 'desk' },
      { x: 5, y: 4, label: 'Meja Kerja / Laptop', actionId: 'desk' },
      { x: 9, y: 4, label: 'Lemari Pakaian (Ganti Outfit)', actionId: 'wardrobe' },
      { x: 10, y: 4, label: 'Lemari Pakaian (Ganti Outfit)', actionId: 'wardrobe' },
      { x: 11, y: 4, label: 'Buka Kulkas Kos (Minum Air Dingin)', actionId: 'kos_fridge' },
      { x: 11, y: 7, label: 'Rak Buku Kos (Baca Artikel Ringan +XP)', actionId: 'read_bookshelf' },
      { x: 11, y: 8, label: 'Masuk Kamar Mandi Kos', actionId: 'enter_kamar_mandi_kos' },
      { x: 10, y: 8, label: 'Masuk Kamar Mandi Kos', actionId: 'enter_kamar_mandi_kos' }
    ]
  );

  // 3A. kamar_mandi_kos (14x11) — Bathroom inside Kos Mawar
  makeInterior(
    'kamar_mandi_kos',
    'Kamar Mandi Kos Mawar No. 04',
    14,
    11,
    'studio_tile',
    7,
    9,
    'exit_kamar_mandi_kos',
    [],
    [
      { x: 4, y: 3, label: 'Mandi Shower Segar (+100% Kebersihan +Mood)', actionId: 'shower' },
      { x: 10, y: 4, label: 'Basuh Muka di Bak Mandi & Gayung (+Kebersihan +Energi)', actionId: 'shower' },
      { x: 2, y: 6, label: 'Sikat Gigi & Cuci Muka di Wastafel (+Segar)', actionId: 'shower' },
      { x: 11, y: 8, label: 'Gunakan Kloset Bersih (+Lega)', actionId: 'sit', actionArg: 'Kamar Mandi Kos' }
    ]
  );

  // 3M. warung_madura (16x12) — Iconic 24-Hour Warung Madura
  makeInterior(
    'warung_madura',
    'Warung Madura 24 Jam',
    16,
    12,
    'studio_tile',
    8,
    10,
    'exit_warung_madura',
    [],
    [
      { x: 3, y: 9, label: 'Belanja Jajanan, Indomie & Kopi 24 Jam', actionId: 'shop', actionArg: 'minimarket' },
      { x: 5, y: 9, label: 'Top-Up E-Money / Pulsa di Kasir', actionId: 'shop', actionArg: 'minimarket' },
      { x: 11, y: 9, label: 'Beli Bensin Eceran Pertamini (Isi Motor)', actionId: 'warung_water' },
      { x: 13, y: 4, label: 'Ambil Minuman Dingin dari Kulkas', actionId: 'shop', actionArg: 'minimarket' }
    ],
    [
      {
        id: 'madura_cak_hasan',
        name: 'Cak Hasan',
        age: 34,
        role: 'Penjaga Warung Madura 24 Jam',
        x: 3,
        y: 7,
        dir: 'down',
        pose: 'stand',
        accentColor: '#ff7b54',
        portraitUrl: '/src/assets/images/portrait_kampung_angkringan_1796974079081.jpg',
        spec: {
          skin: '#d9a47e',
          hair: '#1f1a18',
          shirt: '#c4312d',
          pants: '#2b2d42',
          cap: '#3a2822',
          portrait: { hairStyle: 'short', eyeColor: '#3a2822', outfitStyle: 'casual', bgTint: '#3d1c1a' }
        },
        tipLine: 'Info Warung Madura: Buka nonstop 24 jam bahkan pas kiamat pun katanya setengah hari tutupnya!',
        dialogLines: ['Monggo mas/mbak! Mau mie instan, kopi sachet, bensin eceran, atau top-up e-money? Semua ada 24 jam!']
      }
    ]
  );

  // 3B. rumah_pribadi (20x14) — Private House in Perumahan Harmoni Tebet
  makeInterior(
    'rumah_pribadi',
    'Rumah Pribadi Harmoni Tebet',
    20,
    14,
    'wood_floor',
    10,
    12,
    'exit_rumah_pribadi',
    [
      { type: 'rug_warm', x: 8, y: 6, w: 4, h: 3, solid: false },
      { type: 'bath_mat', x: 16, y: 9, w: 2, h: 2, solid: false },
      { type: 'king_bed', x: 1, y: 3, w: 3, h: 4, solid: true },
      { type: 'wardrobe', x: 5, y: 2, w: 3, h: 2, solid: true },
      { type: 'desk_pc', x: 9, y: 2, w: 3, h: 2, solid: true },
      { type: 'chair_office', x: 10, y: 4, w: 1, h: 1, solid: false },
      { type: 'kitchen_modern', x: 13, y: 2, w: 4, h: 2, solid: true },
      { type: 'fridge', x: 17, y: 2, w: 2, h: 2, solid: true },
      { type: 'sofa_modern', x: 8, y: 7, w: 3, h: 2, solid: true },
      { type: 'family_dining', x: 13, y: 6, w: 3, h: 2, solid: true },
      { type: 'shower', x: 16, y: 10, w: 2, h: 2, solid: true },
      { type: 'plant', x: 2, y: 10, w: 1, h: 1, solid: true },
      { type: 'plant', x: 14, y: 11, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 10, y: 12, w: 1, h: 1, solid: false }
    ],
    [
      { x: 4, y: 5, label: 'Tidur di Ranjang Utama (100% Energi + Mood)', actionId: 'sleep' },
      { x: 2, y: 7, label: 'Tidur di Ranjang Utama', actionId: 'sleep' },
      { x: 6, y: 4, label: 'Lemari Pakaian (Ganti Outfit)', actionId: 'wardrobe' },
      { x: 10, y: 4, label: 'Meja Kerja Pribadi (Freelance & Belajar)', actionId: 'desk' },
      { x: 14, y: 4, label: 'Dapur Modern (Masak Gratis Kenyang 100%)', actionId: 'house_cook' },
      { x: 17, y: 4, label: 'Kulkas Rumah (Minum Segar Gratis)', actionId: 'kos_fridge' },
      { x: 9, y: 9, label: 'Sofa Ruang Keluarga (Santai +Mood +Energi)', actionId: 'sit', actionArg: 'Sofa Rumah Pribadi' },
      { x: 15, y: 10, label: 'Kamar Mandi Pribadi (+Kebersihan 100%)', actionId: 'shower' }
    ]
  );

  // 3C. kantor_properti (16x12) — Galeri Properti Harmoni
  makeInterior(
    'kantor_properti',
    'Galeri Properti Harmoni Tebet',
    16,
    12,
    'marble_floor',
    8,
    10,
    'exit_kantor_properti',
    [
      { type: 'rug_office', x: 6, y: 5, w: 4, h: 3, solid: false },
      { type: 'counter', x: 4, y: 3, w: 4, h: 1, solid: true },
      { type: 'model_house_display', x: 6, y: 5, w: 3, h: 2, solid: true },
      { type: 'lounge_sofa', x: 2, y: 7, w: 3, h: 2, solid: true },
      { type: 'lounge_sofa', x: 11, y: 7, w: 3, h: 2, solid: true },
      { type: 'plant', x: 1, y: 2, w: 1, h: 1, solid: true },
      { type: 'plant', x: 14, y: 2, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 8, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 6, y: 4, label: 'Beli Rumah Cluster / Rumah Impian (Galeri Properti)', actionId: 'property_shop' },
      { x: 7, y: 7, label: 'Lihat Maket Perumahan Harmoni (+Mood +XP)', actionId: 'read_bookshelf' },
      { x: 3, y: 9, label: 'Duduk di Lounge Galeri Properti', actionId: 'sit', actionArg: 'Galeri Properti' }
    ],
    [
      {
        id: 'prop_staf',
        name: 'Fajar (Marketing)',
        age: 28,
        role: 'Konsultan KPR Harmoni',
        x: 11,
        y: 4,
        dir: 'down',
        pose: 'stand',
        accentColor: '#72efdd',
        portraitUrl: '/src/assets/images/portrait_prop_fajar_1798725596574.jpg',
        spec: {
          skin: '#e8b994',
          hair: '#221d1a',
          shirt: '#1e6b52',
          pants: '#222833',
          tie: '#ffd166',
          portrait: { hairStyle: 'short', eyeColor: '#1b4332', outfitStyle: 'blazer', bgTint: '#162b24' }
        },
        tipLine: 'Info Properti: Setelah membeli Rumah Cluster (Rp 28jt) atau Rumah Impian (Rp 85jt), pintu rumah Harmoni terbuka & sewa kos langsung gratis!',
        dialogLines: ['Selamat datang di Galeri Properti Harmoni! Mau cek unit rumah cluster atau langsung beli di meja resepsionis?']
      }
    ]
  );

  // 3D. apartemen (20x14) — Lobby & Suite Apartemen Asri Tebet
  makeInterior(
    'apartemen',
    'Lobby & Suite Apartemen Asri',
    20,
    14,
    'marble_floor',
    10,
    12,
    'exit_apartemen',
    [
      { type: 'rug_office', x: 2, y: 7, w: 4, h: 3, solid: false },
      { type: 'rug_warm', x: 13, y: 6, w: 4, h: 3, solid: false },
      { type: 'bath_mat', x: 16, y: 9, w: 2, h: 1, solid: false },
      { type: 'counter', x: 2, y: 3, w: 4, h: 1, solid: true },
      { type: 'vending_machine', x: 7, y: 2, w: 1, h: 1, solid: true },
      { type: 'pantry_coffee', x: 9, y: 2, w: 2, h: 1, solid: true },
      { type: 'kitchen_modern', x: 12, y: 2, w: 3, h: 2, solid: true },
      { type: 'king_bed', x: 16, y: 3, w: 3, h: 3, solid: true },
      { type: 'lounge_sofa', x: 2, y: 8, w: 3, h: 2, solid: true },
      { type: 'sofa_modern', x: 13, y: 7, w: 3, h: 2, solid: true },
      { type: 'shower', x: 16, y: 10, w: 2, h: 2, solid: true },
      { type: 'plant', x: 1, y: 11, w: 1, h: 1, solid: true },
      { type: 'plant', x: 18, y: 2, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 10, y: 12, w: 1, h: 1, solid: false }
    ],
    [
      { x: 4, y: 4, label: 'Resepsionis Apartemen (Info Unit & Hunian)', actionId: 'apartemen_info' },
      { x: 10, y: 3, label: 'Naik Lift ke Unit Suite Apartemen', actionId: 'enter_kamar_apartemen' },
      { x: 12, y: 3, label: 'Naik Lift ke Unit Suite Apartemen', actionId: 'enter_kamar_apartemen' },
      { x: 15, y: 4, label: 'Coffee Corner Lobby (+Mood +Energi)', actionId: 'office_coffee' },
      { x: 3, y: 10, label: 'Duduk di Sofa Lobby Apartemen (+Mood)', actionId: 'sit', actionArg: 'Lobby Apartemen' }
    ],
    [
      {
        id: 'apt_resepsionis',
        name: 'Rani (Resepsionis)',
        age: 25,
        role: 'Concierge Apartemen Asri',
        x: 3,
        y: 4,
        dir: 'down',
        pose: 'stand',
        accentColor: '#74c0fc',
        portraitUrl: '/src/assets/images/portrait_apt_rani_1798725596315.jpg',
        spec: {
          skin: '#f2c8a8',
          hair: '#2b1e1a',
          shirt: '#2a4159',
          pants: '#1c2430',
          longHair: true,
          portrait: { hairStyle: 'bun', eyeColor: '#1e3a5f', outfitStyle: 'blazer', bgTint: '#162436' }
        },
        tipLine: 'Info Apartemen: Kalau sudah menebus Down Payment Apartemen di Grand Plaza Mall, kamu bebas memakai Unit Suite, dapur & ranjang mewah di kanan!',
        dialogLines: ['Selamat datang di Apartemen Asri Tebet! Jalur depan sudah ditata rapi biar penghuni nyaman berjalan kaki ke stasiun.']
      }
    ]
  );

  // 4. warung (16x12)
  makeInterior(
    'warung',
    'Warung Makan Mbak Yanti',
    16,
    12,
    'checker_floor',
    7,
    10,
    'exit_warung',
    [
      { type: 'side_bar_counter', x: 1, y: 5, w: 1, h: 4, solid: true },
      { type: 'warteg_case', x: 2, y: 2, w: 9, h: 2, solid: true },
      { type: 'chiller', x: 11, y: 2, w: 2, h: 2, solid: true },
      { type: 'gallon_stand', x: 13, y: 5, w: 2, h: 2, solid: true },
      { type: 'plant', x: 14, y: 8, w: 1, h: 2, solid: true },
      { type: 'table_food', x: 4, y: 5, w: 2, h: 2, solid: true },
      { type: 'table_food', x: 9, y: 5, w: 2, h: 2, solid: true },
      { type: 'table_food', x: 4, y: 8, w: 2, h: 2, solid: true },
      { type: 'table_food', x: 9, y: 8, w: 2, h: 2, solid: true },
      { type: 'doormat', x: 7, y: 10, w: 2, h: 1, solid: false }
    ],
    [
      { x: 6, y: 4, label: 'Pesan Makanan di Warung Yanti', actionId: 'shop', actionArg: 'warung' },
      { x: 7, y: 4, label: 'Pesan Makanan di Warung Yanti', actionId: 'shop', actionArg: 'warung' },
      { x: 12, y: 6, label: 'Minum Air Galon Warung Gratis (+Haus)', actionId: 'warung_water' },
      { x: 3, y: 6, label: 'Duduk Makan Santai (+Mood)', actionId: 'sit', actionArg: 'Warung Yanti' },
      { x: 8, y: 10, label: 'Keluar Bangunan', actionId: 'exit_warung' }
    ],
    [
      {
        id: 'warung_andi',
        name: 'Mas Andi',
        age: 32,
        role: 'Pelanggan Tetap',
        x: 3,
        y: 5,
        dir: 'right',
        pose: 'sit',
        bubbleText: 'Sambalnya mantep!',
        accentColor: '#ff8787',
        portraitUrl: '/src/assets/images/portrait_bintang_1798723283799.jpg',
        spec: {
          skin: '#d49d74',
          hair: '#221d1a',
          shirt: '#457b9d',
          pants: '#1d3557',
          portrait: { hairStyle: 'short', eyeColor: '#263852', outfitStyle: 'casual', bgTint: '#1f2b38' }
        },
        tipLine: 'Rekomendasi: Ayam Geprek Lv.3 di sini ngasih mood +16 sekaligus kenyang seharian!',
        dialogLines: ['Ayam Geprek Level 3 di sini pedesnya bikin melek sampe sore!']
      },
      {
        id: 'warung_putri',
        name: 'Putri',
        age: 22,
        role: 'Tetangga Kos',
        x: 11,
        y: 6,
        dir: 'left',
        pose: 'sit',
        accentColor: '#ffa94d',
        portraitUrl: '/src/assets/images/portrait_hana_1798723283845.jpg',
        spec: {
          skin: '#e6b895',
          hair: '#3b241d',
          shirt: '#e76f51',
          pants: '#264653',
          longHair: true,
          portrait: { hairStyle: 'wavy', eyeColor: '#6b3b26', outfitStyle: 'casual', bgTint: '#36231c' }
        },
        tipLine: 'Tips Kos: Kalau dompet tipis jelang tgl 25, Mie Kuah Telor Rp 15.000 & air galon gratis sangat menolong!',
        dialogLines: ['Kalau akhir bulan ya Indomie Mbak Yanti penyelamat hidup!']
      }
    ]
  );

  // 5. minimarket (18x12)
  makeInterior(
    'minimarket',
    'MartKu 24 Jam',
    18,
    12,
    'marble_floor',
    8,
    10,
    'exit_minimarket',
    [
      { type: 'chiller', x: 11, y: 2, w: 4, h: 2, solid: true },
      { type: 'soft_serve_machine', x: 15, y: 2, w: 2, h: 2, solid: true },
      { type: 'cashier_desk', x: 2, y: 2, w: 6, h: 2, solid: true },
      { type: 'atm_kiosk', x: 1, y: 4, w: 2, h: 3, solid: true },
      { type: 'shelf_mart', x: 5, y: 4, w: 2, h: 4, solid: true },
      { type: 'shelf_mart', x: 8, y: 4, w: 2, h: 4, solid: true },
      { type: 'shelf_mart', x: 11, y: 4, w: 2, h: 4, solid: true },
      { type: 'vending_machine', x: 15, y: 5, w: 2, h: 2, solid: true },
      { type: 'ice_cream_freezer', x: 13, y: 7, w: 3, h: 2, solid: true },
      { type: 'aframe_sign', x: 1, y: 8, w: 2, h: 2, solid: true },
      { type: 'doormat', x: 8, y: 10, w: 2, h: 1, solid: false }
    ],
    [
      { x: 4, y: 4, label: 'Kasir MartKu (Belanja & Top-Up E-Money)', actionId: 'shop', actionArg: 'mart' },
      { x: 7, y: 4, label: 'Kasir MartKu (Belanja & Top-Up E-Money)', actionId: 'shop', actionArg: 'mart' },
      { x: 7, y: 6, label: 'Rak Jajanan & Minuman', actionId: 'shop', actionArg: 'mart' },
      { x: 3, y: 6, label: 'Promo & ATM M-Cuan MartKu', actionId: 'atm' },
      { x: 14, y: 6, label: 'Mesin Kopi & Es Krim MartKu', actionId: 'vending' },
      { x: 9, y: 10, label: 'Keluar Bangunan', actionId: 'exit_minimarket' }
    ],
    [
      {
        id: 'mart_kasir',
        name: 'Tio (Kasir)',
        age: 23,
        role: 'Kasir MartKu 24H',
        x: 3,
        y: 4,
        dir: 'down',
        pose: 'stand',
        bubbleText: 'Selamat datang!',
        accentColor: '#ff6b6b',
        portraitUrl: '/src/assets/images/portrait_mart_kasir_tio_1798725594426.jpg',
        spec: {
          skin: '#ebc09d',
          hair: '#221d1a',
          shirt: '#d63e3e',
          pants: '#222630',
          cap: '#d63e3e',
          portrait: { hairStyle: 'short', eyeColor: '#591b1b', outfitStyle: 'sport', bgTint: '#361a1a' }
        },
        tipLine: 'Info MartKu: Di kasir ini tersedia Buket Bunga & Sketchbook buat kado ulang tahun teman spesialmu!',
        dialogLines: ['Selamat datang di MartKu! Bisa top-up E-Money Rp 50.000 langsung di kasir!']
      },
      {
        id: 'mart_pembeli1',
        name: 'Lia',
        age: 24,
        role: 'Pembeli',
        x: 7,
        y: 5,
        dir: 'right',
        pose: 'stand',
        patrolAxis: 'y',
        patrolRange: 2,
        accentColor: '#74c0fc',
        portraitUrl: '/src/assets/images/manhwa_alya_portrait_1796831903029.jpg',
        spec: {
          skin: '#d8a47f',
          hair: '#2b1e1a',
          shirt: '#5b8c73',
          pants: '#2f3542',
          longHair: true,
          portrait: { hairStyle: 'bob', eyeColor: '#284a39', outfitStyle: 'casual', bgTint: '#1b2b23' }
        },
        tipLine: 'Tips Lembur: Stok Kopi Susu Gula Aren di tas sangat membantu kalau energi drop di tengah hari!',
        dialogLines: ['Lagi nyari kopi gula aren botolan buat nemenin lembur malam ini!']
      }
    ]
  );

  // 6. kafe (16x13)
  makeInterior(
    'kafe',
    'Kafe Senja — Coffee & Chill',
    16,
    13,
    'wood_floor',
    7,
    11,
    'exit_kafe',
    [
      { type: 'side_bar_counter', x: 1, y: 4, w: 2, h: 6, solid: true },
      { type: 'coffee_grinder_shelf', x: 2, y: 2, w: 3, h: 2, solid: true },
      { type: 'espresso_bar', x: 5, y: 2, w: 6, h: 2, solid: true },
      { type: 'chiller', x: 13, y: 2, w: 2, h: 3, solid: true },
      { type: 'table_cafe', x: 3, y: 6, w: 2, h: 1, solid: true },
      { type: 'table_cafe', x: 3, y: 8, w: 2, h: 2, solid: true },
      { type: 'table_cafe', x: 7, y: 7, w: 2, h: 2, solid: true },
      { type: 'lounge_sofa', x: 11, y: 7, w: 4, h: 3, solid: true },
      { type: 'doormat', x: 7, y: 11, w: 2, h: 1, solid: false }
    ],
    [
      { x: 7, y: 4, label: 'Barista Kafe Senja (Pesan Kopi & Kue)', actionId: 'shop', actionArg: 'kafe' },
      { x: 8, y: 4, label: 'Barista Kafe Senja (Pesan Kopi & Kue)', actionId: 'shop', actionArg: 'kafe' },
      { x: 9, y: 8, label: 'Meja Kafe (Ngopi Santai +Mood)', actionId: 'sit', actionArg: 'Kafe Senja' },
      { x: 11, y: 10, label: 'Sofa Nyaman Kafe Senja (+Energi +Mood)', actionId: 'sit', actionArg: 'Sofa Kafe Senja' },
      { x: 3, y: 4, label: 'Rak Biji Kopi & Majalah Desain (+XP Ringan)', actionId: 'read_bookshelf' },
      { x: 8, y: 11, label: 'Keluar Bangunan', actionId: 'exit_kafe' }
    ],
    [
      {
        id: 'kafe_barista',
        name: 'Bagas (Barista)',
        age: 27,
        role: 'Head Barista',
        x: 6,
        y: 4,
        dir: 'down',
        pose: 'stand',
        bubbleText: 'Aroma kopi segar~',
        accentColor: '#e8b478',
        portraitUrl: '/src/assets/images/portrait_cafe_barista_1796840162365.jpg',
        spec: { skin: '#e8b994', hair: '#2b1e1a', shirt: '#3b2820', pants: '#1f2229', apron: true },
        tipLine: 'Rahasia Barista: Alya, Gabriella, Reina, dan Siska sering berkunjung kemari di sore dan pagi hari!',
        dialogLines: ['Duduk di sofa pojok sambil dengerin musik lo-fi paling pas buat recharge mood!']
      },
      {
        id: 'kafe_tania',
        name: 'Mbak Ayu',
        age: 26,
        role: 'Barista Pastry',
        x: 9,
        y: 4,
        dir: 'down',
        pose: 'stand',
        accentColor: '#f783ac',
        portraitUrl: '/src/assets/images/anime_girl_chic_1796834527773.jpg',
        spec: { skin: '#f0c4a0', hair: '#2b1e1a', shirt: '#7a4b2c', pants: '#1f2229', apron: true, longHair: true },
        tipLine: 'Menu Favorit: Iced Matcha Latte di sini disukai hampir semua kenalan spesialmu lho!',
        dialogLines: ['Kue lapis dan roti bakar coklat kejunya baru keluar dari panggangan!']
      }
    ]
  );

  // 7A. kantor (22x15) — Menara Nusantara (PT Maju Jaya / PT Kilat Commerce)
  makeInterior(
    'kantor',
    'Menara Nusantara — PT Maju Jaya & Kilat',
    22,
    15,
    'marble_floor',
    10,
    13,
    'exit_kantor',
    [
      { type: 'rug_office', x: 14, y: 8, w: 6, h: 4, solid: false },
      { type: 'rug_warm', x: 2, y: 9, w: 4, h: 3, solid: false },
      { type: 'whiteboard', x: 14, y: 0, w: 4, h: 1, solid: false },
      { type: 'wall_window', x: 6, y: 0, w: 4, h: 2, solid: false },
      { type: 'wall_window', x: 10, y: 0, w: 3, h: 2, solid: false },
      { type: 'wall_clock', x: 1, y: 0, w: 1, h: 1, solid: false },
      { type: 'ac_unit', x: 3, y: 0, w: 2, h: 1, solid: false },
      { type: 'counter', x: 3, y: 4, w: 3, h: 1, solid: true },
      { type: 'desk_pc', x: 9, y: 4, w: 2, h: 1, solid: true },
      { type: 'chair_office', x: 9, y: 5, w: 1, h: 1, solid: false },
      { type: 'desk_pc', x: 14, y: 4, w: 2, h: 1, solid: true },
      { type: 'chair_office', x: 15, y: 5, w: 1, h: 1, solid: false },
      { type: 'desk_pc', x: 9, y: 8, w: 2, h: 1, solid: true },
      { type: 'office_printer', x: 19, y: 5, w: 1, h: 1, solid: true },
      { type: 'water_dispenser', x: 17, y: 2, w: 1, h: 1, solid: true },
      { type: 'pantry_coffee', x: 19, y: 2, w: 2, h: 1, solid: true },
      { type: 'meeting_table', x: 15, y: 9, w: 3, h: 2, solid: true },
      { type: 'lounge_sofa', x: 3, y: 10, w: 2, h: 1, solid: true },
      { type: 'plant', x: 1, y: 12, w: 1, h: 1, solid: true },
      { type: 'plant', x: 20, y: 12, w: 1, h: 1, solid: true },
      { type: 'plant', x: 7, y: 2, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 10, y: 13, w: 1, h: 1, solid: false }
    ],
    [
      { x: 10, y: 5, label: 'Meja Kerja Menara Nusantara (Mulai Shift)', actionId: 'office_work' },
      { x: 14, y: 5, label: 'Meja Kerja Menara Nusantara (Mulai Shift)', actionId: 'office_work' },
      { x: 19, y: 3, label: 'Pantry Kantor (Minum Kopi Kantor Gratis)', actionId: 'office_coffee' },
      { x: 17, y: 3, label: 'Dispenser Air Kantor Gratis (+Haus)', actionId: 'warung_water' },
      { x: 4, y: 11, label: 'Sofa Istirahat Kantor (+Energi)', actionId: 'sit', actionArg: 'Lounge Kantor' },
      { x: 4, y: 5, label: 'Meja HRD (Bu Rina — Interview & Karier)', actionId: 'talk_rina' }
    ],
    [
      {
        id: 'kantor_rafi',
        name: 'Rafi (Ops)',
        age: 31,
        role: 'Supervisor Operasional',
        x: 9,
        y: 3,
        dir: 'down',
        pose: 'work',
        bubbleText: 'Rekap laporan...',
        accentColor: '#4dabf7',
        portraitUrl: '/src/assets/images/teguh_mature_portrait_1796838189940.jpg',
        spec: {
          skin: '#d49d74',
          hair: '#221d1a',
          shirt: '#1c7ed6',
          pants: '#212529',
          tie: '#f08c00',
          glasses: true,
          portrait: { hairStyle: 'short', eyeColor: '#1d4f82', outfitStyle: 'blazer', bgTint: '#16253b' }
        },
        tipLine: 'Info Gedung: Menara Nusantara khusus karyawan PT Maju Jaya & PT Kilat Commerce, serta tempat interview Bu Rina!',
        dialogLines: ['Semangat kerja! Pastikan energi dan mood terjaga biar akurasi 3/3.']
      }
    ]
  );

  // 7B. kantor_kreatif (20x14) — Studio Kreatif Nusantara (Marketing & Graphic Designer)
  makeInterior(
    'kantor_kreatif',
    'Studio Kreatif Nusantara',
    20,
    14,
    'wood_floor',
    10,
    12,
    'exit_kantor_kreatif',
    [
      { type: 'rug_warm', x: 6, y: 6, w: 6, h: 4, solid: false },
      { type: 'whiteboard', x: 5, y: 0, w: 4, h: 1, solid: false },
      { type: 'wall_window', x: 11, y: 0, w: 4, h: 2, solid: false },
      { type: 'desk_pc', x: 4, y: 4, w: 2, h: 1, solid: true },
      { type: 'desk_pc', x: 9, y: 4, w: 2, h: 1, solid: true },
      { type: 'desk_pc', x: 14, y: 4, w: 2, h: 1, solid: true },
      { type: 'easel_art', x: 2, y: 7, w: 1, h: 1, solid: true },
      { type: 'meeting_table', x: 7, y: 7, w: 3, h: 2, solid: true },
      { type: 'lounge_sofa', x: 14, y: 8, w: 3, h: 2, solid: true },
      { type: 'espresso_bar', x: 14, y: 2, w: 4, h: 1, solid: true },
      { type: 'plant', x: 1, y: 3, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 10, y: 12, w: 1, h: 1, solid: false }
    ],
    [
      { x: 5, y: 5, label: 'Meja Kerja Kreatif Nusantara (Mulai Shift)', actionId: 'office_work' },
      { x: 10, y: 5, label: 'Meja Kerja Kreatif Nusantara (Mulai Shift)', actionId: 'office_work' },
      { x: 15, y: 3, label: 'Coffee Bar Studio (Gratis +Mood)', actionId: 'office_coffee' },
      { x: 15, y: 10, label: 'Sofa Brainstorming (+Energi)', actionId: 'sit', actionArg: 'Studio Kreatif' }
    ],
    [
      {
        id: 'kreatif_arief',
        name: 'Arif (Art Director)',
        age: 33,
        role: 'Lead Creative',
        x: 4,
        y: 3,
        dir: 'down',
        pose: 'work',
        accentColor: '#ff922b',
        portraitUrl: '/src/assets/images/portrait_pantai_surfer_1796974079454.jpg',
        spec: {
          skin: '#e0ad87',
          hair: '#3b241d',
          shirt: '#d9480f',
          pants: '#2b2d42',
          portrait: { hairStyle: 'spiky', eyeColor: '#732c14', outfitStyle: 'hoodie', bgTint: '#381d14' }
        },
        tipLine: 'Info Kerja: Studio ini kantor resmi untuk Junior Marketing & Graphic Designer Kreatif Nusantara!',
        dialogLines: ['Alya juga duduk di tim UI/UX lantai ini lho. Ayo garap campaign keren hari ini!']
      }
    ]
  );

  // 7C. kantor_fintech (20x14) — Wisma Nusantara Fintech (Finance & Data Analyst)
  makeInterior(
    'kantor_fintech',
    'Wisma Nusantara Fintech',
    20,
    14,
    'marble_floor',
    10,
    12,
    'exit_kantor_fintech',
    [
      { type: 'rug_office', x: 7, y: 6, w: 6, h: 4, solid: false },
      { type: 'wall_window', x: 4, y: 0, w: 4, h: 2, solid: false },
      { type: 'wall_window', x: 12, y: 0, w: 4, h: 2, solid: false },
      { type: 'desk_pc', x: 4, y: 4, w: 2, h: 1, solid: true },
      { type: 'desk_pc', x: 9, y: 4, w: 2, h: 1, solid: true },
      { type: 'desk_pc', x: 14, y: 4, w: 2, h: 1, solid: true },
      { type: 'meeting_table', x: 8, y: 7, w: 3, h: 2, solid: true },
      { type: 'pantry_coffee', x: 15, y: 2, w: 2, h: 1, solid: true },
      { type: 'water_dispenser', x: 18, y: 2, w: 1, h: 1, solid: true },
      { type: 'lounge_sofa', x: 2, y: 8, w: 3, h: 2, solid: true },
      { type: 'plant', x: 18, y: 11, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 10, y: 12, w: 1, h: 1, solid: false }
    ],
    [
      { x: 5, y: 5, label: 'Meja Trading & Finance (Mulai Shift)', actionId: 'office_work' },
      { x: 10, y: 5, label: 'Meja Data Analyst (Mulai Shift)', actionId: 'office_work' },
      { x: 16, y: 3, label: 'Mesin Espresso Fintech (Gratis)', actionId: 'office_coffee' },
      { x: 18, y: 3, label: 'Dispenser Air (+Haus)', actionId: 'warung_water' },
      { x: 3, y: 10, label: 'Sofa Eksekutif (+Energi)', actionId: 'sit', actionArg: 'Wisma Fintech' }
    ],
    [
      {
        id: 'fintech_maya',
        name: 'Sinta (Risk Team)',
        age: 28,
        role: 'Compliance Specialist',
        x: 15,
        y: 5,
        dir: 'down',
        pose: 'work',
        accentColor: '#ffd166',
        portraitUrl: '/src/assets/images/portrait_siska_creative_1796841744915.jpg',
        spec: {
          skin: '#f0c4a0',
          hair: '#221d1a',
          shirt: '#1e3a8a',
          pants: '#111827',
          longHair: true,
          portrait: { hairStyle: 'hijab', eyeColor: '#1e3a8a', outfitStyle: 'blazer', bgTint: '#162442' }
        },
        tipLine: 'Info Gedung: Wisma Fintech adalah markas Finance Staff & Data Analyst Nusantara Fintech!',
        dialogLines: ['Bintang lagi ngecek metrik transaksi hari ini. Kerja rapi biar KPI langsung naik!']
      }
    ]
  );

  // 7D. kantor_technova (22x14) — TechNova HQ (Software Developer)
  makeInterior(
    'kantor_technova',
    'TechNova HQ — Engineering Hub',
    22,
    14,
    'studio_tile',
    11,
    12,
    'exit_kantor_technova',
    [
      { type: 'rug_office', x: 7, y: 6, w: 7, h: 4, solid: false },
      { type: 'whiteboard', x: 8, y: 0, w: 4, h: 1, solid: false },
      { type: 'desk_pc', x: 4, y: 4, w: 2, h: 1, solid: true },
      { type: 'desk_pc', x: 9, y: 4, w: 2, h: 1, solid: true },
      { type: 'desk_pc', x: 14, y: 4, w: 2, h: 1, solid: true },
      { type: 'arcade_cabinet', x: 19, y: 3, w: 1, h: 1, solid: true },
      { type: 'lounge_sofa', x: 16, y: 8, w: 3, h: 2, solid: true },
      { type: 'pantry_coffee', x: 2, y: 2, w: 2, h: 1, solid: true },
      { type: 'meeting_table', x: 8, y: 7, w: 3, h: 2, solid: true },
      { type: 'plant', x: 1, y: 11, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 11, y: 12, w: 1, h: 1, solid: false }
    ],
    [
      { x: 5, y: 5, label: 'Workstation Software Developer (Mulai Shift)', actionId: 'office_work' },
      { x: 10, y: 5, label: 'Workstation Software Developer (Mulai Shift)', actionId: 'office_work' },
      { x: 19, y: 4, label: 'Main Arcade Santai TechNova (+Mood)', actionId: 'arcade' },
      { x: 3, y: 3, label: 'Kopi Startup Gratis (+Energi)', actionId: 'office_coffee' },
      { x: 17, y: 10, label: 'Beanbag Lounge TechNova (+Energi)', actionId: 'sit', actionArg: 'TechNova HQ' }
    ],
    [
      {
        id: 'tech_reza',
        name: 'Reza (CTO)',
        age: 35,
        role: 'Tech Lead TechNova',
        x: 15,
        y: 5,
        dir: 'down',
        pose: 'work',
        accentColor: '#00e5ff',
        portraitUrl: '/src/assets/images/portrait_surya_1798723252770.jpg',
        spec: {
          skin: '#e8b994',
          hair: '#1b1d24',
          shirt: '#0f172a',
          pants: '#1e293b',
          glasses: true,
          portrait: { hairStyle: 'side', eyeColor: '#0284c7', outfitStyle: 'hoodie', bgTint: '#0f2536' }
        },
        tipLine: 'Info Karier: Software Developer TechNova gajinya paling tinggi di Jakarta—Rp 12,5 juta per bulan!',
        dialogLines: ['Server produksi lancar jaya! Dimas juga di tim backend lantai ini bareng kamu kalau masuk TechNova.']
      }
    ]
  );

  // 7E. coworking_kota (18x12) — Coworking & Kopi Sudirman
  makeInterior(
    'coworking_kota',
    'Coworking & Kopi Sudirman',
    18,
    12,
    'wood_floor',
    9,
    10,
    'exit_coworking_kota',
    [
      { type: 'espresso_bar', x: 3, y: 2, w: 6, h: 2, solid: true },
      { type: 'desk_pc', x: 11, y: 3, w: 2, h: 1, solid: true },
      { type: 'desk_pc', x: 14, y: 3, w: 2, h: 1, solid: true },
      { type: 'table_cafe', x: 3, y: 6, w: 2, h: 2, solid: true },
      { type: 'table_cafe', x: 7, y: 6, w: 2, h: 2, solid: true },
      { type: 'lounge_sofa', x: 12, y: 7, w: 3, h: 2, solid: true },
      { type: 'doormat', x: 9, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 5, y: 4, label: 'Pesan Kopi & Snack Coworking', actionId: 'shop', actionArg: 'kafe' },
      { x: 12, y: 4, label: 'Meja Remote Work (Freelance & Belajar)', actionId: 'desk' },
      { x: 13, y: 9, label: 'Sofa Coworking (+Mood +Energi)', actionId: 'sit', actionArg: 'Coworking Sudirman' }
    ],
    [
      {
        id: 'cowork_nadine',
        name: 'Bella',
        age: 27,
        role: 'Product Manager',
        x: 5,
        y: 6,
        dir: 'right',
        pose: 'sit',
        accentColor: '#72efdd',
        portraitUrl: '/src/assets/images/gabriella_portrait_1796838187609.jpg',
        spec: {
          skin: '#f0c4a0',
          hair: '#2e1d1c',
          shirt: '#0f766e',
          pants: '#1e293b',
          longHair: true,
          portrait: { hairStyle: 'ponytail', eyeColor: '#0f766e', outfitStyle: 'blazer', bgTint: '#152e2d' }
        },
        tipLine: 'Tips Produktif: Di sini kamu bisa mengerjakan freelance atau belajar skill korporat tanpa harus pulang ke kos dulu!',
        dialogLines: ['Enak banget kan bisa remote work dari Sudirman sambil ngopi!']
      }
    ]
  );

  // 8. mall (32x20) — Spacious Grand Plaza Mall Atrium with 6 stands & dedicated attendants
  makeInterior(
    'mall',
    'Grand Plaza Mall Sudirman',
    32,
    20,
    'marble_floor',
    15,
    18,
    'exit_mall',
    [
      // Central grand tiered fountain inside slate-blue atrium
      { type: 'fountain', x: 15, y: 10, w: 2, h: 2, solid: true },
      // Resto & Food Court (Top Center) — tidy cafe dining tables with chairs & dishes
      { type: 'counter', x: 13, y: 3, w: 6, h: 1, solid: true },
      { type: 'table_cafe', x: 11, y: 5, w: 2, h: 1, solid: true },
      { type: 'table_cafe', x: 19, y: 5, w: 2, h: 1, solid: true },
      // HP & Gadget Stand (Top Left)
      { type: 'counter', x: 2, y: 4, w: 5, h: 1, solid: true },
      { type: 'mall_display', x: 2, y: 6, w: 3, h: 1, solid: true },
      { type: 'folded_shelf', x: 7, y: 2, w: 2, h: 1, solid: true },
      // Baju & Gaya Boutique (Mid-Bottom Left — Mas Kevin)
      { type: 'folded_shelf', x: 4, y: 9, w: 2, h: 1, solid: true },
      { type: 'clothing_rack', x: 2, y: 10, w: 2, h: 1, solid: true },
      { type: 'standing_mirror', x: 7, y: 10, w: 1, h: 1, solid: true },
      { type: 'counter', x: 2, y: 12, w: 5, h: 1, solid: true },
      { type: 'mannequin', x: 1, y: 14, w: 1, h: 1, solid: true },
      { type: 'accessory_table', x: 2, y: 16, w: 2, h: 1, solid: true },
      { type: 'accessory_table', x: 5, y: 16, w: 2, h: 1, solid: true },
      { type: 'clothing_rack', x: 7, y: 13, w: 1, h: 1, solid: true },
      // Showroom Kendaraan & Properti (Top Right)
      { type: 'counter', x: 24, y: 4, w: 6, h: 1, solid: true },
      { type: 'mall_display', x: 26, y: 6, w: 3, h: 2, solid: true },
      // Furnitur & Home Living Showroom (Mid-Right — Mbak Larasati)
      { type: 'coffee_grinder_shelf', x: 26, y: 8, w: 2, h: 1, solid: true },
      { type: 'wardrobe', x: 29, y: 8, w: 2, h: 1, solid: true },
      { type: 'floor_lamp_warm', x: 24, y: 9, w: 1, h: 1, solid: true },
      { type: 'counter', x: 24, y: 11, w: 5, h: 1, solid: true },
      { type: 'lounge_sofa', x: 25, y: 13, w: 3, h: 1, solid: true },
      // Customer Care / Info Desk (Bottom Center — Mas Rendra) + stanchion queue posts
      { type: 'stanchion_post', x: 17, y: 16, w: 1, h: 1, solid: true },
      { type: 'care_desk', x: 18, y: 16, w: 4, h: 1, solid: true },
      { type: 'stanchion_post', x: 22, y: 16, w: 1, h: 1, solid: true },
      // Arcade Corner + Beverage Vending Machine (Bottom Right)
      { type: 'arcade_cabinet', x: 26, y: 16, w: 1, h: 1, solid: true },
      { type: 'arcade_cabinet', x: 28, y: 16, w: 1, h: 1, solid: true },
      { type: 'vending_machine', x: 30, y: 16, w: 1, h: 1, solid: true },
      // Lush indoor atrium seating & greenery (monstera/palm pots)
      { type: 'bench', x: 11, y: 10, w: 2, h: 1, solid: true },
      { type: 'bench', x: 19, y: 10, w: 2, h: 1, solid: true },
      { type: 'plant', x: 1, y: 2, w: 1, h: 1, solid: true },
      { type: 'plant', x: 9, y: 2, w: 1, h: 1, solid: true },
      { type: 'plant', x: 22, y: 2, w: 1, h: 1, solid: true },
      { type: 'plant', x: 30, y: 2, w: 1, h: 1, solid: true },
      { type: 'plant', x: 10, y: 8, w: 1, h: 1, solid: true },
      { type: 'plant', x: 21, y: 8, w: 1, h: 1, solid: true },
      { type: 'plant', x: 10, y: 13, w: 1, h: 1, solid: true },
      { type: 'plant', x: 21, y: 13, w: 1, h: 1, solid: true },
      { type: 'plant', x: 9, y: 11, w: 1, h: 1, solid: true },
      { type: 'plant', x: 22, y: 11, w: 1, h: 1, solid: true },
      { type: 'plant', x: 1, y: 18, w: 1, h: 1, solid: true },
      { type: 'plant', x: 24, y: 18, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 15, y: 18, w: 1, h: 1, solid: false }
    ],
    [
      { x: 5, y: 5, label: 'Stand HP & Gadget (Upgrade HP & Laptop)', actionId: 'mall_shop', actionArg: 'hp' },
      { x: 4, y: 12, label: 'Butik Baju & Gaya (Jaket, Batik, Linen & Kado)', actionId: 'mall_shop', actionArg: 'outfit' },
      { x: 16, y: 4, label: 'Resto & Food Court (Ramen, Sushi, Matcha, Boba)', actionId: 'mall_shop', actionArg: 'resto' },
      { x: 28, y: 11, label: 'Showroom Furnitur & Home Living', actionId: 'mall_shop', actionArg: 'furniture' },
      { x: 28, y: 5, label: 'Dealer Kendaraan & Properti Impian', actionId: 'mall_shop', actionArg: 'assets' },
      { x: 28, y: 14, label: 'Zone Arcade Mall (Main Game Rp 10rb +Mood)', actionId: 'arcade' },
      { x: 30, y: 16, label: 'Vending Machine Mall (Minuman Dingin)', actionId: 'vending' }
    ],
    [
      {
        id: 'mall_dinda',
        name: 'Mbak Dinda',
        age: 23,
        role: 'Teknisi Stand HP & Gadget',
        x: 5,
        y: 4,
        dir: 'down',
        pose: 'stand',
        accentColor: '#72b6f5',
        portraitUrl: '/src/assets/images/portrait_mall_dinda_1798725305056.jpg',
        spec: {
          skin: '#f2c8a8',
          hair: '#3e2723',
          shirt: '#203a60',
          pants: '#1a202c',
          portrait: { hairStyle: 'bob', eyeColor: '#2d3748', outfitStyle: 'blazer', bgTint: '#1a2e4d' }
        },
        tipLine: 'Tips HP: Bosan sama layar retak? Di stand ini kamu bisa upgrade ke Android Mulus atau NusaPhone Pro Titanium!',
        dialogLines: ['Halo kak! Lagi cari HP baru buat ganti layar yang retak atau Laptop Kerja Pro?']
      },
      {
        id: 'mall_galih',
        name: 'Chef Galih',
        age: 27,
        role: 'Koki Resto & Food Court',
        x: 16,
        y: 3,
        dir: 'down',
        pose: 'stand',
        accentColor: '#f4a261',
        portraitUrl: '/src/assets/images/portrait_mall_galih_1798725304122.jpg',
        spec: {
          skin: '#e0ab82',
          hair: '#1f1a18',
          shirt: '#374151',
          pants: '#1f2937',
          apron: true,
          cap: '#2d3748',
          portrait: { hairStyle: 'short', eyeColor: '#3d281f', outfitStyle: 'apron', bgTint: '#402618' }
        },
        tipLine: 'Tips Kuliner: Ramen Miso Chashu & Sushi Salmon Platter paling mantap buat balikin mood abis lembur!',
        dialogLines: ['Selamat datang di Food Court! Mau Ramen hangat, Sushi, Matcha Parfait, atau Boba?']
      },
      {
        id: 'mall_kevin',
        name: 'Mas Kevin',
        age: 25,
        role: 'Stylist Butik Baju & Gaya',
        x: 4,
        y: 10,
        dir: 'down',
        pose: 'stand',
        accentColor: '#81b29a',
        portraitUrl: '/src/assets/images/portrait_mall_kevin_1798725305069.jpg',
        spec: {
          skin: '#ecc09b',
          hair: '#1f1a18',
          shirt: '#5a6b47',
          pants: '#1c1d24',
          glasses: true,
          portrait: { hairStyle: 'side', eyeColor: '#2d241e', outfitStyle: 'casual', bgTint: '#253328' }
        },
        tipLine: 'Tips Gaya: Jaket Kulit Street, Batik Modern & Kemeja Linen langsung berubah di karaktermu!',
        dialogLines: ['Hai bro/sis! Mau upgrade gaya kerja atau outfit kencan malam minggu?']
      },
      {
        id: 'mall_larasati',
        name: 'Mbak Larasati',
        age: 28,
        role: 'Konsultan Furnitur & Home Living',
        x: 28,
        y: 9,
        dir: 'down',
        pose: 'stand',
        accentColor: '#e07a5f',
        portraitUrl: '/src/assets/images/portrait_mall_larasati_1798725305162.jpg',
        spec: {
          skin: '#f0c4a0',
          hair: '#3a251c',
          shirt: '#b85d3b',
          pants: '#3a2d28',
          longHair: true,
          portrait: { hairStyle: 'wavy', eyeColor: '#4f3022', outfitStyle: 'blazer', bgTint: '#3d241b' }
        },
        tipLine: 'Tips Rumah: Makin lengkap furniturmu (Sofa, Lampu Warm, Smart TV), makin tinggi bonus mood tiap bangun pagi!',
        dialogLines: ['Selamat datang di galeri furnitur! Mau bikin kamar kos atau rumahmu terasa makin estetik?']
      },
      {
        id: 'mall_sekar',
        name: 'Mbak Sekar',
        age: 29,
        role: 'Sales Eksekutif Kendaraan & Properti',
        x: 28,
        y: 4,
        dir: 'down',
        pose: 'stand',
        accentColor: '#ffd166',
        portraitUrl: '/src/assets/images/portrait_mall_sekar_1798725327152.jpg',
        spec: {
          skin: '#f2c8a8',
          hair: '#2b1e1a',
          shirt: '#4b3b6b',
          pants: '#1c1826',
          longHair: true,
          portrait: { hairStyle: 'bun', eyeColor: '#4b3b6b', outfitStyle: 'blazer', bgTint: '#261e36' }
        },
        tipLine: 'Info Aset: Di Showroom ini kamu bisa membeli Motor Matic, City Car, Apartemen, maupun Rumah Harmoni!',
        dialogLines: ['Selamat datang di Showroom Grand Plaza! Butuh kendaraan pribadi atau hunian impian?']
      },
      {
        id: 'mall_rendra',
        name: 'Mas Rendra',
        age: 24,
        role: 'Customer Care Atrium Mall',
        x: 22,
        y: 14,
        dir: 'down',
        pose: 'stand',
        accentColor: '#60a5fa',
        portraitUrl: '/src/assets/images/portrait_mall_rendra_clean_1798725347264.jpg',
        spec: {
          skin: '#e8b994',
          hair: '#1f1a18',
          shirt: '#2563eb',
          pants: '#1e293b',
          tie: '#1e3a8a',
          portrait: { hairStyle: 'short', eyeColor: '#2d3748', outfitStyle: 'blazer', bgTint: '#172554' }
        },
        tipLine: 'Info Mall: Semua stand kini punya penjaga masing-masing. Jalan keliling atrium yuk untuk lihat semua promo!',
        dialogLines: ['Selamat datang di Grand Plaza Mall Sudirman! Ada yang bisa saya bantu arahkan?']
      }
    ]
  );

  // 9. klinik (16x12)
  makeInterior(
    'klinik',
    'Klinik Sehat Tebet',
    16,
    12,
    'marble_floor',
    8,
    10,
    'exit_klinik',
    [
      { type: 'counter', x: 3, y: 3, w: 4, h: 1, solid: true },
      { type: 'medical_shelf', x: 12, y: 2, w: 2, h: 2, solid: true },
      { type: 'clinic_bed', x: 2, y: 6, w: 2, h: 2, solid: true },
      { type: 'clinic_bed', x: 12, y: 6, w: 2, h: 2, solid: true },
      { type: 'lounge_sofa', x: 7, y: 7, w: 3, h: 2, solid: true },
      { type: 'plant', x: 1, y: 10, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 8, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 5, y: 4, label: 'Check-up Kesehatan & Konsultasi (Rp 25rb -> 100% Sehat)', actionId: 'clinic_checkup' },
      { x: 12, y: 4, label: 'Apotek Klinik Sehat (Vitamin C & Jamu)', actionId: 'shop', actionArg: 'klinik' },
      { x: 8, y: 9, label: 'Duduk Menunggu Antrean (+Energi)', actionId: 'sit', actionArg: 'Ruang Tunggu Klinik' }
    ],
    [
      {
        id: 'klinik_bela',
        name: 'Suster Bela',
        age: 25,
        role: 'Perawat Klinik Sehat',
        x: 3,
        y: 4,
        dir: 'down',
        pose: 'stand',
        accentColor: '#4ecdc4',
        portraitUrl: '/src/assets/images/portrait_klinik_nurse_1796974082309.jpg',
        spec: { skin: '#f2c8a8', hair: '#2b1e1a', shirt: '#72d4c8', pants: '#2a8c82', longHair: true },
        tipLine: 'Tips Sehat: Check-up di Klinik langsung memulihkan Kesehatan 100% dan suasana hati +12!',
        dialogLines: ['Jaga pola makan 2x sehari dan jangan sering begadang ya!']
      }
    ]
  );

  // 10. toko_bunga (15x11)
  makeInterior(
    'toko_bunga',
    'Toko Bunga Floria Tebet',
    15,
    11,
    'wood_floor',
    7,
    9,
    'exit_toko_bunga',
    [
      { type: 'counter', x: 2, y: 3, w: 3, h: 1, solid: true },
      { type: 'flower_rack', x: 7, y: 2, w: 3, h: 2, solid: true },
      { type: 'flower_rack', x: 11, y: 2, w: 3, h: 2, solid: true },
      { type: 'terrarium_table', x: 4, y: 6, w: 3, h: 2, solid: true },
      { type: 'terrarium_table', x: 9, y: 6, w: 3, h: 2, solid: true },
      { type: 'plant', x: 1, y: 8, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 7, y: 9, w: 1, h: 1, solid: false }
    ],
    [
      { x: 3, y: 4, label: 'Beli Buket Mawar & Kado Romantis', actionId: 'shop', actionArg: 'florist' },
      { x: 7, y: 7, label: 'Nikmati Aroma Bunga Segar (+Mood +14)', actionId: 'sit', actionArg: 'Taman Terrarium Floria' }
    ],
    [
      {
        id: 'florist_owner',
        name: 'Mira',
        age: 26,
        role: 'Perangkai Bunga Floria',
        x: 2,
        y: 4,
        dir: 'down',
        pose: 'stand',
        accentColor: '#ff758f',
        portraitUrl: '/src/assets/images/portrait_laras_kampung_1796841745491.jpg',
        spec: {
          skin: '#f0c4a0',
          hair: '#4a2b20',
          shirt: '#e68a9e',
          pants: '#2d313d',
          apron: true,
          longHair: true,
          portrait: { hairStyle: 'wavy', eyeColor: '#9c2d4a', outfitStyle: 'apron', bgTint: '#361b26' }
        },
        tipLine: 'Tips Romantis: Buket Mawar Floria Spesial adalah kado kesukaan hampir semua love interest!',
        dialogLines: ['Bunga mawar merah dan pink baru dipetik pagi tadi dari Bandung!']
      }
    ]
  );

  // 11. resto_technova (16x12)
  makeInterior(
    'resto_technova',
    'Resto & Lounge TechNova',
    16,
    12,
    'wood_floor',
    8,
    10,
    'exit_resto_technova',
    [
      { type: 'teppan_grill', x: 2, y: 2, w: 3, h: 2, solid: true },
      { type: 'espresso_bar', x: 7, y: 2, w: 5, h: 2, solid: true },
      { type: 'table_cafe', x: 3, y: 6, w: 2, h: 2, solid: true },
      { type: 'table_cafe', x: 7, y: 6, w: 2, h: 2, solid: true },
      { type: 'lounge_sofa', x: 11, y: 6, w: 3, h: 2, solid: true },
      { type: 'doormat', x: 8, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 4, y: 4, label: 'Pesan Bento & Minuman TechNova', actionId: 'shop', actionArg: 'resto' },
      { x: 12, y: 8, label: 'Duduk Santai di Lounge TechNova (+Mood)', actionId: 'sit', actionArg: 'Lounge TechNova' }
    ],
    [
      {
        id: 'resto_kenji',
        name: 'Chef Kenji',
        age: 34,
        role: 'Head Chef Teppan',
        x: 3,
        y: 4,
        dir: 'down',
        pose: 'stand',
        accentColor: '#f4a261',
        portraitUrl: '/src/assets/images/manhwa_budi_1796830801372.jpg',
        spec: {
          skin: '#f2c8a8',
          hair: '#1d1c24',
          shirt: '#f8f9fa',
          pants: '#212529',
          apron: true,
          portrait: { hairStyle: 'short', eyeColor: '#362319', outfitStyle: 'apron', bgTint: '#2b1e1a' }
        },
        tipLine: 'Info Dimas: Jam makan siang (13:00–17:00), Dimas hampir selalu makan di Resto ini sepulang dari TechNova HQ!',
        dialogLines: ['Irrashaimase! Bento teriyaki panggangnya dijamin bikin kenyang 100%!']
      }
    ]
  );

  // 12. galeri (16x12)
  makeInterior(
    'galeri',
    'Galeri Seni Kota Sudirman',
    16,
    12,
    'marble_floor',
    8,
    10,
    'exit_galeri',
    [
      { type: 'easel_art', x: 3, y: 3, w: 1, h: 1, solid: true },
      { type: 'easel_art', x: 7, y: 3, w: 1, h: 1, solid: true },
      { type: 'easel_art', x: 11, y: 3, w: 1, h: 1, solid: true },
      { type: 'counter', x: 2, y: 7, w: 3, h: 1, solid: true },
      { type: 'lounge_sofa', x: 8, y: 7, w: 3, h: 2, solid: true },
      { type: 'plant', x: 14, y: 2, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 8, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 3, y: 4, label: 'Apresiasi Karya Lukis Galeri (+Mood +XP)', actionId: 'gallery_art' },
      { x: 7, y: 4, label: 'Apresiasi Karya Lukis Galeri (+Mood +XP)', actionId: 'gallery_art' },
      { x: 3, y: 8, label: 'Toko Souvenir Seni (Sketchbook & Syal Batik)', actionId: 'shop', actionArg: 'galeri' },
      { x: 9, y: 9, label: 'Duduk Menikmati Galeri (+Mood)', actionId: 'sit', actionArg: 'Galeri Seni Kota' }
    ]
  );

  // ============================================================================
  // MAP: puncak_gunung (98 x 50) + villa_kabut + kedai_teh + pos_pendakian + pasar_puncak
  // ============================================================================
  {
    const w = 98;
    const h = 50;
    const ground = makeGrid(w, h, 'mountain_grass_0');
    const col = makeColGrid(w, h, 0);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if ((x * 5 + y * 11) % 7 === 0) ground[y][x] = 'mountain_grass_1';
      }
    }

    // Lush Highland Tea Terraces (Central & East Hills)
    fillRect(ground, 42, 16, 48, 14, 'tea_field');
    fillRect(ground, 10, 29, 28, 10, 'tea_field');

    // Scenic Winding Cobblestone Trails
    fillRect(ground, 6, 11, 86, 3, 'stone_path');
    fillRect(ground, 20, 11, 4, 24, 'stone_path');
    fillRect(ground, 50, 11, 4, 24, 'stone_path');
    fillRect(ground, 6, 33, 84, 3, 'stone_path');

    // Lake & Hot Spring
    fillRect(ground, 32, 3, 12, 6, 'water');
    fillRect(col, 32, 3, 12, 6, 1);

    // Transit Road South + Paved Station Apron
    fillRect(ground, 17, 36, 4, 2, 'stone_path');
    fillRect(ground, 28, 36, 3, 2, 'stone_path');
    fillRect(ground, 14, 37, 18, 1, 'sidewalk');
    fillRect(ground, 0, 38, w, 2, 'sidewalk');
    fillRect(ground, 0, 40, w, 3, 'road');
    fillRect(ground, 0, 41, w, 1, 'road_dash');
    fillRect(col, 0, 0, w, 2, 1);

    const buildings: BuildingDef[] = [
      { id: 'villa_kabut', x: 10, y: 4, w: 8, h: 6, roof: '#3f5748', wall: '#7a4d2c', name: 'Villa & Warung Kabut', style: 'villa_cabin', door: { x: 14, y: 9 } },
      { id: 'lodge_pinus', x: 20, y: 4, w: 8, h: 6, roof: '#5a3a22', wall: '#c7a482', name: 'Lodge Hutan Pinus', style: 'lodge' },
      { id: 'kedai_teh', x: 46, y: 5, w: 8, h: 6, roof: '#2d6a4f', wall: '#efe3cf', name: 'Kedai Teh Puncak', style: 'tea_house', door: { x: 50, y: 10 } },
      { id: 'pasar_puncak', x: 57, y: 5, w: 9, h: 6, roof: '#b55635', wall: '#f2e4ce', name: 'Pasar Buah & Oleh-Oleh', style: 'pasar_desa', door: { x: 61, y: 10 } },
      { id: 'pos_pendakian', x: 70, y: 5, w: 8, h: 6, roof: '#475569', wall: '#cbd5e1', name: 'Pos Pendakian & Observatorium', style: 'observatory', door: { x: 74, y: 10 } },
      { id: 'agrowisata_stroberi', x: 82, y: 5, w: 9, h: 6, roof: '#8f3f48', wall: '#f5e8d9', name: 'Kebun & Kafe Stroberi', style: 'tea_house' }
    ];
    stampBuildings(buildings, col);

    const trees: [number, number][] = [
      [3, 4], [7, 6], [16, 4], [24, 5], [29, 8], [36, 5], [48, 6], [56, 5], [67, 7], [79, 7], [93, 7],
      [4, 20], [10, 22], [18, 22], [38, 19], [46, 21], [54, 22], [75, 22], [86, 22], [92, 24],
      [8, 45], [18, 45], [28, 46], [42, 45], [56, 46], [68, 45], [80, 45], [92, 45]
    ];
    stampTrees(trees, col);

    const props: PropDef[] = [
      { type: 'wooden_gazebo', x: 59, y: 18, w: 2, h: 2, solid: true, label: 'Gardu Pandang Sunrise' },
      { type: 'hot_spring', x: 65, y: 31, w: 3, h: 2, solid: true, label: 'Pemandian Air Panas Alami' },
      { type: 'tent_camp', x: 25, y: 20, w: 2, h: 2, solid: true },
      { type: 'campfire', x: 28, y: 23, w: 1, h: 1, solid: true },
      { type: 'bench', x: 14, y: 15, w: 2, h: 1, solid: true },
      { type: 'bench', x: 44, y: 31, w: 2, h: 1, solid: true },
      { type: 'stone_lantern', x: 44, y: 10, w: 1, h: 1, solid: true },
      { type: 'stone_lantern', x: 68, y: 10, w: 1, h: 1, solid: true },
      { type: 'terminal_bus', x: 16, y: 37, w: 5, h: 1, solid: true, label: 'Terminal Wisata Puncak' },
      { type: 'ojol_sign', x: 29, y: 37, w: 1, h: 1, solid: true, label: 'Pangkalan Ojol Puncak' }
    ];
    stampProps(props, col);

    const interactables: InteractableDef[] = [
      { x: 14, y: 10, label: 'Masuk Villa & Warung Kabut', actionId: 'enter_villa_kabut' },
      { x: 50, y: 11, label: 'Masuk Kedai Teh Puncak', actionId: 'enter_kedai_teh' },
      { x: 61, y: 11, label: 'Masuk Pasar Buah & Oleh-Oleh Puncak', actionId: 'enter_pasar_puncak' },
      { x: 74, y: 11, label: 'Masuk Pos Pendakian & Observatorium', actionId: 'enter_pos_pendakian' },
      { x: 60, y: 20, label: 'Gardu Pandang Kabut Sunrise (+Mood +XP)', actionId: 'mountain_view' },
      { x: 66, y: 33, label: 'Berendam Pemandian Air Panas (+Energi +Kebersihan)', actionId: 'hot_spring_bath' },
      { x: 28, y: 24, label: 'Hangatkan Diri di Api Unggun Kemah (+Mood)', actionId: 'campfire_warm' },
      { x: 52, y: 23, label: 'Jalan Santai di Kebun Teh Puncak (+Mood +Sehat)', actionId: 'tea_walk' },
      { x: 18, y: 38, label: 'Bus Wisata Kembali ke Jakarta / Kota', actionId: 'transit', actionArg: 'terminal' },
      { x: 29, y: 38, label: 'OjolGo Wisata Puncak', actionId: 'transit', actionArg: 'ojol' }
    ];

    const ambientActors: AmbientActor[] = [
      {
        id: 'gunung_rama',
        name: 'Rama',
        age: 27,
        role: 'Pendaki Puncak',
        x: 27,
        y: 16,
        dir: 'right',
        pose: 'stand',
        patrolAxis: 'x',
        patrolRange: 3,
        accentColor: '#74c69d',
        portraitUrl: '/src/assets/images/portrait_gunung_hiker_1796840165068.jpg',
        spec: { skin: '#d8a47f', hair: '#1d1c24', shirt: '#e07a38', pants: '#2b303d', cap: '#2b4d34' },
        tipLine: 'Tips Gunung: Selain Villa Kabut, kini ada Kedai Teh Hana, Pasar Buah Puncak, dan Pos Observatorium di bukit timur!',
        dialogLines: ['Udara kabut pagi di Puncak Pinus ini bener-bener nyegerin paru-paru!']
      },
      {
        id: 'gunung_vina',
        name: 'Vina',
        age: 24,
        role: 'Pemandu Kebun Teh',
        x: 52,
        y: 20,
        dir: 'down',
        pose: 'stand',
        patrolAxis: 'x',
        patrolRange: 2,
        accentColor: '#a9e34b',
        portraitUrl: '/src/assets/images/portrait_puncak_guide_1796974080754.jpg',
        spec: { skin: '#e8b994', hair: '#2e1d1c', shirt: '#52b788', pants: '#2b2d42', longHair: true },
        tipLine: 'Info Puncak: Teh hijau seduh di Kedai Teh Hana disukai oleh dr. Nadia dan Ibu lho!',
        dialogLines: ['Kebun teh terhampar luas dari barat sampai kaki gunung timur!']
      },
      {
        id: 'gunung_asep',
        name: 'Kang Asep',
        age: 42,
        role: 'Penjaga Air Panas',
        x: 68,
        y: 34,
        dir: 'left',
        pose: 'stand',
        accentColor: '#4cc9f0',
        portraitUrl: '/src/assets/images/portrait_ayah_kampung_1796841748678.jpg',
        spec: {
          skin: '#cfa07a',
          hair: '#363330',
          shirt: '#2d6a4f',
          pants: '#22262e',
          cap: '#2d6a4f',
          portrait: { hairStyle: 'short', eyeColor: '#2d4a3a', outfitStyle: 'casual', bgTint: '#1b2e24' }
        },
        tipLine: 'Tips Relaksasi: Berendam di kolam air panas memulihkan +35 Energi dan +30 Kebersihan sekaligus!',
        dialogLines: ['Air belerang alami ini hangat sepanjang hari, cocok buat melepas pegal.']
      }
    ];

    maps.puncak_gunung = {
      id: 'puncak_gunung',
      name: 'Puncak Pinus & Kebun Teh',
      outdoor: true,
      w,
      h,
      ground,
      col,
      buildings,
      trees,
      props,
      interactables,
      ambientActors,
      traffic: [
        { laneY: 41 * 32 + 4, dir: 1, type: 'travel', x: 160, speed: 120 },
        { laneY: 40 * 32 + 8, dir: -1, type: 'car_#4b8f72', x: 1400, speed: 155 }
      ]
    };
  }

  // villa_kabut, kedai_teh, pos_pendakian interiors
  makeInterior(
    'villa_kabut',
    'Villa & Warung Kabut Puncak',
    16,
    12,
    'wood_floor',
    8,
    10,
    'exit_villa_kabut',
    [
      { type: 'fireplace_hearth', x: 7, y: 2, w: 2, h: 2, solid: true },
      { type: 'villa_bed', x: 12, y: 3, w: 2, h: 2, solid: true },
      { type: 'counter', x: 2, y: 3, w: 3, h: 1, solid: true },
      { type: 'table_cafe', x: 4, y: 7, w: 2, h: 2, solid: true },
      { type: 'lounge_sofa', x: 10, y: 7, w: 3, h: 2, solid: true },
      { type: 'doormat', x: 8, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 3, y: 4, label: 'Pesan Bandrek, Teh Hijau & Jagung Bakar', actionId: 'shop', actionArg: 'puncak' },
      { x: 12, y: 5, label: 'Istirahat di Villa Gunung (+40 Energi)', actionId: 'villa_rest' },
      { x: 7, y: 4, label: 'Hangatkan Diri di Perapian (+Mood)', actionId: 'campfire_warm' }
    ]
  );

  makeInterior(
    'kedai_teh',
    'Kedai Teh Artisan Puncak',
    16,
    12,
    'wood_floor',
    8,
    10,
    'exit_kedai_teh',
    [
      { type: 'counter', x: 3, y: 3, w: 4, h: 1, solid: true },
      { type: 'tea_set_table', x: 9, y: 3, w: 2, h: 2, solid: true },
      { type: 'tea_set_table', x: 4, y: 7, w: 2, h: 2, solid: true },
      { type: 'tea_set_table', x: 10, y: 7, w: 2, h: 2, solid: true },
      { type: 'plant', x: 14, y: 3, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 8, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 5, y: 4, label: 'Beli Teh Puncak & Camilan Hangat', actionId: 'shop', actionArg: 'puncak' },
      { x: 5, y: 9, label: 'Seduh & Nikmati Teh Pegunungan (+Mood +Energi)', actionId: 'sit', actionArg: 'Kedai Teh Puncak' }
    ]
  );

  makeInterior(
    'pos_pendakian',
    'Pos Pendakian & Observatorium Bintang',
    16,
    12,
    'stone_path',
    8,
    10,
    'exit_pos_pendakian',
    [
      { type: 'observatory_scope', x: 7, y: 3, w: 2, h: 2, solid: true },
      { type: 'observatory_scope', x: 12, y: 3, w: 2, h: 2, solid: true },
      { type: 'counter', x: 2, y: 3, w: 3, h: 1, solid: true },
      { type: 'bench', x: 3, y: 7, w: 2, h: 1, solid: true },
      { type: 'bench', x: 10, y: 7, w: 2, h: 1, solid: true },
      { type: 'doormat', x: 8, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 7, y: 5, label: 'Teropong Lembah & Bintang (+Mood +XP)', actionId: 'mountain_view' },
      { x: 3, y: 4, label: 'Logbook Pendakian Gunung (+XP)', actionId: 'read_bookshelf' }
    ]
  );

  // ============================================================================
  // MAP: pantai_senja (100 x 48) + warung_pantai + club_pantai + pasar_pantai + kafe_pantai + resort_pantai
  // ============================================================================
  {
    const w = 100;
    const h = 48;
    const ground = makeGrid(w, h, 'sand');
    const col = makeColGrid(w, h, 0);

    // Coastal road + boardwalk north + station aprons
    fillRect(ground, 0, 2, w, 2, 'grass_1');
    fillRect(ground, 23, 9, 7, 1, 'sidewalk');
    fillRect(ground, 74, 9, 3, 1, 'sidewalk');
    fillRect(ground, 0, 10, w, 2, 'sidewalk');
    fillRect(ground, 0, 12, w, 3, 'road');
    fillRect(ground, 0, 13, w, 1, 'road_dash');
    fillRect(ground, 10, 15, 80, 2, 'path');

    // Shoreline & ocean
    fillRect(ground, 0, 26, w, 2, 'sand_wet');
    fillRect(ground, 0, 28, w, 20, 'ocean_water');
    fillRect(col, 0, 28, w, 20, 1);

    // Fishing pier West (x:22..24) & East Scenic Pier (x:66..68)
    fillRect(ground, 22, 27, 3, 12, 'wood_pier');
    fillRect(col, 22, 27, 3, 12, 0);
    fillRect(ground, 66, 27, 3, 12, 'wood_pier');
    fillRect(col, 66, 27, 3, 12, 0);
    fillRect(col, 0, 0, w, 2, 1);

    const buildings: BuildingDef[] = [
      { id: 'warung_pantai', x: 12, y: 4, w: 8, h: 6, roof: '#c27a3e', wall: '#e6d8be', name: 'Warung Seafood Pesisir', style: 'beach_warung', door: { x: 16, y: 9 } },
      { id: 'club_pantai', x: 36, y: 4, w: 9, h: 6, roof: '#0077b6', wall: '#f4ebd9', name: 'Klub Selancar & Diving', style: 'dive_club', door: { x: 40, y: 9 } },
      { id: 'pasar_pantai', x: 54, y: 4, w: 9, h: 6, roof: '#d96b43', wall: '#f7efe1', name: 'Pasar Ikan & Suvenir', style: 'pasar_pantai', door: { x: 58, y: 9 } },
      { id: 'kafe_pantai', x: 65, y: 4, w: 9, h: 6, roof: '#f08c00', wall: '#fff3bf', name: 'Sunset Gelato & Beach Bar', style: 'beach_warung', door: { x: 69, y: 9 } },
      { id: 'mercusuar', x: 76, y: 4, w: 5, h: 8, roof: '#243040', wall: '#f8fafc', name: 'Mercusuar Pantai Senja', style: 'lighthouse', door: { x: 78, y: 11 } },
      { id: 'resort_pantai', x: 84, y: 4, w: 10, h: 6, roof: '#1d7874', wall: '#f7ede2', name: 'Villa Ombak Senja', style: 'resort', door: { x: 89, y: 9 } }
    ];
    stampBuildings(buildings, col);

    const trees: [number, number][] = [
      [4, 5], [12, 4], [20, 4], [40, 4], [58, 4], [76, 4], [88, 5], [95, 6],
      [8, 17], [16, 18], [22, 18], [30, 18], [40, 18], [48, 18], [56, 18], [62, 18], [70, 18], [76, 18], [84, 18], [91, 17]
    ];
    stampTrees(trees, col);

    const props: PropDef[] = [
      { type: 'coconut_bar', x: 26, y: 17, w: 2, h: 1, solid: true, label: 'Coconut Bar' },
      { type: 'beach_umbrella', x: 12, y: 22, w: 2, h: 1, solid: true },
      { type: 'beach_umbrella', x: 34, y: 22, w: 2, h: 1, solid: true },
      { type: 'beach_umbrella', x: 54, y: 22, w: 2, h: 1, solid: true },
      { type: 'beach_umbrella', x: 75, y: 22, w: 2, h: 1, solid: true },
      { type: 'campfire', x: 44, y: 23, w: 1, h: 1, solid: true },
      { type: 'fishing_spot', x: 23, y: 37, w: 1, h: 1, solid: true, label: 'Spot Mancing Barat' },
      { type: 'fishing_spot', x: 67, y: 37, w: 1, h: 1, solid: true, label: 'Spot Mancing Timur' },
      { type: 'terminal_bus', x: 24, y: 9, w: 5, h: 1, solid: true, label: 'Terminal Wisata Pantai' },
      { type: 'ojol_sign', x: 75, y: 10, w: 1, h: 1, solid: true, label: 'Pangkalan Ojol Pantai' }
    ];
    stampProps(props, col);

    const interactables: InteractableDef[] = [
      { x: 16, y: 10, label: 'Masuk Warung Seafood Pesisir', actionId: 'enter_warung_pantai' },
      { x: 40, y: 10, label: 'Masuk Klub Selancar & Diving', actionId: 'enter_club_pantai' },
      { x: 58, y: 10, label: 'Masuk Pasar Ikan & Suvenir', actionId: 'enter_pasar_pantai' },
      { x: 69, y: 10, label: 'Masuk Sunset Gelato & Beach Bar', actionId: 'enter_kafe_pantai' },
      { x: 78, y: 12, label: 'Naik ke Puncak Mercusuar Senja (+Mood +XP)', actionId: 'lighthouse_view' },
      { x: 89, y: 10, label: 'Masuk Villa Ombak Senja', actionId: 'enter_resort_pantai' },
      { x: 23, y: 36, label: '🎣 Memancing Ikan Laut di Dermaga', actionId: 'fish_ocean' },
      { x: 67, y: 36, label: '🎣 Memancing Ikan Laut di Dermaga Timur', actionId: 'fish_ocean' },
      { x: 27, y: 18, label: 'Coconut Bar (Es Kelapa & Ikan Bakar)', actionId: 'shop', actionArg: 'pantai' },
      { x: 12, y: 23, label: 'Bersantai di Kursi Payung Pantai (+Mood)', actionId: 'beach_relax' },
      { x: 54, y: 23, label: 'Bersantai di Kursi Payung Pantai (+Mood)', actionId: 'beach_relax' },
      { x: 44, y: 24, label: 'Api Unggun Tepi Pantai (+Mood)', actionId: 'campfire_warm' },
      { x: 26, y: 10, label: 'Bus Wisata Kembali ke Jakarta / Kota', actionId: 'transit', actionArg: 'terminal' },
      { x: 75, y: 11, label: 'OjolGo Wisata Pantai', actionId: 'transit', actionArg: 'ojol' }
    ];

    const ambientActors: AmbientActor[] = [
      {
        id: 'pantai_haris',
        name: 'Pak Haris',
        age: 51,
        role: 'Nelayan Pantai Senja',
        x: 22,
        y: 30,
        dir: 'right',
        pose: 'stand',
        bubbleText: 'Ombak bersahabat!',
        accentColor: '#4dabf7',
        portraitUrl: '/src/assets/images/portrait_pantai_nelayan_1796840165728.jpg',
        spec: { skin: '#b87d56', hair: '#495057', shirt: '#1f6e8c', pants: '#232833', cap: '#d9772b' },
        tipLine: 'Tips Mancing: Pergi ke ujung dermaga dan tekan [SPACE] pada Spot Mancing. Ikan Kakap bisa langsung dijual atau jadi kado spesial Gabriella!',
        dialogLines: ['Hari ini banyak ikan kakap merah dan kerapu dekat dermaga kayu!']
      },
      {
        id: 'pantai_bara',
        name: 'Bara',
        age: 25,
        role: 'Penyelam Pesisir',
        x: 37,
        y: 23,
        dir: 'left',
        pose: 'stand',
        patrolAxis: 'x',
        patrolRange: 3,
        accentColor: '#ffd43b',
        portraitUrl: '/src/assets/images/portrait_pantai_surfer_1796974079454.jpg',
        spec: {
          skin: '#c98e64',
          hair: '#1d1c24',
          shirt: '#ffd166',
          pants: '#1d3557',
          portrait: { hairStyle: 'spiky', eyeColor: '#1d3557', outfitStyle: 'beach', bgTint: '#142a3d' }
        },
        tipLine: 'Info Pantai: Guntur biasanya ada di dalam Klub Selancar & Diving tiap pagi hingga sore, dan Villa Ombak Senja di timur siap buat staycation!',
        dialogLines: ['Ombak hari ini pas banget buat belajar selancar bareng Guntur!']
      }
    ];

    maps.pantai_senja = {
      id: 'pantai_senja',
      name: 'Pantai Pasir Putih & Mercusuar',
      outdoor: true,
      w,
      h,
      ground,
      col,
      buildings,
      trees,
      props,
      interactables,
      ambientActors,
      traffic: [
        { laneY: 12 * 32 + 6, dir: 1, type: 'travel', x: 180, speed: 125 },
        { laneY: 13 * 32 + 12, dir: -1, type: 'ojol', x: 1100, speed: 170 }
      ]
    };
  }

  makeInterior(
    'warung_pantai',
    'Warung Seafood Pesisir',
    16,
    12,
    'wood_floor',
    8,
    10,
    'exit_warung_pantai',
    [
      { type: 'seafood_grill', x: 2, y: 2, w: 3, h: 2, solid: true },
      { type: 'coconut_bar', x: 8, y: 2, w: 3, h: 2, solid: true },
      { type: 'table_food', x: 4, y: 6, w: 2, h: 2, solid: true },
      { type: 'table_food', x: 10, y: 6, w: 2, h: 2, solid: true },
      { type: 'doormat', x: 8, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 5, y: 4, label: 'Pesan Ikan Bakar & Es Kelapa Muda', actionId: 'shop', actionArg: 'pantai' },
      { x: 10, y: 8, label: 'Duduk Menikmati Angin Laut (+Mood)', actionId: 'sit', actionArg: 'Warung Seafood' }
    ],
    [
      {
        id: 'pantai_dewi',
        name: 'Mbak Dewi',
        age: 34,
        role: 'Koki Warung Seafood',
        x: 3,
        y: 4,
        dir: 'down',
        pose: 'stand',
        accentColor: '#ff922b',
        portraitUrl: '/src/assets/images/portrait_pantai_keeper_1796974080107.jpg',
        spec: { skin: '#e0ad87', hair: '#2e1d1c', shirt: '#1f6e8c', pants: '#232833', apron: true, longHair: true },
        tipLine: 'Tips Pancing: Ikan segar hasil pancingan bisa dijual langsung dari Tas [I] atau dimasak gratis di Tas!',
        dialogLines: ['Ikan bakar sambal matah dan es kelapa mudanya masih seger baru dipetik!']
      }
    ]
  );

  makeInterior(
    'club_pantai',
    'Klub Selancar & Diving Senja',
    18,
    12,
    'wood_floor',
    9,
    10,
    'exit_club_pantai',
    [
      { type: 'surfboard_rack', x: 2, y: 2, w: 2, h: 2, solid: true },
      { type: 'surfboard_rack', x: 14, y: 2, w: 2, h: 2, solid: true },
      { type: 'coconut_bar', x: 6, y: 2, w: 3, h: 2, solid: true },
      { type: 'lounge_sofa', x: 3, y: 7, w: 3, h: 2, solid: true },
      { type: 'lounge_sofa', x: 11, y: 7, w: 3, h: 2, solid: true },
      { type: 'doormat', x: 9, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 7, y: 4, label: 'Beli Kelapa Muda & Camilan Pantai', actionId: 'shop', actionArg: 'pantai' },
      { x: 4, y: 9, label: 'Istirahat di Lounge Selancar (+Mood +Energi)', actionId: 'beach_relax' }
    ]
  );

  makeInterior(
    'pasar_pantai',
    'Pasar Ikan & Suvenir Pesisir',
    18,
    12,
    'checker_floor',
    9,
    10,
    'exit_pasar_pantai',
    [
      { type: 'market_stall_village', x: 2, y: 3, w: 3, h: 2, solid: true },
      { type: 'market_stall_village', x: 8, y: 3, w: 3, h: 2, solid: true },
      { type: 'market_stall_village', x: 13, y: 3, w: 3, h: 2, solid: true },
      { type: 'bench', x: 4, y: 7, w: 2, h: 1, solid: true },
      { type: 'bench', x: 11, y: 7, w: 2, h: 1, solid: true },
      { type: 'doormat', x: 9, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 3, y: 5, label: 'Belanja Suvenir & Kuliner Pesisir', actionId: 'shop', actionArg: 'pantai' },
      { x: 9, y: 5, label: 'Belanja Syal Batik & Kado Pantai', actionId: 'shop', actionArg: 'florist' }
    ]
  );

  // ============================================================================
  // MAP: kampung_halaman (106 x 52) + rumah_keluarga + balai_desa + pasar_desa + kopi_desa + sekolah_desa
  // ============================================================================
  {
    const w = 106;
    const h = 52;
    const ground = makeGrid(w, h, 'grass_0');
    const col = makeColGrid(w, h, 0);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if ((x * 5 + y * 9) % 7 === 0) ground[y][x] = 'grass_1';
      }
    }

    // Main village lanes & square
    fillRect(ground, 4, 12, 96, 2, 'village_dirt');
    fillRect(ground, 20, 12, 4, 24, 'village_dirt');
    fillRect(ground, 52, 12, 4, 24, 'village_dirt');
    fillRect(ground, 72, 12, 4, 24, 'village_dirt');

    // Expansive Rice Paddy Terraces (South of village stream)
    fillRect(ground, 4, 20, 14, 13, 'paddy_field');
    fillRect(col, 4, 20, 14, 13, 1);
    fillRect(ground, 26, 20, 22, 13, 'paddy_field');
    fillRect(col, 26, 20, 22, 13, 1);
    fillRect(ground, 58, 20, 12, 13, 'paddy_field');
    fillRect(col, 58, 20, 12, 13, 1);
    fillRect(ground, 78, 20, 22, 13, 'paddy_field');
    fillRect(col, 78, 20, 22, 13, 1);

    // Clear Stream & 3 Wooden Bridges
    fillRect(ground, 0, 17, w, 2, 'irrigation_canal');
    fillRect(col, 0, 17, w, 2, 1);
    for (const bx of [20, 52, 72]) {
      fillRect(ground, bx, 17, 4, 2, 'wooden_bridge');
      fillRect(col, bx, 17, 4, 2, 0);
    }

    // Transit Road, Pedestrian Crossing & Dedicated Peron KRL Mekar Sari beside Rail Track
    fillRect(ground, 16, 34, 9, 1, 'sidewalk');
    fillRect(ground, 62, 34, 5, 1, 'sidewalk');
    fillRect(ground, 0, 35, w, 2, 'sidewalk');
    fillRect(ground, 0, 37, w, 3, 'road');
    fillRect(ground, 0, 38, w, 1, 'road_dash');
    fillRect(ground, 49, 37, 3, 3, 'zebra');
    fillRect(ground, 0, 40, w, 3, 'sidewalk');
    fillRect(ground, 44, 42, 14, 1, 'sidewalk_tactile');
    fillRect(ground, 0, 43, w, 2, 'rail_track');
    fillRect(col, 0, 43, w, 2, 1);
    fillRect(ground, 0, 45, w, 7, 'grass_2');
    fillRect(col, 0, 0, w, 2, 1);

    const buildings: BuildingDef[] = [
      { id: 'rumah_keluarga', x: 6, y: 4, w: 11, h: 8, roof: '#9c4128', wall: '#f0dec4', name: 'Rumah Keluarga', style: 'joglo', door: { x: 11, y: 11 } },
      { id: 'balai_desa', x: 26, y: 4, w: 10, h: 7, roof: '#8f3924', wall: '#f5ebd9', name: 'Balai Desa Mekar Sari', style: 'balai_desa', door: { x: 31, y: 10 } },
      { id: 'lumbung_padi', x: 38, y: 4, w: 6, h: 6, roof: '#8c5328', wall: '#d6be96', name: 'Lumbung Padi Makmur', style: 'kopi_desa' },
      { id: 'angkringan', x: 45, y: 5, w: 7, h: 5, roof: '#6b3e26', wall: '#e8d7bd', name: 'Angkringan Lesehan', style: 'angkringan', door: { x: 48, y: 9 } },
      { id: 'surau_desa', x: 53, y: 4, w: 6, h: 6, roof: '#2d6a4f', wall: '#f8f9fa', name: 'Surau As-Salam', style: 'surau' },
      { id: 'pasar_desa', x: 60, y: 4, w: 10, h: 7, roof: '#a84a28', wall: '#f2e3cc', name: 'Pasar Rakyat Mekar Sari', style: 'pasar_desa', door: { x: 65, y: 10 } },
      { id: 'kopi_desa', x: 76, y: 5, w: 8, h: 6, roof: '#593622', wall: '#e6d3b5', name: 'Warung Kopi Mbah', style: 'kopi_desa', door: { x: 80, y: 10 } },
      { id: 'sekolah_desa', x: 87, y: 4, w: 10, h: 7, roof: '#b53a32', wall: '#f5efe6', name: 'SD Harapan Mekar Sari', style: 'school', door: { x: 92, y: 10 } }
    ];
    stampBuildings(buildings, col);

    const trees: [number, number][] = [
      [2, 5], [12, 5], [22, 6], [30, 5], [37, 11], [54, 5], [68, 5], [85, 6], [92, 5], [99, 6],
      [3, 15], [14, 15], [28, 15], [38, 15], [60, 15], [76, 15], [88, 15], [96, 15],
      [6, 47], [16, 47], [24, 48], [36, 47], [48, 47], [60, 47], [70, 48], [82, 47], [94, 47]
    ];
    stampTrees(trees, col);

    const props: PropDef[] = [
      { type: 'wooden_gazebo', x: 24, y: 24, w: 2, h: 2, solid: true, label: 'Gazebo Tepi Sawah' },
      { type: 'rice_sheaf', x: 19, y: 24, w: 1, h: 1, solid: true },
      { type: 'rice_sheaf', x: 51, y: 26, w: 1, h: 1, solid: true },
      { type: 'lantern_string', x: 16, y: 11, w: 1, h: 1, solid: false },
      { type: 'lantern_string', x: 42, y: 11, w: 1, h: 1, solid: false },
      { type: 'lantern_string', x: 70, y: 11, w: 1, h: 1, solid: false },
      { type: 'bench', x: 49, y: 10, w: 2, h: 1, solid: true },
      { type: 'terminal_bus', x: 18, y: 34, w: 5, h: 1, solid: true, label: 'Terminal Bus Mekar Sari' },
      { type: 'ojol_sign', x: 64, y: 34, w: 1, h: 1, solid: true, label: 'OjolGo Desa' },
      { type: 'station_krl', x: 48, y: 41, w: 5, h: 1, solid: true, label: 'Stasiun KRL Mekar Sari' },
      { type: 'tap_gate', x: 53, y: 41, w: 1, h: 1, solid: false, label: 'Gate E-Money' },
      // Safety barrier railing separating platform from KRL rail track
      { type: 'rail_fence', x: 0, y: 42, w: 46, h: 1, solid: false },
      { type: 'rail_fence', x: 55, y: 42, w: 49, h: 1, solid: false }
    ];
    stampProps(props, col);

    const interactables: InteractableDef[] = [
      { x: 11, y: 12, label: 'Masuk Rumah Keluarga (Ibu & Ayah)', actionId: 'enter_rumah_keluarga' },
      { x: 31, y: 11, label: 'Masuk Balai Desa Mekar Sari', actionId: 'enter_balai_desa' },
      { x: 48, y: 10, label: 'Jajan di Angkringan Kampung', actionId: 'shop', actionArg: 'kampung' },
      { x: 65, y: 11, label: 'Masuk Pasar Rakyat Mekar Sari', actionId: 'enter_pasar_desa' },
      { x: 80, y: 11, label: 'Masuk Warung Kopi Mbah', actionId: 'enter_kopi_desa' },
      { x: 92, y: 11, label: 'Masuk SD Harapan Mekar Sari', actionId: 'enter_sekolah_desa' },
      { x: 25, y: 26, label: 'Nikmati Angin Sawah di Gazebo (+Mood)', actionId: 'kampung_sawah_relax' },
      { x: 20, y: 35, label: 'Bus Mudik Kembali ke Jakarta', actionId: 'transit', actionArg: 'terminal' },
      { x: 50, y: 42, label: 'Stasiun KRL Mekar Sari (Peron Rel)', actionId: 'transit', actionArg: 'krl' },
      { x: 64, y: 35, label: 'OjolGo Kembali ke Jakarta', actionId: 'transit', actionArg: 'ojol' }
    ];

    const ambientActors: AmbientActor[] = [
      {
        id: 'kampung_niluh',
        name: 'Bu Niluh',
        age: 45,
        role: 'Pemilik Angkringan',
        x: 47,
        y: 11,
        dir: 'down',
        pose: 'stand',
        bubbleText: 'Nasi kucing hangat!',
        accentColor: '#ffd43b',
        portraitUrl: '/src/assets/images/portrait_kampung_angkringan_1796974079081.jpg',
        spec: { skin: '#d8a47f', hair: '#2e1d1c', shirt: '#9e472a', pants: '#2b2d42', apron: true, longHair: true },
        tipLine: 'Info Desa: Ibu dan Ayah sangat senang kalau kamu pulang kampung membawa Kue Lapis atau Syal Batik!',
        dialogLines: ['Kapan-kapan sering pulang kampung ya nak, sawah di sini selalu rindu langkah kakimu!']
      },
      {
        id: 'kampung_deden',
        name: 'Pak Deden',
        age: 50,
        role: 'Petani Padi',
        x: 20,
        y: 26,
        dir: 'left',
        pose: 'stand',
        patrolAxis: 'y',
        patrolRange: 2,
        accentColor: '#74c69d',
        portraitUrl: '/src/assets/images/portrait_kampung_farmer_1796974077313.jpg',
        spec: { skin: '#b87d56', hair: '#495057', shirt: '#5c4b3b', pants: '#212529', cap: '#c9974d' },
        tipLine: 'Info Keluarga: Kamu bisa tidur gratis dan makan masakan Ibu sepuasnya di dalam Rumah Keluarga!',
        dialogLines: ['Panen padi bulan ini melimpah sekali, ayahmu Pak Darma juga ikut tersenyum puas!']
      },
      {
        id: 'kampung_karso',
        name: 'Mbah Karso',
        age: 68,
        role: 'Sesepuh Desa',
        x: 78,
        y: 12,
        dir: 'down',
        pose: 'stand',
        accentColor: '#e8b478',
        portraitUrl: '/src/assets/images/portrait_kampung_karso_1798725595924.jpg',
        spec: {
          skin: '#c48d68',
          hair: '#adb5bd',
          shirt: '#6c4d3b',
          pants: '#2b2d42',
          cap: '#3b2b27',
          portrait: { hairStyle: 'short', eyeColor: '#495057', outfitStyle: 'batik', bgTint: '#2b221a' }
        },
        tipLine: 'Info Desa: Warung Kopi Mbah, SD Harapan Mekar Sari & Stasiun KRL di peron rel selatan makin memudahkan perantau pulang!',
        dialogLines: ['Sugeng rawuh nak! Mampirlah ngopi hangat di Warung Kopi Mbah.']
      }
    ];

    maps.kampung_halaman = {
      id: 'kampung_halaman',
      name: 'Desa Mekar Sari (Kampung Halaman)',
      outdoor: true,
      w,
      h,
      ground,
      col,
      buildings,
      trees,
      props,
      interactables,
      ambientActors,
      traffic: [
        { laneY: 43 * 32 + 2, dir: 1, type: 'krl', x: 140, speed: 170 }
      ]
    };
  }

  // kampung_halaman interiors
  makeInterior(
    'rumah_keluarga',
    'Rumah Joglo Keluarga Mekar Sari',
    16,
    12,
    'wood_floor',
    8,
    10,
    'exit_rumah_keluarga',
    [
      { type: 'family_dining', x: 7, y: 5, w: 3, h: 2, solid: true },
      { type: 'bed', x: 1, y: 3, w: 3, h: 4, solid: true },
      { type: 'stove_lpg', x: 11, y: 2, w: 3, h: 2, solid: true },
      { type: 'lounge_sofa', x: 11, y: 7, w: 3, h: 2, solid: true },
      { type: 'batik_banner', x: 6, y: 0, w: 1, h: 1, solid: false },
      { type: 'doormat', x: 8, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 5, y: 3, label: 'Masuk Dapur & Ruang Makan Keluarga', actionId: 'enter_dapur_keluarga' },
      { x: 11, y: 3, label: 'Masuk Kamar Tidur Rumah Keluarga', actionId: 'enter_kamar_keluarga' },
      { x: 8, y: 7, label: 'Ngopi & Teh Hangat Bersama Keluarga (+Mood)', actionId: 'sit', actionArg: 'Ruang Tamu Joglo' },
      { x: 12, y: 9, label: 'Duduk Ngobrol di Ruang Keluarga (+Mood)', actionId: 'sit', actionArg: 'Ruang Keluarga' }
    ]
  );

  // Dapur & Ruang Makan Keluarga
  makeInterior(
    'dapur_keluarga',
    'Dapur & Ruang Makan Joglo',
    16,
    12,
    'wood_floor',
    8,
    10,
    'exit_dapur_keluarga',
    [],
    [
      { x: 8, y: 7, label: 'Santap Masakan Hangat Ibu (Kenyang 100% Gratis)', actionId: 'family_meal' },
      { x: 7, y: 4, label: 'Bantu Ibu Memasak di Kompor (+Mood +XP)', actionId: 'family_meal' },
      { x: 14, y: 6, label: 'Minum Air Galon Dingin (+Haus)', actionId: 'warung_water' }
    ]
  );

  // Kamar Tidur Keluarga
  makeInterior(
    'kamar_keluarga',
    'Kamar Tidur Rumah Keluarga',
    16,
    12,
    'wood_floor',
    8,
    10,
    'exit_kamar_keluarga',
    [],
    [
      { x: 3, y: 5, label: 'Tidur di Kamar Rumah Keluarga (Gratis 100% Energi)', actionId: 'family_sleep' },
      { x: 6, y: 4, label: 'Lemari Pakaian Lama (Ganti Outfit)', actionId: 'wardrobe' },
      { x: 5, y: 8, label: 'Duduk Santai di Sofa (+Mood)', actionId: 'sit', actionArg: 'Kamar Keluarga' }
    ]
  );

  // Unit Suite Apartemen Asri
  makeInterior(
    'kamar_apartemen',
    'Unit Suite Apartemen Asri',
    18,
    13,
    'wood_floor',
    9,
    11,
    'exit_kamar_apartemen',
    [],
    [
      { x: 3, y: 5, label: 'Tidur di Ranjang Suite Apartemen (100% Energi)', actionId: 'sleep' },
      { x: 7, y: 4, label: 'Lemari Pakaian Suite (Ganti Outfit)', actionId: 'wardrobe' },
      { x: 13, y: 4, label: 'Masak di Dapur Suite Apartemen', actionId: 'apartemen_cook' },
      { x: 15, y: 4, label: 'Kulkas Suite Apartemen (+Segar)', actionId: 'kos_fridge' },
      { x: 5, y: 9, label: 'Santai di Sofa Suite (+Mood)', actionId: 'sit', actionArg: 'Suite Apartemen' }
    ]
  );

  // Kamar Deluxe Hotel Grand Sudirman
  makeInterior(
    'kamar_hotel',
    'Suite Deluxe Hotel Grand Sudirman',
    18,
    13,
    'wood_floor',
    9,
    11,
    'exit_kamar_hotel',
    [],
    [
      { x: 3, y: 5, label: 'Istirahat Staycation Bintang 5 (Rp 120rb -> Full 100%)', actionId: 'hotel_rest' },
      { x: 13, y: 4, label: 'Minibar & Kopi Suite Hotel (+Mood +Haus)', actionId: 'office_coffee' },
      { x: 5, y: 9, label: 'Sofa Deluxe Hotel (+Mood)', actionId: 'sit', actionArg: 'Suite Deluxe Hotel' }
    ]
  );

  // Studio Teater 1 Bioskop Megaplex
  makeInterior(
    'teater_bioskop',
    'Studio Teater 1 — Megaplex',
    22,
    13,
    'checker_floor',
    11,
    11,
    'exit_teater_bioskop',
    [],
    [
      { x: 11, y: 6, label: 'Nonton Film Layar Lebar (Rp 45rb -> +35 Mood +20 XP)', actionId: 'watch_cinema' },
      { x: 7, y: 8, label: 'Duduk di Kursi Velvet Kiri (+Mood)', actionId: 'watch_cinema' },
      { x: 15, y: 8, label: 'Duduk di Kursi Velvet Kanan (+Mood)', actionId: 'watch_cinema' }
    ]
  );

  makeInterior(
    'balai_desa',
    'Balai Desa Mekar Sari',
    16,
    12,
    'marble_floor',
    8,
    10,
    'exit_balai_desa',
    [
      { type: 'meeting_table', x: 6, y: 5, w: 3, h: 2, solid: true },
      { type: 'counter', x: 2, y: 3, w: 3, h: 1, solid: true },
      { type: 'batik_banner', x: 7, y: 0, w: 1, h: 1, solid: false },
      { type: 'plant', x: 14, y: 2, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 8, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 3, y: 4, label: 'Baca Arsip & Sejarah Desa Mekar Sari (+XP)', actionId: 'read_bookshelf' },
      { x: 7, y: 7, label: 'Duduk di Aula Balai Desa (+Mood)', actionId: 'sit', actionArg: 'Balai Desa' }
    ],
    [
      {
        id: 'balai_kades',
        name: 'Pak Kades Wibowo',
        age: 53,
        role: 'Kepala Desa Mekar Sari',
        x: 11,
        y: 5,
        dir: 'left',
        pose: 'stand',
        accentColor: '#ffd166',
        portraitUrl: '/src/assets/images/portrait_ayah_kampung_1796841748678.jpg',
        spec: {
          skin: '#c9936b',
          hair: '#495057',
          shirt: '#7d2f24',
          pants: '#212529',
          glasses: true,
          portrait: { hairStyle: 'short', eyeColor: '#542a1b', outfitStyle: 'batik', bgTint: '#2b1815' }
        },
        tipLine: 'Info Desa: Laras mengajar di SD Harapan pagi hari lalu mendampingi kegiatan Balai Desa!',
        dialogLines: ['Terima kasih sudah menyempatkan pulang kampung nak! Warga bangga dengan anak rantau sepertimu.']
      }
    ]
  );

  makeInterior(
    'pasar_desa',
    'Pasar Rakyat Desa Mekar Sari',
    18,
    12,
    'checker_floor',
    9,
    10,
    'exit_pasar_desa',
    [
      { type: 'market_stall_village', x: 2, y: 3, w: 3, h: 2, solid: true },
      { type: 'market_stall_village', x: 8, y: 3, w: 3, h: 2, solid: true },
      { type: 'market_stall_village', x: 13, y: 3, w: 3, h: 2, solid: true },
      { type: 'bench', x: 5, y: 7, w: 2, h: 1, solid: true },
      { type: 'doormat', x: 9, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 3, y: 5, label: 'Beli Jajanan & Jamu Tradisional Desa', actionId: 'shop', actionArg: 'kampung' },
      { x: 9, y: 5, label: 'Beli Syal Batik & Oleh-oleh Desa', actionId: 'shop', actionArg: 'florist' }
    ]
  );

  makeInterior(
    'kopi_desa',
    'Warung Kopi Mbah',
    16,
    12,
    'wood_floor',
    8,
    10,
    'exit_kopi_desa',
    [
      { type: 'counter', x: 3, y: 3, w: 4, h: 1, solid: true },
      { type: 'table_food', x: 4, y: 7, w: 2, h: 2, solid: true },
      { type: 'table_food', x: 10, y: 7, w: 2, h: 2, solid: true },
      { type: 'doormat', x: 8, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 5, y: 4, label: 'Pesan Kopi Tubruk, Bandrek & Kue Lapis', actionId: 'shop', actionArg: 'kampung' },
      { x: 5, y: 9, label: 'Ngopi Santai di Teras Kayu (+Mood +Energi)', actionId: 'sit', actionArg: 'Warung Kopi Mbah' }
    ]
  );

  // ============================================================================
  // NEW EXPANSION INTERIORS (10 Venues across all regions)
  // ============================================================================
  makeInterior(
    'gym',
    'Bugar Gym Tebet',
    18,
    12,
    'studio_tile',
    9,
    10,
    'exit_gym',
    [
      { type: 'counter', x: 2, y: 3, w: 4, h: 1, solid: true },
      { type: 'hoop', x: 9, y: 2, w: 1, h: 1, solid: true },
      { type: 'water_dispenser', x: 13, y: 2, w: 1, h: 1, solid: true },
      { type: 'vending_machine', x: 15, y: 2, w: 1, h: 1, solid: true },
      { type: 'arcade_cabinet', x: 2, y: 7, w: 1, h: 1, solid: true },
      { type: 'lounge_sofa', x: 13, y: 7, w: 3, h: 2, solid: true },
      { type: 'plant', x: 1, y: 2, w: 1, h: 1, solid: true },
      { type: 'plant', x: 16, y: 2, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 9, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 9, y: 3, label: 'Latihan Kardio & Angkat Beban (+Kesehatan +Mood +XP)', actionId: 'gym_workout' },
      { x: 13, y: 3, label: 'Dispenser Air Gym Gratis (+Haus)', actionId: 'warung_water' },
      { x: 15, y: 3, label: 'Minuman Isotonik Vending Machine', actionId: 'vending' },
      { x: 14, y: 9, label: 'Istirahat di Lounge Gym (+Energi)', actionId: 'sit', actionArg: 'Bugar Gym Tebet' }
    ],
    [
      {
        id: 'gym_galih',
        name: 'Galih',
        age: 24,
        role: 'Member Gym Tebet',
        x: 4,
        y: 8,
        dir: 'right',
        pose: 'stand',
        accentColor: '#ff922b',
        portraitUrl: '/src/assets/images/portrait_raka_fit_1798723253129.jpg',
        spec: {
          skin: '#d8a47f',
          hair: '#1d1c24',
          shirt: '#fa5252',
          pants: '#212529',
          portrait: { hairStyle: 'spiky', eyeColor: '#591b1b', outfitStyle: 'sport', bgTint: '#361a1a' }
        },
        tipLine: 'Tips Kebugaran: Latihan rutin bersama Coach Raka di Bugar Gym bikin Kesehatan naik pesat dan Mood ceria!',
        dialogLines: ['Setelah duduk di depan laptop seharian, angkat beban 30 menit di sini bikin badan segar lagi!']
      }
    ]
  );

  makeInterior(
    'perpustakaan',
    'Perpustakaan Kota Tebet',
    18,
    12,
    'wood_floor',
    9,
    10,
    'exit_perpustakaan',
    [
      { type: 'counter', x: 2, y: 3, w: 3, h: 1, solid: true },
      { type: 'side_credenza', x: 10, y: 2, w: 1, h: 3, solid: true },
      { type: 'side_credenza', x: 13, y: 2, w: 1, h: 3, solid: true },
      { type: 'coffee_grinder_shelf', x: 15, y: 2, w: 2, h: 2, solid: true },
      { type: 'desk_pc', x: 3, y: 6, w: 2, h: 1, solid: true },
      { type: 'chair_office', x: 3, y: 7, w: 1, h: 1, solid: false },
      { type: 'table_cafe', x: 9, y: 7, w: 2, h: 2, solid: true },
      { type: 'lounge_sofa', x: 13, y: 7, w: 3, h: 2, solid: true },
      { type: 'doormat', x: 9, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 11, y: 4, label: 'Baca Koleksi Buku Sastra & Manajemen (+XP +Mood)', actionId: 'read_bookshelf' },
      { x: 4, y: 7, label: 'Meja Riset & Belajar (Freelance / Skill)', actionId: 'desk' },
      { x: 14, y: 9, label: 'Sofa Baca Perpustakaan (+Mood)', actionId: 'sit', actionArg: 'Perpustakaan Tebet' }
    ],
    [
      {
        id: 'perpus_dara',
        name: 'Dara',
        age: 21,
        role: 'Mahasiswi Sastra',
        x: 11,
        y: 8,
        dir: 'left',
        pose: 'sit',
        accentColor: '#74c0fc',
        portraitUrl: '/src/assets/images/portrait_mitha_1798723253009.jpg',
        spec: {
          skin: '#f0c4a0',
          hair: '#2b1e1a',
          shirt: '#4ea8de',
          pants: '#2b2d42',
          longHair: true,
          glasses: true,
          portrait: { hairStyle: 'hijab', eyeColor: '#1e3a5f', outfitStyle: 'casual', bgTint: '#172538' }
        },
        tipLine: 'Info Kenalan: Nayla menjaga Perpustakaan ini di hari kerja dan sering mampir ke Toko Buku Aksara saat akhir pekan!',
        dialogLines: ['Suasana perpustakaan kota ini tenang sekali, cocok buat belajar nambah Exp Kerja!']
      }
    ]
  );

  makeInterior(
    'toko_buku',
    'Toko Buku Aksara Tebet',
    16,
    12,
    'wood_floor',
    8,
    10,
    'exit_toko_buku',
    [
      { type: 'counter', x: 2, y: 3, w: 3, h: 1, solid: true },
      { type: 'coffee_grinder_shelf', x: 7, y: 2, w: 3, h: 2, solid: true },
      { type: 'shelf_mart', x: 12, y: 2, w: 2, h: 3, solid: true },
      { type: 'table_cafe', x: 3, y: 7, w: 2, h: 2, solid: true },
      { type: 'lounge_sofa', x: 11, y: 7, w: 3, h: 2, solid: true },
      { type: 'doormat', x: 8, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 3, y: 4, label: 'Beli Sketchbook & Syal Batik Kado', actionId: 'shop', actionArg: 'galeri' },
      { x: 12, y: 5, label: 'Baca Buku Novel & Karier Terbaru (+XP)', actionId: 'read_bookshelf' },
      { x: 12, y: 9, label: 'Duduk Santai di Pojok Baca (+Mood)', actionId: 'sit', actionArg: 'Toko Buku Aksara' }
    ],
    [
      {
        id: 'tokobuku_aldo',
        name: 'Aldo',
        age: 25,
        role: 'Kasir Toko Buku Aksara',
        x: 2,
        y: 4,
        dir: 'down',
        pose: 'stand',
        accentColor: '#e8b478',
        portraitUrl: '/src/assets/images/portrait_bintang_1798723283799.jpg',
        spec: {
          skin: '#e8b994',
          hair: '#2b1e1a',
          shirt: '#8c4332',
          pants: '#2b2d42',
          glasses: true,
          portrait: { hairStyle: 'side', eyeColor: '#5c2c1d', outfitStyle: 'casual', bgTint: '#2b1c18' }
        },
        tipLine: 'Info Kado: Di sini kamu bisa membeli Sketchbook Art & Syal Batik untuk hadiah kenalan!',
        dialogLines: ['Selamat datang di Toko Buku Aksara! Buku fiksi dan sketsa terbaru ada di rak kanan.']
      }
    ]
  );

  makeInterior(
    'bank_pusat',
    'Bank Sentral M-Cuan Sudirman',
    18,
    12,
    'marble_floor',
    9,
    10,
    'exit_bank_pusat',
    [
      { type: 'counter', x: 2, y: 3, w: 4, h: 1, solid: true },
      { type: 'desk_pc', x: 10, y: 3, w: 2, h: 1, solid: true },
      { type: 'atm_kiosk', x: 14, y: 2, w: 2, h: 2, solid: true },
      { type: 'lounge_sofa', x: 3, y: 7, w: 3, h: 2, solid: true },
      { type: 'lounge_sofa', x: 12, y: 7, w: 3, h: 2, solid: true },
      { type: 'plant', x: 1, y: 2, w: 1, h: 1, solid: true },
      { type: 'plant', x: 16, y: 2, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 9, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 14, y: 4, label: 'ATM M-Cuan Pusat (Tarik/Setor/E-Money)', actionId: 'atm' },
      { x: 4, y: 4, label: 'Konsultasi Keuangan Bank Sentral (+XP +Mood)', actionId: 'bank_consult' },
      { x: 4, y: 9, label: 'Duduk di Lounge Nasabah Prioritas (+Mood)', actionId: 'sit', actionArg: 'Bank Sentral M-Cuan' }
    ],
    [
      {
        id: 'bank_devi',
        name: 'Devi',
        age: 26,
        role: 'Teller Bank Sentral M-Cuan',
        x: 3,
        y: 4,
        dir: 'down',
        pose: 'stand',
        accentColor: '#ffd166',
        portraitUrl: '/src/assets/images/rina_mature_portrait_1796838188506.jpg',
        spec: {
          skin: '#f0c4a0',
          hair: '#221d1a',
          shirt: '#1d4e89',
          pants: '#1a202c',
          longHair: true,
          portrait: { hairStyle: 'bun', eyeColor: '#1d4e89', outfitStyle: 'blazer', bgTint: '#142438' }
        },
        tipLine: 'Info Bank: Kepala Cabang Pak Surya selalu siap memberi edukasi investasi dan pengelolaan gaji di meja konsultasi!',
        dialogLines: ['Selamat pagi nasabah setia M-Cuan! Mau setor tabungan atau konsultasi KPR dengan Pak Surya?']
      }
    ]
  );

  makeInterior(
    'bioskop',
    'Bioskop Megaplex Sudirman',
    18,
    13,
    'checker_floor',
    9,
    11,
    'exit_bioskop',
    [
      { type: 'poster_sunset', x: 11, y: 0, w: 2, h: 2, solid: false },
      { type: 'counter', x: 2, y: 3, w: 4, h: 1, solid: true },
      { type: 'soft_serve_machine', x: 7, y: 2, w: 2, h: 2, solid: true },
      { type: 'vending_machine', x: 15, y: 2, w: 1, h: 1, solid: true },
      { type: 'lounge_sofa', x: 3, y: 7, w: 4, h: 2, solid: true },
      { type: 'lounge_sofa', x: 11, y: 7, w: 4, h: 2, solid: true },
      { type: 'doormat', x: 9, y: 11, w: 1, h: 1, solid: false }
    ],
    [
      { x: 3, y: 5, label: 'Loket Tiket Megaplex (Rp 45rb -> +35 Mood +20 XP)', actionId: 'watch_cinema' },
      { x: 9, y: 4, label: 'Masuk Pintu Studio Teater 1 (Layar Lebar)', actionId: 'enter_teater_bioskop' },
      { x: 14, y: 5, label: 'Konter Popcorn & Soda Bioskop', actionId: 'shop', actionArg: 'mall_food' },
      { x: 3, y: 10, label: 'Duduk di Sofa Velvet Lobby (+Mood)', actionId: 'sit', actionArg: 'Lobby Bioskop Megaplex' }
    ],
    [
      {
        id: 'bioskop_kevin',
        name: 'Kevin',
        age: 23,
        role: 'Petugas Tiket Megaplex',
        x: 3,
        y: 4,
        dir: 'down',
        pose: 'stand',
        accentColor: '#c77dff',
        portraitUrl: '/src/assets/images/manhwa_dimas_1796830799905.jpg',
        spec: {
          skin: '#e8b994',
          hair: '#221d1a',
          shirt: '#5a189a',
          pants: '#1b1d26',
          cap: '#5a189a',
          portrait: { hairStyle: 'short', eyeColor: '#5a189a', outfitStyle: 'sport', bgTint: '#261836' }
        },
        tipLine: 'Info Hiburan: Nonton film di Megaplex langsung menaikkan Mood +35! Mitha si kurator film juga bertugas di ruang studio sini.',
        dialogLines: ['Film senja terbaru lagi tayang di Studio 1! Tiketnya cuma Rp 45.000 aja.']
      }
    ]
  );

  makeInterior(
    'hotel_sudirman',
    'Hotel Grand Sudirman',
    20,
    13,
    'marble_floor',
    10,
    11,
    'exit_hotel_sudirman',
    [
      { type: 'bath_mat', x: 16, y: 8, w: 2, h: 1, solid: false },
      { type: 'counter', x: 2, y: 3, w: 4, h: 1, solid: true },
      { type: 'espresso_bar', x: 8, y: 2, w: 4, h: 2, solid: true },
      { type: 'king_bed', x: 15, y: 3, w: 3, h: 3, solid: true },
      { type: 'sofa_modern', x: 2, y: 7, w: 3, h: 2, solid: true },
      { type: 'lounge_sofa', x: 12, y: 7, w: 3, h: 2, solid: true },
      { type: 'shower', x: 16, y: 9, w: 2, h: 2, solid: true },
      { type: 'plant', x: 1, y: 2, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 10, y: 11, w: 1, h: 1, solid: false }
    ],
    [
      { x: 4, y: 4, label: 'Resepsionis Hotel (Check-In Rp 120rb -> Full 100%)', actionId: 'hotel_rest' },
      { x: 10, y: 3, label: 'Naik Lift ke Suite Deluxe Hotel', actionId: 'enter_kamar_hotel' },
      { x: 12, y: 3, label: 'Naik Lift ke Suite Deluxe Hotel', actionId: 'enter_kamar_hotel' },
      { x: 14, y: 4, label: 'Welcome Coffee Lounge Hotel (+Mood +Energi)', actionId: 'office_coffee' },
      { x: 3, y: 9, label: 'Sofa Lobby Hotel Grand (+Mood)', actionId: 'sit', actionArg: 'Lobby Hotel Grand' }
    ],
    [
      {
        id: 'hotel_farhan',
        name: 'Farhan',
        age: 28,
        role: 'Concierge Hotel Grand',
        x: 3,
        y: 4,
        dir: 'down',
        pose: 'stand',
        accentColor: '#ffd166',
        portraitUrl: '/src/assets/images/manhwa_hendra_1796830801051.jpg',
        spec: {
          skin: '#e8b994',
          hair: '#1d1c24',
          shirt: '#222b3d',
          pants: '#181c26',
          tie: '#ffd166',
          portrait: { hairStyle: 'short', eyeColor: '#2c3e50', outfitStyle: 'blazer', bgTint: '#181f2e' }
        },
        tipLine: 'Layanan Staycation: Sewa suite Hotel Grand Sudirman langsung memulihkan Energi 100%, Kebersihan 100%, dan Mood 100%!',
        dialogLines: ['Selamat datang di Hotel Grand Sudirman! Siap memanjakan diri dengan layanan bintang lima?']
      }
    ]
  );

  makeInterior(
    'pasar_puncak',
    'Pasar Buah & Oleh-Oleh Puncak',
    16,
    12,
    'checker_floor',
    8,
    10,
    'exit_pasar_puncak',
    [
      { type: 'market_stall_village', x: 2, y: 3, w: 3, h: 2, solid: true },
      { type: 'market_stall_village', x: 9, y: 3, w: 3, h: 2, solid: true },
      { type: 'bench', x: 5, y: 7, w: 2, h: 1, solid: true },
      { type: 'plant', x: 14, y: 2, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 8, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 3, y: 5, label: 'Beli Teh Puncak, Bandrek & Jagung Bakar', actionId: 'shop', actionArg: 'puncak' },
      { x: 10, y: 5, label: 'Beli Buket Bunga Segar & Oleh-Oleh', actionId: 'shop', actionArg: 'florist' },
      { x: 6, y: 8, label: 'Duduk Menikmati Udara Pegunungan (+Mood)', actionId: 'sit', actionArg: 'Pasar Puncak' }
    ],
    [
      {
        id: 'puncak_neneng',
        name: 'Ibu Neneng',
        age: 44,
        role: 'Pedagang Buah & Teh Puncak',
        x: 6,
        y: 4,
        dir: 'down',
        pose: 'stand',
        accentColor: '#ff8787',
        portraitUrl: '/src/assets/images/yanti_mature_portrait_1796838190187.jpg',
        spec: {
          skin: '#e0ad87',
          hair: '#2b1e1a',
          shirt: '#b55635',
          pants: '#2b2d42',
          apron: true,
          longHair: true,
          portrait: { hairStyle: 'hijab', eyeColor: '#5c2c1d', outfitStyle: 'apron', bgTint: '#36201a' }
        },
        tipLine: 'Oleh-oleh Puncak: Teh Hijau & Buket Bunga pegunungan di sini segar baru dipetik pagi tadi!',
        dialogLines: ['Silakan dilihat-lihat nak, ada stroberi segar, teh puncak, dan bunga harum!']
      }
    ]
  );

  makeInterior(
    'kafe_pantai',
    'Sunset Gelato & Beach Bar',
    16,
    12,
    'wood_floor',
    8,
    10,
    'exit_kafe_pantai',
    [
      { type: 'espresso_bar', x: 2, y: 2, w: 5, h: 2, solid: true },
      { type: 'coconut_bar', x: 9, y: 2, w: 4, h: 2, solid: true },
      { type: 'table_cafe', x: 3, y: 6, w: 2, h: 2, solid: true },
      { type: 'table_cafe', x: 10, y: 6, w: 2, h: 2, solid: true },
      { type: 'doormat', x: 8, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 4, y: 4, label: 'Pesan Es Kelapa Muda & Seafood Pantai', actionId: 'shop', actionArg: 'pantai' },
      { x: 10, y: 4, label: 'Pesan Matcha & Kopi Senja Tepi Pantai', actionId: 'shop', actionArg: 'kafe' },
      { x: 4, y: 8, label: 'Duduk Santai Menatap Laut (+Mood)', actionId: 'sit', actionArg: 'Sunset Gelato Bar' }
    ],
    [
      {
        id: 'pantai_nando',
        name: 'Nando',
        age: 24,
        role: 'Bartender Beach Bar',
        x: 7,
        y: 4,
        dir: 'down',
        pose: 'stand',
        accentColor: '#ffd43b',
        portraitUrl: '/src/assets/images/portrait_pantai_surfer_1796974079454.jpg',
        spec: {
          skin: '#c98e64',
          hair: '#1d1c24',
          shirt: '#f08c00',
          pants: '#1d3557',
          portrait: { hairStyle: 'spiky', eyeColor: '#733b00', outfitStyle: 'beach', bgTint: '#2b2010' }
        },
        tipLine: 'Tips Pantai: Es Kelapa Muda segar dari sini favorit Guntur saat istirahat melatih selancar!',
        dialogLines: ['Es kelapa dingin sama sunset pantai senja tuh kombinasi terbaik se-pulau Jawa!']
      }
    ]
  );

  makeInterior(
    'resort_pantai',
    'Villa Ombak Senja Resort',
    18,
    12,
    'wood_floor',
    9,
    10,
    'exit_resort_pantai',
    [
      { type: 'counter', x: 2, y: 3, w: 4, h: 1, solid: true },
      { type: 'coconut_bar', x: 8, y: 2, w: 3, h: 2, solid: true },
      { type: 'king_bed', x: 13, y: 3, w: 3, h: 3, solid: true },
      { type: 'lounge_sofa', x: 3, y: 7, w: 3, h: 2, solid: true },
      { type: 'plant', x: 1, y: 2, w: 1, h: 1, solid: true },
      { type: 'plant', x: 16, y: 2, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 9, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 4, y: 4, label: 'Staycation Villa Ombak Senja (Rp 95rb -> +100 Energi & Mood)', actionId: 'resort_rest' },
      { x: 9, y: 4, label: 'Bar Resort & Kelapa Muda Segar', actionId: 'shop', actionArg: 'pantai' },
      { x: 4, y: 9, label: 'Bersantai di Lounge Villa (+Mood)', actionId: 'beach_relax' }
    ],
    [
      {
        id: 'resort_tania',
        name: 'Tania',
        age: 25,
        role: 'Resepsionis Villa Ombak Senja',
        x: 3,
        y: 4,
        dir: 'down',
        pose: 'stand',
        accentColor: '#4ecdc4',
        portraitUrl: '/src/assets/images/portrait_nadia_clinic_1796841743142.jpg',
        spec: {
          skin: '#f0c4a0',
          hair: '#2e1d1c',
          shirt: '#1d7874',
          pants: '#1b2b34',
          longHair: true,
          portrait: { hairStyle: 'wavy', eyeColor: '#1d7874', outfitStyle: 'blazer', bgTint: '#142d2d' }
        },
        tipLine: 'Info Staycation: Menginap semalam di Villa Ombak Senja memulihkan 100% Energi dan Kesehatan dengan suara debur ombak!',
        dialogLines: ['Selamat datang di Villa Ombak Senja! Mau staycation santai memulihkan energi?']
      }
    ]
  );

  makeInterior(
    'sekolah_desa',
    'SD Harapan Mekar Sari',
    18,
    12,
    'wood_floor',
    9,
    10,
    'exit_sekolah_desa',
    [
      { type: 'whiteboard', x: 7, y: 0, w: 4, h: 1, solid: false },
      { type: 'batik_banner', x: 3, y: 0, w: 1, h: 1, solid: false },
      { type: 'counter', x: 2, y: 3, w: 3, h: 1, solid: true },
      { type: 'desk_pc', x: 13, y: 3, w: 2, h: 1, solid: true },
      { type: 'table_cafe', x: 3, y: 7, w: 2, h: 2, solid: true },
      { type: 'table_cafe', x: 12, y: 7, w: 2, h: 2, solid: true },
      { type: 'plant', x: 16, y: 2, w: 1, h: 1, solid: true },
      { type: 'doormat', x: 9, y: 10, w: 1, h: 1, solid: false }
    ],
    [
      { x: 4, y: 4, label: 'Bantu Mengajar Siswa Desa Bersama Laras (+Mood +XP)', actionId: 'kampung_balai' },
      { x: 14, y: 4, label: 'Baca Buku Perpustakaan Sekolah (+XP)', actionId: 'read_bookshelf' },
      { x: 4, y: 9, label: 'Duduk di Ruang Kelas SD Harapan (+Mood)', actionId: 'sit', actionArg: 'SD Harapan Mekar Sari' }
    ],
    [
      {
        id: 'sekolah_rahman',
        name: 'Pak Guru Rahman',
        age: 47,
        role: 'Kepala Sekolah SD Harapan',
        x: 11,
        y: 4,
        dir: 'left',
        pose: 'stand',
        accentColor: '#a9e34b',
        portraitUrl: '/src/assets/images/portrait_ayah_kampung_1796841748678.jpg',
        spec: {
          skin: '#c9936b',
          hair: '#363330',
          shirt: '#6e4e2e',
          pants: '#212529',
          glasses: true,
          portrait: { hairStyle: 'short', eyeColor: '#4a351c', outfitStyle: 'batik', bgTint: '#262118' }
        },
        tipLine: 'Info Desa: Laras selalu mengajar di sekolah ini setiap pagi sampai siang sebelum berpindah ke Balai Desa!',
        dialogLines: ['Anak-anak desa selalu bersemangat tiap kali kakak perantau datang berbagi cerita tentang Jakarta!']
      }
    ]
  );

  return maps;
}

export const MAPS = buildWorldMaps();
