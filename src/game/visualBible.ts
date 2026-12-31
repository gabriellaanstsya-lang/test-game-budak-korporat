/**
 * Shared visual tokens and content manifests for Budak Korporat.
 * These are additive references; existing MAPS, NPCS and ART registries remain authoritative.
 */
export const VISUAL_PALETTE = {
  outline: 0x39312e,
  outlineSoft: 0x51443d,
  cream: 0xe9dfc9,
  marble: 0xd9d0bd,
  slate: 0x52677b,
  slateDark: 0x303d50,
  foliage: 0x64845a,
  foliageDark: 0x405d42,
  gold: 0xd9b36c,
  glass: 0x91b9c4,
  shadow: 0x29232a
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
  left: 7,
  right: 24,
  top: 18,
  bottom: 30,
  sortOffset: 30
} as const;

/** Shared ground-contact bounds for collision and depth sorting. */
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
  npc: { fill: '#f8f2e6', background: 0x241e1c, border: VISUAL_PALETTE.gold },
  romance: { fill: '#ffe28a', background: 0x2e1e24, border: 0xe88b9c },
  shop: { fill: '#f4ead9', background: 0x302820, border: VISUAL_PALETTE.gold }
} as const;
