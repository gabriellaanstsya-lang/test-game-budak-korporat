import {
  Assets,
  ColorMatrixFilter,
  Container,
  Graphics,
  Rectangle,
  Sprite,
  Text,
  TextStyle,
  Texture
} from 'pixi.js';
import { ART } from './art';
import { NPCS, TILE, VIEW_H, VIEW_W } from './data';
import { MAPS } from './maps';
import { CHARACTER_FOOT, getCharacterDepth } from './visualBible';
import {
  FLOOR_OR_WALL_PROP_TYPES,
  findNearestInteractable,
  getActiveNPCsInMap,
  RainDrop,
  renderMinimap
} from './renderer';
import {
  CharacterPose,
  CharacterSpec,
  Direction,
  GameMap,
  GameState,
  PropDef,
  TransitScene
} from './types';

export interface PartnerRenderState {
  npcId: string;
  x: number;
  y: number;
  dir: Direction;
  animFrame: number;
  pose: CharacterPose;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

interface BackdropConfig {
  url: string;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  tint?: number;
}

const BG_MALL: BackdropConfig = {
  url: '/src/assets/images/interior_mall_clean_1798727225451.jpg',
  x: 40,
  y: 12,
  w: 1296,
  h: 744
};
const BG_OFFICE: BackdropConfig = {
  url: '/src/assets/images/interior_office_cozy_1798727229258.jpg',
  x: 16,
  y: 8,
  w: 1168,
  h: 880
};
const BG_RESIDENCE: BackdropConfig = {
  url: '/src/assets/images/interior_residence_cozy_1798727224171.jpg',
  x: 56,
  y: 14,
  w: 1124,
  h: 864
};
const BG_JOGLO: BackdropConfig = {
  url: '/src/assets/images/interior_joglo_cozy_1798727227934.jpg',
  x: 12,
  y: 8,
  w: 1176,
  h: 880
};
const BG_COASTAL: BackdropConfig = {
  url: '/src/assets/images/interior_coastal_cozy_1798727229659.jpg',
  x: 16,
  y: 10,
  w: 1168,
  h: 876
};
const BG_LIBRARY: BackdropConfig = {
  url: '/src/assets/images/interior_library_shop_1798727229397.jpg',
  x: 16,
  y: 12,
  w: 1168,
  h: 872
};
const BG_KAFE: BackdropConfig = {
  url: '/assets/aistudio/Cozy_Pixel-Art_Coffee_Time_Caf__bb360501.png',
  x: 84,
  y: 48,
  w: 1234,
  h: 995
};

const INTERIOR_BACKDROPS: Partial<Record<string, BackdropConfig>> = {
  // Core 4 reference interiors + Warung Madura & Bathroom
  kamar_kos: {
    url: '/assets/aistudio/Cozy_Pixel-Art_Studio_Room_a38eddf3.png',
    x: 160,
    y: 104,
    w: 1072,
    h: 888
  },
  kamar_mandi_kos: {
    url: '/src/assets/images/interior_kamar_mandi_1798728589046.jpg',
    x: 42,
    y: 12,
    w: 1136,
    h: 868
  },
  warung: {
    url: '/assets/aistudio/Cozy_Warung_Nasi_Pixel_Interior_6ff9fa74.png',
    x: 72,
    y: 32,
    w: 1392,
    h: 924
  },
  warung_madura: {
    url: '/src/assets/images/interior_warung_madura_1798728590246.jpg',
    x: 24,
    y: 10,
    w: 1152,
    h: 874
  },
  minimarket: {
    url: '/assets/aistudio/Retro_Pixel-Art_Minimarket_Interior_baa6270a.png',
    x: 96,
    y: 32,
    w: 1352,
    h: 920
  },
  kafe: BG_KAFE,
  resto_technova: { ...BG_KAFE, tint: 0xffefd9 },

  // Grand Plaza Mall
  mall: BG_MALL,

  // Offices, coworking, property gallery, bank
  kantor: BG_OFFICE,
  kantor_kreatif: { ...BG_OFFICE, tint: 0xfff0e0 },
  kantor_fintech: { ...BG_OFFICE, tint: 0xe6f0fa },
  kantor_technova: { ...BG_OFFICE, tint: 0xe2f4f7 },
  coworking_kota: { ...BG_OFFICE, tint: 0xf7eee3 },
  kantor_properti: { ...BG_OFFICE, tint: 0xf5efe6 },
  // Bank, gym and clinic must not inherit a generic office scene.
  bank_pusat: undefined,

  // Clinic, Gym, Cinema Lobby & Theater Auditorium
  klinik: {
    url: '/src/assets/images/interior_klinik_1798724060928.jpg',
    x: 16,
    y: 10,
    w: 1168,
    h: 872
  },
  gym: undefined as unknown as BackdropConfig,
  bioskop: {
    url: '/src/assets/images/interior_bioskop_lobby_1798728591741.jpg',
    x: 34,
    y: 14,
    w: 1132,
    h: 864
  },
  teater_bioskop: {
    url: '/src/assets/images/interior_teater_bioskop_1798728592206.jpg',
    x: 16,
    y: 10,
    w: 1344,
    h: 748
  },

  // Homes, Apartment Lobby & Suite, Hotel Lobby & Deluxe Suite
  rumah_pribadi: {
    url: '/src/assets/images/interior_rumah_pribadi_1798724061374.jpg',
    x: 16,
    y: 10,
    w: 1168,
    h: 872
  },
  apartemen: BG_RESIDENCE,
  kamar_apartemen: { ...BG_RESIDENCE, tint: 0xfaf7f2 },
  hotel_sudirman: undefined as unknown as BackdropConfig,
  kamar_hotel: { ...BG_RESIDENCE, tint: 0xfff2db },

  // Traditional Joglo, Family Kitchen/Bedroom, village, mountain tea & lodges
  rumah_keluarga: {
    url: '/src/assets/images/interior_rumah_keluarga_1798724061027.jpg',
    x: 16,
    y: 10,
    w: 1168,
    h: 872
  },
  dapur_keluarga: {
    url: '/src/assets/images/interior_dapur_keluarga_1798728596365.jpg',
    x: 32,
    y: 14,
    w: 1136,
    h: 864
  },
  kamar_keluarga: { ...BG_RESIDENCE, tint: 0xf5e8d8 },
  balai_desa: { ...BG_JOGLO, tint: 0xf5e9da },
  villa_kabut: { ...BG_JOGLO, tint: 0xede6de },
  kedai_teh: { ...BG_JOGLO, tint: 0xf7efe2 },
  pos_pendakian: { ...BG_JOGLO, tint: 0xe6e4e0 },
  pasar_desa: { ...BG_JOGLO, tint: 0xf7e6cf },
  pasar_puncak: { ...BG_JOGLO, tint: 0xf2ebe1 },
  kopi_desa: { ...BG_JOGLO, tint: 0xf0dfca },
  sekolah_desa: { ...BG_JOGLO, tint: 0xf5f0e4 },

  // Coastal seafood warung, beach bar, surf club, resort
  warung_pantai: BG_COASTAL,
  club_pantai: { ...BG_COASTAL, tint: 0xe3f4f7 },
  pasar_pantai: { ...BG_COASTAL, tint: 0xf7edd9 },
  kafe_pantai: { ...BG_COASTAL, tint: 0xffefd6 },
  resort_pantai: { ...BG_COASTAL, tint: 0xf5efe6 },

  // Bookstores, library, florist, art gallery
  toko_buku: BG_LIBRARY,
  perpustakaan: BG_LIBRARY,
  // Florist and art gallery use their own procedural layouts until dedicated art exists.
  toko_bunga: undefined as unknown as BackdropConfig,
  galeri: undefined as unknown as BackdropConfig
};

interface ActorNode {
  container: Container;
  shadow: Sprite;
  sprite: Sprite;
  labelContainer?: Container;
  labelText?: Text;
  labelBg?: Graphics;
  bubbleContainer?: Container;
  bubbleText?: Text;
  bubbleBg?: Graphics;
}

export class PixiGameEngine {
  private app: import('pixi.js').Application | null = null;
  private destroyed = false;

  // Root Scene Layers
  private worldContainer = new Container();
  private groundLayer = new Container();
  private decalLayer = new Container();
  private entityLayer = new Container();
  private foregroundLayer = new Container();
  private lightLayer = new Container();
  private weatherLayer = new Graphics();
  private atmosphereOverlay = new Graphics();
  private transitLayer = new Container();
  private colorFilter = new ColorMatrixFilter();

  // Dynamic reusable pools
  private actorNodes = new Map<string, ActorNode>();
  private vehicleSprites = new Map<number, { sprite: Sprite; headlight: Sprite; taillight: Sprite; shadow: Sprite }>();
  private treeSprites: { sprite: Sprite; baseX: number; baseY: number; baseRot: number }[] = [];
  private buildingShadows: { g: Graphics; w: number; h: number }[] = [];
  private beaconDots: { g: Graphics; x: number; y: number; phase: number }[] = [];
  private lightSprites: { sprite: Sprite; baseAlpha: number; phase: number }[] = [];
  private steamNodes: { g: Graphics; x: number; y: number; phase: number; color: number }[] = [];
  private animatedFans: { g: Graphics; cx: number; cy: number }[] = [];
  private waterTiles: { x: number; y: number; ocean?: boolean }[] = [];
  private shoreTiles: { x: number; y: number }[] = [];
  private puddleSpots: { x: number; y: number; rx: number; ry: number }[] = [];
  private dustParticles: DustParticle[] = [];
  private dustSpawnCooldown = 0;
  private dustG = new Graphics();
  private waterShimmerG = new Graphics();
  private waveFoamG = new Graphics();
  private puddleG = new Graphics();
  private cloudShadowG = new Graphics();
  private ambientCrittersG = new Graphics();
  private dirtyPuffG = new Graphics();
  private partnerHeartG = new Graphics();
  private promptContainer = new Container();
  private promptBg = new Graphics();
  private promptText: Text;

  // Cached textures
  private texCache = new Map<string, Texture>();
  private charFrameCache = new Map<string, Texture[][]>();
  private backdropTextures = new Map<string, Texture>();
  private lightGlowTex: Texture | null = null;
  private shadowTex: Texture | null = null;

  // Camera & active map state
  private builtMapId: string | null = null;
  private cam = { x: 0, y: 0, lookX: 0, lookY: 0, initialized: false };

  constructor() {
    this.entityLayer.sortableChildren = true;
    this.lightLayer.blendMode = 'add';
    this.promptText = new Text({
      text: '',
      style: new TextStyle({
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontSize: 11,
        fontWeight: '800',
        fill: '#ffd166',
        stroke: { color: '#140f17', width: 3 }
      })
    });
    this.promptText.resolution = 2;
    this.promptContainer.addChild(this.promptBg, this.promptText);
    this.promptContainer.visible = false;
  }

  async mount(hostEl: HTMLElement): Promise<void> {
    const { Application } = await import('pixi.js');
    if (this.destroyed) return;

    ART.init();
    const app = new Application();
    await app.init({
      width: VIEW_W,
      height: VIEW_H,
      backgroundColor: 0x12101a,
      antialias: true,
      resolution: Math.min(2, window.devicePixelRatio || 1),
      autoDensity: true,
      preference: 'webgl'
    });

    if (this.destroyed) {
      app.destroy(true);
      return;
    }

    this.app = app;
    const view = app.canvas;
    view.style.display = 'block';
    view.style.width = '100%';
    view.style.height = '100%';
    view.style.objectFit = 'contain';
    hostEl.innerHTML = '';
    hostEl.appendChild(view);

    this.buildUtilityTextures();

    this.worldContainer.addChild(
      this.groundLayer,
      this.decalLayer,
      this.entityLayer,
      this.foregroundLayer,
      this.lightLayer,
      this.weatherLayer
    );
    this.worldContainer.filters = [this.colorFilter];

    app.stage.addChild(this.worldContainer, this.atmosphereOverlay, this.transitLayer);
    this.transitLayer.visible = false;

    // Preload calibrated pixel-art interior scenes in parallel (deduplicating shared URLs)
    const uniqueUrls = Array.from(new Set(Object.values(INTERIOR_BACKDROPS).filter((c): c is BackdropConfig => Boolean(c)).map((c) => c.url)));
    const loadedBase = new Map<string, Texture>();
    await Promise.all(
      uniqueUrls.map(async (url) => {
        try {
          const baseTex = await Assets.load<Texture>(url);
          baseTex.source.scaleMode = 'linear';
          loadedBase.set(url, baseTex);
        } catch {
          // Graceful procedural fallback stays active if image fails
        }
      })
    );
    for (const [id, cfg] of Object.entries(INTERIOR_BACKDROPS)) {
      if (!cfg) continue;
      const baseTex = loadedBase.get(cfg.url);
      if (!baseTex) continue;
      const tex =
        cfg.x !== undefined && cfg.y !== undefined && cfg.w !== undefined && cfg.h !== undefined
          ? new Texture({
              source: baseTex.source,
              frame: new Rectangle(cfg.x, cfg.y, cfg.w, cfg.h)
            })
          : baseTex;
      this.backdropTextures.set(id, tex);
      if (this.builtMapId === id) {
        this.builtMapId = null;
      }
    }
  }

  private buildUtilityTextures() {
    // 1. Soft radial warm light halo (128x128)
    {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d')!;
      const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
      g.addColorStop(0, 'rgba(255, 255, 255, 1)');
      g.addColorStop(0.35, 'rgba(255, 255, 255, 0.55)');
      g.addColorStop(0.75, 'rgba(255, 255, 255, 0.14)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      this.lightGlowTex = Texture.from(c);
    }

    // 2. Soft character ground contact shadow (64x32)
    {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 32;
      const ctx = c.getContext('2d')!;
      const g = ctx.createRadialGradient(32, 16, 4, 32, 16, 28);
      g.addColorStop(0, 'rgba(46, 42, 64, 0.48)');
      g.addColorStop(0.7, 'rgba(46, 42, 64, 0.22)');
      g.addColorStop(1, 'rgba(58, 40, 34, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 32);
      this.shadowTex = Texture.from(c);
    }
  }

  private getCanvasTexture(key: string, canvas: HTMLCanvasElement, nearest = true): Texture {
    const cacheKey = `${key}_${nearest ? 'n' : 'l'}`;
    const existing = this.texCache.get(cacheKey);
    if (existing) return existing;
    const tex = Texture.from(canvas);
    tex.source.scaleMode = nearest ? 'nearest' : 'linear';
    this.texCache.set(cacheKey, tex);
    return tex;
  }

  private getCharFrames(spec: CharacterSpec): Texture[][] {
    const key = JSON.stringify(spec);
    const cached = this.charFrameCache.get(key);
    if (cached) return cached;
    const sheet = ART.getCharSheet(spec);
    const base = Texture.from(sheet);
    base.source.scaleMode = 'linear';
    const grid: Texture[][] = [];
    for (let r = 0; r < 4; r++) {
      const row: Texture[] = [];
      for (let f = 0; f < 3; f++) {
        row.push(
          new Texture({
            source: base.source,
            frame: new Rectangle(f * 64, r * 96, 64, 96)
          })
        );
      }
      grid.push(row);
    }
    this.charFrameCache.set(key, grid);
    return grid;
  }

  private clearActorPools() {
    for (const node of this.actorNodes.values()) {
      node.container.destroy({ children: true });
    }
    this.actorNodes.clear();
    for (const v of this.vehicleSprites.values()) {
      v.shadow.destroy();
      v.sprite.destroy();
      v.headlight.destroy();
      v.taillight.destroy();
    }
    this.vehicleSprites.clear();
  }

  private buildMapScene(map: GameMap) {
    this.builtMapId = map.id;
    this.cam.initialized = false;

    // Detach persistent reusable nodes before clearing & destroying layer children
    this.waterShimmerG.parent?.removeChild(this.waterShimmerG);
    this.waterShimmerG.clear();
    this.waveFoamG.parent?.removeChild(this.waveFoamG);
    this.waveFoamG.clear();
    this.puddleG.parent?.removeChild(this.puddleG);
    this.puddleG.clear();
    this.dustG.parent?.removeChild(this.dustG);
    this.dustG.clear();
    this.cloudShadowG.parent?.removeChild(this.cloudShadowG);
    this.cloudShadowG.clear();
    this.ambientCrittersG.parent?.removeChild(this.ambientCrittersG);
    this.ambientCrittersG.clear();
    this.dirtyPuffG.parent?.removeChild(this.dirtyPuffG);
    this.dirtyPuffG.clear();
    this.partnerHeartG.parent?.removeChild(this.partnerHeartG);
    this.partnerHeartG.clear();
    this.promptContainer.parent?.removeChild(this.promptContainer);
    this.promptContainer.visible = false;

    this.groundLayer.removeChildren().forEach((c) => c.destroy({ children: true }));
    this.decalLayer.removeChildren().forEach((c) => c.destroy({ children: true }));
    this.entityLayer.removeChildren().forEach((c) => c.destroy({ children: true }));
    this.foregroundLayer.removeChildren().forEach((c) => c.destroy({ children: true }));
    this.lightLayer.removeChildren().forEach((c) => c.destroy({ children: true }));
    this.clearActorPools();

    this.treeSprites = [];
    this.buildingShadows = [];
    this.beaconDots = [];
    this.lightSprites = [];
    this.steamNodes = [];
    this.animatedFans = [];
    this.waterTiles = [];
    this.shoreTiles = [];
    this.puddleSpots = [];
    this.dustParticles = [];
    this.cam.lookX = 0;
    this.cam.lookY = 0;

    const hasBackdrop = !map.outdoor && this.backdropTextures.has(map.id);

    if (hasBackdrop) {
      // Soft outer room frame shadow so the calibrated interior pops against dark backdrop
      const mw = map.w * TILE;
      const mh = map.h * TILE;
      const roomShadow = new Graphics();
      roomShadow
        .roundRect(-14, -14, mw + 28, mh + 28, 12)
        .fill({ color: 0x07050b, alpha: 0.72 })
        .stroke({ width: 2, color: 0x352c44, alpha: 0.75 });
      this.groundLayer.addChild(roomShadow);

      // High-detail pixel-art room scene calibrated to tile grid
      const bg = new Sprite(this.backdropTextures.get(map.id)!);
      bg.x = 0;
      bg.y = 0;
      bg.width = mw;
      bg.height = mh;
      const bCfg = INTERIOR_BACKDROPS[map.id];
      if (bCfg?.tint) {
        bg.tint = bCfg.tint;
      }
      this.groundLayer.addChild(bg);

      this.buildCalibratedInteriorFx(map);
    } else {
      // Outer world framing so camera boundaries never show raw void
      if (map.outdoor) {
        const mw = map.w * TILE;
        const mh = map.h * TILE;
        const horizonCol =
          map.id === 'pantai_senja'
            ? 0x1a5373
            : map.id === 'puncak_gunung'
            ? 0x1a3022
            : map.id === 'kampung_halaman'
            ? 0x223b24
            : 0x161924;
        const borderBg = new Graphics();
        borderBg.rect(-240, -240, mw + 480, mh + 480).fill(horizonCol);
        this.groundLayer.addChild(borderBg);
      }

      // Tilemap + Procedural Architectural Scene
      for (let y = 0; y < map.h; y++) {
        for (let x = 0; x < map.w; x++) {
          const tileName = map.ground[y][x];
          const img = ART.tiles[tileName] || ART.tiles['grass_0'];
          const sp = new Sprite(this.getCanvasTexture(`tile_${tileName}`, img, true));
          sp.x = x * TILE;
          sp.y = y * TILE;
          sp.width = TILE;
          sp.height = TILE;
          this.groundLayer.addChild(sp);
          if (tileName === 'water' || tileName === 'ocean_water' || tileName === 'irrigation_canal') {
            this.waterTiles.push({ x: x * TILE, y: y * TILE, ocean: tileName === 'ocean_water' });
          } else if (tileName === 'sand_wet' && map.ground[y + 1]?.[x] === 'ocean_water') {
            this.shoreTiles.push({ x: x * TILE, y: (y + 1) * TILE });
          }
        }
      }

      // Dense, deterministic micro-detail pass: grass blades, stone flecks and road wear.
      // It sits above the tile atlas but below props/buildings/actors, so every outdoor district benefits.
      if (map.outdoor) this.buildGroundDetailPass(map);

      if (map.outdoor) {
        this.buildEnvironmentTransitions(map);
      }
      this.groundLayer.addChild(this.waterShimmerG, this.waveFoamG, this.puddleG);

      if (!map.outdoor) {
        this.buildGenericInteriorShell(map);
      }

      // Floor decals & wall props
      for (const pr of map.props) {
        if (FLOOR_OR_WALL_PROP_TYPES.has(pr.type)) {
          const node = this.createPropNode(pr);
          if (node) this.decalLayer.addChild(node);
        } else {
          const node = this.createPropNode(pr);
          if (node) {
            node.zIndex = (pr.y + (pr.h || 1)) * TILE - 1;
            this.entityLayer.addChild(node);
          }
        }
      }

      // Outdoor Buildings using crisp HD architectural facades
      for (const b of map.buildings) {
        const bContainer = new Container();
        bContainer.x = b.x * TILE;
        bContainer.y = b.y * TILE;
        bContainer.zIndex = (b.y + b.h) * TILE - 2;

        // Ground contact ambient-occlusion & dynamic sun-angle directional shadow (soft espresso warm tone)
        const sh = new Graphics();
        sh.roundRect(4, b.h * TILE - 4, b.w * TILE - 4, 12, 4).fill({ color: 0x3a2822, alpha: 0.24 });
        sh.roundRect(2, b.h * TILE - 2, b.w * TILE - 2, 6, 3).fill({ color: 0x3a2822, alpha: 0.30 });
        sh.rect(b.w * TILE - 2, 12, 7, b.h * TILE - 10).fill({ color: 0x3a2822, alpha: 0.14 });
        bContainer.addChild(sh);
        this.buildingShadows.push({ g: sh, w: b.w * TILE, h: b.h * TILE });

        const bCanvas = ART.buildings[b.style];
        if (bCanvas) {
          const sp = new Sprite(this.getCanvasTexture(`bldg_${b.style}`, bCanvas, true));
          sp.width = b.w * TILE;
          sp.height = b.h * TILE;
          bContainer.addChild(sp);
        } else {
          const fallback = new Graphics();
          fallback.rect(0, 0, b.w * TILE, b.h * TILE).fill(b.wall);
          fallback.rect(0, 0, b.w * TILE, Math.floor(b.h * TILE * 0.35)).fill(b.roof);
          bContainer.addChild(fallback);
        }

        // Building warm window/door light spill & crisp threshold doormat highlight
        this.addLight(b.x * TILE + (b.w * TILE) / 2, (b.y + b.h) * TILE - 6, 138, 0xffc66e, 0.34, b.x);
        if (['office', 'office_creative', 'office_fintech', 'office_technova', 'apt', 'hotel', 'bank'].includes(b.style)) {
          const beacon = new Graphics();
          this.foregroundLayer.addChild(beacon);
          this.beaconDots.push({
            g: beacon,
            x: b.x * TILE + Math.round((b.w * TILE) * 0.72),
            y: b.y * TILE + 8,
            phase: b.x * 0.63 + b.y * 0.37
          });
        }
        if (b.door) {
          this.addLight(b.door.x * TILE + 16, b.door.y * TILE + 24, 74, 0xffe299, 0.48, b.door.x);
          const doorMat = new Graphics();
          doorMat
            .roundRect(b.door.x * TILE + 3, (b.door.y + 1) * TILE - 4, 26, 8, 3)
            .fill({ color: 0xffd166, alpha: 0.72 })
            .stroke({ width: 1, color: 0x3b2419, alpha: 0.9 });
          this.decalLayer.addChild(doorMat);
        }

        this.entityLayer.addChild(bContainer);

        // Crisp rooftop sign badge for clear street navigation
        const bBadge = this.createWorldBadge(b.name, b.door ? 0xffd166 : 0x94a3b8);
        bBadge.scale.set(0.86);
        bBadge.x = b.x * TILE + (b.w * TILE) / 2;
        bBadge.y = b.y * TILE - 8;
        this.foregroundLayer.addChild(bBadge);
      }

      // Cozy across-the-street Jakarta neighborhood rooftops & utility wires (city maps only)
      if (map.outdoor && (map.id === 'distrik_kos' || map.id === 'pusat_kota')) {
        this.buildAcrossStreetRooftops(map);
        this.buildUtilityWires(map);
      }
      if (map.outdoor) {
        const sunRays = new Graphics();
        const mw = map.w * TILE;
        const mh = map.h * TILE;
        for (let sx = 0; sx < mw; sx += 260) {
          sunRays
            .moveTo(sx, 0)
            .lineTo(sx + 115, 0)
            .lineTo(sx + 340, mh)
            .lineTo(sx + 195, mh)
            .closePath()
            .fill({ color: 0xfff3d4, alpha: 0.055 });
        }
        this.foregroundLayer.addChild(sunRays);
      }

      // Trees matching biome (Pine in Mountain, Coconut Palm on Beach, Tropical Shade in City)
      const treeKey =
        map.id === 'puncak_gunung'
          ? 'pine_tree'
          : map.id === 'pantai_senja'
          ? 'palm_tree'
          : 'tree';
      const treeImg = ART.props[treeKey] || ART.props['tree'];
      const treeW = treeKey === 'palm_tree' ? 68 : 64;
      const treeH = treeKey === 'palm_tree' ? 88 : treeKey === 'pine_tree' ? 84 : 80;
      const treeShadowG = new Graphics();
      for (const [tx, ty] of map.trees) {
        treeShadowG.ellipse(tx * TILE + 18, ty * TILE + 27, 20, 8).fill({ color: 0x0a0d12, alpha: 0.28 });
        if (treeImg) {
          const sp = new Sprite(this.getCanvasTexture(`prop_${treeKey}`, treeImg, true));
          sp.anchor.set(0.5, 0.85);
          sp.x = tx * TILE + 16;
          sp.y = ty * TILE + 26;
          sp.width = treeW;
          sp.height = treeH;
          sp.zIndex = ty * TILE + 26;
          this.entityLayer.addChild(sp);
          this.treeSprites.push({ sprite: sp, baseX: sp.x, baseY: sp.y, baseRot: 0 });
        }
      }
      this.decalLayer.addChild(treeShadowG);

      // Streetlights, outdoor lamps, campfires & hot spring ambient glow/steam
      for (const pr of map.props) {
        if (pr.type === 'lamp') {
          this.addLight(pr.x * TILE + 16, pr.y * TILE - 18, 95, 0xffd275, 0.55, pr.x);
        } else if (pr.type === 'vending_machine' || pr.type === 'atm_kiosk') {
          this.addLight(pr.x * TILE + 16, pr.y * TILE + 10, 62, 0x8be2ff, 0.34, pr.x);
        } else if (pr.type === 'kuliner_stall') {
          this.addLight(pr.x * TILE + 16, pr.y * TILE + 6, 78, 0xffb35c, 0.42, pr.x);
        } else if (pr.type === 'campfire') {
          this.addLight(pr.x * TILE + 16, pr.y * TILE + 14, 118, 0xff8c2b, 0.68, pr.x * 0.5);
          this.addSteam(pr.x * TILE + 16, pr.y * TILE + 4, 0xffd166, pr.x * 0.3);
        } else if (pr.type === 'hot_spring') {
          this.addLight(pr.x * TILE + 48, pr.y * TILE + 32, 112, 0x7ae7ff, 0.42, pr.x * 0.4);
          this.addSteam(pr.x * TILE + 28, pr.y * TILE + 22, 0xe8fbff, 0.2);
          this.addSteam(pr.x * TILE + 64, pr.y * TILE + 26, 0xe8fbff, 1.3);
        } else if (pr.type === 'lantern_string') {
          this.addLight(pr.x * TILE + 24, pr.y * TILE + 18, 108, 0xffd166, 0.54, pr.x * 0.6);
        } else if (pr.type === 'easel_art') {
          this.addLight(pr.x * TILE + 18, pr.y * TILE + 18, 72, 0xffe6b3, 0.34, pr.x * 0.5);
        } else if (pr.type === 'fireplace_hearth') {
          this.addLight(pr.x * TILE + 32, pr.y * TILE + 26, 130, 0xff9b42, 0.64, pr.x * 0.4);
          this.addSteam(pr.x * TILE + 32, pr.y * TILE + 14, 0xffd180, pr.x * 0.2);
        } else if (pr.type === 'teppan_grill' || pr.type === 'seafood_grill') {
          this.addLight(pr.x * TILE + 34, pr.y * TILE + 18, 92, 0xffb35c, 0.46, pr.x * 0.3);
          this.addSteam(pr.x * TILE + 26, pr.y * TILE + 4, 0xfff5e4, pr.x * 0.5);
        } else if (pr.type === 'stone_lantern') {
          this.addLight(pr.x * TILE + 16, pr.y * TILE + 8, 78, 0xffd275, 0.48, pr.x * 0.4);
        } else if (pr.type === 'coconut_bar') {
          this.addLight(pr.x * TILE + 32, pr.y * TILE + 16, 94, 0xffe08a, 0.42, pr.x * 0.3);
        } else if (pr.type === 'flower_rack') {
          this.addLight(pr.x * TILE + 32, pr.y * TILE + 20, 74, 0xfff2c6, 0.28, pr.x * 0.5);
        } else if (
          pr.type === 'shelter_tj' ||
          pr.type === 'terminal_bus' ||
          pr.type === 'station_mrt' ||
          pr.type === 'station_krl'
        ) {
          const cx = pr.x * TILE + ((pr.w || 1) * TILE) / 2;
          const cy = pr.y * TILE + 6;
          const glowCol =
            pr.type === 'shelter_tj'
              ? 0x72b6f5
              : pr.type === 'station_mrt'
              ? 0x4ecdc4
              : pr.type === 'terminal_bus'
              ? 0x69db7c
              : 0xff9f9f;
          this.addLight(cx, cy, 128, glowCol, 0.44, pr.x * 0.3);
        } else if (pr.type === 'ojol_sign') {
          this.addLight(pr.x * TILE + 16, pr.y * TILE + 6, 72, 0x69db7c, 0.36, pr.x * 0.2);
        }
      }

      for (const b of map.buildings) {
        if (b.style === 'lighthouse') {
          this.addLight(b.x * TILE + (b.w * TILE) / 2, b.y * TILE + 22, 155, 0xfff3a1, 0.72, 0.3);
        }
      }

      // Station sign labels neatly positioned above canopy roofs
      for (const pr of map.props) {
        if (
          pr.type === 'shelter_tj' ||
          pr.type === 'station_mrt' ||
          pr.type === 'station_krl' ||
          pr.type === 'terminal_bus'
        ) {
          const badgeColor =
            pr.type === 'shelter_tj'
              ? 0x72b6f5
              : pr.type === 'station_mrt'
              ? 0x4ecdc4
              : pr.type === 'terminal_bus'
              ? 0x52b788
              : 0xff6b6b;
          const lbl = this.createWorldBadge(pr.label || 'STASIUN', badgeColor);
          lbl.x = pr.x * TILE + ((pr.w || 1) * TILE) / 2;
          lbl.y = pr.y * TILE - 32;
          this.foregroundLayer.addChild(lbl);
        } else if (pr.type === 'ojol_sign') {
          const lbl = this.createWorldBadge(pr.label || 'PANGKALAN OJOL', 0x55d66b);
          lbl.scale.set(0.84);
          lbl.x = pr.x * TILE + 16;
          lbl.y = pr.y * TILE - 28;
          this.foregroundLayer.addChild(lbl);
        } else if (pr.type === 'fishing_spot') {
          const lbl = this.createWorldBadge('DERMAGA MANCING', 0x80ed99);
          lbl.scale.set(0.84);
          lbl.x = pr.x * TILE;
          lbl.y = pr.y * TILE - 22;
          this.foregroundLayer.addChild(lbl);
        } else if (pr.type === 'hot_spring') {
          const lbl = this.createWorldBadge('AIR PANAS ALAMI', 0x8be8fa);
          lbl.scale.set(0.84);
          lbl.x = pr.x * TILE + 48;
          lbl.y = pr.y * TILE - 10;
          this.foregroundLayer.addChild(lbl);
        }
      }
    }

    this.decalLayer.addChild(this.dustG);
    this.foregroundLayer.addChild(
      this.cloudShadowG,
      this.ambientCrittersG,
      this.dirtyPuffG,
      this.partnerHeartG,
      this.promptContainer
    );
  }

  private buildCalibratedInteriorFx(map: GameMap) {
    // South storefront doorway threshold glow / framing & live animated details over reference pixel scenes
    if (map.id === 'kamar_kos') {
      // Morning/dusk sunlight shaft from left window + laptop screen glow
      const shaft = new Graphics();
      shaft
        .moveTo(42, 108)
        .lineTo(156, 146)
        .lineTo(156, 224)
        .lineTo(42, 188)
        .closePath()
        .fill({ color: 0xffe6a3, alpha: 0.13 });
      this.foregroundLayer.addChild(shaft);
      this.addLight(206, 118, 72, 0x99d9ff, 0.35, 1.2);
      this.addLight(70, 140, 110, 0xffe099, 0.25, 0.4);
    } else if (map.id === 'warung') {
      // Warm showcase lights + stove steam + spinning wall fan
      this.addLight(220, 105, 115, 0xffcf70, 0.42, 0.8);
      this.addLight(320, 105, 95, 0xffb85c, 0.35, 1.5);
      this.addLight(400, 96, 80, 0xa8ecff, 0.28, 2.1);
      this.addSteam(154, 88, 0xffffff, 0.2);
      this.addSteam(312, 82, 0xfff5e0, 1.4);
      const fanG = new Graphics();
      this.foregroundLayer.addChild(fanG);
      this.animatedFans.push({ g: fanG, cx: 46, cy: 132 });
    } else if (map.id === 'minimarket') {
      // Cool refrigerated drink glow & warm POS monitor glow
      this.addLight(400, 92, 118, 0x9be7ff, 0.42, 0.5);
      this.addLight(480, 92, 118, 0x9be7ff, 0.38, 1.3);
      this.addLight(140, 108, 90, 0xffdf99, 0.32, 2.0);
    } else if (map.id === 'kafe' || map.id === 'resto_technova') {
      // Neon "Coffee Time" warm amber halo + 2 pendant lamp cones + espresso steam
      this.addLight(94, 68, 92, 0xffb84d, 0.55, 0.2);
      this.addLight(198, 76, 115, 0xffd580, 0.48, 1.1);
      this.addLight(300, 76, 115, 0xffd580, 0.48, 2.2);
      this.addLight(410, 102, 82, 0x9ee8ff, 0.28, 3.0);
      this.addSteam(302, 102, 0xfff8eb, 0.7);
    } else if (map.id === 'mall') {
      const mw = map.w * TILE;
      const mh = map.h * TILE;
      // Central fountain shimmer glow + warm lamp glow at Furnitur showroom + subtle daylight shaft
      this.addLight(mw * 0.54, mh * 0.44, 150, 0xa8e0ff, 0.34, 0.6);
      this.addLight(mw * 0.85, mh * 0.3, 120, 0xffe49e, 0.34, 1.2);
      this.addLight(mw * 0.16, mh * 0.5, 110, 0xffebb8, 0.24, 1.8);
      this.addLight(mw * 0.69, mh * 0.74, 100, 0xffe8b0, 0.24, 2.2);
      const rays = new Graphics();
      rays
        .moveTo(mw * 0.34, 0)
        .lineTo(mw * 0.48, 0)
        .lineTo(mw * 0.64, mh)
        .lineTo(mw * 0.48, mh)
        .closePath()
        .fill({ color: 0xfff4d6, alpha: 0.05 });
      this.foregroundLayer.addChild(rays);
    } else if (INTERIOR_BACKDROPS[map.id]?.url.includes('interior_office_cozy')) {
      const mw = map.w * TILE;
      const mh = map.h * TILE;
      // Diagonal sunlit rays from left & north office windows + warm pantry light
      const rays = new Graphics();
      rays
        .moveTo(mw * 0.06, 0)
        .lineTo(mw * 0.26, 0)
        .lineTo(mw * 0.58, mh)
        .lineTo(mw * 0.34, mh)
        .closePath()
        .fill({ color: 0xfff2cc, alpha: 0.06 });
      this.foregroundLayer.addChild(rays);
      this.addLight(mw * 0.85, mh * 0.24, 110, 0xffe5a8, 0.3, 0.8);
      this.addLight(mw * 0.55, mh * 0.26, 95, 0xffeab8, 0.22, 1.4);
      if (map.id === 'klinik') {
        const badge = this.createWorldBadge('KLINIK SEHAT & APOTEK', 0x72efdd);
        badge.x = mw * 0.56;
        badge.y = 26;
        this.foregroundLayer.addChild(badge);
        this.addLight(mw * 0.5, mh * 0.45, 180, 0xc8f7f5, 0.22, 0.4);
      } else if (map.id === 'gym') {
        const badge = this.createWorldBadge('BUGAR GYM & FITNESS', 0xff922b);
        badge.x = mw * 0.56;
        badge.y = 26;
        this.foregroundLayer.addChild(badge);
      } else if (map.id === 'bioskop') {
        const badge = this.createWorldBadge('MEGAPLEX CINEMA', 0xc77dff);
        badge.x = mw * 0.56;
        badge.y = 26;
        this.foregroundLayer.addChild(badge);
        this.addLight(mw * 0.5, mh * 0.5, 210, 0xa86bff, 0.16, 0.9);
      } else if (map.id === 'bank_pusat') {
        const badge = this.createWorldBadge('BANK SENTRAL M-CUAN', 0x60a5fa);
        badge.x = mw * 0.56;
        badge.y = 26;
        this.foregroundLayer.addChild(badge);
      }
    } else if (INTERIOR_BACKDROPS[map.id]?.url.includes('interior_residence_cozy')) {
      const mw = map.w * TILE;
      const mh = map.h * TILE;
      const rays = new Graphics();
      rays
        .moveTo(0, mh * 0.18)
        .lineTo(mw * 0.44, mh * 0.44)
        .lineTo(mw * 0.44, mh * 0.68)
        .lineTo(0, mh * 0.48)
        .closePath()
        .fill({ color: 0xffe8b5, alpha: 0.08 });
      this.foregroundLayer.addChild(rays);
      this.addLight(mw * 0.29, mh * 0.28, 95, 0xffdd8f, 0.36, 0.5);
      this.addLight(mw * 0.4, mh * 0.68, 100, 0xffe099, 0.34, 1.3);
    } else if (INTERIOR_BACKDROPS[map.id]?.url.includes('interior_joglo_cozy')) {
      const mw = map.w * TILE;
      const mh = map.h * TILE;
      // Warm Edison string-bulb glow + steaming teapot
      this.addLight(mw * 0.42, mh * 0.18, 125, 0xffcf78, 0.42, 0.4);
      this.addLight(mw * 0.58, mh * 0.18, 125, 0xffcf78, 0.4, 1.2);
      this.addLight(mw * 0.5, mh * 0.55, 130, 0xffe8b0, 0.22, 2.0);
      this.addSteam(mw * 0.2, mh * 0.28, 0xfff5e6, 0.8);
    } else if (INTERIOR_BACKDROPS[map.id]?.url.includes('interior_coastal_cozy')) {
      const mw = map.w * TILE;
      const mh = map.h * TILE;
      // Woven pendant warm glow + cool drink chiller light
      this.addLight(mw * 0.46, mh * 0.18, 130, 0xffd584, 0.4, 0.6);
      this.addLight(mw * 0.66, mh * 0.18, 120, 0xffd584, 0.38, 1.4);
      this.addLight(mw * 0.78, mh * 0.28, 95, 0x9ce7ff, 0.3, 2.1);
    } else if (INTERIOR_BACKDROPS[map.id]?.url.includes('interior_library_shop')) {
      const mw = map.w * TILE;
      const mh = map.h * TILE;
      const rays = new Graphics();
      rays
        .moveTo(0, mh * 0.14)
        .lineTo(mw * 0.46, mh * 0.38)
        .lineTo(mw * 0.46, mh * 0.68)
        .lineTo(0, mh * 0.44)
        .closePath()
        .fill({ color: 0xfff0c2, alpha: 0.075 });
      this.foregroundLayer.addChild(rays);
      this.addLight(mw * 0.8, mh * 0.34, 110, 0xffe296, 0.36, 0.7);
    }

    // Crisp multi-room doorway badges so navigating between rooms is instantly clear
    const mwAll = map.w * TILE;
    const mhAll = map.h * TILE;
    const addDoorBadge = (label: string, x: number, y: number, col = 0xffd166) => {
      const b = this.createWorldBadge(label, col);
      b.scale.set(0.82);
      b.x = x;
      b.y = y;
      this.foregroundLayer.addChild(b);
      this.addLight(x, y + 18, 74, col, 0.28, x * 0.01);
    };
    if (map.id === 'kamar_kos') {
      addDoorBadge('KAMAR MANDI', 11 * TILE + 8, 8 * TILE - 10, 0x8be8fa);
    } else if (map.id === 'warung_madura') {
      this.addLight(mwAll * 0.45, mhAll * 0.16, 120, 0xffd97a, 0.46, 0.3);
      this.addLight(mwAll * 0.84, mhAll * 0.3, 98, 0x9ce7ff, 0.38, 1.1);
    } else if (map.id === 'kamar_mandi_kos') {
      this.addLight(mwAll * 0.3, mhAll * 0.32, 110, 0xfff0c2, 0.32, 0.5);
    } else if (map.id === 'bioskop') {
      addDoorBadge('MASUK STUDIO TEATER 1', mwAll * 0.5, 3.6 * TILE, 0xffd166);
      this.addLight(mwAll * 0.5, 2.5 * TILE, 145, 0xffd166, 0.42, 0.4);
      this.addLight(mwAll * 0.8, 4.2 * TILE, 110, 0xff9f68, 0.32, 1.2);
    } else if (map.id === 'teater_bioskop') {
      this.addLight(mwAll * 0.5, 2.2 * TILE, 260, 0xffbe66, 0.55, 0.3);
      this.addLight(mwAll * 0.5, 7 * TILE, 180, 0xff8a47, 0.2, 1.2);
    } else if (map.id === 'apartemen') {
      addDoorBadge('RESEPSIONIS', 4 * TILE + 12, 2.6 * TILE, 0x74c0fc);
      addDoorBadge('LIFT KE SUITE', 11 * TILE + 8, 2.6 * TILE, 0xffd166);
    } else if (map.id === 'hotel_sudirman') {
      addDoorBadge('RESEPSIONIS HOTEL', 4 * TILE + 12, 2.6 * TILE, 0xffd166);
      addDoorBadge('LIFT KE KAMAR', 11 * TILE + 8, 2.6 * TILE, 0x8be8fa);
    } else if (map.id === 'rumah_keluarga') {
      addDoorBadge('DAPUR & MAKAN', 5 * TILE + 12, 2.6 * TILE, 0xffd166);
      addDoorBadge('KAMAR TIDUR', 11 * TILE + 12, 2.6 * TILE, 0xffb3c1);
    } else if (map.id === 'dapur_keluarga') {
      this.addLight(mwAll * 0.48, mhAll * 0.26, 120, 0xffd175, 0.4, 0.6);
      this.addSteam(mwAll * 0.48, mhAll * 0.24, 0xfff5e0, 0.9);
    }

    // Add subtle bottom doorway hint arrow at exit
    if (map.exitPos) {
      this.addLight(map.exitPos.x * TILE + 16, map.exitPos.y * TILE + 26, 56, 0xffe49e, 0.22, 0);
    }
  }

  /** Adds small hand-placed-looking pixel details to every outdoor map without changing collision or map data. */
  private buildGroundDetailPass(map: GameMap) {
    const details = new Graphics();
    const tileSize = TILE;
    const palette = {
      grass: [0x8dbb69, 0x3e6a3c, 0xd8c77b, 0xe7a2a6],
      stone: [0xd8c9b5, 0x8e8176, 0xf0e2cc],
      asphalt: [0x59616b, 0x252b34, 0x85817b],
      sand: [0xe8d1a0, 0xb99b6b, 0xf4dfb5]
    };
    const hash = (x: number, y: number, salt: number) => {
      let n = (x * 374761393 + y * 668265263 + salt * 1442695041) | 0;
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      return (n ^ (n >>> 16)) >>> 0;
    };

    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        const kind = map.ground[y]?.[x] || '';
        const seed = hash(x, y, map.id.length);
        const ox = x * tileSize;
        const oy = y * tileSize;
        if (kind.startsWith('grass')) {
          // Short clover/grass tufts with occasional tiny flowers; deterministic per tile.
          for (let i = 0; i < 3; i++) {
            const h = hash(x + i * 7, y + i * 11, seed);
            const px = ox + 4 + (h % 23);
            const py = oy + 5 + ((h >>> 5) % 21);
            const green = palette.grass[(h >>> 9) % 2];
            details.rect(px, py, 2, 3).fill({ color: green, alpha: 0.52 });
            details.rect(px + 2, py + 1, 2, 2).fill({ color: 0xa3c875, alpha: 0.42 });
            if ((h % 17) === 0) {
              details.rect(px + 1, py - 2, 2, 2).fill({ color: palette.grass[2], alpha: 0.78 });
              details.rect(px - 1, py, 2, 2).fill({ color: palette.grass[3], alpha: 0.68 });
            }
          }
        } else if (kind === 'path' || kind === 'sand' || kind === 'sand_wet') {
          // Irregular warm stone/sand chips that break up large flat ground patches.
          for (let i = 0; i < 3; i++) {
            const h = hash(x + i * 13, y + i * 5, seed);
            const px = ox + 3 + (h % 25);
            const py = oy + 3 + ((h >>> 6) % 25);
            const col = kind.startsWith('sand') ? palette.sand[(h >>> 11) % 3] : palette.stone[(h >>> 11) % 3];
            details.rect(px, py, 3 + (h % 3), 2).fill({ color: col, alpha: 0.34 });
            details.rect(px + 1, py - 1, 2, 1).fill({ color: 0xfff0d8, alpha: 0.25 });
          }
        } else if (kind === 'sidewalk' || kind === 'sidewalk_tactile') {
          // Fine grout highlights and occasional worn paver corners.
          if ((seed % 3) === 0) {
            const px = ox + 4 + ((seed >>> 4) % 20);
            const py = oy + 5 + ((seed >>> 9) % 20);
            details.rect(px, py, 7, 1).fill({ color: 0xeee2d3, alpha: 0.34 });
            details.rect(px + 1, py + 1, 5, 1).fill({ color: 0x776d69, alpha: 0.22 });
          }
        } else if (kind === 'road' || kind === 'busway') {
          // Asphalt aggregate and faint tire scuffs; avoid crossing/paint tiles.
          for (let i = 0; i < 2; i++) {
            const h = hash(x + i * 3, y + i * 17, seed);
            const px = ox + 5 + (h % 22);
            const py = oy + 5 + ((h >>> 7) % 22);
            details.rect(px, py, 3 + (h % 3), 1).fill({ color: palette.asphalt[(h >>> 12) % 3], alpha: 0.32 });
          }
        }
      }
    }
    details.alpha = 0.88;
    this.groundLayer.addChild(details);
  }

  private buildEnvironmentTransitions(map: GameMap) {
    const g = new Graphics();
    const isRoad = (t?: string) =>
      t === 'road' || t === 'road_dash' || t === 'busway' || t === 'zebra';
    const isSidewalk = (t?: string) =>
      t === 'sidewalk' || t === 'sidewalk_tactile' || t === 'cobble' || t === 'stone_path';
    const isGrass = (t?: string) =>
      t === 'grass_0' ||
      t === 'grass_1' ||
      t === 'grass_2' ||
      t === 'mountain_grass_0' ||
      t === 'mountain_grass_1' ||
      t === 'tea_field';
    const isSoftPath = (t?: string) =>
      t === 'path' || t === 'village_dirt' || t === 'sand' || t === 'sand_wet';
    const isWater = (t?: string) =>
      t === 'water' || t === 'ocean_water' || t === 'irrigation_canal';

    for (let y = 0; y < map.h; y++) {
      for (let x = 0; x < map.w; x++) {
        const cur = map.ground[y][x];
        const px = x * TILE;
        const py = y * TILE;
        const hash = (x * 73 + y * 139) % 100;

        // 1. Raised sidewalk curb rims & gutter shadows meeting asphalt roads
        if (isSidewalk(cur)) {
          const top = map.ground[y - 1]?.[x];
          const bot = map.ground[y + 1]?.[x];
          const left = map.ground[y]?.[x - 1];
          const right = map.ground[y]?.[x + 1];

          if (isRoad(bot)) {
            // Subtle warm tactile yellow guiding strip along urban sidewalks (matching GIF reference)
            if (map.id === 'distrik_kos' || map.id === 'pusat_kota') {
              g.rect(px, py + TILE - 14, TILE, 5).fill({ color: 0xe6c35a, alpha: 0.72 });
              g.rect(px + 2, py + TILE - 13, TILE - 4, 2).fill({ color: 0xf7df8c, alpha: 0.55 });
              for (let tx = 4; tx < TILE - 2; tx += 6) {
                g.rect(px + tx, py + TILE - 11, 2, 1).fill({ color: 0x997926, alpha: 0.4 });
              }
            }
            g.rect(px, py + TILE - 4, TILE, 2).fill({ color: 0xede6db, alpha: 0.65 });
            g.rect(px, py + TILE - 2, TILE, 2).fill(0x63574f);
            g.rect(px, py + TILE, TILE, 6).fill({ color: 0x241c1a, alpha: 0.34 });
            if (hash % 17 === 0) {
              // Cast-iron storm drain grate
              g.rect(px + 8, py + TILE + 1, 16, 4).fill(0x302927);
              g.rect(px + 10, py + TILE + 2, 3, 2).fill(0x181312);
              g.rect(px + 15, py + TILE + 2, 3, 2).fill(0x181312);
              g.rect(px + 20, py + TILE + 2, 3, 2).fill(0x181312);
            }
          }
          if (isGrass(top) && (map.id === 'distrik_kos' || map.id === 'pusat_kota')) {
            // Soft lush grass border trim + occasional tiny daisy dot
            g.rect(px, py - 3, TILE, 4).fill({ color: 0x4d8244, alpha: 0.75 });
            g.rect(px + 2, py - 2, TILE - 4, 2).fill({ color: 0x6ea662, alpha: 0.65 });
            if (hash % 5 === 0) {
              g.rect(px + (hash % 24), py - 4, 3, 3).fill(0xfff0b3);
            }
          }
          if (isRoad(top)) {
            g.rect(px, py, TILE, 3).fill(0x70655d);
            g.rect(px, py + 3, TILE, 2).fill({ color: 0xffffff, alpha: 0.25 });
            g.rect(px, py - 3, TILE, 3).fill({ color: 0x241c1a, alpha: 0.24 });
          }
          if (isRoad(left)) {
            g.rect(px, py, 3, TILE).fill(0x697285);
            g.rect(px - 3, py, 3, TILE).fill({ color: 0x0a0d14, alpha: 0.25 });
          }
          if (isRoad(right)) {
            g.rect(px + TILE - 3, py, 3, TILE).fill(0x525a6b);
            g.rect(px + TILE, py, 3, TILE).fill({ color: 0x0a0d14, alpha: 0.25 });
          }
        }

        // 2. Organic grassy tufts overhanging paths, dirt, or sidewalks
        if (isGrass(cur)) {
          const grassCol = cur === 'tea_field' ? 0x3b8f42 : cur.startsWith('mountain') ? 0x458042 : 0x5ba349;
          const darkGrass = 0x2f632b;
          const bot = map.ground[y + 1]?.[x];
          const top = map.ground[y - 1]?.[x];
          const right = map.ground[y]?.[x + 1];
          const left = map.ground[y]?.[x - 1];

          if (isSoftPath(bot) || isSidewalk(bot)) {
            for (let i = 0; i < 4; i++) {
              const bx = px + 3 + i * 8 + (hash % 3);
              g.rect(bx, py + TILE - 1, 5, 3).fill(darkGrass);
              g.rect(bx + 1, py + TILE - 2, 4, 3).fill(grassCol);
            }
          }
          if (isSoftPath(top) || isSidewalk(top)) {
            for (let i = 0; i < 4; i++) {
              const bx = px + 2 + i * 8;
              g.rect(bx, py - 2, 5, 3).fill(grassCol);
            }
          }
          if (isSoftPath(right) || isSidewalk(right)) {
            for (let i = 0; i < 3; i++) {
              g.rect(px + TILE - 1, py + 4 + i * 10, 3, 5).fill(grassCol);
            }
          }
          if (isSoftPath(left) || isSidewalk(left)) {
            for (let i = 0; i < 3; i++) {
              g.rect(px - 2, py + 5 + i * 10, 3, 5).fill(grassCol);
            }
          }

          // Subtle wildflowers & clover dots
          if (hash < 16) {
            g.rect(px + 8 + (hash % 12), py + 10 + (hash % 9), 3, 3).fill(
              hash % 2 === 0 ? 0xfff3b0 : 0xffb3c6
            );
          }
        }

        // 3. Shoreline & canal rim shading where terrain drops into water
        if (isWater(cur)) {
          const top = map.ground[y - 1]?.[x];
          const left = map.ground[y]?.[x - 1];
          const right = map.ground[y]?.[x + 1];
          if (top && !isWater(top)) {
            g.rect(px, py, TILE, 5).fill({ color: 0x0b2033, alpha: 0.34 });
            g.rect(px, py + 5, TILE, 3).fill({ color: 0x8be2ff, alpha: 0.16 });
          }
          if (left && !isWater(left)) {
            g.rect(px, py, 4, TILE).fill({ color: 0x0b2033, alpha: 0.25 });
          }
          if (right && !isWater(right)) {
            g.rect(px + TILE - 4, py, 4, TILE).fill({ color: 0x0b2033, alpha: 0.25 });
          }
        }

        // 4. Subtle scattered road/sidewalk cracks & rain puddle candidates
        if (isRoad(cur) && hash % 29 === 0) {
          g.moveTo(px + 6, py + 8)
            .lineTo(px + 14, py + 15)
            .lineTo(px + 22, py + 13)
            .stroke({ width: 1, color: 0x161a26, alpha: 0.35 });
        }
        if ((isRoad(cur) || isSidewalk(cur)) && hash % 19 === 0) {
          this.puddleSpots.push({
            x: px + 16,
            y: py + 16,
            rx: 9 + (hash % 6),
            ry: 4 + (hash % 3)
          });
        }
      }
    }
    this.groundLayer.addChild(g);
  }

  private buildGenericInteriorShell(map: GameMap) {
    const mw = map.w * TILE;
    const mh = map.h * TILE;
    const isCozyWood =
      map.id === 'balai_desa' ||
      map.id === 'rumah_keluarga' ||
      map.id === 'villa_kabut' ||
      map.id === 'warung_pantai' ||
      map.id === 'kedai_teh' ||
      map.id === 'pos_pendakian' ||
      map.id === 'pasar_desa' ||
      map.id === 'kopi_desa' ||
      map.id === 'club_pantai' ||
      map.id === 'pasar_pantai' ||
      map.id === 'pasar_puncak' ||
      map.id === 'kafe_pantai' ||
      map.id === 'resort_pantai' ||
      map.id === 'sekolah_desa';
    const isModern =
      map.id === 'kantor' ||
      map.id === 'kantor_kreatif' ||
      map.id === 'kantor_fintech' ||
      map.id === 'kantor_technova' ||
      map.id === 'coworking_kota' ||
      map.id === 'kantor_properti' ||
      map.id === 'rumah_pribadi' ||
      map.id === 'apartemen' ||
      map.id === 'mall' ||
      map.id === 'klinik' ||
      map.id === 'resto_technova' ||
      map.id === 'gym' ||
      map.id === 'perpustakaan' ||
      map.id === 'toko_buku' ||
      map.id === 'bank_pusat' ||
      map.id === 'bioskop' ||
      map.id === 'hotel_sudirman';

    // Outer deep shadow frame around the room (cozy diorama cutaway like kamar_kos)
    const frameShadow = new Graphics();
    frameShadow
      .roundRect(-18, -18, mw + 36, mh + 36, 10)
      .fill({ color: 0x09070d, alpha: 0.78 })
      .stroke({ width: 3, color: isCozyWood ? 0x6e472d : isModern ? 0x455068 : 0x5c4252, alpha: 0.95 });
    this.groundLayer.addChildAt(frameShadow, 0);

    const shell = new Graphics();
    // Cozy layered top wall + wooden wainscoting + baseboard molding
    const wallTop = isCozyWood ? 0x7a5136 : isModern ? 0x3f4c63 : 0x594452;
    const wallBody = isCozyWood ? 0x8f6244 : isModern ? 0x51607a : 0x6b5362;
    const trimCol = isCozyWood ? 0xe0bd8b : isModern ? 0xe2e8f0 : 0xf0e6d8;
    const wainscot = isCozyWood ? 0x4e3220 : isModern ? 0x2c3648 : 0x3a2b36;

    // North cutaway wall
    shell.rect(0, 0, mw, TILE * 2).fill(wallTop);
    shell.rect(TILE, 8, mw - TILE * 2, TILE - 6).fill(wallBody);
    shell.rect(TILE, TILE + 2, mw - TILE * 2, TILE - 6).fill(wainscot);
    // Vertical wainscot panels
    for (let px = TILE + 12; px < mw - TILE - 16; px += 32) {
      shell.rect(px, TILE + 6, 20, TILE - 14).fill({ color: wallTop, alpha: 0.4 });
    }
    shell.rect(TILE, TILE * 2 - 5, mw - TILE * 2, 5).fill(trimCol);
    shell.rect(TILE, TILE * 2, mw - TILE * 2, 10).fill({ color: 0x0f0a12, alpha: 0.28 });

    // Top structural cornice beam
    shell.rect(0, 0, mw, 7).fill(0x211920);
    shell.rect(5, 3, mw - 10, 4).fill(trimCol);

    // Side structural cutaway walls with depth bevel & baseboard
    shell.rect(0, 0, TILE, mh).fill(0x211920);
    shell.rect(mw - TILE, 0, TILE, mh).fill(0x211920);
    shell.rect(6, 7, TILE - 11, mh - 14).fill(isCozyWood ? 0xa3744d : isModern ? 0xb8c4d4 : 0xd6cabd);
    shell.rect(mw - TILE + 5, 7, TILE - 11, mh - 14).fill(isCozyWood ? 0xa3744d : isModern ? 0xb8c4d4 : 0xd6cabd);
    shell.rect(TILE - 5, 7, 5, mh - 14).fill(wainscot);
    shell.rect(mw - TILE, 7, 5, mh - 14).fill(wainscot);

    // Bottom wall frame with clean entrance gap
    const ex = map.exitPos ? map.exitPos.x * TILE : Math.floor(mw / 2);
    shell.rect(0, mh - 10, Math.max(0, ex - 22), 10).fill(0x211920);
    shell.rect(ex + 54, mh - 10, Math.max(0, mw - (ex + 54)), 10).fill(0x211920);
    shell.rect(ex - 8, mh - 10, 48, 10).fill({ color: 0xffd166, alpha: 0.22 });

    // Cozy windows along the north wall + warm diagonal sunlight beams + interior wall frames
    let winIdx = 0;
    for (let wx = TILE * 2.5; wx < mw - TILE * 3.5; wx += TILE * 5) {
      if (winIdx % 2 === 0) {
        // Sunlit paned window
        shell.roundRect(wx, 11, 44, 34, 2).fill(0x2a1f1b);
        shell.rect(wx + 3, 14, 38, 28).fill(0x9be2f5);
        shell.rect(wx + 3, 14, 38, 10).fill({ color: 0xffffff, alpha: 0.35 });
        shell.rect(wx + 21, 14, 2, 28).fill(trimCol);
        shell.rect(wx + 3, 27, 38, 2).fill(trimCol);
        shell.rect(wx - 2, 43, 48, 4).fill(trimCol);
        // Diagonal sunbeam falling onto floor
        shell
          .moveTo(wx + 3, TILE * 2)
          .lineTo(wx + 42, TILE * 2)
          .lineTo(wx + 78, TILE * 5.2)
          .lineTo(wx + 18, TILE * 5.2)
          .closePath()
          .fill({ color: 0xfff0b8, alpha: 0.085 });
        // Warm glow pool
        this.addLight(wx + 22, TILE * 2.2, 88, 0xffe6a3, 0.28, winIdx);
      } else {
        // Framed cozy artwork / wall poster
        shell.rect(wx + 6, 14, 32, 26).fill(0x2a1f1b);
        shell.rect(wx + 9, 17, 26, 20).fill(isModern ? 0x3b6088 : 0xd9a066);
        shell.rect(wx + 12, 20, 20, 8).fill(isModern ? 0x99d9ea : 0xf4e3c1);
        shell.rect(wx + 12, 29, 20, 5).fill(isModern ? 0x2f7d5d : 0x6b8f54);
      }
      winIdx++;
    }

    // Subtle interior pendant light glow spots in spacious rooms
    if (mw >= 18 * TILE) {
      for (let lx = TILE * 5; lx < mw - TILE * 3; lx += TILE * 6) {
        this.addLight(lx, mh * 0.45, 118, 0xffe8b0, 0.16, lx * 0.02);
      }
    }

    this.decalLayer.addChild(shell);

    // Decorative hanging pendant lamps along ceiling line
    const pendantG = new Graphics();
    for (const lxRatio of [0.28, 0.5, 0.72]) {
      const lx = Math.round(mw * lxRatio);
      pendantG.rect(lx - 1, 6, 2, 16).fill(0x25222b);
      pendantG.poly([lx - 10, 28, lx + 10, 28, lx + 6, 20, lx - 6, 20]).fill(isCozyWood ? 0xb8753e : 0x45536b);
      pendantG.ellipse(lx, 29, 7, 3).fill(0xffe9a3);
      this.addLight(lx, mh * 0.34, 155, 0xffe4a8, 0.28, lxRatio * 3);
    }
    this.foregroundLayer.addChild(pendantG);

    if (map.id === 'mall') {
      // 1. Slate-blue central atrium stone rectangle with thin warm gold/wood border trim!
      const ax = 10 * TILE;
      const ay = 8 * TILE;
      const aw = 12 * TILE;
      const ah = 6 * TILE;
      const atriumG = new Graphics();
      const slateTex = ART.tiles['slate_atrium']
        ? this.getCanvasTexture('tile_slate_atrium', ART.tiles['slate_atrium'], true)
        : null;
      if (slateTex) {
        for (let ty = 8; ty < 14; ty++) {
          for (let tx = 10; tx < 22; tx++) {
            const sp = new Sprite(slateTex);
            sp.x = tx * TILE;
            sp.y = ty * TILE;
            sp.width = TILE;
            sp.height = TILE;
            this.decalLayer.addChild(sp);
          }
        }
      } else {
        atriumG.rect(ax, ay, aw, ah).fill(0x73899b);
      }
      // Subtle double warm-gold/wood perimeter border
      atriumG
        .rect(ax, ay, aw, ah)
        .stroke({ width: 3, color: 0xb89660, alpha: 0.92 });
      atriumG
        .rect(ax + 4, ay + 4, aw - 8, ah - 8)
        .stroke({ width: 1.5, color: 0xe6cf9a, alpha: 0.55 });

      // 2. Warm wooden boutique flooring zones (Baju & Gaya left, Furnitur right) + cozy rug
      atriumG
        .roundRect(1.2 * TILE, 8.8 * TILE, 7.6 * TILE, 9 * TILE, 4)
        .fill({ color: 0xc9a37b, alpha: 0.22 })
        .stroke({ width: 2, color: 0x9c724d, alpha: 0.72 });
      atriumG
        .roundRect(23.5 * TILE, 7.8 * TILE, 7.8 * TILE, 7.4 * TILE, 4)
        .fill({ color: 0xb88b61, alpha: 0.26 })
        .stroke({ width: 2, color: 0x9c724d, alpha: 0.72 });
      // Cozy warm patterned rug beneath Furniture showroom sofa
      atriumG
        .roundRect(24.3 * TILE, 12.6 * TILE, 4.4 * TILE, 2.2 * TILE, 3)
        .fill({ color: 0xb87e65, alpha: 0.65 })
        .stroke({ width: 2, color: 0xebd7b7, alpha: 0.75 });
      atriumG
        .roundRect(24.6 * TILE, 12.9 * TILE, 3.8 * TILE, 1.6 * TILE, 2)
        .stroke({ width: 1, color: 0xf2e3c6, alpha: 0.6 });

      // 3. Soft velvet stanchion queue ropes flanking Customer Care desk
      atriumG
        .moveTo(17.5 * TILE, 16.45 * TILE)
        .quadraticCurveTo(17.85 * TILE, 16.72 * TILE, 18.2 * TILE, 16.45 * TILE)
        .stroke({ width: 2.5, color: 0xa8484c, alpha: 0.92 });
      atriumG
        .moveTo(21.8 * TILE, 16.45 * TILE)
        .quadraticCurveTo(22.15 * TILE, 16.72 * TILE, 22.5 * TILE, 16.45 * TILE)
        .stroke({ width: 2.5, color: 0xa8484c, alpha: 0.92 });

      // 4. Fountain gentle water glow & ripple halo
      this.addLight(16 * TILE, 11 * TILE, 110, 0x9ce2f5, 0.28, 0.5);
      this.addLight(24.5 * TILE, 9.2 * TILE, 96, 0xffe29c, 0.34, 1.4);
      this.decalLayer.addChild(atriumG);

      // 5. Storefront plaques mounted neatly ON THE FRONT of each wooden counter (NEVER colliding with NPC head capsules!)
      const counterPlaques: { x: number; y: number; text: string; col: number }[] = [
        { x: 4.5, y: 4.92, text: 'HP & GADGET', col: 0x8cc7e8 },
        { x: 16.0, y: 3.92, text: 'FOOD COURT', col: 0xe8b57d },
        { x: 27.0, y: 4.92, text: 'DEALER & PROPERTI', col: 0xe8cf82 },
        { x: 4.5, y: 12.92, text: 'BAJU & GAYA', col: 0xe6be8f },
        { x: 26.5, y: 11.92, text: 'FURNITUR', col: 0xebd29b },
        { x: 20.0, y: 16.92, text: 'CUSTOMER CARE', col: 0xded2bd }
      ];
      for (const q of counterPlaques) {
        const plaque = new Container();
        const pbg = new Graphics();
        const pt = new Text({
          text: q.text,
          style: new TextStyle({
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: 8.5,
            fontWeight: '800',
            fill: '#382721'
          })
        });
        pt.resolution = 2;
        pt.anchor.set(0.5);
        const pw = Math.ceil(pt.width) + 12;
        pbg
          .roundRect(-pw / 2, -7.5, pw, 15, 3)
          .fill({ color: 0xf2e6cf, alpha: 0.96 })
          .stroke({ width: 1.2, color: 0x7a5438 });
        plaque.x = q.x * TILE;
        plaque.y = q.y * TILE;
        plaque.addChild(pbg, pt);
        this.foregroundLayer.addChild(plaque);
      }

      // 6. Soft diagonal warm daylight shafts drifting across the atrium
      const rays = new Graphics();
      rays
        .moveTo(4 * TILE, 0)
        .lineTo(8 * TILE, 0)
        .lineTo(14 * TILE, mh)
        .lineTo(9 * TILE, mh)
        .closePath()
        .fill({ color: 0xfff1cc, alpha: 0.055 });
      rays
        .moveTo(14 * TILE, 0)
        .lineTo(19 * TILE, 0)
        .lineTo(25 * TILE, mh)
        .lineTo(19.5 * TILE, mh)
        .closePath()
        .fill({ color: 0xfff1cc, alpha: 0.05 });
      this.foregroundLayer.addChild(rays);
    }

    // Front glass south wall
    const south = new Graphics();
    const wallY = mh - TILE;
    const doorX = map.exitPos ? map.exitPos.x * TILE : Math.floor(map.w / 2) * TILE;
    const drawSeg = (sx: number, sw: number) => {
      if (sw <= 0) return;
      south.rect(sx, wallY + 4, sw, TILE - 4).fill(0x2d2933);
      south.rect(sx + 3, wallY + 7, sw - 6, 4).fill(0x606d80);
      south.rect(sx + 4, wallY + 11, sw - 8, TILE - 16).fill({ color: 0x8aceee, alpha: 0.48 });
      // Glass reflection diagonal streak
      if (sw > 28) {
        south.moveTo(sx + 10, wallY + 12).lineTo(sx + 18, wallY + TILE - 6).stroke({ width: 2, color: 0xffffff, alpha: 0.22 });
      }
    };
    drawSeg(0, doorX);
    drawSeg(doorX + TILE, mw - (doorX + TILE));
    south.rect(doorX - 4, wallY + 2, TILE + 8, TILE - 2).fill(0x262b36);
    south.rect(doorX, wallY + 6, TILE, TILE - 8).fill({ color: 0xa2e0fa, alpha: 0.62 });
    this.foregroundLayer.addChild(south);

    if (map.exitPos) {
      const cx = map.exitPos.x * TILE + TILE / 2;
      const cy = wallY - 13;
      this.addLight(cx, map.exitPos.y * TILE + 24, 84, 0xffe49e, 0.34, 0.1);
      // A consistent, unmistakable exit marker is drawn in every interior.
      const exitBadge = this.createWorldBadge('KELUAR  •  E', 0xffd166);
      exitBadge.scale.set(0.78);
      exitBadge.x = cx;
      exitBadge.y = cy;
      this.foregroundLayer.addChild(exitBadge);
      const arrow = new Graphics();
      arrow.moveTo(cx - 7, wallY - 8).lineTo(cx, wallY - 2).lineTo(cx + 7, wallY - 8)
        .stroke({ width: 3, color: 0xffd166, alpha: 0.95 });
      this.foregroundLayer.addChild(arrow);
    }
  }

  private buildAcrossStreetRooftops(map: GameMap) {
    if (map.id !== 'distrik_kos' && map.id !== 'pusat_kota') return;
    const g = new Graphics();
    const yBase = (map.h - 2) * TILE + 4;
    const cols = [0x85503f, 0x4b5c78, 0x994a3b, 0x3b5c96, 0x5d6270, 0x8c553b];
    for (let rx = 72, idx = 0; rx < map.w * TILE - 160; rx += 172, idx++) {
      const rw = 122 + (idx % 3) * 24;
      const col = cols[idx % cols.length];
      // Roof shadow & main ridge
      g.rect(rx - 2, yBase - 4, rw + 4, 66).fill(0x18131d);
      g.rect(rx, yBase, rw, 58).fill(col);
      // Sloped terracotta ridge & highlights
      g.rect(rx + 4, yBase + 4, rw - 8, 8).fill({ color: 0xffffff, alpha: 0.18 });
      g.rect(rx + 8, yBase + 16, rw - 16, 4).fill({ color: 0x000000, alpha: 0.2 });
      // Rooftop AC box & glowing upper window hint
      g.rect(rx + 16, yBase + 22, 18, 14).fill(0xcbd5e1);
      g.rect(rx + 19, yBase + 25, 10, 8).fill(0x64748b);
      if (idx % 2 === 0) {
        g.rect(rx + rw - 38, yBase + 26, 22, 14).fill(0xffd97d);
      }
    }
    g.zIndex = yBase + 60;
    this.entityLayer.addChild(g);
  }

  private buildUtilityWires(map: GameMap) {
    const firstRoadRow = map.ground.findIndex((row) => row.includes('road') || row.includes('road_dash'));
    const wireRowY = (firstRoadRow > 1 ? firstRoadRow - 1 : 12) * TILE + 8;
    const spacing = 11 * TILE;
    const g = new Graphics();
    for (let px = 4 * TILE; px < (map.w - 4) * TILE; px += spacing) {
      g.rect(px, wireRowY - 44, 4, 48).fill(0x343842);
      g.rect(px - 6, wireRowY - 40, 16, 3).fill(0x22252d);
      const nextPx = px + spacing;
      if (nextPx < map.w * TILE) {
        g.moveTo(px + 2, wireRowY - 38)
          .quadraticCurveTo((px + nextPx) / 2, wireRowY - 22, nextPx + 2, wireRowY - 38)
          .stroke({ width: 1.4, color: 0x1e1822, alpha: 0.55 });
        g.moveTo(px + 2, wireRowY - 34)
          .quadraticCurveTo((px + nextPx) / 2, wireRowY - 19, nextPx + 2, wireRowY - 34)
          .stroke({ width: 1.4, color: 0x1e1822, alpha: 0.45 });
      }
    }
    this.foregroundLayer.addChild(g);
  }

  private createPropNode(p: PropDef): Container | null {
    const x = p.x * TILE;
    const y = p.y * TILE;
    const pw = (p.w || 1) * TILE;
    const ph = (p.h || 1) * TILE;
    const cached = ART.props[p.type];

    if (cached) {
      const sp = new Sprite(this.getCanvasTexture(`prop_${p.type}`, cached, true));
      let ox = x;
      let oy = y;
      if (p.type === 'wardrobe') oy -= 44;
      else if (p.type === 'fridge') oy -= 34;
      else if (p.type === 'desk_pc') oy -= 18;
      else if (p.type === 'side_credenza') oy -= 4;
      else if (p.type === 'plant') {
        ox -= 2;
        oy -= 12;
      } else if (p.type === 'clothing_rack' || p.type === 'folded_shelf') {
        oy -= 18;
      } else if (p.type === 'mannequin' || p.type === 'standing_mirror' || p.type === 'floor_lamp_warm') {
        oy -= 20;
      } else if (p.type === 'accessory_table' || p.type === 'care_desk') {
        oy -= 12;
      } else if (p.type === 'stanchion_post') {
        ox += 6;
        oy -= 6;
      } else if (p.type === 'fountain') {
        ox -= 8;
        oy -= 14;
      } else if (p.type === 'warteg_case' || p.type === 'stove_lpg') oy -= 22;
      else if (p.type === 'espresso_bar') oy -= 12;
      else if (p.type === 'table_food' || p.type === 'table_cafe' || p.type === 'table') oy += 4;
      else if (p.type === 'cashier_desk') oy -= 10;
      else if (p.type === 'shelf_mart') {
        ox += 2;
        oy -= 16;
      } else if (p.type === 'aframe_sign' || p.type === 'kaki_lima_cart') oy -= 18;
      else if (p.type === 'vending_machine' || p.type === 'atm_kiosk' || p.type === 'arcade_cabinet') {
        ox -= 2;
        oy -= 20;
      } else if (p.type === 'bulletin_board') {
        ox -= 8;
        oy -= 12;
      } else if (p.type === 'office_printer' || p.type === 'water_dispenser') {
        ox -= 2;
        oy -= 14;
      } else if (p.type === 'mall_display' || p.type === 'coffee_grinder_shelf') {
        oy -= 14;
      } else if (p.type === 'beach_umbrella') {
        ox -= 4;
        oy -= 14;
      } else if (p.type === 'tent_camp') {
        oy -= 6;
      } else if (p.type === 'wooden_gazebo') {
        oy -= 8;
      } else if (p.type === 'fishing_spot') {
        oy -= 10;
      } else if (p.type === 'campfire') {
        ox -= 2;
        oy -= 4;
      } else if (p.type === 'easel_art' || p.type === 'medical_shelf') {
        oy -= 14;
      } else if (p.type === 'clinic_bed' || p.type === 'family_dining') {
        oy -= 8;
      } else if (p.type === 'lantern_string') {
        oy -= 16;
      } else if (p.type === 'rice_sheaf') {
        oy -= 4;
      } else if (p.type === 'flower_rack') {
        oy -= 4;
      } else if (p.type === 'terrarium_table') {
        ox += 4;
        oy -= 4;
      } else if (p.type === 'teppan_grill' || p.type === 'seafood_grill') {
        ox -= 2;
        oy -= 6;
      } else if (p.type === 'fireplace_hearth') {
        oy -= 10;
      } else if (p.type === 'villa_bed') {
        ox += 4;
        oy -= 8;
      } else if (p.type === 'coconut_bar') {
        oy -= 10;
      } else if (p.type === 'batik_banner') {
        oy += 6;
      } else if (p.type === 'meeting_table') {
        oy += 4;
      } else if (p.type === 'stone_lantern') {
        oy -= 12;
      } else if (
        p.type === 'king_bed' ||
        p.type === 'sofa_modern' ||
        p.type === 'kitchen_modern' ||
        p.type === 'model_house_display' ||
        p.type === 'surfboard_rack' ||
        p.type === 'tea_set_table' ||
        p.type === 'observatory_scope' ||
        p.type === 'market_stall_village'
      ) {
        oy -= 8;
      }
      sp.x = ox;
      sp.y = oy;
      return sp;
    }

    const g = new Graphics();
    if (p.type === 'rug_warm') {
      g.rect(x - 2, y - 2, pw + 4, ph + 4).fill(0x4d3b38);
      g.rect(x, y, pw, ph).fill(0x9c867a);
      g.rect(x + 4, y + 4, pw - 8, ph - 8).fill(0xb59f91);
    } else if (p.type === 'rug_office') {
      g.rect(x, y, pw, ph).fill(0x38485c);
      g.rect(x + 4, y + 4, pw - 8, ph - 8).fill(0x4d6480);
    } else if (p.type === 'bath_mat') {
      g.roundRect(x + 2, y + 3, pw - 4, ph - 6, 3).fill(0x26364d);
      g.roundRect(x + 4, y + 5, pw - 8, ph - 10, 2).fill(0x4d6b94);
      g.roundRect(x + 6, y + 7, pw - 12, ph - 14, 2).fill(0x6e92c2);
    } else if (p.type === 'chiller') {
      g.roundRect(x + 2, y + 10, pw - 4, ph - 12, 3).fill(0x1d3557);
      g.rect(x + 5, y + 14, pw - 10, ph - 20).fill(0xa8dadc);
      const cols = [0xe63946, 0xf4a261, 0x2a9d8f, 0xffd166, 0x457b9d];
      for (let cx = x + 8, idx = 0; cx < x + pw - 14; cx += 11, idx++) {
        g.rect(cx, y + 18, 7, 10).fill(cols[idx % cols.length]);
        g.rect(cx, y + 31, 7, 10).fill(cols[(idx + 2) % cols.length]);
      }
      g.rect(x + 6, y + 15, pw - 12, 3).fill({ color: 0xffffff, alpha: 0.45 });
    } else if (p.type === 'doormat') {
      g.rect(x + 3, y + 12, TILE - 6, TILE - 14).fill(0x4f3020);
      g.rect(x + 5, y + 14, TILE - 10, TILE - 18).fill(0xb57b45);
    } else if (p.type === 'wall_window') {
      g.rect(x + 4, y + 10, pw - 8, 38).fill(0x3b2419);
      g.rect(x + 8, y + 14, pw - 16, 30).fill(0x8ed6f5);
      g.rect(x + pw / 2 - 2, y + 14, 4, 30).fill(0x3b2419);
    } else if (p.type === 'wall_clock') {
      g.circle(x + 16, y + 22, 10).fill(0xf4f1ea).stroke({ width: 2, color: 0x3b2419 });
      g.rect(x + 15, y + 16, 2, 7).fill(0x1d1c24);
      g.rect(x + 15, y + 21, 6, 2).fill(0x1d1c24);
    } else if (p.type === 'ac_unit') {
      g.rect(x + 5, y + 9, pw - 10, 18).fill(0x363b47);
      g.rect(x + 6, y + 10, pw - 12, 16).fill(0xeef2f6);
      g.rect(x + pw - 14, y + 14, 3, 3).fill(0x40c057);
    } else if (p.type === 'menu_board') {
      g.rect(x + 4, y + 10, pw - 8, 22).fill(0x221c24).stroke({ width: 1.5, color: 0xffd166 });
    } else if (p.type === 'whiteboard') {
      g.rect(x + 4, y + 10, pw - 8, 26).fill(0xf8f9fa).stroke({ width: 2, color: 0x6c757d });
      g.rect(x + 14, y + 24, 14, 8).fill(0xe63946);
      g.rect(x + 32, y + 18, 14, 14).fill(0x2a9d8f);
      g.rect(x + 50, y + 14, 14, 18).fill(0x457b9d);
    } else if (p.type === 'shelter_tj') {
      // Tidy TransJakarta BRT Platform: concrete deck, tactile yellow edge, steel columns, blue ribbed roof & glass windbreak
      g.roundRect(x - 2, y + 24, pw + 4, 10, 2).fill(0x252d3a);
      g.rect(x, y + 23, pw, 8).fill(0xcfd8e3);
      g.rect(x + 2, y + 29, pw - 4, 2).fill(0xffd166);
      // Steel columns + rear glazed screen + seating bench
      g.rect(x + 6, y - 4, 5, 29).fill(0x334155);
      g.rect(x + pw / 2 - 2, y - 4, 4, 29).fill(0x475569);
      g.rect(x + pw - 11, y - 4, 5, 29).fill(0x334155);
      g.rect(x + 11, y - 1, pw - 22, 22).fill({ color: 0x9be0ff, alpha: 0.42 }).stroke({ width: 1, color: 0x60a5fa, alpha: 0.7 });
      g.rect(x + 16, y + 16, pw - 32, 6).fill(0x1e40af);
      // Sloped BRT canopy roof with white & sky-blue trim
      g.roundRect(x - 2, y - 20, pw + 4, 18, 3).fill(0x102e54);
      g.roundRect(x, y - 22, pw, 15, 3).fill(0x1d67b8);
      g.rect(x + 4, y - 19, pw - 8, 3).fill({ color: 0xffffff, alpha: 0.25 });
      g.rect(x + 3, y - 7, pw - 6, 3).fill(0x6ec2ff);
      // Glowing digital route strip
      g.rect(x + pw / 2 - 24, y - 15, 48, 6).fill(0x0f172a);
      g.rect(x + pw / 2 - 20, y - 13, 40, 2).fill(0x7dd3fc);
    } else if (p.type === 'terminal_bus') {
      // Tidy Regional Bus Terminal: paved apron, twin bays, ticket booth, bench, emerald-gold canopy
      g.roundRect(x - 2, y + 24, pw + 4, 10, 2).fill(0x1e2924);
      g.rect(x, y + 23, pw, 8).fill(0xdbe4df);
      g.rect(x + 2, y + 29, pw - 4, 2).fill(0xf4b41b);
      // Pillars
      g.rect(x + 6, y - 4, 6, 29).fill(0x374151);
      g.rect(x + pw - 12, y - 4, 6, 29).fill(0x374151);
      // Ticket booth left & wooden waiting bench right
      g.rect(x + 14, y, 36, 23).fill(0x1f2d3d).stroke({ width: 1, color: 0x475569 });
      g.rect(x + 18, y + 4, 28, 10).fill(0xfef08a);
      g.rect(x + 56, y + 14, pw - 74, 9).fill(0x9c6239);
      g.rect(x + 58, y + 15, pw - 78, 3).fill(0xc48352);
      // Canopy roof
      g.roundRect(x - 2, y - 20, pw + 4, 18, 3).fill(0x12382c);
      g.roundRect(x, y - 22, pw, 15, 3).fill(0x216e53);
      g.rect(x + 4, y - 19, pw - 8, 3).fill({ color: 0xffffff, alpha: 0.22 });
      g.rect(x + 3, y - 7, pw - 6, 3).fill(0xf4b41b);
      g.rect(x + pw / 2 - 28, y - 15, 56, 6).fill(0x0f1f18);
      g.rect(x + pw / 2 - 24, y - 13, 48, 2).fill(0xfde047);
    } else if (p.type === 'station_mrt' || p.type === 'station_krl') {
      // Tidy MRT (Teal) / KRL (Crimson) Station: raised platform, tactile strip, glass concourse, turnstiles & illuminated emblem
      const isMrt = p.type === 'station_mrt';
      const dark = isMrt ? 0x114550 : 0x6b1c1c;
      const main = isMrt ? 0x1e7d91 : 0xb53030;
      const trim = isMrt ? 0x5eead4 : 0xfca5a5;
      g.roundRect(x - 2, y + 24, pw + 4, 10, 2).fill(0x1e2430);
      g.rect(x, y + 23, pw, 8).fill(0xe2e8f0);
      g.rect(x + 2, y + 29, pw - 4, 2).fill(0xfacc15);
      // Concourse glass wall & side structural pillars
      g.rect(x + 6, y - 4, 6, 29).fill(0x334155);
      g.rect(x + pw - 12, y - 4, 6, 29).fill(0x334155);
      g.rect(x + 12, y - 1, pw - 24, 24).fill({ color: 0xbbeeff, alpha: 0.48 }).stroke({ width: 1, color: 0x94a3b8, alpha: 0.7 });
      // Central station entry portal & dual e-money tap gates
      g.rect(x + pw / 2 - 26, y + 4, 52, 21).fill(0x1e2532);
      g.rect(x + pw / 2 - 22, y + 7, 44, 16).fill(0x0f172a);
      g.rect(x + pw / 2 - 16, y + 12, 6, 11).fill(0x475569);
      g.rect(x + pw / 2 - 3, y + 12, 6, 11).fill(0x475569);
      g.rect(x + pw / 2 + 10, y + 12, 6, 11).fill(0x475569);
      g.rect(x + pw / 2 - 15, y + 13, 4, 2).fill(0x38bdf8);
      g.rect(x + pw / 2 - 2, y + 13, 4, 2).fill(0x38bdf8);
      g.rect(x + pw / 2 + 11, y + 13, 4, 2).fill(0x38bdf8);
      // Canopy roof & lit fascia strip
      g.roundRect(x - 3, y - 21, pw + 6, 19, 3).fill(dark);
      g.roundRect(x - 1, y - 23, pw + 2, 16, 3).fill(main);
      g.rect(x + 4, y - 20, pw - 8, 3).fill({ color: 0xffffff, alpha: 0.25 });
      g.rect(x + 3, y - 7, pw - 6, 3).fill(trim);
      // Illuminated emblem box
      g.rect(x + pw / 2 - 24, y - 16, 48, 7).fill(0x0b1320);
      g.rect(x + pw / 2 - 20, y - 14, 40, 3).fill(trim);
    } else if (p.type === 'ojol_sign') {
      // Tidy Green OjolGo Shelter Post & Base
      g.roundRect(x + 5, y + 23, 22, 7, 2).fill(0x1b4332);
      g.rect(x + 14, y + 6, 4, 20).fill(0x166534);
      g.roundRect(x + 4, y - 14, 24, 24, 4).fill(0x15803d);
      g.roundRect(x + 6, y - 12, 20, 20, 3).fill(0x22c55e);
      g.rect(x + 9, y - 7, 14, 4).fill(0xfef08a);
      g.rect(x + 11, y, 10, 4).fill(0xffffff);
    } else if (p.type === 'lamp') {
      g.rect(x + 14, y - 28, 4, 48).fill(0x252933);
      g.rect(x + 12, y + 14, 8, 6).fill(0x3b4252);
      g.rect(x + 9, y - 34, 14, 9).fill(0xffe28a);
    } else if (p.type === 'hoop') {
      g.rect(x + 4, y - 16, 24, 18).fill(0xdddddd);
      g.rect(x + 10, y - 8, 12, 8).fill(0xd94e4e);
      g.rect(x + 12, y + 2, 8, 4).fill(0xf48c06);
    } else if (p.type === 'kuliner_stall') {
      g.rect(x - 10, y - 18, 52, 44).fill(0x2b1c18);
      g.rect(x - 8, y - 16, 48, 16).fill(0xe76f51);
      g.rect(x - 4, y, 40, 24).fill(0xf4a261);
      this.addSteam(x + 16, y - 20, 0xffffff, x * 0.1);
    } else if (p.type === 'pantry_coffee') {
      g.rect(x, y + 4, pw, ph - 4).fill(0x6b4528);
      g.rect(x + 4, y - 6, 20, 24).fill(0xd9e2ec);
      g.rect(x + 8, y - 12, 12, 10).fill(0x4ea8de);
      g.rect(x + 30, y, 22, 18).fill(0x2b2d42);
    } else if (p.type === 'counter' || p.type === 'shelf') {
      g.rect(x - 1, y - 1, pw + 2, ph + 2).fill(0x261a18);
      g.rect(x, y, pw, ph).fill(p.type === 'shelf' ? 0x516a87 : 0x7a4d32);
      g.rect(x + 4, y + 4, pw - 8, ph - 10).fill(0xcfa77e);
    } else if (p.type === 'chair_office') {
      g.rect(x + 8, y + 6, 16, 18).fill(0x2a2f3a);
      g.rect(x + 10, y + 8, 12, 12).fill(0x3e4756);
    } else if (p.type === 'rail_fence') {
      // Realistic yellow-black safety curb & galvanized steel pedestrian-rail barrier
      g.rect(x, y + 25, pw, 7).fill(0x2c323e);
      g.rect(x, y + 27, pw, 3).fill(0xfacc15);
      for (let sx = x; sx < x + pw; sx += 16) {
        g.rect(sx + 4, y + 27, 6, 3).fill(0x181c24);
      }
      // Top & middle horizontal stainless rails
      g.rect(x, y + 10, pw, 3).fill(0xcbd5e1);
      g.rect(x, y + 11, pw, 1).fill(0xffffff);
      g.rect(x, y + 18, pw, 2).fill(0x94a3b8);
      // Steel stanchion posts every 28px with subtle base flange
      for (let px = x + 6; px < x + pw - 2; px += 28) {
        g.rect(px - 1, y + 8, 4, 21).fill(0x334155);
        g.rect(px, y + 9, 2, 19).fill(0x94a3b8);
        g.rect(px - 2, y + 26, 6, 3).fill(0x1e2430);
      }
    } else if (p.type === 'tap_gate') {
      // Sleek MRT/KRL automatic E-Money turnstile gate with glowing cyan RFID pad & green arrow
      g.roundRect(x + 3, y + 6, 10, 24, 2).fill(0x334155).stroke({ width: 1, color: 0x0f172a });
      g.roundRect(x + 19, y + 6, 10, 24, 2).fill(0x334155).stroke({ width: 1, color: 0x0f172a });
      g.rect(x + 5, y + 8, 6, 8).fill(0x38bdf8);
      g.rect(x + 21, y + 8, 6, 8).fill(0x38bdf8);
      g.rect(x + 13, y + 16, 6, 3).fill(0xe63946);
      g.rect(x + 6, y + 22, 4, 4).fill(0x22c55e);
      g.rect(x + 22, y + 22, 4, 4).fill(0x22c55e);
    } else {
      return null;
    }
    return g;
  }

  private createWorldBadge(text: string, borderColor: number): Container {
    const c = new Container();
    const bg = new Graphics();
    const t = new Text({
      text: text.toLocaleUpperCase('id-ID'),
      style: new TextStyle({
        fontFamily: '"JetBrains Mono", "Plus Jakarta Sans", monospace',
        fontSize: 9,
        fontWeight: '800',
        letterSpacing: 0.45,
        fill: '#f4ebda',
        stroke: { color: '#1e2230', width: 2 }
      })
    });
    t.resolution = 3;
    t.anchor.set(0.5);
    const w = Math.ceil(t.width) + 20;
    const h = 20;
    // A distinct location plate: warm brass keyline, dark slate glass, and a tiny top glint.
    bg.roundRect(-w / 2, -h / 2, w, h, 5)
      .fill({ color: 0x1e2230, alpha: 0.91 })
      .stroke({ width: 1, color: borderColor, alpha: 0.92 });
    bg.roundRect(-w / 2 + 3, -h / 2 + 2, w - 6, 1, 1)
      .fill({ color: 0xf4ebda, alpha: 0.16 });
    c.addChild(bg, t);
    return c;
  }

  private addLight(x: number, y: number, radius: number, color: number, baseAlpha: number, phase: number) {
    if (!this.lightGlowTex) return;
    const sp = new Sprite(this.lightGlowTex);
    sp.anchor.set(0.5);
    sp.x = x;
    sp.y = y;
    sp.width = radius * 2;
    sp.height = radius * 2;
    sp.tint = color;
    sp.alpha = baseAlpha;
    this.lightLayer.addChild(sp);
    this.lightSprites.push({ sprite: sp, baseAlpha, phase });
  }

  private addSteam(x: number, y: number, color: number, phase: number) {
    const g = new Graphics();
    this.foregroundLayer.addChild(g);
    this.steamNodes.push({ g, x, y, phase, color });
  }

  private ensureActorNode(
    id: string,
    spec: CharacterSpec,
    label?: string,
    labelColor = '#f8f2e6',
    borderColor = 0x8c694a
  ): ActorNode {
    let node = this.actorNodes.get(id);
    if (!node) {
      const container = new Container();
      const shadow = new Sprite(this.shadowTex || Texture.EMPTY);
      shadow.anchor.set(0.5);
      shadow.x = (CHARACTER_FOOT.left + CHARACTER_FOOT.right) / 2;
      shadow.y = CHARACTER_FOOT.bottom;
      shadow.width = 30;
      shadow.height = 13;
      shadow.alpha = 0.54;

      const frames = this.getCharFrames(spec);
      const sprite = new Sprite(frames[0][0]);
      sprite.width = 40;
      sprite.height = 60;
      sprite.x = -4;
      sprite.y = -24;
      container.addChild(shadow, sprite);

      node = { container, shadow, sprite };

      if (label) {
        const lc = new Container();
        const lbg = new Graphics();
        const lt = new Text({
          text: label,
          style: new TextStyle({
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            fontSize: 10,
            fontWeight: '700',
            fill: labelColor
          })
        });
        lt.resolution = 2;
        lt.anchor.set(0.5);
        const bw = Math.ceil(lt.width) + 14;
        lbg
          .roundRect(-bw / 2, -8.5, bw, 17, 5)
          .fill({ color: 0x202b35, alpha: 0.88 })
          .stroke({ width: 1, color: 0xb9a27a, alpha: 0.68 });
        lbg.roundRect(-bw / 2 + 3, -6, 2, 12, 1).fill({ color: 0xddae52, alpha: 0.95 });
        lc.x = 16;
        lc.y = -23;
        lc.addChild(lbg, lt);
        container.addChild(lc);
        node.labelContainer = lc;
        node.labelBg = lbg;
        node.labelText = lt;
      }

      this.entityLayer.addChild(container);
      this.actorNodes.set(id, node);
    }
    return node;
  }

  private updateActorSprite(
    node: ActorNode,
    spec: CharacterSpec,
    x: number,
    y: number,
    dir: Direction,
    frame: number,
    pose: CharacterPose
  ) {
    const frames = this.getCharFrames(spec);
    const row = { down: 0, up: 1, left: 2, right: 3 }[dir] || 0;
    node.sprite.texture = frames[row][frame % 3];
    node.sprite.x = -4;
    const baseY = pose === 'sit' || pose === 'work' ? 1 : -2;
    if (pose === 'stand') {
      const breathe = 1 + Math.sin(performance.now() * 0.0032 + x * 0.05) * 0.018;
      const h = 60 * breathe;
      node.sprite.width = 40;
      node.sprite.height = h;
      node.sprite.y = baseY - 24 - (h - 60);
    } else {
      node.sprite.width = 40;
      node.sprite.height = 60;
      node.sprite.y = baseY - 24;
    }
    node.container.x = Math.round(x);
    node.container.y = Math.round(y);
    node.container.zIndex = Math.round(getCharacterDepth(y));
  }

  renderFrame(
    minimapCanvas: HTMLCanvasElement | null,
    state: GameState,
    rainDrops: RainDrop[],
    transitScene: TransitScene | null,
    frozen: boolean,
    partnerState?: PartnerRenderState | null,
    playerVel?: { vx: number; vy: number }
  ) {
    if (!this.app || this.destroyed) return;
    const map = MAPS[state.mapId];
    if (!map) return;

    if (transitScene) {
      this.worldContainer.visible = false;
      this.atmosphereOverlay.visible = false;
      this.transitLayer.visible = true;
      this.renderTransit(transitScene, state.flags.followingPartnerId || null);
      return;
    }

    this.worldContainer.visible = true;
    this.atmosphereOverlay.visible = true;
    this.transitLayer.visible = false;

    if (this.builtMapId !== map.id) {
      this.buildMapScene(map);
    }

    const tSec = performance.now() / 1000;
    const isNight = state.timeMin >= 1095 || state.timeMin < 330;
    const isDusk = state.timeMin >= 1000 && state.timeMin < 1120;

    // 0. Dynamic WebGL Color Grading (crisp sunlight / warm Jakarta sunset / glowing twilight)
    this.colorFilter.reset();
    if (map.outdoor) {
      if (state.weather === 'Hujan') {
        // Rain cools the slate palette without crushing detail into muddy greys.
        this.colorFilter.brightness(0.94, true);
        this.colorFilter.saturate(-0.18, true);
        this.colorFilter.contrast(0.045, true);
      } else if (isNight) {
        // Deep blue-hour grade; warm lamps remain readable against cool shadows.
        this.colorFilter.brightness(0.86, true);
        this.colorFilter.saturate(-0.035, true);
        this.colorFilter.contrast(0.075, true);
      } else if (isDusk) {
        // Golden-hour warmth is restrained so foliage, signage and skin tones stay distinct.
        this.colorFilter.saturate(0.12, true);
        this.colorFilter.brightness(1.025, true);
        this.colorFilter.contrast(0.045, true);
      } else {
        this.colorFilter.saturate(0.035, true);
        this.colorFilter.brightness(1.015, true);
        this.colorFilter.contrast(0.04, true);
      }
    } else {
      // Interiors share the same cream/slate grade, with a little extra material definition.
      this.colorFilter.saturate(0.035, true);
      this.colorFilter.brightness(1.012, true);
      this.colorFilter.contrast(0.045, true);
    }

    // 1. Dynamic Zoom + Velocity Look-Ahead Smooth Lerped Camera
    const wideInteriors = new Set([
      'kantor',
      'kantor_kreatif',
      'kantor_fintech',
      'kantor_technova',
      'coworking_kota',
      'rumah_pribadi',
      'apartemen',
      'mall',
      'gym',
      'perpustakaan',
      'bank_pusat',
      'bioskop',
      'hotel_sudirman',
      'resort_pantai',
      'sekolah_desa'
    ]);
    const zoom = map.outdoor ? 1.32 : wideInteriors.has(map.id) ? 1.4 : 1.62;
    this.worldContainer.scale.set(zoom);

    const targetLookX = (playerVel?.vx || 0) * 34;
    const targetLookY = (playerVel?.vy || 0) * 22;
    this.cam.lookX += (targetLookX - this.cam.lookX) * 0.08;
    this.cam.lookY += (targetLookY - this.cam.lookY) * 0.08;

    const viewWorldW = VIEW_W / zoom;
    const viewWorldH = VIEW_H / zoom;
    let targetCamX = state.player.x + 16 + this.cam.lookX - viewWorldW / 2;
    let targetCamY = state.player.y + 18 + this.cam.lookY - viewWorldH / 2;

    if (map.w * TILE <= viewWorldW) targetCamX = -(viewWorldW - map.w * TILE) / 2;
    else targetCamX = Math.max(0, Math.min(map.w * TILE - viewWorldW, targetCamX));

    if (map.h * TILE <= viewWorldH) targetCamY = -(viewWorldH - map.h * TILE) / 2;
    else targetCamY = Math.max(0, Math.min(map.h * TILE - viewWorldH, targetCamY));

    if (!this.cam.initialized) {
      this.cam.x = targetCamX;
      this.cam.y = targetCamY;
      this.cam.initialized = true;
    } else {
      this.cam.x += (targetCamX - this.cam.x) * 0.18;
      this.cam.y += (targetCamY - this.cam.y) * 0.18;
    }

    this.worldContainer.x = Math.round(-this.cam.x * zoom);
    this.worldContainer.y = Math.round(-this.cam.y * zoom);

    // 2. Track active actor IDs to hide unused NPCs when schedule moves them out
    const activeIds = new Set<string>();
    activeIds.add('player');

    const playerNode = this.ensureActorNode('player', state.player.spec);
    this.updateActorSprite(
      playerNode,
      state.player.spec,
      state.player.x,
      state.player.y,
      state.player.dir,
      state.player.animFrame,
      state.player.pose
    );

    // Following Partner Companion (Live 60fps follower across all worlds!)
    this.partnerHeartG.clear();
    if (partnerState && state.flags.followingPartnerId === partnerState.npcId) {
      const pNpc = NPCS.find((n) => n.id === partnerState.npcId);
      if (pNpc) {
        const pid = `partner:${pNpc.id}`;
        activeIds.add(pid);
        const pNode = this.ensureActorNode(pid, pNpc.spec, `💕 ${pNpc.name}`, '#ffd6e7', 0xff4d8d);
        this.updateActorSprite(
          pNode,
          pNpc.spec,
          partnerState.x,
          partnerState.y,
          partnerState.dir,
          partnerState.animFrame,
          partnerState.pose
        );
        const heartBob = Math.sin(tSec * 3.4) * 2.5;
        const hx = partnerState.x + 16;
        const hy = partnerState.y - 36 + heartBob;
        this.partnerHeartG.circle(hx - 2.5, hy, 2.5).fill({ color: 0xff4d8d, alpha: 0.85 });
        this.partnerHeartG.circle(hx + 2.5, hy, 2.5).fill({ color: 0xff4d8d, alpha: 0.85 });
        this.partnerHeartG.poly([hx - 5, hy + 1, hx + 5, hy + 1, hx, hy + 6.5]).fill({ color: 0xff4d8d, alpha: 0.85 });
      }
    }

    // Core NPCs (face player naturally when nearby!)
    for (const item of getActiveNPCsInMap(state, state.mapId)) {
      const aid = `npc:${item.npc.id}`;
      activeIds.add(aid);
      const nx = item.tx * TILE;
      const ny = item.ty * TILE;
      const dx = state.player.x - nx;
      const dy = state.player.y - ny;
      let npcDir: Direction = 'down';
      if (Math.hypot(dx, dy) < 58) {
        npcDir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
      }
      const node = this.ensureActorNode(
        aid,
        item.npc.spec,
        item.npc.romanceable ? `♥ ${item.npc.name}` : item.npc.name,
        item.npc.romanceable ? '#ffe28a' : '#f8f2e6',
        item.npc.romanceable ? 0xe88b9c : 0x8c694a
      );
      this.updateActorSprite(node, item.npc.spec, nx, ny, npcDir, 0, 'stand');
    }

    // Ambient Citizens
    for (const amb of map.ambientActors) {
      const aid = `amb:${amb.id || amb.name}`;
      activeIds.add(aid);
      let ax = amb.x * TILE;
      let ay = amb.y * TILE;
      let dir: Direction = amb.dir;
      let frame = 0;

      if (amb.patrolAxis && amb.patrolRange) {
        const cycle = Math.sin(tSec * 1.1 + amb.x * 0.7);
        const offset = cycle * amb.patrolRange * TILE * 0.5;
        if (amb.patrolAxis === 'x') {
          ax += offset;
          dir = Math.cos(tSec * 1.1 + amb.x * 0.7) >= 0 ? 'right' : 'left';
        } else {
          ay += offset;
          dir = Math.cos(tSec * 1.1 + amb.x * 0.7) >= 0 ? 'down' : 'up';
        }
        frame = Math.floor(tSec * 5) % 2 === 0 ? 1 : 2;
      } else {
        const dx = state.player.x - ax;
        const dy = state.player.y - ay;
        if (Math.hypot(dx, dy) < 54) {
          dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
        }
      }

      const node = this.ensureActorNode(aid, amb.spec, amb.name, '#cfd8e6', 0x4c5b75);
      this.updateActorSprite(node, amb.spec, ax, ay, dir, frame, amb.pose);

      // Ambient thought bubble
      if (amb.bubbleText) {
        if (!node.bubbleContainer) {
          const bc = new Container();
          const bbg = new Graphics();
          const bt = new Text({
            text: amb.bubbleText,
            style: new TextStyle({
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontSize: 9.5,
              fontWeight: '700',
              fill: '#fff8dc'
            })
          });
          bt.resolution = 2;
          bt.anchor.set(0.5);
          const bw = Math.ceil(bt.width) + 12;
          bbg.roundRect(-bw / 2, -9, bw, 16, 4).fill({ color: 0x1c141d, alpha: 0.9 }).stroke({ width: 1.2, color: 0xe9c46a });
          bc.x = 16;
          bc.y = -40;
          bc.addChild(bbg, bt);
          node.container.addChild(bc);
          node.bubbleContainer = bc;
          node.bubbleBg = bbg;
          node.bubbleText = bt;
        }
        node.bubbleContainer.visible = Math.sin(tSec * 1.3 + amb.x) > 0.25;
      }
    }

    for (const [aid, node] of this.actorNodes.entries()) {
      node.container.visible = activeIds.has(aid);
    }

    // 3. Vehicles
    if (map.traffic) {
      map.traffic.forEach((v, idx) => {
        let entry = this.vehicleSprites.get(idx);
        const vCanvas = ART.vehicles[v.type];
        if (!entry && vCanvas) {
          const sp = new Sprite(this.getCanvasTexture(`veh_${v.type}`, vCanvas, true));
          sp.anchor.set(0.5, 0);
          const hl = new Sprite(this.lightGlowTex || Texture.EMPTY);
          hl.anchor.set(0.5);
          hl.width = 104;
          hl.height = 54;
          hl.tint = 0xfff3a8;
          const tl = new Sprite(this.lightGlowTex || Texture.EMPTY);
          tl.anchor.set(0.5);
          tl.width = 46;
          tl.height = 30;
          tl.tint = 0xff3b52;
          const sh = new Sprite(this.shadowTex || Texture.EMPTY);
          sh.anchor.set(0.5);
          sh.width = vCanvas.width * 1.1;
          sh.height = 16;
          this.entityLayer.addChild(sh, sp);
          this.lightLayer.addChild(hl, tl);
          entry = { sprite: sp, headlight: hl, taillight: tl, shadow: sh };
          this.vehicleSprites.set(idx, entry);
        }
        if (entry && vCanvas) {
          entry.sprite.x = v.x + vCanvas.width / 2;
          entry.sprite.y = v.laneY;
          entry.sprite.scale.x = v.dir < 0 ? -1 : 1;
          entry.sprite.zIndex = v.laneY + 34;
          entry.shadow.x = entry.sprite.x;
          entry.shadow.y = v.laneY + vCanvas.height - 3;
          entry.shadow.zIndex = v.laneY + 33;

          entry.headlight.visible = isNight || isDusk;
          entry.headlight.x = v.dir > 0 ? v.x + vCanvas.width + 24 : v.x - 24;
          entry.headlight.y = v.laneY + 24;
          entry.headlight.alpha = isNight ? 0.62 : 0.34;

          entry.taillight.visible = isNight || isDusk;
          entry.taillight.x = v.dir > 0 ? v.x - 6 : v.x + vCanvas.width + 6;
          entry.taillight.y = v.laneY + 22;
          entry.taillight.alpha = isNight ? 0.56 : 0.3;
        }
      });
    }

    // Blinking rooftop aviation beacons on tall towers
    for (const bc of this.beaconDots) {
      bc.g.clear();
      const pulse = Math.sin(tSec * 2.8 + bc.phase);
      if (pulse > 0.15) {
        const a = (pulse - 0.15) / 0.85;
        bc.g.circle(bc.x, bc.y, 7).fill({ color: 0xff2a3c, alpha: a * (isNight ? 0.35 : 0.16) });
        bc.g.circle(bc.x, bc.y, 2.5).fill({ color: 0xff5e6c, alpha: a * 0.95 });
      }
    }

    // 4. Tree sway + proximity canopy fade + dynamic sun-angle shadows + outdoor dust puffs
    const sunShift = Math.max(-0.32, Math.min(0.32, ((state.timeMin - 720) / 420) * 0.28));
    for (const bs of this.buildingShadows) {
      bs.g.skew.x = map.outdoor ? sunShift : 0;
      bs.g.alpha = isNight ? 0.55 : 0.95;
    }

    const pxCenter = state.player.x + 16;
    const pyBottom = state.player.y + 30;
    for (const tr of this.treeSprites) {
      tr.sprite.rotation = Math.sin(tSec * 1.6 + tr.baseX * 0.03) * 0.018;
      const playerBehind =
        Math.abs(pxCenter - tr.baseX) < 34 && pyBottom < tr.baseY && pyBottom > tr.baseY - 78;
      const partnerBehind =
        partnerState &&
        Math.abs(partnerState.x + 16 - tr.baseX) < 34 &&
        partnerState.y + 30 < tr.baseY &&
        partnerState.y + 30 > tr.baseY - 78;
      const targetAlpha = playerBehind || partnerBehind ? 0.48 : 1;
      tr.sprite.alpha += (targetAlpha - tr.sprite.alpha) * 0.16;
    }

    // Outdoor footstep dust puffs
    this.dustG.clear();
    if (map.outdoor && state.weather !== 'Hujan') {
      this.dustSpawnCooldown -= 0.016;
      const isMoving = Math.hypot(playerVel?.vx || 0, playerVel?.vy || 0) > 0.15;
      if (isMoving && this.dustSpawnCooldown <= 0) {
        this.dustSpawnCooldown = 0.11;
        const gTile = map.ground[Math.floor((state.player.y + 28) / TILE)]?.[Math.floor((state.player.x + 16) / TILE)];
        const dCol =
          gTile === 'sand' || gTile === 'sand_wet'
            ? 0xf3deb0
            : gTile === 'village_dirt' || gTile === 'path'
            ? 0xd6b78a
            : 0xcbd5e1;
        this.dustParticles.push({
          x: state.player.x + 14 + (Math.random() - 0.5) * 10,
          y: state.player.y + 28,
          vx: (Math.random() - 0.5) * 14,
          vy: -8 - Math.random() * 10,
          life: 0,
          maxLife: 0.38,
          size: 2.2 + Math.random() * 1.8,
          color: dCol
        });
      }
      for (let i = this.dustParticles.length - 1; i >= 0; i--) {
        const dp = this.dustParticles[i];
        dp.life += 0.016;
        if (dp.life >= dp.maxLife) {
          this.dustParticles.splice(i, 1);
          continue;
        }
        dp.x += dp.vx * 0.016;
        dp.y += dp.vy * 0.016;
        const a = (1 - dp.life / dp.maxLife) * 0.45;
        this.dustG.circle(dp.x, dp.y, dp.size + dp.life * 4).fill({ color: dp.color, alpha: a });
      }
    }

    if (this.waterTiles.length > 0) {
      this.waterShimmerG.clear();
      for (const wt of this.waterTiles) {
        if (Math.sin(tSec * 2.6 + wt.x * 0.04 + wt.y * 0.05) > 0.25) {
          this.waterShimmerG.rect(wt.x + 6, wt.y + 12, wt.ocean ? 16 : 12, 2).fill({
            color: wt.ocean ? 0xd8f5ff : 0xffffff,
            alpha: wt.ocean ? 0.36 : 0.42
          });
        }
      }
      this.waveFoamG.clear();
      if (this.shoreTiles.length > 0) {
        const offset = Math.sin(tSec * 2.1) * 3.5;
        for (const st of this.shoreTiles) {
          this.waveFoamG
            .roundRect(st.x + 2, st.y - 3 + offset, TILE - 4, 5, 2.5)
            .fill({ color: 0xeefbff, alpha: 0.56 });
        }
      }
    }

    // Drifting daytime outdoor cloud shadows
    this.cloudShadowG.clear();
    if (map.outdoor && !isNight && state.weather !== 'Hujan') {
      const worldW = map.w * TILE;
      const worldH = map.h * TILE;
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 420 + tSec * (14 + (i % 3) * 4)) % (worldW + 460)) - 230;
        const cy = 180 + ((i * 250) % Math.max(240, worldH - 220));
        this.cloudShadowG.ellipse(cx, cy, 130 + (i % 2) * 45, 58 + (i % 3) * 14).fill({
          color: 0x10182b,
          alpha: 0.055
        });
      }
    }

    // Living Ambient Wildlife (Butterflies, Birds & Evening Fireflies)
    this.ambientCrittersG.clear();
    if (map.outdoor && state.weather !== 'Hujan') {
      const worldW = map.w * TILE;
      const worldH = map.h * TILE;
      if (isNight || isDusk) {
        if (map.id === 'kampung_halaman' || map.id === 'puncak_gunung') {
          for (let i = 0; i < 24; i++) {
            const fx = ((i * 157 + Math.sin(tSec * 0.9 + i * 1.3) * 52) % worldW + worldW) % worldW;
            const fy = ((i * 97 + Math.cos(tSec * 1.1 + i * 0.9) * 38) % worldH + worldH) % worldH;
            const pulse = 0.4 + 0.6 * Math.sin(tSec * 3.8 + i);
            this.ambientCrittersG.circle(fx, fy, 6).fill({ color: 0xfff380, alpha: pulse * 0.22 });
            this.ambientCrittersG.circle(fx, fy, 2.4).fill({ color: 0xe6ff7a, alpha: pulse * 0.92 });
          }
        }
      } else {
        const bCols = [0xffd166, 0x8be8fa, 0xff9eb8, 0xffffff];
        for (let i = 0; i < 12; i++) {
          const bx = ((i * 211 + tSec * 24 + Math.sin(tSec * 2.2 + i) * 34) % worldW + worldW) % worldW;
          const by = ((i * 139 + Math.cos(tSec * 2.7 + i * 1.4) * 28) % worldH + worldH) % worldH;
          const flap = Math.abs(Math.sin(tSec * 14 + i));
          this.ambientCrittersG.rect(bx - 3, by, 2 + flap * 2, 3).fill({ color: bCols[i % bCols.length], alpha: 0.88 });
          this.ambientCrittersG.rect(bx + 1, by, 2 + flap * 2, 3).fill({ color: bCols[i % bCols.length], alpha: 0.88 });
        }
        // Drifting breeze leaves / blossoms across lively outdoor streets & parks
        const leafCols = map.id === 'pantai_senja' ? [0xfff5d6, 0xd8f3dc] : [0xffb7c5, 0x95d5b2, 0xffe599];
        for (let i = 0; i < 16; i++) {
          const lx = ((i * 193 + tSec * (18 + (i % 3) * 5) + Math.sin(tSec * 1.5 + i) * 22) % worldW + worldW) % worldW;
          const ly = ((i * 127 + tSec * 11 + Math.cos(tSec * 1.2 + i) * 14) % worldH + worldH) % worldH;
          this.ambientCrittersG.ellipse(lx, ly, 2.8, 1.5).fill({ color: leafCols[i % leafCols.length], alpha: 0.65 });
        }
      }
      // Soaring birds across city skylines and natural regions
      const birdCount = map.id === 'distrik_kos' || map.id === 'pusat_kota' ? 4 : 7;
      for (let i = 0; i < birdCount; i++) {
        const sx = ((i * 310 + tSec * (34 + i * 6)) % (worldW + 180)) - 90;
        const sy = 56 + (i * 88) % Math.max(120, worldH * 0.5) + Math.sin(tSec * 2.2 + i) * 9;
        const wing = Math.sin(tSec * 9.5 + i) * 3.2;
        this.ambientCrittersG
          .moveTo(sx - 6, sy + wing)
          .lineTo(sx, sy)
          .lineTo(sx + 6, sy + wing)
          .stroke({ width: 1.6, color: isNight ? 0xcbd5e1 : 0x263238, alpha: 0.68 });
      }
    }

    // Dirty hygiene stink puffs around player when < 35
    this.dirtyPuffG.clear();
    if (state.player.needs.hygiene < 35) {
      for (let i = 0; i < 3; i++) {
        const prog = (tSec * 0.9 + i * 0.33) % 1;
        const px = state.player.x + 16 + Math.sin(tSec * 3.5 + i * 2) * 10;
        const py = state.player.y - 6 - prog * 24;
        this.dirtyPuffG.circle(px, py, 3 + prog * 3).fill({ color: 0x94b856, alpha: (1 - prog) * 0.55 });
      }
    }

    for (const st of this.steamNodes) {
      st.g.clear();
      for (let i = 0; i < 3; i++) {
        const prog = ((tSec * 0.65 + st.phase + i * 0.33) % 1);
        const sy = st.y - prog * 20;
        const sx = st.x + Math.sin(tSec * 3 + i * 2) * 4;
        st.g.circle(sx, sy, 2.5 + prog * 2.5).fill({ color: st.color, alpha: (1 - prog) * 0.38 });
      }
    }

    for (const fan of this.animatedFans) {
      fan.g.clear();
      const ang = tSec * 14;
      const dx = Math.cos(ang) * 7;
      const dy = Math.sin(ang) * 7;
      fan.g.moveTo(fan.cx - dx, fan.cy - dy).lineTo(fan.cx + dx, fan.cy + dy).stroke({ width: 2.5, color: 0x99d6ff, alpha: 0.7 });
      fan.g.moveTo(fan.cx + dy, fan.cy - dx).lineTo(fan.cx - dy, fan.cy + dx).stroke({ width: 2.5, color: 0x99d6ff, alpha: 0.7 });
    }

    const lightMult = map.outdoor ? (isNight ? 1.15 : isDusk ? 0.88 : 0.25) : 0.9;
    for (const l of this.lightSprites) {
      l.sprite.alpha = Math.min(0.85, l.baseAlpha * lightMult * (0.92 + Math.sin(tSec * 2.6 + l.phase) * 0.08));
    }

    // 4b. Animated rain puddles on roads & sidewalks when raining
    this.puddleG.clear();
    if (map.outdoor && state.weather === 'Hujan' && this.puddleSpots.length > 0) {
      for (let i = 0; i < this.puddleSpots.length; i++) {
        const pd = this.puddleSpots[i];
        this.puddleG
          .ellipse(pd.x, pd.y, pd.rx, pd.ry)
          .fill({ color: 0x5882ab, alpha: 0.36 })
          .stroke({ width: 1, color: 0xbfe2ff, alpha: 0.28 });
        const ripple = ((tSec * 1.4 + i * 0.47) % 1);
        this.puddleG
          .ellipse(pd.x, pd.y, pd.rx * ripple * 0.9, pd.ry * ripple * 0.9)
          .stroke({ width: 1, color: 0xe6f5ff, alpha: (1 - ripple) * 0.55 });
      }
    }

    // 5. Weather Particles (Motes / Fireflies / Mist / Rain)
    this.weatherLayer.clear();
    if (map.outdoor) {
      if (state.weather === 'Hujan') {
        for (const r of rainDrops) {
          const rx = (r.x / 480) * map.w * TILE;
          const ry = (r.y / 270) * map.h * TILE;
          this.weatherLayer
            .moveTo(rx, ry)
            .lineTo(rx - 5, ry + r.len * 2)
            .stroke({ width: 1.4, color: 0xbde2ff, alpha: 0.56 });
        }
        // Subtle raindrop splash rings on ground
        for (let i = 0; i < 14; i++) {
          const prog = (tSec * 2.4 + i * 0.29) % 1;
          const sx = ((i * 217 + Math.floor(tSec * 2.4 + i * 0.29) * 89) % (map.w * TILE));
          const sy = ((i * 149 + Math.floor(tSec * 2.4 + i * 0.29) * 131) % (map.h * TILE));
          this.weatherLayer.ellipse(sx, sy, 2 + prog * 6, 1 + prog * 2.8).stroke({
            width: 1,
            color: 0xdff2ff,
            alpha: (1 - prog) * 0.42
          });
        }
      } else {
        if (map.id === 'puncak_gunung') {
          for (let i = 0; i < 6; i++) {
            const mx = ((i * 230 + tSec * 18) % (map.w * TILE + 240)) - 120;
            const my = 120 + i * 115;
            this.weatherLayer.roundRect(mx, my, 170, 26, 13).fill({ color: 0xeef7fa, alpha: 0.14 });
          }
        }
        for (let i = 0; i < 20; i++) {
          const mx = (i * 113 + tSec * (14 + (i % 4) * 5)) % (map.w * TILE);
          const my = (i * 79 + Math.sin(tSec * 1.4 + i) * 28) % (map.h * TILE);
          this.weatherLayer
            .circle(mx, my, isNight ? 2.2 : 1.8)
            .fill({
              color: isNight ? 0xffe882 : map.id === 'pantai_senja' ? 0xfff8d6 : 0xfff0f5,
              alpha: isNight ? 0.65 : 0.6
            });
        }
      }
    }

    // 6. Atmospheric Day/Dusk/Night Color Overlay, Golden Sunbeams & Soft Vignette
    this.atmosphereOverlay.clear();
    if (map.outdoor) {
      let col = 0x000000;
      let alpha = 0;
      if (state.timeMin < 360) {
        col = 0x0c102b;
        alpha = 0.42;
      } else if (state.timeMin < 430) {
        col = 0xffbd75;
        alpha = 0.08;
      } else if (state.timeMin >= 1000 && state.timeMin < 1110) {
        col = 0xeb6c34;
        alpha = 0.16;
      } else if (state.timeMin >= 1110) {
        col = 0x0b0e29;
        alpha = 0.4;
      }
      if (state.weather === 'Hujan') {
        col = 0x1c2b45;
        alpha = Math.max(alpha, 0.18);
      }
      if (alpha > 0) {
        this.atmosphereOverlay.rect(0, 0, VIEW_W, VIEW_H).fill({ color: col, alpha });
      }

      // Warm diagonal morning / sunset sunbeams when clear
      if (state.weather !== 'Hujan' && ((state.timeMin >= 360 && state.timeMin < 540) || isDusk)) {
        const beamCol = isDusk ? 0xff9a44 : 0xffe399;
        const beamAlpha = isDusk ? 0.07 : 0.055;
        for (let b = 0; b < 3; b++) {
          const bx = 140 + b * 360;
          this.atmosphereOverlay
            .poly([bx, 0, bx + 150, 0, bx + 420, VIEW_H, bx + 220, VIEW_H])
            .fill({ color: beamCol, alpha: beamAlpha });
        }
      }
    }

    // Subtle cinematic edge vignette for stronger world depth
    this.atmosphereOverlay
      .rect(0, 0, VIEW_W, VIEW_H)
      .stroke({ width: 52, color: 0x07050c, alpha: 0.22 });
    this.atmosphereOverlay
      .rect(0, 0, VIEW_W, VIEW_H)
      .stroke({ width: 18, color: 0x07050c, alpha: 0.24 });

    // 7. Interaction Prompt Badge
    if (!frozen) {
      const near = findNearestInteractable(state, partnerState || null);
      if (near) {
        this.promptContainer.visible = true;
        this.promptText.text = `[SPACE] ${near.label}`;
        this.promptText.anchor.set(0.5);
        const bw = Math.ceil(this.promptText.width) + 18;
        const bh = 22;
        this.promptBg.clear();
        this.promptBg
          .roundRect(-bw / 2, -bh / 2, bw, bh, 5)
          .fill({ color: 0x140f17, alpha: 0.94 })
          .stroke({ width: 1.6, color: 0xffd166 });
        this.promptContainer.x = Math.round(near.x);
        this.promptContainer.y = Math.round(near.y - 26 + Math.sin(tSec * 5) * 3);
      } else {
        this.promptContainer.visible = false;
      }
    } else {
      this.promptContainer.visible = false;
    }

    if (minimapCanvas) {
      renderMinimap(minimapCanvas, state, map);
    }
  }

  private renderTransit(sc: TransitScene, partnerNpcId: string | null = null) {
    this.transitLayer.removeChildren().forEach((c) => c.destroy({ children: true }));
    const prog = Math.min(1, sc.timer / sc.duration);
    const fadeIn = Math.min(1, prog / 0.14);
    const fadeOut = Math.min(1, (1 - prog) / 0.14);
    const alphaEnv = Math.min(fadeIn, fadeOut);
    this.transitLayer.alpha = Math.max(0.05, alphaEnv);

    const g = new Graphics();
    const isGunung = sc.dest === 'puncak_gunung';
    const isPantai = sc.dest === 'pantai_senja';
    const isKampung = sc.dest === 'kampung_halaman';
    const isRail = sc.spriteKey === 'mrt' || sc.spriteKey === 'krl';
    const isMrt = sc.spriteKey === 'mrt';

    // Layered warm golden-hour sunset sky gradient bands
    const bands = isPantai
      ? [0x1c2845, 0x4b3b63, 0xa85552, 0xe88d5a, 0xfcd086]
      : isGunung
      ? [0x1a2634, 0x2c4252, 0x526b6e, 0xa6a892, 0xe8d5b0]
      : isKampung
      ? [0x222940, 0x4a435c, 0x9c6556, 0xe09f67, 0xfae09b]
      : [0x1d1936, 0x493152, 0x9c4e4a, 0xdb8250, 0xf7cb7e];
    const bandH = Math.ceil(480 / bands.length);
    bands.forEach((col, bi) => {
      g.rect(0, bi * bandH, VIEW_W, bandH + 4).fill(col);
    });

    // Glowing low sun disk + atmospheric halo
    const sunX = VIEW_W * 0.68;
    const sunY = isPantai ? 320 : 292;
    g.circle(sunX, sunY, 150).fill({ color: 0xffd082, alpha: 0.12 });
    g.circle(sunX, sunY, 96).fill({ color: 0xffe2a3, alpha: 0.22 });
    g.circle(sunX, sunY, 52).fill({ color: 0xfff3cc, alpha: 0.92 });

    // Drifting soft sunset clouds
    for (let i = 0; i < 6; i++) {
      const cx = (((i * 250 - sc.timer * 32) % 1560) + 1560) % 1560 - 180;
      const cy = 96 + (i % 3) * 44;
      g.roundRect(cx, cy, 132 + (i % 2) * 38, 16, 8).fill({ color: 0xffe6c4, alpha: 0.26 });
      g.roundRect(cx + 22, cy - 8, 76, 12, 6).fill({ color: 0xfff1d6, alpha: 0.22 });
    }

    if (isGunung) {
      for (let i = 0; i < 8; i++) {
        const mx = (((i * 220 - sc.timer * 55) % 1760) + 1760) % 1760 - 200;
        g.poly([mx, 440, mx + 120, 185 + (i % 3) * 42, mx + 240, 440]).fill(0x2d4a47);
      }
      for (let i = 0; i < 18; i++) {
        const px = (((i * 96 - sc.timer * 195) % 1620) + 1620) % 1620 - 120;
        const ph = 110 + (i % 3) * 36;
        g.poly([px, 480, px + 36, 480 - ph, px + 72, 480]).fill(0x214034);
      }
      g.rect(0, 480, VIEW_W, 240).fill(0x3a3736);
    } else if (isPantai) {
      g.rect(0, 344, VIEW_W, 136).fill(0x2b6e8c);
      // Shimmering sunset reflection on ocean
      for (let ry = 0; ry < 6; ry++) {
        g.rect(sunX - 75 + ry * 8, 354 + ry * 18, 150 - ry * 16, 5).fill({ color: 0xffd584, alpha: 0.42 - ry * 0.04 });
      }
      for (let i = 0; i < 11; i++) {
        const px = (((i * 150 - sc.timer * 190) % 1650) + 1650) % 1650 - 140;
        g.rect(px + 28, 338, 10, 146).fill(0x4a3228);
        g.ellipse(px + 33, 336, 44, 15).fill(0x2e6140);
      }
      g.rect(0, 480, VIEW_W, 240).fill(0xc4a87e);
    } else if (isKampung) {
      for (let i = 0; i < 8; i++) {
        const mx = (((i * 220 - sc.timer * 50) % 1760) + 1760) % 1760 - 200;
        g.poly([mx, 370, mx + 125, 196 + (i % 2) * 40, mx + 250, 370]).fill(0x454961);
      }
      g.rect(0, 370, VIEW_W, 110).fill(0x4b7d4e);
      for (let i = 0; i < 12; i++) {
        const hx = (((i * 152 - sc.timer * (isRail ? 270 : 200)) % 1824) + 1824) % 1824 - 140;
        g.rect(hx + 16, 412, 66, 46).fill(0xead9c0);
        g.poly([hx + 8, 412, hx + 49, 380, hx + 90, 412]).fill(0x9c4835);
        g.rect(hx + 40, 428, 16, 20).fill(0xffdf85);
      }
      g.rect(0, 480, VIEW_W, 240).fill(isRail ? 0x3b3536 : 0x52453b);
    } else {
      // Distant Jakarta skyline silhouette with Monas monument!
      for (let i = 0; i < 14; i++) {
        const bx = (((i * 116 - sc.timer * 80) % 1624) + 1624) % 1624 - 160;
        const bh = 110 + ((i * 37) % 120);
        g.rect(bx, 480 - bh, 86, bh).fill(0x2a233b);
      }
      // Iconic Monas tower silhouette drifting past
      const monasX = (((920 - sc.timer * 75) % 1680) + 1680) % 1680 - 120;
      g.rect(monasX - 24, 434, 48, 46).fill(0x261f36);
      g.rect(monasX - 8, 286, 16, 148).fill(0x261f36);
      g.rect(monasX - 18, 286, 36, 10).fill(0x261f36);
      g.circle(monasX, 274, 9).fill(0xffcf63);
      // Foreground skyscrapers with warm golden windows
      for (let i = 0; i < 12; i++) {
        const bx = (((i * 144 - sc.timer * (isRail ? 230 : 185)) % 1728) + 1728) % 1728 - 160;
        const bh = 140 + (i % 4) * 56;
        g.rect(bx, 480 - bh, 98, bh).fill(0x1f1d30);
        for (let wy = 480 - bh + 22; wy < 462; wy += 24) {
          for (let wx = bx + 14; wx < bx + 84; wx += 22) {
            if ((wx + wy + i) % 3 !== 0) {
              g.rect(wx, wy, 10, 11).fill({ color: 0xffd785, alpha: 0.72 });
            }
          }
        }
      }
      g.rect(0, 480, VIEW_W, 240).fill(isRail ? 0x342f36 : 0x2b292e);
    }

    if (isRail) {
      const spd = isMrt ? 660 : 540;
      // Elevated viaduct rim + warm golden edge rail
      g.rect(0, 474, VIEW_W, 10).fill(0x524b4f);
      g.rect(0, 474, VIEW_W, 2).fill({ color: 0xffd584, alpha: 0.4 });
      for (let i = 0; i < 30; i++) {
        const sx = (((i * 58 - sc.timer * spd) % 1620) + 1620) % 1620 - 80;
        g.rect(sx, 536, 16, 20).fill(0x3a2822);
      }
      g.rect(0, 534, VIEW_W, 5).fill(0xc4ccd6);
      g.rect(0, 548, VIEW_W, 5).fill(0x949ea8);
      // Catenary overhead power line + posts
      g.rect(0, 384, VIEW_W, 2).fill({ color: 0xd6c29d, alpha: 0.5 });
      for (let i = 0; i < 7; i++) {
        const cx = (((i * 250 - sc.timer * spd) % 1750) + 1750) % 1750 - 120;
        g.rect(cx, 376, 7, 114).fill(0x3b3438);
        g.rect(cx - 10, 380, 27, 5).fill(0x6e6568);
      }
    } else {
      g.rect(0, 480, VIEW_W, 6).fill({ color: 0xffcf78, alpha: 0.25 });
      for (let i = 0; i < 12; i++) {
        const lx = (((i * 165 - sc.timer * 500) % 1560) + 1560) % 1560 - 120;
        g.rect(lx, 590, 74, 8).fill({ color: 0xf0e4cc, alpha: 0.78 });
      }
    }
    this.transitLayer.addChild(g);

    const vImg = ART.vehicles[sc.spriteKey] || ART.vehicles['bus'];
    if (vImg) {
      const vSp = new Sprite(this.getCanvasTexture(`veh_${sc.spriteKey}`, vImg, true));
      vSp.anchor.set(0.5);
      // Smooth glide slightly across frame with gentle suspension bob
      const glideX = VIEW_W / 2 - 36 + prog * 72;
      vSp.x = glideX;
      vSp.y = (isRail ? 496 : 490) + Math.sin(sc.timer * (isRail ? 24 : 18)) * (isRail ? 1.2 : 2.5);
      vSp.scale.set(isRail ? 1.78 : 2.15);
      this.transitLayer.addChild(vSp);
    }

    const partnerNpc = partnerNpcId ? NPCS.find((n) => n.id === partnerNpcId) : null;
    if (partnerNpc) {
      const pFrames = this.getCharFrames(partnerNpc.spec);
      const pSp = new Sprite(pFrames[3][Math.floor(sc.timer * 6) % 3]);
      pSp.anchor.set(0.5);
      pSp.x = VIEW_W / 2 - 72;
      pSp.y = 468;
      pSp.scale.set(0.72);
      this.transitLayer.addChild(pSp);
    }

    // Modern warm dark-glass cream-gold transit status pill
    const cw = 540;
    const ch = 104;
    const cx = VIEW_W / 2 - cw / 2;
    const cy = 44;
    const box = new Graphics();
    box
      .roundRect(cx, cy, cw, ch, 14)
      .fill({ color: 0x241e1c, alpha: 0.88 })
      .stroke({ width: 1.5, color: 0xd6c29d, alpha: 0.65 });
    // Sleek golden progress bar
    const pbX = cx + 32;
    const pbY = cy + 78;
    const pbW = cw - 64;
    box.roundRect(pbX, pbY, pbW, 6, 3).fill({ color: 0x3b312d, alpha: 0.9 });
    box.roundRect(pbX, pbY, Math.max(8, Math.round(pbW * prog)), 6, 3).fill(0xe8c678);

    const t1 = new Text({
      text: `${sc.modeLabel}  •  ${sc.destName}`,
      style: new TextStyle({
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontSize: 19,
        fontWeight: '700',
        fill: '#f7eedf'
      })
    });
    t1.resolution = 2;
    t1.anchor.set(0.5);
    t1.x = VIEW_W / 2;
    t1.y = cy + 32;
    const t2 = new Text({
      text: partnerNpc
        ? `Perjalanan bersama ${partnerNpc.name}  •  ${Math.min(100, Math.round(prog * 100))}%`
        : `Menuju tujuan...  ${Math.min(100, Math.round(prog * 100))}%`,
      style: new TextStyle({
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontSize: 13,
        fontWeight: '500',
        fill: '#d6c29d'
      })
    });
    t2.resolution = 2;
    t2.anchor.set(0.5);
    t2.x = VIEW_W / 2;
    t2.y = cy + 56;
    this.transitLayer.addChild(box, t1, t2);
  }

  destroy() {
    this.destroyed = true;
    this.clearActorPools();
    if (this.app) {
      this.app.destroy(true);
      this.app = null;
    }
  }
}
