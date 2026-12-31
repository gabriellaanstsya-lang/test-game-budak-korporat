/** Shared, authoritative visual language for Budak Korporat. */
export const VISUAL_PALETTE = {
  outline: 0x3b2a25,
  outlineSoft: 0x514039,
  woodLight: 0xc99566,
  wood: 0xa06c47,
  woodDark: 0x6e4532,
  creamLight: 0xf4ebda,
  cream: 0xe2d3ba,
  creamDark: 0xbba88e,
  slateLight: 0x8fa3b5,
  slate: 0x637a91,
  slateDark: 0x43566b,
  foliageLight: 0x8fae6a,
  foliage: 0x668a4f,
  foliageDark: 0x42603b,
  terracottaLight: 0xd9826a,
  terracotta: 0xb85a49,
  terracottaDark: 0x833d37,
  asphaltLight: 0x77787d,
  asphalt: 0x5b5d64,
  asphaltDark: 0x43454d,
  goldLight: 0xf6d98b,
  gold: 0xddae52,
  goldDark: 0x9c7433,
  glass: 0x91b9c4,
  shadow: 0x2e2a40,
  hud: 0x1e2230
} as const;

export const VISUAL_METRICS = {
  baseWidth: 640, baseHeight: 360, tile: 32,
  characterWidth: 40, characterHeight: 60,
  footHitboxWidth: 16, footHitboxHeight: 8,
  motorWidth: 48, motorHeight: 40,
  carWidth: 96, carHeight: 56,
  angkotWidth: 96, angkotHeight: 60,
  busWidth: 192, busHeight: 80,
  doubleDeckerWidth: 192, doubleDeckerHeight: 104,
  railCarWidth: 256, railCarHeight: 80
} as const;

export const VISUAL_LIGHTING = {
  direction: 'top-left',
  shadowHex: '#2E2A40',
  shadowOpacity: 0.28,
  morningOverlay: '#FFE3B0',
  morningOpacity: 0.10,
  duskOverlay: '#F29A5B',
  duskOpacity: 0.22,
  nightOverlay: '#26355C',
  nightOpacity: 0.45
} as const;

export const VISUAL_ZONES = {
  residence: { label: 'Kos & Perumahan', palette: 'warm', npcStyle: 'casual' },
  commercial: { label: 'Jalan Komersial', palette: 'urban', npcStyle: 'mixed' },
  mall: { label: 'Pusat Perbelanjaan', palette: 'marble', npcStyle: 'fashion' },
  village: { label: 'Desa & Alam', palette: 'natural', npcStyle: 'traditional' }
} as const;

export const STORE_CATALOG = {
  cafe: ['Americano', 'Pandan Latte', 'Sea Salt Latte', 'Butterscotch Latte', 'Matcha'],
  florist: ['Mawar', 'Tulip', 'Buket Bunga'],
  minimarket: ['Air Mineral', 'Roti', 'Makanan Instan'],
  fashion: ['Kemeja', 'Jaket', 'Celana'],
  furniture: ['Sofa', 'Meja', 'Lemari'],
  workshop: ['Servis Motor', 'Oli', 'Ban']
} as const;

export const VEHICLE_VARIANTS = [
  'krl', 'mrt', 'transjakarta', 'brt', 'akap_single', 'akap_double',
  'angkot', 'ojol', 'taxi', 'mpv', 'suv', 'hatchback', 'sedan', 'city_car'
] as const;

export const CHARACTER_FOOT = {
  left: 11, right: 29, top: 50, bottom: 60, sortOffset: 60
} as const;

/** Ground-only bounds keep sprite art from colliding with world geometry. */
export function getCharacterFootBounds(x: number, y: number) {
  return {
    left: x + CHARACTER_FOOT.left,
    right: x + CHARACTER_FOOT.right,
    top: y + CHARACTER_FOOT.top,
    bottom: y + CHARACTER_FOOT.bottom
  };
}
export function getCharacterDepth(y: number): number {
  return y + CHARACTER_FOOT.sortOffset;
}

export const LABEL_STYLE = {
  npc: { fill: '#F4EBDA', background: 0x1e2230, border: VISUAL_PALETTE.gold },
  romance: { fill: '#ffe28a', background: 0x2e1e24, border: 0xe88b9c },
  shop: { fill: '#6e4532', background: 0xf4ebda, border: VISUAL_PALETTE.gold }
} as const;
