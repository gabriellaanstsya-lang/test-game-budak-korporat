import { CharacterSpec, Direction } from './types';

class PixelArtCache {
  tiles: Record<string, HTMLCanvasElement> = {};
  chars: Record<string, HTMLCanvasElement> = {};
  vehicles: Record<string, HTMLCanvasElement> = {};
  props: Record<string, HTMLCanvasElement> = {};
  buildings: Record<string, HTMLCanvasElement> = {};
  private initialized = false;

  makeCanvas(w: number, h: number) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    return { c, ctx };
  }

  px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string) {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  /** Stepped pixel-art filled disc/ellipse with crisp pixel grid snapping */
  oval(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, col: string, step = 2) {
    ctx.fillStyle = col;
    for (let dy = -ry; dy <= ry; dy += step) {
      const ratio = dy / Math.max(1, ry);
      if (Math.abs(ratio) > 1) continue;
      const span = Math.floor(rx * Math.sqrt(1 - ratio * ratio));
      if (span > 0) {
        ctx.fillRect(Math.round(cx - span), Math.round(cy + dy), Math.round(span * 2), step);
      }
    }
  }

  /** Deterministic pixel speckle/dither pattern so surfaces feel hand-painted instead of flat */
  speckle(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    col: string,
    seed = 1,
    density = 7,
    size = 2
  ) {
    ctx.fillStyle = col;
    for (let py = y; py < y + h; py += size * 2) {
      for (let px = x; px < x + w; px += size * 2) {
        const hash = Math.abs((px * 37 + py * 53 + seed * 97) % 19);
        if (hash < density) {
          ctx.fillRect(px, py, size, size);
        }
      }
    }
  }

  init() {
    if (this.initialized) return;
    this.initialized = true;
    this.buildTiles();
    this.buildVehicles();
    this.buildProps();
    this.buildBuildings();
  }

  private buildTiles() {
    // Cozy 16-bit/32-bit Indie RPG Grass Variants (64x64 crisp pixel art -> 32x32)
    for (let v = 0; v < 3; v++) {
      const { c, ctx } = this.makeCanvas(64, 64);
      const gg = ctx.createLinearGradient(0, 0, 64, 64);
      gg.addColorStop(0, '#64845a');
      gg.addColorStop(0.55, '#587a50');
      gg.addColorStop(1, '#496b43');
      ctx.fillStyle = gg;
      ctx.fillRect(0, 0, 64, 64);
      // Soft organic dithered grass patches
      this.oval(ctx, 14, 16, 12, 8, '#62a351', 2);
      this.oval(ctx, 46, 22, 14, 10, '#3f7234', 2);
      this.oval(ctx, 20, 48, 15, 9, '#5b964b', 2);
      this.oval(ctx, 50, 50, 12, 8, '#38642d', 2);
      this.speckle(ctx, 0, 0, 64, 64, '#6fb85b', v + 1, 5, 2);
      this.speckle(ctx, 2, 2, 60, 60, '#365f2b', v + 5, 4, 2);

      // Detailed pixel grass blades & clover tufts with cast shadow
      const tufts: [number, number][] = [
        [10, 18],
        [42, 10],
        [26, 46],
        [52, 30],
        [14, 52]
      ];
      for (const [gx, gy] of tufts) {
        this.px(ctx, gx - 1, gy + 5, 8, 2, '#2d5223');
        this.px(ctx, gx, gy + 1, 2, 5, '#72ba59');
        this.px(ctx, gx + 3, gy - 1, 2, 7, '#8fd66f');
        this.px(ctx, gx + 5, gy + 2, 2, 4, '#66ab4e');
      }

      if (v === 1) {
        // Golden daisies & clover cluster
        this.oval(ctx, 46, 34, 6, 4, '#36632b', 2);
        this.px(ctx, 43, 30, 6, 6, '#fff8d6');
        this.px(ctx, 45, 32, 2, 2, '#f59f00');
        this.px(ctx, 13, 12, 6, 6, '#7bc261');
        this.px(ctx, 15, 10, 4, 4, '#a6e388');
      } else if (v === 2) {
        // Coral wildflowers & mossy pebbles
        this.oval(ctx, 28, 16, 6, 4, '#345e2a', 2);
        this.px(ctx, 25, 13, 6, 5, '#ff9ebb');
        this.px(ctx, 27, 15, 2, 2, '#ffe066');
        this.oval(ctx, 12, 48, 5, 3, '#6e786c', 2);
        this.px(ctx, 10, 46, 4, 2, '#a3b0a0');
      }
      this.tiles['grass_' + v] = c;
    }

    // Textured Jakarta Cobblestone & Tactile Sidewalk (64x64 crisp stone bevels)
    for (const type of ['sidewalk', 'sidewalk_tactile']) {
      const { c, ctx } = this.makeCanvas(64, 64);
      this.px(ctx, 0, 0, 64, 64, '#777174');
      const pavers = [
        [1, 1, 30, 30, '#b8afa7'],
        [33, 1, 30, 30, '#afa69f'],
        [1, 33, 30, 30, '#b6aca4'],
        [33, 33, 30, 30, '#c0b6ad']
      ] as const;
      for (const [px, py, pw, ph, col] of pavers) {
        const pg = ctx.createLinearGradient(px, py, px, py + ph);
        pg.addColorStop(0, col);
        pg.addColorStop(1, '#8c8382');
        ctx.fillStyle = pg;
        ctx.fillRect(px, py, pw, ph);
        this.px(ctx, px + 1, py + 1, pw - 2, 2, '#dfd7d3');
        this.px(ctx, px + 1, py + 1, 2, ph - 2, '#cfc6c2');
        this.px(ctx, px + 1, py + ph - 3, pw - 2, 2, '#736a6b');
        this.px(ctx, px + pw - 3, py + 2, 2, ph - 4, '#7d7475');
      }
      this.speckle(ctx, 2, 2, 60, 60, '#968d8b', 3, 4, 2);
      this.speckle(ctx, 4, 4, 56, 56, '#c2b9b5', 7, 3, 2);
      if (type === 'sidewalk_tactile') {
        this.px(ctx, 0, 43, 64, 16, '#ad7913');
        this.px(ctx, 0, 44, 64, 13, '#d99e26');
        this.px(ctx, 0, 44, 64, 2, '#ffe082');
        for (let bx = 4; bx < 60; bx += 10) {
          this.px(ctx, bx, 48, 6, 6, '#f7c948');
          this.px(ctx, bx + 1, 48, 4, 2, '#fff0a8');
          this.px(ctx, bx + 1, 53, 5, 2, '#8a5e08');
        }
      }
      this.tiles[type] = c;
    }

    // Textured Urban Asphalt Road, Dash, Busway & Zebra Crosswalk (64x64 crisp cozy pixel-art)
    for (const rtype of ['road', 'road_dash', 'busway', 'zebra']) {
      const { c, ctx } = this.makeCanvas(64, 64);
      const rg = ctx.createLinearGradient(0, 0, 0, 64);
      if (rtype === 'busway') {
        rg.addColorStop(0, '#273a4f');
        rg.addColorStop(0.5, '#314963');
        rg.addColorStop(1, '#25364a');
      } else {
        rg.addColorStop(0, '#39414b');
        rg.addColorStop(0.5, '#414955');
        rg.addColorStop(1, '#333b46');
      }
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, 64, 64);
      // Subtle tire wear bands for lifelike urban depth
      this.px(ctx, 0, 12, 64, 10, rtype === 'busway' ? 'rgba(20,30,42,0.22)' : 'rgba(20,22,30,0.22)');
      this.px(ctx, 0, 42, 64, 10, rtype === 'busway' ? 'rgba(20,30,42,0.22)' : 'rgba(20,22,30,0.22)');
      // Fine mineral aggregate speckle & warm streetlight reflections
      this.speckle(ctx, 0, 0, 64, 64, rtype === 'busway' ? '#426080' : '#4a5061', 2, 10, 2);
      this.speckle(ctx, 0, 0, 64, 64, rtype === 'busway' ? '#1e2c3d' : '#242733', 9, 8, 2);
      this.px(ctx, 6, 8, 10, 2, 'rgba(255,255,255,0.06)');
      this.px(ctx, 40, 52, 12, 2, 'rgba(255,255,255,0.05)');
      if (rtype === 'road_dash') {
        this.px(ctx, 4, 28, 22, 8, '#1e212b');
        this.px(ctx, 4, 27, 22, 7, '#f2ead9');
        this.px(ctx, 6, 28, 18, 2, '#fff9eb');
        this.px(ctx, 38, 28, 22, 8, '#1e212b');
        this.px(ctx, 38, 27, 22, 7, '#f2ead9');
        this.px(ctx, 40, 28, 18, 2, '#fff9eb');
      } else if (rtype === 'busway') {
        // Painted yellow curb stripes with weathered highlights
        this.px(ctx, 0, 0, 64, 6, '#8f600b');
        this.px(ctx, 0, 1, 64, 4, '#f0b630');
        this.px(ctx, 0, 1, 64, 2, '#ffe082');
        this.px(ctx, 0, 58, 64, 6, '#8f600b');
        this.px(ctx, 0, 59, 64, 4, '#f0b630');
        this.px(ctx, 0, 59, 64, 2, '#ffe082');
        // Directional chevron bar hint
        this.px(ctx, 14, 27, 36, 8, '#1e3045');
        this.px(ctx, 14, 27, 36, 6, '#6284a8');
        this.px(ctx, 18, 28, 28, 2, '#8eb3d9');
      } else if (rtype === 'zebra') {
        for (const zy of [4, 24, 44]) {
          this.px(ctx, 6, zy + 2, 52, 12, '#1f222c');
          this.px(ctx, 6, zy, 52, 12, '#ede6d8');
          this.px(ctx, 8, zy + 1, 48, 3, '#fffdf7');
          this.px(ctx, 12, zy + 8, 18, 2, '#d1c7b8');
        }
      }
      this.tiles[rtype] = c;
    }

    // Crisp Steel Railway Track with Gravel Ballast & Timber Sleepers (64x64)
    {
      const { c, ctx } = this.makeCanvas(64, 64);
      this.px(ctx, 0, 0, 64, 64, '#545052');
      this.speckle(ctx, 0, 0, 64, 64, '#6b6568', 4, 7, 2);
      this.speckle(ctx, 0, 0, 64, 64, '#3e3a3c', 11, 6, 2);
      for (const sx of [6, 22, 38, 54]) {
        this.px(ctx, sx, 4, 8, 56, '#2b1c15');
        this.px(ctx, sx + 1, 6, 6, 52, '#5c3c29');
        this.px(ctx, sx + 2, 6, 2, 52, '#785038');
      }
      for (const ry of [14, 44]) {
        this.px(ctx, 0, ry + 4, 64, 3, '#22252b');
        this.px(ctx, 0, ry, 64, 5, '#909cae');
        this.px(ctx, 0, ry + 1, 64, 2, '#e1ebfa');
      }
      this.tiles['rail_track'] = c;
    }

    // Layered Pond / Lake Water with Depth Gradient & Caustic Highlights (64x64)
    {
      const { c, ctx } = this.makeCanvas(64, 64);
      const wg = ctx.createLinearGradient(0, 0, 64, 64);
      wg.addColorStop(0, '#4b8294');
      wg.addColorStop(0.5, '#3e7186');
      wg.addColorStop(1, '#345d73');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, 64, 64);
      this.oval(ctx, 18, 20, 17, 9, '#3296c2', 2);
      this.oval(ctx, 48, 44, 15, 8, '#1b5a7a', 2);
      this.oval(ctx, 42, 16, 12, 5, '#3aa3cc', 2);
      this.px(ctx, 6, 12, 22, 4, '#66ccf0');
      this.px(ctx, 10, 12, 10, 2, '#b8f0ff');
      this.px(ctx, 32, 38, 22, 4, '#5ec4e8');
      this.px(ctx, 36, 38, 8, 2, '#a8ecff');
      this.px(ctx, 14, 50, 18, 3, '#174d6b');
      this.px(ctx, 46, 26, 6, 2, '#dff8ff');
      this.px(ctx, 18, 34, 4, 2, '#dff8ff');
      this.tiles['water'] = c;
    }

    // Warm Flagstone / Stepping-Stone Park Path (64x64)
    {
      const { c, ctx } = this.makeCanvas(64, 64);
      this.px(ctx, 0, 0, 64, 64, '#b88f5d');
      this.speckle(ctx, 0, 0, 64, 64, '#a67d4c', 8, 6, 2);
      const stones: [number, number, number, number, string][] = [
        [14, 13, 11, 8, '#deb887'],
        [43, 18, 13, 9, '#d1a875'],
        [20, 40, 14, 10, '#d9b280'],
        [48, 44, 11, 9, '#e6c293'],
        [24, 56, 10, 5, '#c49b68']
      ];
      for (const [sx, sy, rx, ry, col] of stones) {
        this.oval(ctx, sx, sy + 2, rx, ry, '#8f693e', 2);
        this.oval(ctx, sx, sy, rx, ry, col, 2);
        this.oval(ctx, sx - 2, sy - 2, rx - 4, ry - 4, '#f0ce9e', 2);
      }
      this.tiles['path'] = c;
    }

    // Textured Terracotta Basketball Court (64x64)
    {
      const { c, ctx } = this.makeCanvas(64, 64);
      this.px(ctx, 0, 0, 64, 64, '#bd5936');
      this.speckle(ctx, 0, 0, 64, 64, '#cc6743', 3, 5, 2);
      this.px(ctx, 0, 0, 64, 4, '#f5d2be');
      this.px(ctx, 0, 60, 64, 4, '#8c3c20');
      this.tiles['court'] = c;
    }

    // Cozy Studio Cream-Beige Tile Floor (32x32)
    {
      const { c, ctx } = this.makeCanvas(32, 32);
      this.px(ctx, 0, 0, 32, 32, '#cfc3b6');
      this.px(ctx, 1, 1, 30, 30, '#d8cdc0');
      this.px(ctx, 2, 2, 28, 2, '#e6dcd0');
      this.px(ctx, 2, 2, 2, 28, '#e6dcd0');
      this.px(ctx, 0, 30, 32, 2, '#b3a698');
      this.px(ctx, 30, 0, 2, 32, '#b3a698');
      this.speckle(ctx, 4, 4, 24, 24, '#cbbdae', 5, 3, 2);
      this.tiles['studio_tile'] = c;
    }

    // Warm Oak Wood Plank Floor with Woodgrain (32x32)
    {
      const { c, ctx } = this.makeCanvas(32, 32);
      this.px(ctx, 0, 0, 32, 32, '#a66e43');
      for (let py = 0; py < 32; py += 8) {
        this.px(ctx, 0, py, 32, 1, '#bf875a');
        this.px(ctx, 0, py + 7, 32, 1, '#754827');
        this.px(ctx, (py * 3) % 24, py + 3, 8, 1, '#945f37');
      }
      this.px(ctx, 9, 0, 1, 8, '#754827');
      this.px(ctx, 22, 8, 1, 8, '#754827');
      this.px(ctx, 7, 16, 1, 8, '#754827');
      this.px(ctx, 24, 24, 1, 8, '#754827');
      this.tiles['wood_floor'] = c;
    }

    // Warm Cream-Beige Soft Marble Tile with Subtle Sheen & Thin Grout (32x32)
    {
      const { c, ctx } = this.makeCanvas(32, 32);
      this.px(ctx, 0, 0, 32, 32, '#d8cab8');
      this.px(ctx, 1, 1, 30, 30, '#e8dccb');
      this.px(ctx, 2, 2, 28, 2, '#f2e8da');
      this.px(ctx, 2, 2, 2, 28, '#eee2d1');
      this.px(ctx, 0, 31, 32, 1, '#c9b8a3');
      this.px(ctx, 31, 0, 1, 32, '#c9b8a3');
      // Faint natural marble veins & soft glossy sheen
      this.px(ctx, 6, 9, 9, 1, 'rgba(255,252,245,0.45)');
      this.px(ctx, 12, 10, 6, 1, 'rgba(255,252,245,0.32)');
      this.px(ctx, 17, 21, 8, 1, 'rgba(196,180,160,0.38)');
      this.px(ctx, 9, 23, 5, 1, 'rgba(196,180,160,0.28)');
      this.tiles['marble_floor'] = c;
    }

    // Muted Slate-Blue Atrium Stone Floor (32x32)
    {
      const { c, ctx } = this.makeCanvas(32, 32);
      this.px(ctx, 0, 0, 32, 32, '#6d8294');
      this.px(ctx, 1, 1, 30, 30, '#788ea0');
      this.px(ctx, 2, 2, 28, 2, '#869caf');
      this.px(ctx, 0, 31, 32, 1, '#617688');
      this.px(ctx, 31, 0, 1, 32, '#617688');
      this.speckle(ctx, 2, 2, 28, 28, '#697e91', 4, 3, 2);
      this.px(ctx, 8, 12, 8, 2, 'rgba(225,240,252,0.16)');
      this.tiles['slate_atrium'] = c;
    }

    // Cozy Warung Cream-Beige Tile Floor (32x32)
    {
      const { c, ctx } = this.makeCanvas(32, 32);
      this.px(ctx, 0, 0, 32, 32, '#d8cab8');
      this.px(ctx, 1, 1, 30, 30, '#e3d6c5');
      this.px(ctx, 2, 2, 28, 2, '#ede2d3');
      this.px(ctx, 2, 2, 2, 28, '#ede2d3');
      this.px(ctx, 0, 30, 32, 2, '#b9aa97');
      this.px(ctx, 30, 0, 2, 32, '#b9aa97');
      this.speckle(ctx, 4, 4, 24, 24, '#cfc0ad', 2, 3, 2);
      this.tiles['checker_floor'] = c;
    }

    // Warm Cream Plaster Back Wall with Wooden Wainscot (32x32)
    {
      const { c, ctx } = this.makeCanvas(32, 32);
      this.px(ctx, 0, 0, 32, 32, '#dfd2c4');
      this.px(ctx, 0, 0, 32, 3, '#b8aa9b');
      this.px(ctx, 0, 24, 32, 2, '#9e8b7a');
      this.px(ctx, 0, 26, 32, 6, '#7b6352');
      this.px(ctx, 0, 31, 32, 1, '#3b2b27');
      this.tiles['int_wall'] = c;
    }

    // Mountain Alpine Moss-Pine Grass (64x64 crisp)
    for (let v = 0; v < 2; v++) {
      const { c, ctx } = this.makeCanvas(64, 64);
      this.px(ctx, 0, 0, 64, 64, '#34633e');
      this.oval(ctx, 16, 16, 12, 8, '#2b5434', 2);
      this.oval(ctx, 44, 24, 14, 10, '#3f754a', 2);
      this.oval(ctx, 22, 46, 14, 8, '#488253', 2);
      this.speckle(ctx, 0, 0, 64, 64, '#4e8f59', v + 3, 5, 2);
      for (const [gx, gy] of [[12, 24], [46, 12], [28, 48], [50, 34]]) {
        this.px(ctx, gx, gy + 3, 4, 3, '#1e3b24');
        this.px(ctx, gx, gy, 2, 5, '#5ca365');
        this.px(ctx, gx + 3, gy + 1, 2, 4, '#73c77c');
      }
      if (v === 1) {
        this.px(ctx, 18, 16, 5, 5, '#c7e8ff');
        this.px(ctx, 48, 46, 5, 5, '#ddae52');
      }
      this.tiles['mountain_grass_' + v] = c;
    }

    // Mountain Cobblestone Hiking Path (64x64 crisp)
    {
      const { c, ctx } = this.makeCanvas(64, 64);
      this.px(ctx, 0, 0, 64, 64, '#595350');
      const cobbles: [number, number, number, number, string][] = [
        [15, 14, 12, 10, '#8a817c'],
        [46, 15, 12, 10, '#7e7671'],
        [16, 46, 12, 11, '#847b76'],
        [47, 46, 13, 12, '#918882'],
        [32, 31, 9, 7, '#756d68']
      ];
      for (const [sx, sy, rx, ry, col] of cobbles) {
        this.oval(ctx, sx, sy + 2, rx, ry, '#45403d', 2);
        this.oval(ctx, sx, sy, rx, ry, col, 2);
        this.oval(ctx, sx - 2, sy - 2, rx - 4, ry - 4, '#a69d97', 2);
      }
      this.tiles['stone_path'] = c;
    }

    // Golden Tropical Beach Sand & Wet Shoreline Sand (64x64 crisp ripple gradient)
    for (const sType of ['sand', 'sand_wet'] as const) {
      const { c, ctx } = this.makeCanvas(64, 64);
      const sg = ctx.createLinearGradient(0, 0, 0, 64);
      if (sType === 'sand_wet') {
        sg.addColorStop(0, '#c49860');
        sg.addColorStop(1, '#d6b27c');
      } else {
        sg.addColorStop(0, '#e8c990');
        sg.addColorStop(1, '#f2daa8');
      }
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, 64, 64);
      this.oval(ctx, 20, 18, 16, 6, sType === 'sand_wet' ? '#b88d56' : '#fae6bd', 2);
      this.oval(ctx, 46, 42, 16, 6, sType === 'sand_wet' ? '#debc85' : '#dfc085', 2);
      // Wind-swept sand ripple lines
      this.px(ctx, 6, 30, 26, 2, sType === 'sand_wet' ? '#ad824c' : '#d6b478');
      this.px(ctx, 8, 28, 22, 2, sType === 'sand_wet' ? '#d9b57e' : '#fcf0d2');
      this.px(ctx, 34, 54, 22, 2, sType === 'sand_wet' ? '#ad824c' : '#d6b478');
      this.speckle(ctx, 0, 0, 64, 64, sType === 'sand_wet' ? '#b38a52' : '#cfa86b', 4, 7, 2);
      if (sType === 'sand') {
        // Tiny seashell & smooth pebble
        this.px(ctx, 22, 16, 4, 4, '#f79eb1');
        this.px(ctx, 23, 15, 2, 2, '#ffd6e0');
        this.px(ctx, 48, 10, 5, 3, '#fff7e6');
        this.px(ctx, 12, 46, 4, 3, '#b8a99a');
      }
      this.tiles[sType] = c;
    }

    // Tropical Turquoise Ocean Water with Deep-to-Shallow Gradient (64x64)
    {
      const { c, ctx } = this.makeCanvas(64, 64);
      const og = ctx.createLinearGradient(0, 0, 0, 64);
      og.addColorStop(0, '#229ec2');
      og.addColorStop(0.55, '#187fa3');
      og.addColorStop(1, '#126487');
      ctx.fillStyle = og;
      ctx.fillRect(0, 0, 64, 64);
      this.oval(ctx, 24, 22, 19, 7, '#29abd0', 2);
      this.oval(ctx, 48, 48, 15, 6, '#105878', 2);
      this.px(ctx, 4, 12, 26, 4, '#6adbf2');
      this.px(ctx, 8, 12, 12, 2, '#ccf7ff');
      this.px(ctx, 30, 36, 26, 4, '#5ed0eb');
      this.px(ctx, 38, 8, 16, 3, '#b5f3ff');
      this.px(ctx, 14, 50, 12, 2, '#4bc2e0');
      this.tiles['ocean_water'] = c;
    }

    // Wooden Pier Planks over Ocean Water (64x64)
    {
      const { c, ctx } = this.makeCanvas(64, 64);
      this.px(ctx, 0, 0, 64, 64, '#187fa3');
      this.px(ctx, 2, 0, 60, 64, '#6e4226');
      for (let py = 0; py < 64; py += 16) {
        this.px(ctx, 4, py, 56, 12, '#a86b3e');
        this.px(ctx, 4, py, 56, 3, '#cc8958');
        this.px(ctx, 4, py + 12, 56, 4, '#472814');
        this.px(ctx, 8, py + 5, 2, 2, '#3d2211');
        this.px(ctx, 54, py + 5, 2, 2, '#3d2211');
      }
      this.px(ctx, 2, 0, 4, 64, '#361d0d');
      this.px(ctx, 58, 0, 4, 64, '#361d0d');
      this.tiles['wood_pier'] = c;
    }

    // Terraced Village Rice Paddy Field with Sunlit Water Mirror (64x64)
    {
      const { c, ctx } = this.makeCanvas(64, 64);
      const pg = ctx.createLinearGradient(0, 0, 0, 64);
      pg.addColorStop(0, '#367563');
      pg.addColorStop(1, '#2b6154');
      ctx.fillStyle = pg;
      ctx.fillRect(0, 0, 64, 64);
      this.px(ctx, 0, 0, 64, 6, '#5f8241');
      this.px(ctx, 0, 0, 64, 2, '#82ad5a');
      this.px(ctx, 0, 58, 64, 6, '#435e2c');
      this.px(ctx, 4, 14, 26, 3, '#7ad6e8');
      this.px(ctx, 34, 38, 24, 3, '#7ad6e8');
      for (let ry = 10; ry < 56; ry += 12) {
        for (let rx = 4; rx < 60; rx += 10) {
          this.px(ctx, rx, ry + 6, 6, 2, '#214d43');
          this.px(ctx, rx, ry, 2, 7, '#5eb543');
          this.px(ctx, rx + 3, ry - 1, 2, 8, '#8be05a');
          this.px(ctx, rx + 5, ry + 1, 2, 6, '#e0df63');
        }
      }
      this.tiles['paddy_field'] = c;
    }

    // Village Stream & Mossy Stone Irrigation Canal (64x64)
    {
      const { c, ctx } = this.makeCanvas(64, 64);
      const cg = ctx.createLinearGradient(0, 0, 0, 64);
      cg.addColorStop(0, '#2a8ab0');
      cg.addColorStop(0.5, '#217194');
      cg.addColorStop(1, '#1a5a78');
      ctx.fillStyle = cg;
      ctx.fillRect(0, 0, 64, 64);
      this.px(ctx, 0, 0, 64, 6, '#7d7770');
      this.px(ctx, 0, 4, 64, 2, '#4a6b3e');
      this.px(ctx, 0, 58, 64, 6, '#595550');
      this.px(ctx, 0, 58, 64, 2, '#3d5733');
      this.px(ctx, 8, 18, 20, 4, '#6ad0eb');
      this.px(ctx, 12, 18, 8, 2, '#c2f4ff');
      this.px(ctx, 36, 36, 20, 4, '#8ae5fa');
      this.px(ctx, 18, 46, 14, 3, '#46abcf');
      this.tiles['irrigation_canal'] = c;
    }

    // Sturdy Wooden Village Footbridge over River/Canal (64x64)
    {
      const { c, ctx } = this.makeCanvas(64, 64);
      this.px(ctx, 0, 0, 64, 64, '#277a9e');
      this.px(ctx, 2, 0, 60, 64, '#6b4226');
      for (let py = 2; py < 62; py += 12) {
        this.px(ctx, 5, py, 54, 9, '#9e663d');
        this.px(ctx, 5, py, 54, 2, '#be8154');
      }
      this.px(ctx, 2, 0, 5, 64, '#472a17');
      this.px(ctx, 57, 0, 5, 64, '#472a17');
      this.px(ctx, 2, 8, 7, 10, '#ddae52');
      this.px(ctx, 55, 8, 7, 10, '#ddae52');
      this.tiles['wooden_bridge'] = c;
    }

    // Compact Village Dirt Road (64x64)
    {
      const { c, ctx } = this.makeCanvas(64, 64);
      this.px(ctx, 0, 0, 64, 64, '#b38a59');
      this.oval(ctx, 16, 14, 12, 6, '#c79f6e', 2);
      this.oval(ctx, 46, 36, 13, 7, '#a1784a', 2);
      this.oval(ctx, 20, 48, 10, 6, '#cfa97a', 2);
      this.speckle(ctx, 0, 0, 64, 64, '#946e44', 6, 5, 2);
      this.tiles['village_dirt'] = c;
    }

    // Highland Tea Plantation Rows (64x64)
    {
      const { c, ctx } = this.makeCanvas(64, 64);
      const tg = ctx.createLinearGradient(0, 0, 0, 64);
      tg.addColorStop(0, '#366b3c');
      tg.addColorStop(1, '#234a28');
      ctx.fillStyle = tg;
      ctx.fillRect(0, 0, 64, 64);
      for (const ry of [6, 26, 46]) {
        this.oval(ctx, 32, ry + 8, 30, 8, '#1a3b1f', 2);
        this.oval(ctx, 32, ry + 6, 28, 7, '#3f8a45', 2);
        this.oval(ctx, 20, ry + 4, 14, 4, '#64c767', 2);
        this.oval(ctx, 44, ry + 4, 14, 4, '#64c767', 2);
        this.px(ctx, 12, ry + 2, 10, 3, '#97ed91');
        this.px(ctx, 38, ry + 2, 12, 3, '#97ed91');
      }
      this.tiles['tea_field'] = c;
    }
  }

  private buildVehicles() {
    const OL = '#3b2a25';
    // 1. 112x56 Navy & Gold Double-Decker Bus (matching reference sheet)
    {
      const { c, ctx } = this.makeCanvas(112, 56);
      this.px(ctx, 3, 6, 106, 40, OL);
      this.px(ctx, 5, 8, 102, 36, '#1e3a66');
      // Subtle top highlight & roof HVAC pod
      this.px(ctx, 8, 6, 96, 3, '#3b5f96');
      this.px(ctx, 26, 2, 32, 5, '#476899');
      this.px(ctx, 30, 3, 10, 3, '#1e3a66');
      // Gold luxury sweeping liveries
      this.px(ctx, 5, 22, 102, 2, '#d4af5a');
      this.px(ctx, 5, 38, 102, 3, '#d4af5a');
      this.px(ctx, 64, 24, 18, 2, '#d4af5a');
      this.px(ctx, 72, 28, 24, 2, '#d4af5a');
      // Upper & lower passenger tinted windows
      for (const wx of [10, 26, 42, 58, 74]) {
        this.px(ctx, wx, 11, 13, 9, '#243a52');
        this.px(ctx, wx + 1, 12, 10, 2, '#7db7d9');
        this.px(ctx, wx, 26, 13, 10, '#1e2f42');
        this.px(ctx, wx + 1, 27, 9, 2, '#6ca3c4');
      }
      // Curved panoramic front windshields
      this.px(ctx, 91, 10, 14, 10, '#2c4c6b');
      this.px(ctx, 93, 11, 9, 3, '#a2dcf7');
      this.px(ctx, 92, 25, 13, 12, '#284561');
      this.px(ctx, 94, 26, 8, 3, '#95d4f2');
      // Rear dual axle + front wheel
      for (const ax of [18, 32, 86]) {
        this.px(ctx, ax, 40, 12, 11, '#262120');
        this.px(ctx, ax + 3, 43, 6, 5, '#b8b2a6');
      }
      this.px(ctx, 104, 36, 4, 5, '#fff3a1');
      this.vehicles['bus'] = c;
    }

    // 2. 58x34 Detailed City Cars (Red Brio Hatchback, Silver Avanza MPV, Black Fortuner SUV, Sage Compact)
    const carVariants: Array<{ key: string; body: string; dark: string; light: string; suv?: boolean; mpv?: boolean }> = [
      { key: '#d94e4e', body: '#c94943', dark: '#8f2d29', light: '#e37b74' },
      { key: '#4b8f72', body: '#8fa87e', dark: '#5e7550', light: '#b5cca4' },
      { key: '#e09f3e', body: '#cfd6dc', dark: '#8e9aa6', light: '#edf2f5', mpv: true },
      { key: '#d6dde8', body: '#3a3d42', dark: '#23262b', light: '#5c626b', suv: true }
    ];
    for (const v of carVariants) {
      const W = v.suv || v.mpv ? 66 : 56;
      const H = 36;
      const { c, ctx } = this.makeCanvas(W, H);
      const cabX = v.suv || v.mpv ? 8 : 10;
      const cabW = v.suv || v.mpv ? 40 : 31;
      // Soft ground shadow
      this.px(ctx, 4, 28, W - 8, 5, 'rgba(30,22,20,0.28)');
      // Upper cabin
      this.px(ctx, cabX - 1, v.suv ? 4 : 6, cabW + 2, 13, OL);
      this.px(ctx, cabX, v.suv ? 5 : 7, cabW, 11, v.body);
      this.px(ctx, cabX + 2, v.suv ? 6 : 8, cabW - 6, 2, v.light);
      // Tinted side windows
      this.px(ctx, cabX + 4, v.suv ? 8 : 9, Math.floor(cabW * 0.34), 7, '#344c63');
      this.px(ctx, cabX + 5, v.suv ? 9 : 10, 6, 2, '#99d5f2');
      this.px(ctx, cabX + Math.floor(cabW * 0.44), v.suv ? 8 : 9, Math.floor(cabW * 0.44), 7, '#344c63');
      this.px(ctx, cabX + Math.floor(cabW * 0.46), v.suv ? 9 : 10, 7, 2, '#99d5f2');
      // Lower body chassis
      this.px(ctx, 1, 15, W - 2, 14, OL);
      this.px(ctx, 2, 16, W - 4, 12, v.body);
      this.px(ctx, 2, 16, W - 4, 3, v.light);
      this.px(ctx, 2, 24, W - 4, 4, v.dark);
      // Door handle & trim line
      this.px(ctx, cabX + 12, 19, 4, 2, v.dark);
      this.px(ctx, cabX + Math.floor(cabW * 0.55), 19, 4, 2, v.dark);
      // Alloy wheels with dark wheel arches
      const w2 = W - 18;
      for (const wx of [9, w2]) {
        this.px(ctx, wx - 1, 22, 12, 11, '#211c1c');
        this.px(ctx, wx + 2, 25, 6, 6, '#cfd4d9');
        this.px(ctx, wx + 4, 27, 2, 2, '#5c626b');
      }
      // Headlight & taillight
      this.px(ctx, W - 5, 18, 4, 4, '#fff4ad');
      this.px(ctx, 2, 18, 3, 4, '#e04f4f');
      this.vehicles['car_' + v.key] = c;
    }

    // 3. 40x34 Detailed Ojol Scooter + Rider
    {
      const { c, ctx } = this.makeCanvas(40, 34);
      this.px(ctx, 5, 25, 30, 5, 'rgba(30,22,20,0.28)');
      for (const wx of [7, 25]) {
        this.px(ctx, wx, 20, 9, 9, '#241e1d');
        this.px(ctx, wx + 2, 22, 5, 5, '#b8b2a6');
      }
      this.px(ctx, 8, 15, 22, 8, OL);
      this.px(ctx, 9, 16, 20, 6, '#2b9348');
      this.px(ctx, 25, 12, 5, 7, '#3c424d');
      // Rider jacket + iconic green helmet
      this.px(ctx, 13, 6, 10, 11, OL);
      this.px(ctx, 14, 7, 8, 9, '#217538');
      this.px(ctx, 14, 1, 9, 7, OL);
      this.px(ctx, 15, 2, 7, 5, '#55d66b');
      this.px(ctx, 20, 3, 3, 3, '#222b33');
      this.px(ctx, 30, 15, 3, 3, '#fff3a1');
      this.vehicles['ojol'] = c;
    }

    // 4. 114x52 Red & White Intercity / AKAP Coach (matching reference sheet)
    {
      const { c, ctx } = this.makeCanvas(114, 52);
      this.px(ctx, 3, 8, 108, 34, OL);
      this.px(ctx, 5, 10, 104, 30, '#e8ecf0');
      // Crimson red aerodynamic stripe & roof rim
      this.px(ctx, 5, 10, 104, 5, '#b8352e');
      this.px(ctx, 5, 25, 104, 11, '#b8352e');
      this.px(ctx, 64, 28, 30, 2, '#f0f4f7');
      this.px(ctx, 72, 32, 24, 2, '#f0f4f7');
      // Roof AC pods
      this.px(ctx, 30, 4, 28, 5, '#d6dce3');
      this.px(ctx, 64, 5, 16, 4, '#cfd6de');
      // Tinted cabin windows
      for (const wx of [10, 26, 42, 58, 74]) {
        this.px(ctx, wx, 15, 13, 10, '#2a3a4a');
        this.px(ctx, wx + 1, 16, 9, 2, '#8ed3f2');
      }
      this.px(ctx, 92, 13, 13, 15, '#2a4154');
      this.px(ctx, 94, 14, 8, 3, '#9be0ff');
      // Wheels
      for (const ax of [18, 84]) {
        this.px(ctx, ax, 36, 13, 11, '#241e1d');
        this.px(ctx, ax + 3, 39, 7, 5, '#cfd4d9');
      }
      this.px(ctx, 105, 31, 4, 5, '#fff3a1');
      this.vehicles['travel'] = c;
    }

    // 5. 368x54 MULTI-CAR MRT JAKARTA (3 coupled cars with accordion gangways — matching reference sheet!)
    {
      const W = 368;
      const H = 54;
      const { c, ctx } = this.makeCanvas(W, H);
      const carW = 116;
      const gap = 8;
      for (let i = 0; i < 3; i++) {
        const ox = i * (carW + gap);
        const isFront = i === 2;
        // Accordion gangway coupling between cars
        if (i > 0) {
          this.px(ctx, ox - gap, 14, gap, 26, '#2b272a');
          this.px(ctx, ox - gap + 2, 15, 2, 24, '#595559');
          this.px(ctx, ox - gap + 5, 15, 2, 24, '#454145');
        }
        // Main metallic white-silver car shell
        this.px(ctx, ox + 1, 10, carW - (isFront ? 6 : 2), 32, OL);
        this.px(ctx, ox + 3, 12, carW - (isFront ? 10 : 6), 28, '#e3e9f0');
        // Sloped aerodynamic nose on lead car
        if (isFront) {
          this.px(ctx, ox + carW - 8, 13, 7, 29, OL);
          this.px(ctx, ox + carW - 8, 15, 5, 25, '#dce5f0');
          this.px(ctx, ox + carW - 14, 15, 10, 12, '#223447');
          this.px(ctx, ox + carW - 12, 16, 6, 3, '#91ddfc');
          this.px(ctx, ox + carW - 5, 32, 4, 5, '#fff5a6');
        }
        // Roof AC pods
        this.px(ctx, ox + 16, 6, 24, 5, '#adb7c4');
        this.px(ctx, ox + 64, 6, 24, 5, '#adb7c4');
        // MRT Jakarta blue-cyan signature livery stripe
        this.px(ctx, ox + 3, 29, carW - (isFront ? 8 : 6), 4, '#2482c4');
        this.px(ctx, ox + 3, 33, carW - (isFront ? 8 : 6), 2, '#144c7a');
        // Passenger windows + double sliding stainless doors
        for (const wx of [8, 28, 52, 72, 92]) {
          if (isFront && wx > 84) continue;
          this.px(ctx, ox + wx, 16, 13, 10, '#2e4459');
          this.px(ctx, ox + wx + 1, 17, 9, 2, '#8ed8f7');
        }
        for (const dx of [22, 44, 66, 86]) {
          if (isFront && dx > 76) continue;
          this.px(ctx, ox + dx, 15, 5, 21, '#9ca8b8');
          this.px(ctx, ox + dx + 2, 15, 1, 21, '#4a5568');
        }
        // Heavy bogie undercarriage & rail wheels
        for (const bx of [14, carW - 38]) {
          this.px(ctx, ox + bx, 41, 24, 5, '#2b272a');
          this.px(ctx, ox + bx + 2, 43, 7, 7, '#1c1818');
          this.px(ctx, ox + bx + 15, 43, 7, 7, '#1c1818');
          this.px(ctx, ox + bx + 4, 45, 3, 3, '#a8a298');
          this.px(ctx, ox + bx + 17, 45, 3, 3, '#a8a298');
        }
      }
      this.vehicles['mrt'] = c;
    }

    // 6. 368x58 MULTI-CAR KRL COMMUTER LINE (3 coupled cars + twin pantographs — matching reference sheet!)
    {
      const W = 368;
      const H = 58;
      const { c, ctx } = this.makeCanvas(W, H);
      const carW = 116;
      const gap = 8;
      for (let i = 0; i < 3; i++) {
        const ox = i * (carW + gap);
        const isFront = i === 2;
        if (i > 0) {
          this.px(ctx, ox - gap, 18, gap, 26, '#2b272a');
          this.px(ctx, ox - gap + 2, 19, 2, 24, '#595559');
          this.px(ctx, ox - gap + 5, 19, 2, 24, '#454145');
        }
        // Roof diamond pantograph on cars 0 & 1
        if (i < 2) {
          this.px(ctx, ox + 46, 3, 24, 2, '#3b2a25');
          this.px(ctx, ox + 51, 5, 14, 2, '#595254');
          this.px(ctx, ox + 48, 7, 4, 7, '#4a4345');
          this.px(ctx, ox + 64, 7, 4, 7, '#4a4345');
        }
        // Metallic silver body frame
        this.px(ctx, ox + 1, 14, carW - 2, 32, OL);
        this.px(ctx, ox + 3, 16, carW - 6, 28, '#d4dadf');
        // Red & yellow KRL Commuter Line iconic stripe
        this.px(ctx, ox + 3, 16, carW - 6, 4, '#c4312d');
        this.px(ctx, ox + 3, 33, carW - 6, 5, '#c4312d');
        this.px(ctx, ox + 3, 31, carW - 6, 2, '#f0a830');
        // Roof AC boxes
        this.px(ctx, ox + 14, 10, 22, 5, '#9ea7b5');
        this.px(ctx, ox + 78, 10, 22, 5, '#9ea7b5');
        // Front red cab mask & headlight
        if (isFront) {
          this.px(ctx, ox + carW - 18, 16, 15, 28, '#c4312d');
          this.px(ctx, ox + carW - 14, 20, 10, 10, '#223344');
          this.px(ctx, ox + carW - 12, 21, 6, 3, '#9be0ff');
          this.px(ctx, ox + carW - 5, 36, 4, 5, '#fff394');
          this.px(ctx, ox + carW - 18, 33, 15, 5, '#f0a830');
        }
        // Passenger windows + doors
        for (const wx of [8, 28, 52, 72, 92]) {
          if (isFront && wx > 84) continue;
          this.px(ctx, ox + wx, 21, 13, 9, '#2e4159');
          this.px(ctx, ox + wx + 1, 22, 9, 2, '#8cd6f7');
        }
        for (const dx of [22, 44, 66, 86]) {
          if (isFront && dx > 74) continue;
          this.px(ctx, ox + dx, 19, 5, 22, '#919aa8');
          this.px(ctx, ox + dx + 2, 19, 1, 22, '#404854');
        }
        // Heavy train bogies + wheels
        for (const bx of [14, carW - 38]) {
          this.px(ctx, ox + bx, 45, 24, 5, '#2b272a');
          this.px(ctx, ox + bx + 2, 47, 7, 7, '#1c1818');
          this.px(ctx, ox + bx + 15, 47, 7, 7, '#1c1818');
          this.px(ctx, ox + bx + 4, 49, 3, 3, '#a8a298');
          this.px(ctx, ox + bx + 17, 49, 3, 3, '#a8a298');
        }
      }
      this.vehicles['krl'] = c;
    }
  }

  private buildProps() {
    // Helper for outlined pixel rectangle
    const box = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      fill: string,
      outline = '#3b2a25'
    ) => {
      this.px(ctx, x, y, w, h, outline);
      this.px(ctx, x + 1, y + 1, w - 2, h - 2, fill);
    };

    // 1. Lush Indie-RPG Leafy Shade Tree (64x80 — rich multi-cluster pixel canopy & warm sunlight)
    {
      const { c, ctx } = this.makeCanvas(64, 80);
      this.oval(ctx, 32, 71, 23, 6, 'rgba(0,0,0,0.24)', 2);
      this.oval(ctx, 32, 70, 15, 4, 'rgba(0,0,0,0.18)', 2);
      // Tapered curved trunk & mossy roots with crisp bark texture
      this.px(ctx, 24, 44, 16, 27, '#49372b');
      this.px(ctx, 20, 65, 24, 7, '#49372b');
      this.px(ctx, 26, 45, 12, 25, '#7a4b29');
      this.px(ctx, 22, 66, 20, 5, '#6e4123');
      this.px(ctx, 26, 45, 4, 24, '#a16b40');
      this.px(ctx, 34, 46, 4, 24, '#543018');
      this.px(ctx, 28, 52, 2, 6, '#543018');
      this.px(ctx, 32, 59, 2, 5, '#a16b40');
      // Subtle moss tuft on root base
      this.px(ctx, 23, 64, 5, 3, '#4d9941');
      this.px(ctx, 36, 65, 4, 2, '#4d9941');
      // Deep canopy underside shadow + chunky scalloped silhouette
      this.oval(ctx, 32, 30, 26, 20, '#132d18', 2);
      this.oval(ctx, 18, 33, 15, 12, '#132d18', 2);
      this.oval(ctx, 46, 33, 15, 12, '#132d18', 2);
      this.oval(ctx, 32, 16, 18, 13, '#132d18', 2);
      this.oval(ctx, 20, 20, 11, 9, '#132d18', 2);
      this.oval(ctx, 44, 20, 11, 9, '#132d18', 2);

      // Deep shaded foliage core
      this.oval(ctx, 32, 31, 23, 17, '#1f4d27', 2);
      this.oval(ctx, 19, 32, 13, 10, '#1f4d27', 2);
      this.oval(ctx, 45, 32, 13, 10, '#1f4d27', 2);

      // Layered midtone leaf cushions
      this.oval(ctx, 21, 27, 13, 10, '#337a37', 2);
      this.oval(ctx, 43, 27, 13, 10, '#2e7033', 2);
      this.oval(ctx, 32, 20, 15, 11, '#3f8f3e', 2);
      this.oval(ctx, 32, 32, 13, 8, '#388237', 2);

      // Sunlit golden-green top clusters
      this.oval(ctx, 23, 18, 9, 6, '#64ba50', 2);
      this.oval(ctx, 39, 19, 8, 5, '#5eb04a', 2);
      this.oval(ctx, 17, 26, 7, 4, '#56a845', 2);
      this.oval(ctx, 31, 13, 7, 4, '#7cd15c', 2);
      this.oval(ctx, 26, 14, 5, 3, '#9be371', 2);
      this.oval(ctx, 37, 16, 4, 3, '#9be371', 2);
      this.px(ctx, 21, 17, 3, 2, '#d4f799');
      this.px(ctx, 30, 11, 3, 2, '#d4f799');
      // Subtle warm blossoms / fallen fruit specks
      this.px(ctx, 21, 25, 3, 3, '#ffd97d');
      this.px(ctx, 42, 28, 3, 3, '#ffadc2');
      this.px(ctx, 35, 34, 2, 2, '#ffe599');
      this.props['tree'] = c;
    }

    // 2. Cozy Bed (64x96, vertical 2x3 tiles) matching studio room plaid indigo bed!
    {
      const { c, ctx } = this.makeCanvas(64, 96);
      // Floor shadow
      this.px(ctx, 4, 88, 56, 6, 'rgba(0,0,0,0.22)');
      // Wooden bed frame & headboard
      box(ctx, 4, 4, 56, 86, '#5c3c29', '#24181a');
      this.px(ctx, 6, 6, 52, 14, '#734b34');
      this.px(ctx, 8, 8, 48, 3, '#8a5d42');
      // Mattress / white sheet
      box(ctx, 8, 18, 48, 66, '#e8e2d8', '#382a27');
      // Fluffy Pillow
      box(ctx, 14, 20, 36, 16, '#f4f0ea', '#4a3d3b');
      this.px(ctx, 16, 22, 32, 4, '#ffffff');
      this.px(ctx, 16, 32, 32, 3, '#cfc7bc');
      // Plaid Indigo Blanket
      box(ctx, 7, 37, 50, 48, '#3d517d', '#241b24');
      // Plaid tartan lines
      for (let gy = 42; gy < 82; gy += 8) {
        this.px(ctx, 8, gy, 48, 2, '#536b9e');
      }
      for (let gx = 12; gx < 54; gx += 10) {
        this.px(ctx, gx, 38, 3, 46, 'rgba(130, 158, 214, 0.32)');
      }
      // Blanket top fold highlight
      this.px(ctx, 8, 38, 48, 4, '#647eb5');
      // Footboard posts
      box(ctx, 4, 82, 8, 10, '#5c3c29', '#24181a');
      box(ctx, 52, 82, 8, 10, '#5c3c29', '#24181a');
      this.props['bed'] = c;
    }

    // 3. Wooden Wardrobe with luggage + box on top (64x80 - taller visual overhang!)
    {
      const { c, ctx } = this.makeCanvas(64, 80);
      this.px(ctx, 2, 74, 60, 6, 'rgba(0,0,0,0.22)');
      // Suitcase + cardboard box stacked on top
      box(ctx, 6, 4, 24, 14, '#434652', '#201a1e');
      this.px(ctx, 14, 2, 8, 3, '#2b2d36');
      this.px(ctx, 8, 6, 20, 2, '#626778');
      box(ctx, 32, 3, 26, 15, '#c79b65', '#2b1e1a');
      this.px(ctx, 34, 9, 22, 2, '#9e7544');
      // Main tall oak wardrobe
      box(ctx, 4, 16, 56, 60, '#a06c47', '#251a18');
      this.px(ctx, 6, 18, 52, 3, '#ab734a');
      // Left & right doors
      box(ctx, 8, 22, 23, 50, '#9e6740', '#5c3820');
      box(ctx, 33, 22, 23, 50, '#9e6740', '#5c3820');
      // Door inner highlights
      this.px(ctx, 10, 24, 19, 2, '#b57b51');
      this.px(ctx, 35, 24, 19, 2, '#b57b51');
      // Metal handles
      this.px(ctx, 27, 42, 2, 8, '#dce2eb');
      this.px(ctx, 35, 42, 2, 8, '#dce2eb');
      this.props['wardrobe'] = c;
    }

    // 4. Mini Fridge with water bottle, rice cooker & sticky notes (32x68)
    {
      const { c, ctx } = this.makeCanvas(32, 68);
      this.px(ctx, 2, 63, 28, 5, 'rgba(0,0,0,0.22)');
      // Water bottle & mini jar on top
      box(ctx, 4, 2, 10, 14, '#5da3d6', '#1e2736');
      this.px(ctx, 7, 0, 4, 3, '#2d5c8f');
      box(ctx, 16, 6, 12, 10, '#e8dfd3', '#2d2424');
      // Fridge body
      box(ctx, 2, 15, 28, 50, '#8c94a1', '#23262e');
      this.px(ctx, 4, 17, 24, 2, '#aeb7c4');
      // Upper freezer + lower door
      this.px(ctx, 3, 35, 26, 2, '#4a505c');
      // Handles
      this.px(ctx, 5, 22, 2, 8, '#4a505c');
      this.px(ctx, 5, 41, 2, 12, '#4a505c');
      // Cute sticky notes on fridge door
      this.px(ctx, 12, 21, 7, 7, '#f2eee6');
      this.px(ctx, 21, 22, 5, 5, '#f29eb0');
      this.px(ctx, 20, 29, 6, 6, '#ffe066');
      this.props['fridge'] = c;
    }

    // 5. Cozy Study Desk with Lamp, Laptop, Pen Cup & Notebook (64x52)
    {
      const { c, ctx } = this.makeCanvas(64, 52);
      this.px(ctx, 2, 46, 60, 6, 'rgba(0,0,0,0.2)');
      // Desk legs
      box(ctx, 4, 28, 6, 20, '#784b2c', '#241818');
      box(ctx, 54, 28, 6, 20, '#784b2c', '#241818');
      // Right drawers pedestal
      box(ctx, 42, 26, 16, 20, '#8d5936', '#241818');
      box(ctx, 44, 29, 12, 6, '#a36a42', '#52311b');
      box(ctx, 44, 37, 12, 6, '#a36a42', '#52311b');
      this.px(ctx, 49, 31, 3, 2, '#e2d4be');
      this.px(ctx, 49, 39, 3, 2, '#e2d4be');
      // Desk tabletop
      box(ctx, 2, 18, 60, 12, '#ab7047', '#241818');
      this.px(ctx, 4, 20, 56, 3, '#c4865a');
      // Desk lamp (left)
      box(ctx, 6, 16, 8, 4, '#2d313d', '#16171d');
      this.px(ctx, 9, 8, 2, 9, '#49505e');
      box(ctx, 8, 4, 10, 7, '#3c4252', '#16171d');
      this.px(ctx, 11, 10, 4, 2, '#ffe082');
      // Open Laptop (center)
      box(ctx, 22, 3, 20, 15, '#2b303d', '#14171f');
      this.px(ctx, 24, 5, 16, 10, '#62c4f5');
      this.px(ctx, 25, 6, 6, 2, '#ffffff');
      this.px(ctx, 25, 10, 10, 2, '#bfeaff');
      box(ctx, 20, 17, 24, 7, '#49505e', '#14171f');
      this.px(ctx, 23, 19, 18, 2, '#7c8599');
      // Pen cup & blue notebook (right)
      box(ctx, 45, 10, 6, 9, '#4c5466', '#1b1d24');
      this.px(ctx, 46, 7, 2, 4, '#e63946');
      this.px(ctx, 49, 6, 2, 5, '#ddae52');
      box(ctx, 52, 12, 8, 10, '#365a99', '#192640');
      this.px(ctx, 54, 14, 4, 2, '#8cb2f0');
      this.props['desk_pc'] = c;
    }

    // 6. Rolling Office Chair (32x34)
    {
      const { c, ctx } = this.makeCanvas(32, 34);
      this.px(ctx, 8, 28, 16, 4, 'rgba(0,0,0,0.22)');
      // Base wheels
      this.px(ctx, 10, 25, 12, 3, '#1f222b');
      this.px(ctx, 8, 27, 4, 3, '#363b47');
      this.px(ctx, 20, 27, 4, 3, '#363b47');
      this.px(ctx, 15, 22, 2, 5, '#2e333d');
      // Seat cushion + backrest
      box(ctx, 7, 15, 18, 8, '#3a404f', '#171920');
      box(ctx, 8, 4, 16, 13, '#454c5e', '#171920');
      this.px(ctx, 10, 6, 12, 3, '#5d667d');
      this.props['chair_office'] = c;
    }

    // 7. Wire Pegboard with Sticky Notes (56x32)
    {
      const { c, ctx } = this.makeCanvas(56, 32);
      box(ctx, 2, 2, 52, 26, '#bfb6ab', '#2a2426');
      this.px(ctx, 4, 4, 48, 22, '#cfc6bb');
      for (let gx = 10; gx < 50; gx += 8) {
        this.px(ctx, gx, 4, 1, 22, '#4f4648');
      }
      for (let gy = 8; gy < 25; gy += 6) {
        this.px(ctx, 4, gy, 48, 1, '#4f4648');
      }
      // Sticky notes pinned on grid
      box(ctx, 10, 6, 9, 10, '#f29eb8', '#7a3d52');
      box(ctx, 22, 8, 9, 10, '#ffe699', '#8a7335');
      box(ctx, 35, 11, 9, 10, '#f5d08a', '#80632e');
      box(ctx, 6, 16, 8, 9, '#f7e5b7', '#7a6940');
      this.props['pegboard'] = c;
    }

    // 8. Wall Calendar (24x26)
    {
      const { c, ctx } = this.makeCanvas(24, 26);
      box(ctx, 2, 2, 20, 22, '#f5f2eb', '#2b2424');
      this.px(ctx, 3, 3, 18, 5, '#d64545');
      for (let gy = 10; gy < 21; gy += 4) {
        for (let gx = 5; gx < 19; gx += 4) {
          this.px(ctx, gx, gy, 2, 2, gx === 13 && gy === 14 ? '#d64545' : '#857d75');
        }
      }
      this.props['wall_calendar'] = c;
    }

    // 9. Wall Floating Shelf with Books & Plants (56x28)
    {
      const { c, ctx } = this.makeCanvas(56, 28);
      // Books on left
      box(ctx, 6, 4, 5, 14, '#d95d5d', '#291c1e');
      box(ctx, 11, 6, 5, 12, '#e8b44c', '#291c1e');
      box(ctx, 16, 3, 5, 15, '#5882b8', '#291c1e');
      // Small potted plant 1
      box(ctx, 25, 11, 8, 7, '#a85a3a', '#291c1e');
      this.px(ctx, 24, 5, 10, 7, '#4f9946');
      this.px(ctx, 26, 3, 6, 4, '#74c462');
      // Lush potted plant 2
      box(ctx, 39, 11, 10, 7, '#8f4d34', '#291c1e');
      this.px(ctx, 37, 4, 14, 8, '#3f853a');
      this.px(ctx, 39, 2, 10, 6, '#64b856');
      // Wooden shelf plank + brackets
      box(ctx, 2, 17, 52, 5, '#99643d', '#241818');
      this.px(ctx, 4, 18, 48, 2, '#b87d51');
      this.px(ctx, 8, 22, 4, 4, '#4f3322');
      this.px(ctx, 44, 22, 4, 4, '#4f3322');
      this.props['wall_shelf'] = c;
    }

    // 10. Framed Posters ("GOOD VIBES" & Sunset Skyline) (26x28 each)
    {
      const { c, ctx } = this.makeCanvas(26, 28);
      box(ctx, 1, 1, 24, 26, '#2e313b', '#18181f');
      this.px(ctx, 4, 5, 18, 3, '#e8e4dc');
      this.px(ctx, 6, 11, 14, 3, '#e8e4dc');
      this.px(ctx, 5, 17, 16, 3, '#ddae52');
      this.props['poster_quote'] = c;
    }
    {
      const { c, ctx } = this.makeCanvas(26, 28);
      box(ctx, 1, 1, 24, 26, '#382a3b', '#1b161e');
      this.px(ctx, 3, 3, 20, 8, '#7a4475');
      this.px(ctx, 3, 11, 20, 6, '#e07a5f');
      this.px(ctx, 3, 17, 20, 4, '#f2b863');
      // Skyline silhouette
      this.px(ctx, 3, 18, 4, 7, '#221829');
      this.px(ctx, 8, 15, 5, 10, '#221829');
      this.px(ctx, 14, 16, 4, 9, '#221829');
      this.px(ctx, 19, 19, 4, 6, '#221829');
      this.props['poster_sunset'] = c;
    }

    // 11. Shoe Rack with sneakers (44x26) & Trash Bin (20x24)
    {
      const { c, ctx } = this.makeCanvas(44, 26);
      this.px(ctx, 2, 22, 40, 4, 'rgba(0,0,0,0.2)');
      box(ctx, 2, 4, 40, 19, '#96613b', '#261a18');
      this.px(ctx, 4, 8, 36, 12, '#5c3921');
      // Sneakers left & middle, small drawer right
      box(ctx, 6, 10, 8, 9, '#39404f', '#181a21');
      this.px(ctx, 7, 16, 6, 2, '#f2f2f2');
      box(ctx, 16, 10, 8, 9, '#2f3542', '#181a21');
      this.px(ctx, 17, 16, 6, 2, '#f2f2f2');
      box(ctx, 27, 9, 11, 10, '#a66e46', '#4a2e1b');
      this.props['shoe_rack'] = c;
    }
    {
      const { c, ctx } = this.makeCanvas(20, 24);
      this.px(ctx, 3, 20, 14, 4, 'rgba(0,0,0,0.2)');
      box(ctx, 3, 4, 14, 17, '#585d6b', '#1b1d24');
      box(ctx, 2, 2, 16, 5, '#434752', '#1b1d24');
      this.px(ctx, 6, 3, 8, 2, '#cfd6e3');
      this.props['trash_bin'] = c;
    }

    // 12. Side Bookshelf / Credenza (32x64)
    {
      const { c, ctx } = this.makeCanvas(32, 64);
      this.px(ctx, 2, 58, 28, 6, 'rgba(0,0,0,0.2)');
      box(ctx, 4, 8, 24, 52, '#8c5937', '#261a18');
      this.px(ctx, 6, 10, 20, 3, '#ad724a');
      // Boxes / items in cubbies
      box(ctx, 7, 16, 18, 12, '#52443c', '#241b18');
      box(ctx, 7, 31, 18, 12, '#d8ccb8', '#3d332a');
      box(ctx, 7, 46, 18, 11, '#a87b4f', '#382518');
      // Potted plant on top
      box(ctx, 10, 2, 12, 8, '#8a4c32', '#261a18');
      this.px(ctx, 7, -4, 18, 8, '#4a9445');
      this.px(ctx, 10, -2, 10, 4, '#70c462');
      this.props['side_credenza'] = c;
    }

    // 13. Lush Indoor Potted Plant (Monstera / Palm in warm terracotta pot, 36x44)
    {
      const { c, ctx } = this.makeCanvas(36, 44);
      this.oval(ctx, 18, 39, 11, 3, 'rgba(42,28,22,0.22)', 2);
      // Warm terracotta pot with rim & highlight
      box(ctx, 11, 25, 14, 15, '#b06d4a', '#3b2a24');
      this.px(ctx, 13, 27, 3, 11, '#c98560');
      this.px(ctx, 21, 27, 2, 11, '#8c5134');
      box(ctx, 9, 22, 18, 5, '#c47b56', '#3b2a24');
      this.px(ctx, 11, 23, 14, 2, '#d6936e');
      // Arching indoor palm / monstera fronds with soft brown outline
      this.oval(ctx, 10, 14, 7, 5, '#3b2a24', 2);
      this.oval(ctx, 26, 14, 7, 5, '#3b2a24', 2);
      this.oval(ctx, 18, 10, 9, 7, '#3b2a24', 2);
      this.oval(ctx, 10, 14, 5, 3, '#4f8252', 2);
      this.oval(ctx, 26, 14, 5, 3, '#4b7d4e', 2);
      this.oval(ctx, 18, 10, 7, 5, '#5d965d', 2);
      this.oval(ctx, 16, 8, 5, 3, '#7bb573', 2);
      this.oval(ctx, 23, 12, 4, 2, '#73ad6d', 2);
      this.px(ctx, 17, 17, 2, 6, '#3c663e');
      this.px(ctx, 12, 18, 2, 5, '#3c663e');
      this.px(ctx, 22, 18, 2, 5, '#3c663e');
      this.props['plant'] = c;
    }

    // 14. Cozy Bathroom / Shower Cabin (64x64)
    {
      const { c, ctx } = this.makeCanvas(64, 64);
      this.px(ctx, 2, 58, 60, 6, 'rgba(0,0,0,0.18)');
      box(ctx, 2, 4, 60, 56, '#b7d7e8', '#2c3d4f');
      this.px(ctx, 6, 8, 52, 48, '#e1f4fa');
      this.px(ctx, 8, 10, 48, 6, '#ffffff');
      // Drain & chrome showerhead
      box(ctx, 26, 34, 12, 12, '#9eb5c4', '#4f6473');
      box(ctx, 26, 8, 12, 8, '#6c7a89', '#232933');
      this.px(ctx, 31, 4, 2, 6, '#49525e');
      this.props['shower'] = c;
    }

    // 15. Warteg Glass Showcase + Stacked Plates + Rice Cooker Counter (192x56)
    {
      const { c, ctx } = this.makeCanvas(192, 56);
      this.px(ctx, 2, 50, 188, 6, 'rgba(0,0,0,0.22)');
      // Left wood counter with rice cooker & sauce bottles
      box(ctx, 2, 14, 58, 38, '#a06c47', '#241818');
      this.px(ctx, 4, 16, 54, 4, '#ab7047');
      box(ctx, 8, 2, 22, 18, '#eceff4', '#262b33');
      this.px(ctx, 12, 4, 14, 3, '#ffffff');
      this.px(ctx, 15, 11, 8, 4, '#e63946');
      box(ctx, 36, 4, 6, 15, '#c93b3b', '#261414');
      box(ctx, 44, 5, 6, 14, '#408c4f', '#152918');
      // Right 6-pan glass display showcase + stacked white plates on top!
      box(ctx, 62, 12, 128, 40, '#a06c47', '#241818');
      box(ctx, 66, 6, 120, 32, '#d5ecfa', '#3b4a59');
      this.px(ctx, 68, 8, 116, 3, '#eef8ff');
      const dishCols = ['#d9772b', '#e5a93c', '#52b788', '#8dc46e', '#c95f3b', '#e07a5f'];
      for (let i = 0; i < 6; i++) {
        const colIdx = i % 3;
        const rowIdx = Math.floor(i / 3);
        const dx = 72 + colIdx * 38;
        const dy = 10 + rowIdx * 13;
        box(ctx, dx, dy, 34, 11, '#f8f9fa', '#5c6670');
        this.px(ctx, dx + 3, dy + 2, 28, 7, dishCols[i]);
      }
      // Stacked plates on top of glass case
      box(ctx, 134, 0, 22, 7, '#f1f3f5', '#495057');
      this.px(ctx, 136, 2, 18, 2, '#ffffff');
      box(ctx, 158, 1, 20, 6, '#e9ecef', '#495057');
      this.props['warteg_case'] = c;
    }

    // 16. Coffee Time Espresso Bar + Grinders + Illuminated Pastry Display (160x60)
    {
      const { c, ctx } = this.makeCanvas(160, 60);
      this.px(ctx, 2, 54, 156, 6, 'rgba(0,0,0,0.22)');
      // Main wooden bar counter
      box(ctx, 2, 12, 156, 44, '#7a4d30', '#241816');
      box(ctx, 4, 12, 152, 14, '#c78c59', '#3d2518');
      this.px(ctx, 6, 14, 148, 3, '#deaa78');
      // POS & Twin Grinders (left)
      box(ctx, 10, 4, 22, 18, '#2b303d', '#15171f');
      this.px(ctx, 13, 6, 16, 10, '#62c4f5');
      box(ctx, 36, 4, 12, 14, '#49505e', '#1a1c24');
      box(ctx, 50, 5, 12, 13, '#adb5bd', '#262b33');
      // Chrome Espresso Machine (center)
      box(ctx, 68, 2, 34, 22, '#adb5bd', '#22262e');
      this.px(ctx, 72, 4, 26, 4, '#f8f9fa');
      box(ctx, 72, 10, 26, 11, '#2b303d', '#15171f');
      this.px(ctx, 76, 14, 6, 5, '#ffffff');
      this.px(ctx, 88, 14, 6, 5, '#ffffff');
      // Illuminated 3-tier Pastry Display Case (right)
      box(ctx, 106, 4, 50, 34, '#ffefc2', '#2d2426');
      this.px(ctx, 108, 6, 46, 3, '#fff9e6');
      for (let tier = 0; tier < 3; tier++) {
        const ty = 10 + tier * 9;
        this.px(ctx, 108, ty + 7, 46, 2, '#8a6b52');
        this.px(ctx, 111, ty + 1, 10, 6, tier % 2 === 0 ? '#e89b48' : '#d96b43');
        this.px(ctx, 125, ty + 1, 10, 6, '#f4a261');
        this.px(ctx, 139, ty + 1, 10, 6, tier === 1 ? '#f28482' : '#c77d48');
      }
      // Two barstools in front of espresso bar
      for (const sx of [32, 66]) {
        this.px(ctx, sx + 5, 50, 4, 8, '#3d281c');
        box(ctx, sx, 42, 14, 9, '#9e6740', '#241816');
        this.px(ctx, sx + 2, 43, 10, 3, '#c4865a');
      }
      this.props['espresso_bar'] = c;
    }

    // 17. Tidy Cafe Dining Tables with 4 Chairs & Dishes (64x58)
    for (const tType of ['table_food', 'table_cafe', 'table']) {
      const { c, ctx } = this.makeCanvas(64, 58);
      this.oval(ctx, 32, 51, 28, 5, 'rgba(42,28,22,0.2)', 2);
      const seatCol = tType === 'table_cafe' ? '#8c6244' : '#7a5236';
      const seatHi = tType === 'table_cafe' ? '#ad7e5a' : '#9c6e49';
      // Rear wooden chairs
      for (const sx of [12, 40]) {
        box(ctx, sx, 2, 12, 11, seatCol, '#3b2a24');
        this.px(ctx, sx + 2, 4, 8, 2, seatHi);
      }
      // Side table legs & warm wooden tabletop
      box(ctx, 8, 34, 6, 16, '#6e4930', '#3b2a24');
      box(ctx, 50, 34, 6, 16, '#6e4930', '#3b2a24');
      box(ctx, 4, 10, 56, 26, '#a3724c', '#3b2a24');
      this.px(ctx, 7, 13, 50, 20, '#bf8c63');
      this.px(ctx, 7, 13, 50, 3, '#d4a57d');
      // Front wooden chairs
      for (const sx of [12, 40]) {
        box(ctx, sx, 38, 12, 14, seatCol, '#3b2a24');
        this.px(ctx, sx + 2, 40, 8, 3, seatHi);
        this.px(ctx, sx + 2, 48, 8, 2, '#5c3c27');
      }
      if (tType === 'table_food') {
        box(ctx, 20, 15, 7, 10, '#cf5952', '#3b2a24');
        box(ctx, 30, 16, 10, 8, '#f5efe6', '#6b5e54');
      } else if (tType === 'table_cafe') {
        // Neat plates, cutlery & tiny center vase/food!
        this.oval(ctx, 18, 20, 6, 4, '#f5efe6', 2);
        this.px(ctx, 16, 19, 4, 2, '#d4875e');
        this.oval(ctx, 46, 20, 6, 4, '#f5efe6', 2);
        this.px(ctx, 44, 19, 4, 2, '#d9b571');
        box(ctx, 29, 16, 6, 6, '#e8dfd3', '#3b2a24');
        this.px(ctx, 30, 13, 4, 3, '#69a365');
      }
      this.props[tType] = c;
    }

    // 18. Mart Stacked Gondola Shelf (60x88) & Blue-Yellow Minimarket Cashier Counter (128x58)
    {
      const { c, ctx } = this.makeCanvas(60, 88);
      this.px(ctx, 3, 82, 54, 6, 'rgba(0,0,0,0.24)');
      box(ctx, 4, 4, 52, 80, '#46546b', '#1d222b');
      this.px(ctx, 7, 7, 46, 56, '#dce2eb');
      const snackCols = ['#e63946', '#ddae52', '#2a9d8f', '#f4a261', '#5c7cfa', '#40c057'];
      for (let row = 0; row < 4; row++) {
        const sy = 9 + row * 14;
        this.px(ctx, 7, sy + 11, 46, 2, '#7d8899');
        for (let col = 0; col < 4; col++) {
          box(ctx, 9 + col * 11, sy, 9, 10, snackCols[(row * 2 + col) % snackCols.length], '#22262e');
        }
      }
      // Iconic blue bottom category placard
      box(ctx, 8, 65, 44, 15, '#1d4ea3', '#12264d');
      this.px(ctx, 14, 70, 32, 2, '#f8f9fa');
      this.px(ctx, 18, 74, 24, 2, '#ddae52');
      this.props['shelf_mart'] = c;
    }
    {
      const { c, ctx } = this.makeCanvas(128, 58);
      this.px(ctx, 2, 52, 124, 6, 'rgba(0,0,0,0.24)');
      // Blue & yellow Minimarket cashier counter
      box(ctx, 2, 14, 124, 40, '#1e50a2', '#14233d');
      this.px(ctx, 4, 16, 120, 4, '#ddae52');
      box(ctx, 4, 10, 120, 8, '#dce2eb', '#2b3240');
      // POS Monitor + Candy Box + Snack Rack on counter
      box(ctx, 22, 0, 22, 16, '#232833', '#101218');
      this.px(ctx, 25, 2, 16, 10, '#67cfff');
      box(ctx, 52, 4, 24, 12, '#e09f3e', '#362314');
      box(ctx, 84, 2, 26, 14, '#e63946', '#291518');
      this.props['cashier_desk'] = c;
    }

    // 19. Leafy Flowering Bush (32x32 — lush layered cozy cluster)
    {
      const { c, ctx } = this.makeCanvas(32, 32);
      this.oval(ctx, 16, 27, 14, 4, 'rgba(0,0,0,0.24)', 2);
      this.oval(ctx, 16, 18, 13, 10, '#143018', 2);
      this.oval(ctx, 16, 19, 11, 8, '#235929', 2);
      this.oval(ctx, 11, 15, 7, 6, '#3f8f3e', 2);
      this.oval(ctx, 21, 16, 7, 5, '#378237', 2);
      this.oval(ctx, 15, 13, 6, 4, '#67c456', 2);
      this.px(ctx, 12, 11, 3, 2, '#9ee878');
      this.px(ctx, 8, 14, 3, 3, '#ff8fa3');
      this.px(ctx, 9, 13, 1, 1, '#ffd6e0');
      this.px(ctx, 19, 11, 3, 3, '#ddae52');
      this.px(ctx, 14, 20, 3, 3, '#ffa8c2');
      this.px(ctx, 22, 19, 2, 2, '#fff5cc');
      this.props['bush'] = c;
    }

    // 20. Planter Flower Bed (64x32 — timber planter with vibrant blossoms)
    {
      const { c, ctx } = this.makeCanvas(64, 32);
      this.px(ctx, 2, 26, 60, 5, 'rgba(0,0,0,0.24)');
      box(ctx, 2, 13, 60, 15, '#7a4b2c', '#211410');
      this.px(ctx, 4, 15, 56, 3, '#a66b41');
      this.px(ctx, 4, 23, 56, 3, '#59341d');
      for (let fx = 10; fx < 56; fx += 11) {
        this.oval(ctx, fx, 11, 7, 6, '#1f4d24', 2);
        this.oval(ctx, fx, 10, 5, 4, '#47a340', 2);
        this.px(ctx, fx - 2, 8, 3, 2, '#78cf63');
      }
      const blooms = ['#ff6b8b', '#ddae52', '#c0a3ff', '#fff7e6', '#ff922b'];
      for (let i = 0; i < 8; i++) {
        const bx = 8 + i * 6;
        const by = 6 + (i % 2) * 3;
        this.px(ctx, bx, by, 4, 4, blooms[i % blooms.length]);
        this.px(ctx, bx + 1, by + 1, 2, 2, '#fffbe6');
      }
      this.props['flower_bed'] = c;
    }

    // 21. Glowing Vending Machine (36x56)
    {
      const { c, ctx } = this.makeCanvas(36, 56);
      this.px(ctx, 3, 50, 30, 5, 'rgba(0,0,0,0.24)');
      box(ctx, 3, 4, 30, 48, '#2d72b8', '#172536');
      this.px(ctx, 5, 6, 26, 4, '#549ce6');
      box(ctx, 6, 12, 18, 22, '#c8f0ff', '#1d3557');
      const cans = ['#e63946', '#ddae52', '#52b788', '#4cc9f0'];
      for (let r = 0; r < 3; r++) {
        for (let k = 0; k < 3; k++) {
          this.px(ctx, 8 + k * 5, 14 + r * 6, 4, 4, cans[(r + k) % 4]);
        }
      }
      box(ctx, 25, 16, 5, 10, '#1e2736', '#10141c');
      this.px(ctx, 26, 18, 3, 2, '#69f0ae');
      box(ctx, 6, 38, 18, 8, '#1b2029', '#101218');
      this.props['vending_machine'] = c;
    }

    // 22. M-Cuan ATM Kiosk (36x56)
    {
      const { c, ctx } = this.makeCanvas(36, 56);
      this.px(ctx, 3, 50, 30, 5, 'rgba(0,0,0,0.24)');
      box(ctx, 3, 4, 30, 48, '#1e4a7a', '#102033');
      this.px(ctx, 5, 6, 26, 6, '#ddae52');
      box(ctx, 7, 15, 22, 14, '#73d8ff', '#13263d');
      this.px(ctx, 9, 17, 12, 3, '#ffffff');
      box(ctx, 7, 32, 12, 7, '#cfd8e3', '#232a36');
      box(ctx, 21, 32, 8, 5, '#40c057', '#173d20');
      this.props['atm_kiosk'] = c;
    }

    // 23. Wooden Community Bulletin Board (48x44)
    {
      const { c, ctx } = this.makeCanvas(48, 44);
      this.px(ctx, 4, 38, 40, 5, 'rgba(0,0,0,0.2)');
      box(ctx, 8, 24, 5, 16, '#6e4529', '#241816');
      box(ctx, 35, 24, 5, 16, '#6e4529', '#241816');
      box(ctx, 3, 5, 42, 24, '#a06c47', '#241816');
      box(ctx, 6, 8, 36, 18, '#c99c6b', '#4d311d');
      box(ctx, 2, 2, 44, 5, '#593622', '#241816');
      box(ctx, 8, 10, 9, 10, '#fff4cc', '#6b5e36');
      box(ctx, 20, 11, 10, 8, '#ffd6e0', '#6b3643');
      box(ctx, 32, 10, 8, 11, '#d4f5dd', '#33613e');
      this.props['bulletin_board'] = c;
    }

    // 24. Warm Retro Arcade Cabinet (36x52)
    {
      const { c, ctx } = this.makeCanvas(36, 52);
      this.px(ctx, 4, 46, 28, 5, 'rgba(42,28,22,0.24)');
      box(ctx, 4, 4, 28, 44, '#566478', '#3b2a24');
      this.px(ctx, 6, 6, 24, 6, '#d97a5b');
      this.px(ctx, 10, 8, 16, 2, '#f5d99d');
      box(ctx, 7, 14, 22, 15, '#262d38', '#3b2a24');
      this.px(ctx, 10, 17, 6, 6, '#e8be6b');
      this.px(ctx, 18, 20, 8, 5, '#7cc2db');
      box(ctx, 6, 30, 24, 6, '#434d5c', '#3b2a24');
      this.px(ctx, 10, 31, 3, 3, '#d9665b');
      this.px(ctx, 20, 32, 3, 2, '#e8be6b');
      this.px(ctx, 8, 39, 20, 6, '#39414f');
      this.props['arcade_cabinet'] = c;
    }

    // 25. Cozy Cream-Beige Plush Lounge Sofa (64x36)
    {
      const { c, ctx } = this.makeCanvas(64, 36);
      this.oval(ctx, 32, 32, 29, 4, 'rgba(42,28,22,0.2)', 2);
      box(ctx, 4, 4, 56, 28, '#cfc1ae', '#3b2a24');
      box(ctx, 8, 6, 48, 10, '#ded2c1', '#6e5c4c');
      box(ctx, 8, 16, 23, 12, '#e6dac8', '#6e5c4c');
      box(ctx, 33, 16, 23, 12, '#e6dac8', '#6e5c4c');
      this.px(ctx, 10, 17, 19, 2, '#f2e8da');
      this.px(ctx, 35, 17, 19, 2, '#f2e8da');
      // Soft sage & terracotta throw pillows
      box(ctx, 9, 10, 8, 8, '#b57b63', '#3b2a24');
      box(ctx, 47, 10, 8, 8, '#7e9986', '#3b2a24');
      this.props['lounge_sofa'] = c;
    }

    // 26. Cafe Books & Grinder Shelf (64x48)
    {
      const { c, ctx } = this.makeCanvas(64, 48);
      this.px(ctx, 2, 42, 60, 5, 'rgba(0,0,0,0.2)');
      box(ctx, 3, 6, 58, 38, '#7a4b2e', '#261816');
      this.px(ctx, 6, 10, 52, 13, '#4f2f1c');
      this.px(ctx, 6, 26, 52, 13, '#4f2f1c');
      const cols = ['#e07a5f', '#f2cc8f', '#81b29a', '#6d98ba', '#e76f51'];
      for (let i = 0; i < 6; i++) {
        box(ctx, 8 + i * 8, 11, 6, 11, cols[i % 5], '#241816');
        box(ctx, 10 + i * 8, 28, 7, 10, cols[(i + 2) % 5], '#241816');
      }
      this.props['coffee_grinder_shelf'] = c;
    }

    // 27. Office Printer (40x44) & Water Dispenser (28x48)
    {
      const { c, ctx } = this.makeCanvas(40, 44);
      this.px(ctx, 2, 38, 36, 5, 'rgba(0,0,0,0.2)');
      box(ctx, 4, 14, 32, 26, '#cfd6e0', '#2b303b');
      box(ctx, 6, 6, 28, 10, '#e9ecef', '#2b303b');
      this.px(ctx, 12, 3, 16, 5, '#ffffff');
      this.px(ctx, 26, 18, 6, 3, '#40c057');
      box(ctx, 8, 24, 24, 12, '#adb5bd', '#495057');
      this.props['office_printer'] = c;
    }
    {
      const { c, ctx } = this.makeCanvas(28, 48);
      this.px(ctx, 3, 42, 22, 5, 'rgba(0,0,0,0.2)');
      box(ctx, 6, 2, 16, 14, '#74d1ff', '#234c6e');
      this.px(ctx, 8, 4, 4, 8, '#c2ecff');
      box(ctx, 4, 16, 20, 28, '#f1f3f5', '#2b303b');
      this.px(ctx, 9, 22, 4, 4, '#4dabf7');
      this.px(ctx, 15, 22, 4, 4, '#ff6b6b');
      this.props['water_dispenser'] = c;
    }

    // 28. Mall Boutique Display (64x48)
    {
      const { c, ctx } = this.makeCanvas(64, 48);
      this.px(ctx, 2, 42, 60, 5, 'rgba(0,0,0,0.2)');
      box(ctx, 4, 18, 56, 26, '#e9ecef', '#2e3440');
      this.px(ctx, 6, 20, 52, 4, '#ffffff');
      box(ctx, 10, 6, 18, 14, '#bde4f7', '#354d5c');
      this.px(ctx, 15, 10, 8, 8, '#ddae52');
      box(ctx, 36, 6, 18, 14, '#bde4f7', '#354d5c');
      this.px(ctx, 41, 10, 8, 8, '#f783ac');
      this.props['mall_display'] = c;
    }

    // 29. Modern Contoured Wood Bench (54x32)
    {
      const { c, ctx } = this.makeCanvas(54, 32);
      this.oval(ctx, 27, 27, 24, 4, 'rgba(42,28,22,0.22)', 2);
      box(ctx, 5, 19, 5, 10, '#4a3d38', '#3b2a24');
      box(ctx, 44, 19, 5, 10, '#4a3d38', '#3b2a24');
      box(ctx, 3, 5, 48, 10, '#966642', '#3b2a24');
      this.px(ctx, 5, 7, 44, 2, '#ba885f');
      this.px(ctx, 5, 12, 44, 2, '#734a2d');
      box(ctx, 3, 16, 48, 8, '#ad7850', '#3b2a24');
      this.px(ctx, 5, 17, 44, 2, '#c9966d');
      this.props['bench'] = c;
    }

    // 30. Parked Scooter (40x32)
    {
      const { c, ctx } = this.makeCanvas(40, 32);
      this.px(ctx, 4, 25, 32, 5, 'rgba(42,28,22,0.22)');
      box(ctx, 4, 18, 9, 9, '#333640', '#3b2a24');
      box(ctx, 27, 18, 9, 9, '#333640', '#3b2a24');
      box(ctx, 8, 12, 24, 10, '#cf5c55', '#3b2a24');
      box(ctx, 13, 6, 14, 7, '#434957', '#3b2a24');
      box(ctx, 26, 5, 5, 9, '#a8daf2', '#3b2a24');
      this.props['park_motor'] = c;
    }

    // 31. Grand Round 3-Tier Indoor Stone Fountain (80x80)
    {
      const { c, ctx } = this.makeCanvas(80, 80);
      this.oval(ctx, 40, 62, 36, 14, 'rgba(30,24,22,0.26)', 2);
      // Outer stone basin
      this.oval(ctx, 40, 52, 34, 18, '#3b2a24', 2);
      this.oval(ctx, 40, 50, 32, 16, '#9ba3ab', 2);
      this.oval(ctx, 40, 48, 32, 15, '#cbd1d6', 2);
      // Water pool inside basin
      this.oval(ctx, 40, 48, 26, 12, '#6ba4bd', 2);
      this.oval(ctx, 40, 49, 22, 9, '#88c1d6', 2);
      this.px(ctx, 24, 46, 12, 2, '#d4f2fc');
      this.px(ctx, 46, 52, 10, 2, '#d4f2fc');
      // Center pedestal + Middle tier bowl
      box(ctx, 34, 34, 12, 16, '#b0b8bf', '#3b2a24');
      this.oval(ctx, 40, 34, 18, 9, '#3b2a24', 2);
      this.oval(ctx, 40, 33, 16, 7, '#c7cdd4', 2);
      this.oval(ctx, 40, 32, 13, 5, '#7cb7cf', 2);
      // Top pedestal + Top spout bowl
      box(ctx, 36, 20, 8, 13, '#bec5cc', '#3b2a24');
      this.oval(ctx, 40, 20, 10, 5, '#3b2a24', 2);
      this.oval(ctx, 40, 19, 8, 4, '#d9dfe6', 2);
      this.oval(ctx, 40, 18, 6, 3, '#9cd4eb', 2);
      // Graceful water arcs & top plume
      this.px(ctx, 38, 10, 4, 8, '#e3f7ff');
      this.px(ctx, 34, 12, 4, 3, '#c7eeff');
      this.px(ctx, 42, 12, 4, 3, '#c7eeff');
      this.px(ctx, 30, 19, 2, 11, '#b8e8fc');
      this.px(ctx, 48, 19, 2, 11, '#b8e8fc');
      this.px(ctx, 26, 34, 2, 11, '#c4eeff');
      this.px(ctx, 52, 34, 2, 11, '#c4eeff');
      this.props['fountain'] = c;
    }

    // 32. Warung Nasi Framed Banner (128x44)
    {
      const { c, ctx } = this.makeCanvas(128, 44);
      box(ctx, 2, 2, 124, 40, '#c23b3b', '#2b1616');
      box(ctx, 6, 6, 116, 32, '#f5ebd6', '#7a2525');
      // Bowl of rice graphic on left
      box(ctx, 12, 16, 22, 14, '#734d34', '#261816');
      this.px(ctx, 14, 10, 18, 8, '#ffffff');
      this.px(ctx, 17, 8, 12, 3, '#e9ecef');
      // Stylized signboard text
      ctx.fillStyle = '#a82c2c';
      ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Warung Nasi', 79, 21);
      ctx.fillStyle = '#4f352a';
      ctx.font = '700 9.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('"Mbak Yanti"', 79, 33);
      this.props['warung_banner'] = c;
    }

    // 33. Kitchen Stove + Wok + Green 3kg LPG Cylinder + Sink (96x56)
    {
      const { c, ctx } = this.makeCanvas(96, 56);
      this.px(ctx, 2, 50, 92, 5, 'rgba(0,0,0,0.2)');
      box(ctx, 2, 14, 92, 38, '#959da8', '#252933');
      this.px(ctx, 4, 16, 88, 4, '#cfd6e0');
      // Gas stove & frying wok
      box(ctx, 6, 10, 32, 14, '#49505e', '#1c1f26');
      box(ctx, 12, 4, 20, 9, '#2b303a', '#101217');
      this.px(ctx, 15, 7, 14, 3, '#d4a359');
      // Open cabinet with green 3kg LPG gas cylinder
      this.px(ctx, 42, 24, 22, 26, '#4a505e');
      box(ctx, 46, 30, 14, 19, '#74b843', '#233d14');
      this.px(ctx, 50, 27, 6, 3, '#528c2c');
      // Stainless sink right
      box(ctx, 66, 16, 24, 12, '#6c7585', '#232833');
      this.px(ctx, 77, 8, 3, 9, '#dce2eb');
      this.props['stove_lpg'] = c;
    }

    // 34. Hanging Kitchen Spice Shelf & Pans (96x36)
    {
      const { c, ctx } = this.makeCanvas(96, 36);
      box(ctx, 4, 10, 52, 4, '#a06c47', '#241816');
      const jars = ['#e63946', '#ddae52', '#40c057', '#e09f3e', '#4dabf7'];
      for (let i = 0; i < 5; i++) {
        box(ctx, 8 + i * 9, 2, 7, 9, jars[i], '#241816');
      }
      // Iron pan rail + 2 hanging pans
      this.px(ctx, 60, 4, 32, 3, '#594235');
      box(ctx, 64, 14, 14, 14, '#252933', '#101217');
      this.px(ctx, 70, 6, 2, 9, '#252933');
      box(ctx, 81, 16, 10, 10, '#363b47', '#101217');
      this.px(ctx, 85, 6, 2, 11, '#363b47');
      this.props['hanging_pots'] = c;
    }

    // 35. Wall Fan (28x32) & Water Gallon Stand (36x52)
    {
      const { c, ctx } = this.makeCanvas(28, 32);
      this.px(ctx, 11, 20, 6, 10, '#2c3e50');
      box(ctx, 4, 3, 20, 20, '#8592a6', '#1c2430');
      this.px(ctx, 7, 6, 14, 14, '#3a4a5e');
      this.px(ctx, 12, 8, 4, 10, '#72b6f5');
      this.px(ctx, 8, 12, 12, 3, '#72b6f5');
      this.props['wall_fan'] = c;
    }
    {
      const { c, ctx } = this.makeCanvas(36, 52);
      this.px(ctx, 3, 46, 30, 5, 'rgba(0,0,0,0.2)');
      box(ctx, 4, 22, 28, 26, '#a06c47', '#241816');
      this.px(ctx, 6, 24, 24, 4, '#ab7047');
      // Water gallon & 3 glasses
      box(ctx, 11, 4, 14, 18, '#468bd1', '#183354');
      this.px(ctx, 15, 1, 6, 4, '#285a8f');
      this.px(ctx, 13, 8, 4, 10, '#8ad1ff');
      for (let i = 0; i < 3; i++) {
        box(ctx, 7 + i * 8, 28, 6, 8, '#cfe8f7', '#495a6b');
      }
      this.props['gallon_stand'] = c;
    }

    // 36. Side Window Bar Counter + Stools (32x128)
    {
      const { c, ctx } = this.makeCanvas(32, 128);
      this.px(ctx, 2, 4, 20, 120, 'rgba(0,0,0,0.18)');
      box(ctx, 2, 4, 16, 118, '#96613b', '#241816');
      this.px(ctx, 4, 6, 12, 114, '#b5784d');
      // 3 small plants along the bar
      for (const py of [16, 58, 98]) {
        box(ctx, 5, py, 10, 8, '#a85a3a', '#241816');
        this.px(ctx, 4, py - 5, 12, 6, '#4f9946');
      }
      // 3 wooden stools tucked beside the bar
      for (const sy of [28, 68, 106]) {
        box(ctx, 19, sy, 11, 11, '#7a4b2c', '#241816');
        this.px(ctx, 21, sy + 2, 7, 3, '#a86e44');
      }
      this.props['side_bar_counter'] = c;
    }

    // 37. Minimarket Extras: Ice Cream Chest Freezer, Soft-Serve Machine, Promo Sign, Wall Banner
    {
      const { c, ctx } = this.makeCanvas(58, 46);
      this.px(ctx, 3, 40, 52, 5, 'rgba(0,0,0,0.22)');
      box(ctx, 3, 4, 52, 38, '#2b6cb0', '#162840');
      box(ctx, 6, 7, 46, 16, '#bfe8ff', '#2b4d6e');
      this.px(ctx, 9, 10, 14, 10, '#f783ac');
      this.px(ctx, 26, 10, 14, 10, '#ddae52');
      // Ice cream cone icon on front
      this.px(ctx, 25, 27, 8, 6, '#fff3bf');
      this.px(ctx, 27, 33, 4, 6, '#d99152');
      this.props['ice_cream_freezer'] = c;
    }
    {
      const { c, ctx } = this.makeCanvas(36, 56);
      this.px(ctx, 3, 50, 30, 5, 'rgba(0,0,0,0.22)');
      box(ctx, 4, 4, 28, 48, '#3876c2', '#172b47');
      box(ctx, 7, 8, 22, 16, '#9ce0ff', '#1c446e');
      box(ctx, 10, 28, 16, 18, '#f1f3f5', '#2b3a4a');
      this.px(ctx, 15, 31, 6, 6, '#fff8e1');
      this.px(ctx, 16, 37, 4, 6, '#e09f3e');
      this.props['soft_serve_machine'] = c;
    }
    {
      const { c, ctx } = this.makeCanvas(112, 34);
      box(ctx, 2, 2, 108, 30, '#1d56b0', '#112647');
      this.px(ctx, 4, 26, 104, 4, '#ddae52');
      this.px(ctx, 4, 3, 104, 2, '#d93838');
      box(ctx, 12, 9, 16, 13, '#ffffff', '#102445');
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Minimarket', 68, 21);
      this.props['mart_sign'] = c;
    }

    // 38. Coffee Time Neon Wall Sign, Pendant Lamp, & A-Frame Sign
    {
      const { c, ctx } = this.makeCanvas(80, 46);
      box(ctx, 2, 2, 76, 42, '#3a3036', '#1e171c');
      // Neon glowing cup
      this.px(ctx, 11, 20, 16, 12, '#ffcf70');
      this.px(ctx, 13, 22, 12, 4, '#fff7d6');
      this.px(ctx, 14, 12, 2, 5, '#ffb74d');
      this.px(ctx, 19, 10, 2, 7, '#ffb74d');
      this.px(ctx, 24, 12, 2, 5, '#ffb74d');
      ctx.fillStyle = '#ffd580';
      ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Coffee', 52, 21);
      ctx.fillText('Time', 52, 34);
      this.props['neon_coffee_sign'] = c;
    }
    {
      const { c, ctx } = this.makeCanvas(24, 28);
      this.px(ctx, 11, 0, 2, 10, '#261f24');
      box(ctx, 5, 9, 14, 9, '#4a3d45', '#1b151a');
      this.px(ctx, 9, 18, 6, 5, '#ffe082');
      this.props['pendant_lamp'] = c;
    }
    {
      const { c, ctx } = this.makeCanvas(28, 36);
      this.px(ctx, 4, 30, 20, 5, 'rgba(0,0,0,0.22)');
      box(ctx, 4, 4, 20, 28, '#a06c47', '#241816');
      box(ctx, 7, 7, 14, 20, '#2b303a', '#16181f');
      this.px(ctx, 10, 12, 8, 6, '#ffe082');
      this.px(ctx, 9, 21, 10, 2, '#d8e2dc');
      this.props['aframe_sign'] = c;
    }

    // 39. Colorful Indonesian Kaki Lima Street Cart (56x54)
    {
      const { c, ctx } = this.makeCanvas(56, 54);
      this.px(ctx, 4, 48, 48, 5, 'rgba(0,0,0,0.24)');
      // Wheels
      box(ctx, 10, 42, 9, 9, '#212529', '#101216');
      box(ctx, 37, 42, 9, 9, '#212529', '#101216');
      // Wooden cart body & glass box
      box(ctx, 8, 22, 40, 22, '#9c633b', '#261816');
      box(ctx, 12, 14, 20, 12, '#c8ebff', '#2b4759');
      this.px(ctx, 14, 18, 16, 6, '#f4a261');
      // Striped rainbow umbrella canopy
      this.px(ctx, 27, 8, 2, 16, '#495057');
      box(ctx, 4, 2, 48, 10, '#e63946', '#241616');
      this.px(ctx, 12, 3, 8, 8, '#ddae52');
      this.px(ctx, 28, 3, 8, 8, '#4cc9f0');
      this.px(ctx, 44, 3, 6, 8, '#52b788');
      this.props['kaki_lima_cart'] = c;
    }

    // 40. Mountain Pine Tree (64x84 — rich layered pine boughs & crisp highlights)
    {
      const { c, ctx } = this.makeCanvas(64, 84);
      this.oval(ctx, 32, 76, 19, 5, 'rgba(0,0,0,0.26)', 2);
      box(ctx, 25, 56, 14, 22, '#6e4226', '#1e120d');
      this.px(ctx, 27, 58, 4, 18, '#915b38');
      this.px(ctx, 34, 58, 3, 18, '#4a2b17');
      const tier = (cy: number, baseW: number, h: number, dark: string, mid: string, lit: string, rim: string) => {
        for (let dy = 0; dy < h; dy += 2) {
          const w = Math.max(4, Math.round((dy / h) * baseW));
          this.px(ctx, 32 - w / 2 - 2, cy + dy, w + 4, 2, '#0d2113');
          this.px(ctx, 32 - w / 2, cy + dy, w, 2, dy > h * 0.72 ? dark : dy < h * 0.36 ? lit : mid);
          if (dy < h * 0.24 && w > 6) {
            this.px(ctx, 32 - w / 2 + 2, cy + dy, Math.max(2, Math.floor(w * 0.45)), 2, rim);
          }
        }
      };
      tier(34, 50, 28, '#173d21', '#245932', '#3d824b', '#5fb066');
      tier(18, 40, 26, '#1c4a28', '#2d6e3e', '#4ea65d', '#74cc79');
      tier(4, 28, 22, '#255c32', '#3b874b', '#69c470', '#96e68e');
      this.props['pine_tree'] = c;
    }

    // 41. Tropical Coconut Palm Tree (68x88 — curved segmented trunk & sweeping feathered fronds)
    {
      const { c, ctx } = this.makeCanvas(68, 88);
      this.oval(ctx, 34, 79, 19, 5, 'rgba(0,0,0,0.24)', 2);
      // Curved coconut palm trunk segments with warm bark rings
      const segs = [
        [27, 66, 11, 14],
        [28, 52, 10, 14],
        [30, 38, 9, 14],
        [29, 25, 8, 14]
      ];
      for (const [sx, sy, sw, sh] of segs) {
        box(ctx, sx, sy, sw, sh, '#8f5b38', '#211410');
        this.px(ctx, sx + 2, sy + 2, 3, sh - 4, '#bd8155');
        this.px(ctx, sx + 2, sy + sh - 3, sw - 4, 2, '#5e3820');
      }
      box(ctx, 25, 22, 7, 6, '#5c3820', '#21130b');
      this.px(ctx, 27, 23, 2, 2, '#8a5938');
      box(ctx, 35, 22, 7, 6, '#5c3820', '#21130b');
      this.px(ctx, 37, 23, 2, 2, '#8a5938');
      // Arching tropical palm fronds with sunlit feather tips
      const frond = (x0: number, y0: number, dirX: number, archY: number, len: number, col: string, hi: string, tip: string) => {
        for (let t = 0; t <= len; t += 2) {
          const prog = t / len;
          const fx = x0 + dirX * t;
          const fy = y0 - Math.sin(prog * Math.PI * 0.75) * archY + prog * prog * 14;
          const thick = Math.max(3, Math.round((1 - prog * 0.65) * 8));
          this.px(ctx, fx - 1, fy - 1, 4, thick + 2, '#16381a');
          this.px(ctx, fx, fy, 3, thick, col);
          if (prog < 0.72) this.px(ctx, fx, fy, 2, 3, hi);
          if (prog < 0.42) this.px(ctx, fx, fy, 2, 1, tip);
        }
      };
      frond(31, 20, -1, 14, 27, '#297532', '#5cc257', '#a6ed8e');
      frond(35, 20, 1, 14, 27, '#297532', '#5cc257', '#a6ed8e');
      frond(31, 16, -1, 19, 21, '#399c40', '#7ee374', '#c7f7a6');
      frond(35, 16, 1, 19, 21, '#399c40', '#7ee374', '#c7f7a6');
      this.oval(ctx, 33, 14, 9, 6, '#4cb852', 2);
      this.oval(ctx, 33, 12, 5, 3, '#8de87d', 2);
      this.props['palm_tree'] = c;
    }

    // 42. Beach Umbrella & Lounge Chair (48x48)
    {
      const { c, ctx } = this.makeCanvas(48, 48);
      this.px(ctx, 6, 40, 36, 6, 'rgba(0,0,0,0.2)');
      box(ctx, 26, 24, 16, 18, '#f1f5f9', '#2b3a4a');
      this.px(ctx, 28, 26, 12, 5, '#72b6f5');
      this.px(ctx, 18, 14, 3, 28, '#a06c47');
      box(ctx, 4, 4, 32, 14, '#e63946', '#291518');
      this.px(ctx, 11, 5, 8, 12, '#ffffff');
      this.px(ctx, 26, 5, 8, 12, '#ddae52');
      this.props['beach_umbrella'] = c;
    }

    // 43. Glowing Campfire & Stone Ring (36x36)
    {
      const { c, ctx } = this.makeCanvas(36, 36);
      this.px(ctx, 4, 26, 28, 8, 'rgba(0,0,0,0.22)');
      for (const [sx, sy] of [[6, 22], [14, 25], [23, 23], [8, 17], [22, 17]]) {
        box(ctx, sx, sy, 7, 6, '#8d99ae', '#232730');
      }
      box(ctx, 10, 18, 16, 6, '#6e4226', '#241612');
      this.px(ctx, 12, 10, 12, 12, '#f77f00');
      this.px(ctx, 14, 6, 8, 12, '#fcbf49');
      this.px(ctx, 16, 12, 4, 6, '#fff3b0');
      this.props['campfire'] = c;
    }

    // 44. Natural Hot Spring Pool (96x64)
    {
      const { c, ctx } = this.makeCanvas(96, 64);
      this.px(ctx, 4, 56, 88, 6, 'rgba(0,0,0,0.22)');
      box(ctx, 4, 6, 88, 52, '#7d7773', '#2a2624');
      box(ctx, 10, 12, 76, 40, '#5ad2eb', '#2a6f82');
      this.px(ctx, 14, 16, 68, 8, '#8be8fa');
      // Boulders around edge & wooden bamboo spout
      box(ctx, 6, 4, 18, 14, '#8f8984', '#2a2624');
      box(ctx, 72, 6, 18, 14, '#8f8984', '#2a2624');
      box(ctx, 40, 2, 16, 12, '#7d4d2c', '#241612');
      this.px(ctx, 45, 14, 6, 10, '#c7f5ff');
      this.props['hot_spring'] = c;
    }

    // 45. Camping Tent (64x48)
    {
      const { c, ctx } = this.makeCanvas(64, 48);
      this.px(ctx, 4, 42, 56, 5, 'rgba(0,0,0,0.22)');
      box(ctx, 6, 14, 52, 30, '#e07a38', '#291712');
      this.px(ctx, 14, 6, 36, 10, '#f4a261');
      box(ctx, 22, 22, 20, 22, '#241b24', '#120d14');
      this.px(ctx, 24, 24, 16, 18, '#362d38');
      this.props['tent_camp'] = c;
    }

    // 46. Wooden Mountain Gazebo / Gardu Pandang (64x64)
    {
      const { c, ctx } = this.makeCanvas(64, 64);
      this.px(ctx, 4, 56, 56, 6, 'rgba(0,0,0,0.22)');
      box(ctx, 8, 22, 6, 36, '#7a4b2c', '#241612');
      box(ctx, 50, 22, 6, 36, '#7a4b2c', '#241612');
      box(ctx, 10, 42, 44, 10, '#a3683e', '#241612');
      box(ctx, 4, 4, 56, 22, '#693d24', '#211411');
      this.px(ctx, 10, 6, 44, 6, '#8c5534');
      this.props['wooden_gazebo'] = c;
    }

    // 47. Pier Fishing Spot Sign & Tackle Box (32x36)
    {
      const { c, ctx } = this.makeCanvas(32, 36);
      this.px(ctx, 4, 30, 24, 4, 'rgba(0,0,0,0.22)');
      this.px(ctx, 14, 14, 4, 18, '#6e4529');
      box(ctx, 4, 2, 24, 15, '#2b6cb0', '#13243b');
      this.px(ctx, 8, 6, 16, 6, '#ddae52');
      box(ctx, 20, 22, 10, 8, '#e63946', '#261414');
      this.props['fishing_spot'] = c;
    }

    // 48. Harvested Rice Sheaf & Bamboo Basket (36x36)
    {
      const { c, ctx } = this.makeCanvas(36, 36);
      this.px(ctx, 4, 28, 28, 6, 'rgba(0,0,0,0.2)');
      box(ctx, 6, 16, 24, 16, '#b88346', '#2e1d12');
      this.px(ctx, 8, 8, 20, 12, '#e8c456');
      this.px(ctx, 10, 5, 16, 6, '#ffe078');
      this.px(ctx, 10, 16, 16, 3, '#8c5328');
      this.props['rice_sheaf'] = c;
    }

    // 49. Artist Canvas Easel (36x46)
    {
      const { c, ctx } = this.makeCanvas(36, 46);
      this.px(ctx, 6, 40, 24, 4, 'rgba(0,0,0,0.2)');
      this.px(ctx, 10, 14, 3, 28, '#6e4529');
      this.px(ctx, 23, 14, 3, 28, '#6e4529');
      this.px(ctx, 16, 4, 4, 34, '#a06c47');
      box(ctx, 6, 8, 24, 20, '#f5efe6', '#241816');
      this.px(ctx, 9, 11, 18, 7, '#ff9e6d');
      this.px(ctx, 9, 18, 18, 7, '#4d7ea8');
      this.px(ctx, 15, 14, 6, 4, '#ddae52');
      this.props['easel_art'] = c;
    }

    // 50. Clinic Examination Bed (44x48)
    {
      const { c, ctx } = this.makeCanvas(44, 48);
      box(ctx, 4, 4, 36, 40, '#e2e8f0', '#23303d');
      this.px(ctx, 8, 7, 28, 10, '#ffffff');
      this.px(ctx, 6, 19, 32, 20, '#63c7b2');
      this.px(ctx, 6, 19, 32, 4, '#8ee8d5');
      this.props['clinic_bed'] = c;
    }

    // 51. Medical Pharmacy Cabinet (44x46)
    {
      const { c, ctx } = this.makeCanvas(44, 46);
      box(ctx, 3, 4, 38, 40, '#f1f5f9', '#202d3b');
      this.px(ctx, 7, 9, 30, 12, '#d1e9f6');
      this.px(ctx, 7, 25, 30, 12, '#d1e9f6');
      this.px(ctx, 10, 12, 6, 7, '#e63946');
      this.px(ctx, 19, 12, 6, 7, '#2ec4b6');
      this.px(ctx, 28, 12, 6, 7, '#ddae52');
      this.px(ctx, 12, 28, 8, 7, '#38bdf8');
      this.px(ctx, 24, 28, 8, 7, '#52b788');
      this.props['medical_shelf'] = c;
    }

    // 52. Family Dining Table with Homemade Dishes (72x44)
    {
      const { c, ctx } = this.makeCanvas(72, 44);
      this.px(ctx, 6, 38, 60, 5, 'rgba(0,0,0,0.22)');
      box(ctx, 6, 8, 60, 30, '#8c5530', '#24150e');
      this.px(ctx, 10, 11, 52, 22, '#ab6d43');
      // Rice bowl, lauk plates, and warm teapot
      box(ctx, 16, 16, 14, 12, '#fff8eb', '#3b2416');
      this.px(ctx, 19, 18, 8, 7, '#f4a261');
      box(ctx, 34, 14, 16, 14, '#fff8eb', '#3b2416');
      this.px(ctx, 37, 17, 10, 8, '#52b788');
      box(ctx, 54, 15, 10, 10, '#e63946', '#2b1414');
      this.props['family_dining'] = c;
    }

    // 53. Warm Village Lantern Pole (32x48)
    {
      const { c, ctx } = this.makeCanvas(32, 48);
      this.px(ctx, 14, 8, 4, 38, '#5c3b23');
      this.px(ctx, 14, 8, 14, 3, '#5c3b23');
      box(ctx, 20, 11, 10, 12, '#ffda75', '#362014');
      this.px(ctx, 22, 13, 6, 8, '#fff7d1');
      this.props['lantern_string'] = c;
    }

    // 54. Wooden Two-Tier Flower Rack (64x52)
    {
      const { c, ctx } = this.makeCanvas(64, 52);
      this.px(ctx, 4, 46, 56, 5, 'rgba(0,0,0,0.22)');
      box(ctx, 4, 18, 56, 30, '#a06c47', '#261812');
      this.px(ctx, 8, 22, 48, 8, '#ab7249');
      this.px(ctx, 8, 34, 48, 8, '#ab7249');
      const blooms = ['#ff5c8a', '#ddae52', '#9b5de5', '#ff7b54', '#52b788'];
      for (let i = 0; i < 5; i++) {
        const bx = 9 + i * 10;
        box(ctx, bx, 12, 8, 10, '#6e4529', '#241610');
        this.px(ctx, bx + 1, 6, 6, 7, blooms[i]);
        box(ctx, bx, 28, 8, 9, '#d9d0c5', '#2b2420');
        this.px(ctx, bx + 1, 22, 6, 7, blooms[(i + 2) % 5]);
      }
      this.props['flower_rack'] = c;
    }

    // 55. Botanical Terrarium Table (56x40)
    {
      const { c, ctx } = this.makeCanvas(56, 40);
      this.px(ctx, 4, 34, 48, 4, 'rgba(0,0,0,0.2)');
      box(ctx, 4, 12, 48, 24, '#a36b43', '#261812');
      this.px(ctx, 8, 15, 40, 12, '#cfa77e');
      box(ctx, 10, 4, 16, 16, '#bce8f7', '#2a4759');
      this.px(ctx, 14, 9, 8, 8, '#40a347');
      box(ctx, 30, 6, 14, 14, '#bce8f7', '#2a4759');
      this.px(ctx, 33, 10, 8, 7, '#ff758f');
      this.props['terrarium_table'] = c;
    }

    // 56. Resto Nusantara Teppan & Warm Kitchen Counter (68x48)
    {
      const { c, ctx } = this.makeCanvas(68, 48);
      this.px(ctx, 4, 42, 60, 5, 'rgba(0,0,0,0.22)');
      box(ctx, 4, 10, 60, 34, '#3a414d', '#181c24');
      this.px(ctx, 8, 14, 52, 16, '#adb8c7');
      this.px(ctx, 14, 17, 18, 10, '#495057');
      this.px(ctx, 18, 19, 10, 6, '#f4a261');
      this.px(ctx, 40, 18, 12, 8, '#e63946');
      this.px(ctx, 8, 34, 52, 6, '#262b33');
      this.props['teppan_grill'] = c;
    }

    // 57. Mountain Stone Fireplace Hearth (64x56)
    {
      const { c, ctx } = this.makeCanvas(64, 56);
      this.px(ctx, 6, 48, 52, 6, 'rgba(0,0,0,0.26)');
      box(ctx, 8, 4, 48, 46, '#6e6a68', '#242120');
      this.px(ctx, 12, 8, 40, 8, '#8a8582');
      box(ctx, 18, 22, 28, 24, '#1b1417', '#100b0d');
      this.px(ctx, 21, 36, 22, 6, '#6e4226');
      this.px(ctx, 23, 27, 18, 11, '#f77f00');
      this.px(ctx, 27, 24, 10, 12, '#ddae52');
      this.props['fireplace_hearth'] = c;
    }

    // 58. Chalet Pine Wood Bed (48x52)
    {
      const { c, ctx } = this.makeCanvas(48, 52);
      this.px(ctx, 4, 46, 40, 5, 'rgba(0,0,0,0.22)');
      box(ctx, 4, 4, 40, 44, '#6e4226', '#21140e');
      this.px(ctx, 8, 8, 32, 10, '#f8f2e8');
      this.px(ctx, 8, 20, 32, 24, '#2d6b4f');
      this.px(ctx, 8, 20, 32, 6, '#b8433e');
      this.props['villa_bed'] = c;
    }

    // 59. Coastal Charcoal Seafood Grill (68x46)
    {
      const { c, ctx } = this.makeCanvas(68, 46);
      this.px(ctx, 4, 40, 60, 5, 'rgba(0,0,0,0.24)');
      box(ctx, 4, 14, 60, 28, '#543524', '#21140e');
      this.px(ctx, 8, 16, 52, 12, '#343a40');
      this.px(ctx, 12, 18, 44, 6, '#f94144');
      this.px(ctx, 15, 17, 12, 4, '#f8f9fa');
      this.px(ctx, 33, 17, 12, 4, '#ddae52');
      this.px(ctx, 48, 17, 10, 4, '#f4a261');
      this.props['seafood_grill'] = c;
    }

    // 60. Tropical Coconut & Juice Bar (64x46)
    {
      const { c, ctx } = this.makeCanvas(64, 46);
      this.px(ctx, 4, 40, 56, 5, 'rgba(0,0,0,0.22)');
      box(ctx, 4, 14, 56, 28, '#a36b43', '#261812');
      this.px(ctx, 8, 16, 48, 9, '#cfa77e');
      box(ctx, 12, 8, 10, 10, '#40a347', '#1b471e');
      box(ctx, 26, 8, 10, 10, '#52b788', '#1b471e');
      box(ctx, 42, 6, 10, 12, '#ddae52', '#4a3512');
      this.props['coconut_bar'] = c;
    }

    // 61. Traditional Batik Wall Tapestry Banner (32x48)
    {
      const { c, ctx } = this.makeCanvas(32, 48);
      this.px(ctx, 4, 6, 24, 3, '#5c3820');
      box(ctx, 6, 9, 20, 34, '#7d2f24', '#26110e');
      this.px(ctx, 9, 13, 14, 26, '#d99a4a');
      this.px(ctx, 12, 17, 8, 18, '#542018');
      this.px(ctx, 14, 21, 4, 10, '#ddae52');
      this.props['batik_banner'] = c;
    }

    // 62. Long Community / Meeting Table (96x48)
    {
      const { c, ctx } = this.makeCanvas(96, 48);
      this.px(ctx, 4, 42, 88, 5, 'rgba(0,0,0,0.22)');
      box(ctx, 4, 8, 88, 34, '#784828', '#21140d');
      this.px(ctx, 8, 11, 80, 26, '#9e6238');
      this.px(ctx, 18, 16, 12, 10, '#f8fafc');
      this.px(ctx, 44, 15, 10, 10, '#38bdf8');
      this.px(ctx, 68, 16, 12, 10, '#f8fafc');
      this.props['meeting_table'] = c;
    }

    // 63. Stone Garden Lantern (32x44)
    {
      const { c, ctx } = this.makeCanvas(32, 44);
      this.px(ctx, 6, 38, 20, 5, 'rgba(0,0,0,0.24)');
      box(ctx, 10, 28, 12, 12, '#82878c', '#25282c');
      box(ctx, 12, 18, 8, 10, '#969ca1', '#25282c');
      box(ctx, 9, 8, 14, 11, '#ffdf78', '#2d2824');
      box(ctx, 5, 4, 22, 6, '#6e7378', '#25282c');
      this.props['stone_lantern'] = c;
    }

    // 64. Double King Master Bed (80x96) for Private House
    {
      const { c, ctx } = this.makeCanvas(80, 96);
      this.px(ctx, 4, 88, 72, 6, 'rgba(0,0,0,0.22)');
      box(ctx, 4, 4, 72, 86, '#5c3c29', '#24181a');
      this.px(ctx, 6, 6, 68, 14, '#734b34');
      box(ctx, 8, 18, 64, 66, '#f2eee6', '#382a27');
      box(ctx, 12, 20, 26, 15, '#ffffff', '#4a3d3b');
      box(ctx, 42, 20, 26, 15, '#ffffff', '#4a3d3b');
      box(ctx, 7, 38, 66, 48, '#2b6cb0', '#182b47');
      this.px(ctx, 9, 40, 62, 6, '#63b3ed');
      this.px(ctx, 9, 54, 62, 24, '#3182ce');
      box(ctx, 4, 82, 9, 10, '#5c3c29', '#24181a');
      box(ctx, 67, 82, 9, 10, '#5c3c29', '#24181a');
      this.props['king_bed'] = c;
    }

    // 65. Modern Living Room Sofa & Table (72x44)
    {
      const { c, ctx } = this.makeCanvas(72, 44);
      this.px(ctx, 3, 38, 66, 5, 'rgba(0,0,0,0.22)');
      box(ctx, 4, 4, 64, 28, '#2b6b66', '#162b2a');
      box(ctx, 8, 6, 56, 10, '#3a8c85', '#1d4744');
      box(ctx, 8, 16, 26, 13, '#48a8a0', '#1d4744');
      box(ctx, 38, 16, 26, 13, '#48a8a0', '#1d4744');
      this.px(ctx, 11, 18, 7, 6, '#ddae52');
      this.px(ctx, 54, 18, 7, 6, '#ddae52');
      this.props['sofa_modern'] = c;
    }

    // 66. Modern Home Kitchen Counter + Induction Stove + Sink (128x54)
    {
      const { c, ctx } = this.makeCanvas(128, 54);
      this.px(ctx, 2, 48, 124, 5, 'rgba(0,0,0,0.22)');
      box(ctx, 2, 12, 124, 38, '#e2e8f0', '#232933');
      this.px(ctx, 4, 14, 120, 6, '#4a5568');
      box(ctx, 10, 10, 34, 12, '#1a202c', '#0d1017');
      this.px(ctx, 14, 13, 10, 6, '#f56565');
      this.px(ctx, 28, 13, 10, 6, '#4fd1c5');
      box(ctx, 54, 15, 28, 12, '#94a3b8', '#232933');
      this.px(ctx, 66, 7, 4, 9, '#f8fafc');
      box(ctx, 90, 6, 30, 18, '#2d3748', '#141923');
      this.px(ctx, 94, 9, 18, 11, '#81e6d9');
      this.props['kitchen_modern'] = c;
    }

    // 67. Miniature Architectural Cluster Model Table (72x56)
    {
      const { c, ctx } = this.makeCanvas(72, 56);
      this.px(ctx, 4, 50, 64, 5, 'rgba(0,0,0,0.22)');
      box(ctx, 4, 20, 64, 32, '#f8fafc', '#26303d');
      this.px(ctx, 8, 22, 56, 12, '#68d391');
      box(ctx, 14, 8, 18, 16, '#fefcbf', '#2d3748');
      this.px(ctx, 12, 4, 22, 6, '#c53030');
      box(ctx, 40, 6, 20, 18, '#e2e8f0', '#2d3748');
      this.px(ctx, 38, 2, 24, 6, '#2b6cb0');
      this.props['model_house_display'] = c;
    }

    // 68. Surfboard Rack (64x48)
    {
      const { c, ctx } = this.makeCanvas(64, 48);
      this.px(ctx, 4, 42, 56, 5, 'rgba(0,0,0,0.22)');
      box(ctx, 6, 32, 52, 12, '#a06c47', '#241816');
      box(ctx, 12, 4, 10, 32, '#4cc9f0', '#142d42');
      this.px(ctx, 14, 10, 6, 12, '#ffffff');
      box(ctx, 27, 2, 10, 34, '#ddae52', '#4a3512');
      this.px(ctx, 29, 12, 6, 10, '#f77f00');
      box(ctx, 42, 5, 10, 31, '#f72585', '#3d1029');
      this.props['surfboard_rack'] = c;
    }

    // 69. Mountain Tea Ceremony Low Table (64x48)
    {
      const { c, ctx } = this.makeCanvas(64, 48);
      this.px(ctx, 4, 42, 56, 5, 'rgba(0,0,0,0.2)');
      box(ctx, 6, 18, 52, 26, '#9c6644', '#2b1b12');
      this.px(ctx, 10, 21, 44, 16, '#b07d56');
      box(ctx, 24, 12, 16, 12, '#2d6a4f', '#132e22');
      box(ctx, 14, 18, 8, 8, '#f8f9fa', '#495057');
      box(ctx, 42, 18, 8, 8, '#f8f9fa', '#495057');
      this.props['tea_set_table'] = c;
    }

    // 70. Brass Astronomical Observatory Telescope (48x52)
    {
      const { c, ctx } = this.makeCanvas(48, 52);
      this.px(ctx, 10, 44, 28, 6, 'rgba(0,0,0,0.24)');
      this.px(ctx, 22, 24, 4, 22, '#495057');
      this.px(ctx, 14, 42, 20, 4, '#2b303d');
      box(ctx, 10, 8, 28, 12, '#e09f3e', '#2e200b');
      this.px(ctx, 34, 6, 8, 14, '#72d4ff');
      this.props['observatory_scope'] = c;
    }

    // 71. Traditional Village / Coastal Market Stall (80x52)
    {
      const { c, ctx } = this.makeCanvas(80, 52);
      this.px(ctx, 2, 46, 76, 5, 'rgba(0,0,0,0.22)');
      box(ctx, 4, 18, 72, 30, '#9c633b', '#261816');
      this.px(ctx, 8, 20, 64, 12, '#d4a373');
      box(ctx, 10, 12, 16, 12, '#e63946', '#2b1414');
      box(ctx, 32, 12, 16, 12, '#ddae52', '#4a3812');
      box(ctx, 54, 12, 16, 12, '#52b788', '#153b26');
      this.props['market_stall_village'] = c;
    }
    // 71. Clothing Hanging Rack (52x56)
    {
      const { c, ctx } = this.makeCanvas(52, 56);
      this.oval(ctx, 26, 50, 22, 4, 'rgba(42,28,22,0.2)', 2);
      // Metal frame
      this.px(ctx, 6, 8, 4, 42, '#5a6270');
      this.px(ctx, 42, 8, 4, 42, '#5a6270');
      box(ctx, 5, 8, 42, 4, '#9aa5b5', '#3b2a24');
      box(ctx, 6, 46, 40, 4, '#7d8896', '#3b2a24');
      // Soft muted hanging shirts & jackets
      const garments = ['#6f8ca6', '#9e8878', '#c9a690', '#698270', '#8b7796'];
      for (let i = 0; i < 5; i++) {
        const gx = 10 + i * 7;
        box(ctx, gx, 14, 6, 22, garments[i], '#3b2a24');
        this.px(ctx, gx + 1, 15, 2, 16, 'rgba(255,255,255,0.22)');
      }
      this.props['clothing_rack'] = c;
    }

    // 72. Cream Linen Boutique Mannequin (32x56)
    {
      const { c, ctx } = this.makeCanvas(32, 56);
      this.oval(ctx, 16, 50, 9, 3, 'rgba(42,28,22,0.2)', 2);
      this.px(ctx, 15, 36, 2, 14, '#7a5236');
      box(ctx, 10, 48, 12, 4, '#8f6244', '#3b2a24');
      box(ctx, 10, 14, 12, 22, '#e8dcc8', '#3b2a24');
      this.px(ctx, 12, 16, 4, 16, '#f5ede0');
      this.px(ctx, 10, 24, 12, 2, '#b08f6e');
      box(ctx, 13, 6, 6, 7, '#d9cbb5', '#3b2a24');
      this.props['mannequin'] = c;
    }

    // 73. Standing Oak-Framed Mirror (36x64)
    {
      const { c, ctx } = this.makeCanvas(36, 64);
      this.oval(ctx, 18, 58, 14, 4, 'rgba(42,28,22,0.2)', 2);
      box(ctx, 6, 4, 24, 54, '#a67651', '#3b2a24');
      box(ctx, 10, 8, 16, 44, '#cfe3eb', '#594235');
      this.px(ctx, 12, 12, 12, 4, '#f2fafd');
      this.px(ctx, 12, 24, 8, 3, 'rgba(255,255,255,0.65)');
      this.px(ctx, 12, 34, 10, 2, 'rgba(255,255,255,0.45)');
      this.props['standing_mirror'] = c;
    }

    // 74. Boutique Accessory Display Table (64x44)
    {
      const { c, ctx } = this.makeCanvas(64, 44);
      this.oval(ctx, 32, 38, 28, 4, 'rgba(42,28,22,0.2)', 2);
      box(ctx, 8, 24, 6, 14, '#7d5438', '#3b2a24');
      box(ctx, 50, 24, 6, 14, '#7d5438', '#3b2a24');
      box(ctx, 4, 12, 56, 16, '#b07e56', '#3b2a24');
      this.px(ctx, 6, 14, 52, 4, '#cf9e76');
      // Folded bags, hats, jewelry displays
      box(ctx, 10, 6, 12, 10, '#cf8e82', '#3b2a24');
      box(ctx, 26, 8, 12, 8, '#738ca6', '#3b2a24');
      box(ctx, 42, 6, 12, 10, '#e0c796', '#3b2a24');
      this.props['accessory_table'] = c;
    }

    // 75. Warm Glowing Floor Lamp (24x56)
    {
      const { c, ctx } = this.makeCanvas(24, 56);
      this.oval(ctx, 12, 50, 8, 3, 'rgba(42,28,22,0.2)', 2);
      box(ctx, 7, 46, 10, 4, '#8f6244', '#3b2a24');
      this.px(ctx, 11, 18, 2, 28, '#8f6244');
      box(ctx, 4, 4, 16, 15, '#f2d9a0', '#3b2a24');
      this.px(ctx, 6, 6, 12, 9, '#fff2c9');
      this.props['floor_lamp_warm'] = c;
    }

    // 76. Folded Clothes Wooden Shelf (48x58)
    {
      const { c, ctx } = this.makeCanvas(48, 58);
      this.oval(ctx, 24, 53, 21, 4, 'rgba(42,28,22,0.22)', 2);
      box(ctx, 4, 4, 40, 50, '#966642', '#3b2a24');
      this.px(ctx, 8, 8, 32, 42, '#5e3d28');
      const stacks = [
        ['#d9a594', '#708aa1', '#a6b59a'],
        ['#e6d6bc', '#8f7b96', '#cf896b'],
        ['#6d8296', '#c9b595', '#7ea18a']
      ];
      for (let row = 0; row < 3; row++) {
        const sy = 10 + row * 14;
        this.px(ctx, 8, sy + 11, 32, 2, '#966642');
        for (let col = 0; col < 3; col++) {
          box(ctx, 9 + col * 10, sy + 3, 9, 8, stacks[row][col], '#3b2a24');
          this.px(ctx, 10 + col * 10, sy + 4, 7, 2, 'rgba(255,255,255,0.25)');
        }
      }
      this.props['folded_shelf'] = c;
    }

    // 77. Velvety Queue Stanchion Post (20x36)
    {
      const { c, ctx } = this.makeCanvas(20, 36);
      this.oval(ctx, 10, 31, 7, 3, 'rgba(42,28,22,0.2)', 2);
      box(ctx, 6, 28, 8, 4, '#b88f4c', '#3b2a24');
      box(ctx, 8, 10, 4, 18, '#d4af66', '#3b2a24');
      box(ctx, 7, 6, 6, 5, '#e8cb88', '#3b2a24');
      this.props['stanchion_post'] = c;
    }

    // 78. Customer Care Desk Monitor + Brochure Stand (64x48)
    {
      const { c, ctx } = this.makeCanvas(64, 48);
      this.oval(ctx, 32, 43, 28, 4, 'rgba(42,28,22,0.22)', 2);
      box(ctx, 2, 16, 60, 28, '#a67651', '#3b2a24');
      this.px(ctx, 4, 18, 56, 4, '#cf9e76');
      // PC Monitor
      box(ctx, 10, 4, 18, 14, '#363f4d', '#3b2a24');
      this.px(ctx, 12, 6, 14, 10, '#8ad0f0');
      // Brochures + tiny desk plant
      box(ctx, 34, 8, 12, 10, '#f2e8da', '#3b2a24');
      this.px(ctx, 36, 10, 8, 2, '#d97a5b');
      box(ctx, 50, 10, 8, 8, '#b06d4a', '#3b2a24');
      this.px(ctx, 49, 5, 10, 6, '#5d965d');
      this.props['care_desk'] = c;
    }
  }

  private buildBuildings() {
    const OUT = '#3b2a25';

    const box = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      fill: string,
      outline = OUT
    ) => {
      const rx = Math.round(x);
      const ry = Math.round(y);
      const rw = Math.round(w);
      const rh = Math.round(h);
      this.px(ctx, rx, ry, rw, rh, outline);
      this.px(ctx, rx + 2, ry + 2, Math.max(0, rw - 4), Math.max(0, rh - 4), fill);
      if (rw >= 16 && rh >= 12) {
        this.px(ctx, rx + 2, ry + 2, rw - 4, 2, 'rgba(255,248,232,0.18)');
        this.px(ctx, rx + 2, ry + rh - 4, rw - 4, 2, 'rgba(58,40,34,0.14)');
      }
    };

    const plasterTexture = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      toneA = 'rgba(58,40,34,0.06)',
      toneB = 'rgba(255,248,230,0.09)',
      seed = 1
    ) => {
      let s = (seed * 9301 + 49297) % 233280;
      const rnd = () => {
        s = (s * 9301 + 49297) % 233280;
        return s / 233280;
      };
      // Subtle plaster speckle & stucco patches
      const count = Math.min(260, Math.floor((w * h) / 420));
      for (let i = 0; i < count; i++) {
        const px = Math.floor(x + rnd() * Math.max(4, w - 8));
        const py = Math.floor(y + rnd() * Math.max(4, h - 8));
        const pw = rnd() > 0.72 ? 8 : 4;
        const ph = 4;
        this.px(ctx, px, py, pw, ph, rnd() > 0.48 ? toneA : toneB);
      }
      // Subtle architectural corner pilasters / ambient vertical shading
      this.px(ctx, x, y, 8, h, 'rgba(58,40,34,0.08)');
      this.px(ctx, x + w - 8, y, 8, h, 'rgba(58,40,34,0.11)');
      this.px(ctx, x + 8, y, 2, h, 'rgba(255,248,230,0.12)');
    };

    const brickTexture = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      baseA: string,
      baseB: string,
      mortar = 'rgba(58,40,34,0.22)'
    ) => {
      const bw = 20;
      const bh = 10;
      for (let row = 0; row * bh < h - 4; row++) {
        const py = y + row * bh;
        this.px(ctx, x, py, w, 2, mortar);
        const offset = (row % 2) * (bw / 2);
        for (let bx = x - offset; bx < x + w; bx += bw) {
          const sx = Math.max(x, bx);
          const sw = Math.min(x + w, bx + bw) - sx;
          if (sw > 4) {
            this.px(ctx, sx + 1, py + 2, sw - 2, bh - 2, (row + Math.floor(bx / bw)) % 3 === 0 ? baseB : baseA);
            this.px(ctx, sx + 1, py + 2, sw - 2, 2, 'rgba(255,248,230,0.10)');
            this.px(ctx, sx, py + 2, 2, bh - 2, mortar);
          }
        }
      }
    };

    const woodSiding = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      lightLine = 'rgba(255,235,205,0.11)',
      seamLine = 'rgba(58,40,34,0.24)'
    ) => {
      for (let wy = y + 10; wy < y + h - 4; wy += 16) {
        this.px(ctx, x, wy, w, 2, seamLine);
        this.px(ctx, x, wy + 2, w, 2, lightLine);
        // Subtle plank end joints
        const jx = x + 36 + (((wy - y) * 37) % Math.max(40, w - 72));
        this.px(ctx, jx, wy - 14, 2, 14, 'rgba(58,40,34,0.18)');
      }
    };

    const stonePlinth = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h = 22) => {
      this.px(ctx, x, y - 4, w, 4, '#a6988d');
      this.px(ctx, x, y - 2, w, 2, '#d4c8be');
      this.px(ctx, x, y, w, h, '#7d7068');
      for (let sx = x + 4; sx < x + w - 8; sx += 26) {
        this.px(ctx, sx, y + 2, 22, h - 6, sx % 52 === 0 ? '#8c7f76' : '#73665f');
        this.px(ctx, sx + 2, y + 2, 18, 2, 'rgba(255,248,232,0.16)');
        this.px(ctx, sx, y, 2, h, '#594c46');
      }
      // Delicate tiny moss flecks along foundation edge
      for (let mx = x + 14; mx < x + w - 20; mx += 64) {
        this.px(ctx, mx, y + h - 6, 8, 4, 'rgba(92,145,80,0.45)');
        this.px(ctx, mx + 4, y + h - 8, 4, 2, 'rgba(123,176,104,0.4)');
      }
      this.px(ctx, x, y + h - 2, w, 2, OUT);
    };

    const slopedRoof = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      mainCol: string,
      litCol: string,
      darkCol: string,
      outline = OUT
    ) => {
      // Soft multi-layer overhanging eaves shadow onto upper facade
      this.px(ctx, x + 6, y + h, w - 12, 16, 'rgba(58,40,34,0.22)');
      this.px(ctx, x + 4, y + h, w - 8, 7, 'rgba(58,40,34,0.26)');

      const insetMax = Math.min(30, Math.floor(w * 0.085));
      for (let ry = 0; ry < h; ry += 4) {
        const inset = Math.round(((h - ry) / h) * insetMax);
        const rx = x + inset;
        const rw = w - inset * 2;
        this.px(ctx, rx - 2, y + ry, rw + 4, 4, outline);
        const shade = ry < 14 ? litCol : ry > h - 18 ? darkCol : mainCol;
        this.px(ctx, rx, y + ry, rw, 4, shade);
      }
      // Staggered curved pixel shingle tile courses
      const tileW = 24;
      const tileH = 14;
      let rowIdx = 0;
      for (let ry = y + 14; ry < y + h - 6; ry += tileH) {
        const frac = (ry - y) / Math.max(1, h);
        const rowInset = Math.round((1 - frac) * insetMax) + 4;
        const offset = (rowIdx % 2) * (tileW / 2);
        for (let tx = x + rowInset - offset; tx < x + w - rowInset; tx += tileW) {
          const sx = Math.max(x + rowInset, tx);
          const ex = Math.min(x + w - rowInset, tx + tileW - 2);
          const sw = ex - sx;
          if (sw < 6) continue;
          // Top sunlit ridge lip of each tile
          this.px(ctx, sx, ry, sw, 2, 'rgba(255,246,226,0.16)');
          // Side groove
          this.px(ctx, sx, ry + 2, 2, tileH - 4, 'rgba(58,40,34,0.16)');
          // Rounded curved shadow bottom of each shingle
          this.px(ctx, sx + 1, ry + tileH - 4, sw - 2, 3, 'rgba(58,40,34,0.24)');
          if (sw >= 14) {
            this.px(ctx, sx + 3, ry + tileH - 2, sw - 6, 2, 'rgba(58,40,34,0.18)');
          }
        }
        rowIdx++;
      }
      // Subtle moss / weathering flecks on aged cozy roof tiles
      for (let mx = x + insetMax + 24; mx < x + w - insetMax - 24; mx += 116) {
        const my = y + 26 + ((mx * 13) % Math.max(18, h - 42));
        this.px(ctx, mx, my, 8, 4, 'rgba(92,140,78,0.22)');
      }
      // Scalloped eaves bottom drip edge
      for (let rx = x + 6; rx < x + w - 14; rx += 18) {
        this.px(ctx, rx, y + h - 4, 14, 5, darkCol);
        this.px(ctx, rx + 2, y + h + 1, 10, 3, darkCol);
        this.px(ctx, rx + 3, y + h - 4, 8, 2, mainCol);
      }
      // Rain gutter & subtle specular rim
      this.px(ctx, x + 2, y + h - 4, w - 4, 3, '#6e6560');
      this.px(ctx, x + 2, y + h - 2, w - 4, 2, outline);
      // Warm ridge cap beam + tiny decorative finials
      this.px(ctx, x + insetMax - 2, y, w - insetMax * 2 + 4, 9, outline);
      this.px(ctx, x + insetMax, y + 2, w - insetMax * 2, 5, litCol);
      this.px(ctx, x + insetMax, y + 2, w - insetMax * 2, 2, 'rgba(255,250,235,0.34)');
      box(ctx, x + insetMax - 4, y - 2, 10, 12, litCol, outline);
      box(ctx, x + w - insetMax - 6, y - 2, 10, 12, litCol, outline);
    };

    const wallSconce = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
      // Soft warm radial pool cast on wall plaster
      this.oval(ctx, x + 7, y + 14, 28, 26, 'rgba(255,222,135,0.26)', 4);
      this.oval(ctx, x + 7, y + 12, 16, 15, 'rgba(255,235,168,0.32)', 3);
      // Iron bracket + cozy glass lantern
      this.px(ctx, x + 5, y, 4, 6, OUT);
      box(ctx, x + 1, y + 4, 12, 16, '#4f423d', OUT);
      this.px(ctx, x + 3, y + 7, 8, 10, '#ffe89c');
      this.px(ctx, x + 4, y + 8, 4, 6, '#fff8db');
      this.px(ctx, x - 1, y + 2, 16, 3, OUT);
    };

    const planterBox = (ctx: CanvasRenderingContext2D, x: number, y: number, w = 52, h = 24, blossom = '#e89999') => {
      // Soft base shadow
      this.px(ctx, x + 2, y + h, w - 4, 4, 'rgba(58,40,34,0.22)');
      // Wooden or terracotta rimmed planter box
      box(ctx, x, y, w, h, '#8c5a3c', OUT);
      this.px(ctx, x + 2, y + 2, w - 4, 4, '#ab7450');
      this.px(ctx, x + 2, y + 10, w - 4, 2, '#694028');
      this.px(ctx, x + 4, y + 6, w - 8, 4, '#4a3022');
      // Layered multi-tone lush pixel foliage
      const step = Math.max(14, Math.floor(w / 3));
      for (let fx = x + 10; fx <= x + w - 10; fx += step) {
        this.oval(ctx, fx, y - 5, 11, 8, '#4e7f43', 2);
        this.oval(ctx, fx + 2, y - 8, 9, 7, '#649956', 2);
        this.oval(ctx, fx - 1, y - 10, 5, 4, '#83b574', 2);
      }
      if (w >= 34) {
        this.px(ctx, x + 10, y - 9, 6, 6, blossom);
        this.px(ctx, x + w - 16, y - 7, 5, 5, '#f5d27a');
      }
    };

    const hangingBasket = (ctx: CanvasRenderingContext2D, x: number, y: number, blossom = '#f2a6b3') => {
      this.px(ctx, x + 10, y, 2, 10, OUT);
      this.px(ctx, x + 4, y + 10, 14, 2, OUT);
      box(ctx, x + 2, y + 12, 18, 10, '#a86544', OUT);
      this.oval(ctx, x + 11, y + 11, 12, 6, '#538747', 2);
      this.oval(ctx, x + 9, y + 9, 7, 4, '#72ab64', 2);
      // Trailing ivy tendrils
      this.px(ctx, x + 4, y + 18, 4, 8, '#538747');
      this.px(ctx, x + 14, y + 17, 4, 10, '#629955');
      this.px(ctx, x + 7, y + 8, 5, 5, blossom);
      this.px(ctx, x + 13, y + 10, 4, 4, '#ffe194');
    };

    const glassWindow = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      litCol: string,
      frameCol = '#614637',
      withBox = false
    ) => {
      // Soft ambient shadow cast right below sill
      this.px(ctx, x + 2, y + h + 2, w - 2, 6, 'rgba(58,40,34,0.20)');
      // Deep outer molded frame
      box(ctx, x, y, w, h, frameCol, OUT);
      this.px(ctx, x + 4, y + 4, w - 8, h - 8, '#4a352a');
      // Layered interior ambient depth
      this.px(ctx, x + 6, y + 6, w - 12, h - 12, '#69503d');
      this.px(ctx, x + 6, y + 6, w - 12, Math.floor((h - 12) * 0.78), litCol);
      // Soft interior side curtain drapes
      if (w >= 54) {
        const cw = Math.max(8, Math.floor(w * 0.14));
        this.px(ctx, x + 6, y + 6, cw, h - 14, 'rgba(247,236,216,0.52)');
        this.px(ctx, x + w - 6 - cw, y + 6, cw, h - 14, 'rgba(247,236,216,0.52)');
        this.px(ctx, x + 6 + cw - 2, y + 6, 2, h - 14, 'rgba(58,40,34,0.16)');
        this.px(ctx, x + w - 6 - cw, y + 6, 2, h - 14, 'rgba(58,40,34,0.16)');
      }
      // Subtle interior warm pendant lamp cone + shelf silhouette
      this.px(ctx, x + Math.floor(w / 2) - 1, y + 6, 2, 10, 'rgba(58,40,34,0.45)');
      this.oval(ctx, x + Math.floor(w / 2), y + 18, Math.max(10, Math.floor(w * 0.3)), Math.max(8, Math.floor(h * 0.25)), 'rgba(255,246,204,0.44)', 2);
      this.px(ctx, x + Math.floor(w * 0.26), y + h - 22, Math.floor(w * 0.48), 3, 'rgba(58,40,34,0.22)');
      // Crisp diagonal glass specular reflections
      this.px(ctx, x + 10, y + 8, Math.max(8, Math.floor((w - 20) * 0.26)), 4, 'rgba(255,255,255,0.52)');
      this.px(ctx, x + 8, y + 14, Math.max(6, Math.floor((w - 20) * 0.14)), 4, 'rgba(255,255,255,0.34)');
      // Crisp lower sill bounce shadow inside glass
      this.px(ctx, x + 6, y + h - 14, w - 12, 6, 'rgba(58,40,34,0.24)');
      // Multi-pane wood mullions
      this.px(ctx, x + Math.floor(w / 2) - 2, y + 6, 4, h - 12, frameCol);
      if (h >= 66) {
        this.px(ctx, x + 6, y + Math.floor(h * 0.56), w - 12, 3, frameCol);
      }
      // Projecting wooden sill ledge with top highlight
      box(ctx, x - 4, y + h - 4, w + 8, 8, '#8a6046', OUT);
      this.px(ctx, x - 2, y + h - 2, w + 4, 2, '#b08262');
      if (withBox && w >= 68) {
        planterBox(ctx, x + 4, y + h + 2, w - 8, 18, '#e89ba8');
      }
    };

    const acCondenser = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
      this.px(ctx, x + 2, y + 20, 26, 4, 'rgba(58,40,34,0.20)');
      box(ctx, x, y, 28, 20, '#dfd8ce', OUT);
      this.px(ctx, x + 2, y + 2, 24, 3, '#f5f0e8');
      this.oval(ctx, x + 10, y + 11, 6, 6, '#505b6b', 2);
      this.px(ctx, x + 9, y + 8, 2, 6, '#8492a6');
      this.px(ctx, x + 7, y + 10, 6, 2, '#8492a6');
      for (let ly = y + 5; ly <= y + 15; ly += 4) {
        this.px(ctx, x + 19, ly, 6, 2, '#7d756d');
      }
    };

    const awning = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, colA: string, colB: string) => {
      // Soft cloth shadow cast below awning onto storefront glass/wall
      this.px(ctx, x + 4, y + h + 3, w - 8, 10, 'rgba(58,40,34,0.24)');
      this.px(ctx, x + 2, y + h + 2, w - 4, 5, 'rgba(58,40,34,0.28)');
      box(ctx, x, y, w, h, colA, OUT);
      // Striped fabric with soft vertical crease shading & rounded scalloped valance
      const stripeW = 14;
      for (let sx = x + 2; sx < x + w - 4; sx += stripeW) {
        const sw = Math.min(stripeW, x + w - 2 - sx);
        const isB = Math.floor((sx - x) / stripeW) % 2 === 1;
        const sc = isB ? colB : colA;
        this.px(ctx, sx, y + 2, sw, h - 4, sc);
        // Fabric curve highlight & shadow crease
        this.px(ctx, sx, y + 2, sw, 4, 'rgba(255,250,238,0.22)');
        this.px(ctx, sx, y + h - 7, sw, 3, 'rgba(58,40,34,0.16)');
        this.px(ctx, sx + sw - 1, y + 2, 1, h - 4, 'rgba(58,40,34,0.14)');
        // Scalloped rounded bottom valance flap
        if (sw >= 8) {
          this.px(ctx, sx, y + h - 2, sw, 5, OUT);
          this.px(ctx, sx + 1, y + h - 2, sw - 2, 4, sc);
          this.px(ctx, sx + 2, y + h + 2, Math.max(2, sw - 4), 2, sc);
          this.px(ctx, sx + 2, y + h + 4, Math.max(2, sw - 4), 2, OUT);
        }
      }
      // Iron side brackets
      this.px(ctx, x - 2, y + h - 2, 4, 10, OUT);
      this.px(ctx, x + w - 2, y + h - 2, 4, 10, OUT);
    };

    const signPlaque = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      bgCol: string,
      borderCol = OUT,
      innerTrim = 'rgba(255,244,210,0.45)'
    ) => {
      // Cast drop shadow behind signboard
      this.px(ctx, x + 3, y + 4, w, h, 'rgba(58,40,34,0.26)');
      box(ctx, x, y, w, h, bgCol, borderCol);
      this.px(ctx, x + 5, y + 5, w - 10, 2, innerTrim);
      this.px(ctx, x + 5, y + h - 7, w - 10, 2, innerTrim);
      // Tiny corner brass rivets
      for (const [rx, ry] of [[x + 6, y + 6], [x + w - 9, y + 6], [x + 6, y + h - 9], [x + w - 9, y + h - 9]]) {
        this.px(ctx, rx, ry, 3, 3, '#e0b86b');
      }
    };

    const doorUnit = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      w: number,
      h: number,
      woodCol = '#8a5838',
      frameCol = '#5c3f30',
      glassCol = '#f2d49b'
    ) => {
      // Recessed threshold & soft lintel cap
      box(ctx, x - 6, y - 8, w + 12, 10, frameCol, OUT);
      box(ctx, x, y, w, h, frameCol, OUT);
      const innerW = w - 12;
      const innerH = h - 10;
      const ix = x + 6;
      const iy = y + 6;
      // Upper transom pane
      const transH = Math.min(26, Math.floor(innerH * 0.2));
      this.px(ctx, ix, iy, innerW, transH, glassCol);
      this.px(ctx, ix + 4, iy + 3, Math.floor(innerW * 0.35), 4, 'rgba(255,255,255,0.45)');
      this.px(ctx, ix, iy + transH, innerW, 4, frameCol);
      // Twin door leaves or single panel
      const dy = iy + transH + 4;
      const dh = innerH - transH - 4;
      if (w >= 72) {
        const lw = Math.floor((innerW - 4) / 2);
        this.px(ctx, ix, dy, lw, dh, woodCol);
        this.px(ctx, ix + lw + 4, dy, lw, dh, woodCol);
        this.px(ctx, ix + 4, dy + 6, lw - 8, Math.floor(dh * 0.45), glassCol);
        this.px(ctx, ix + lw + 8, dy + 6, lw - 8, Math.floor(dh * 0.45), glassCol);
        this.px(ctx, ix + lw - 4, dy + Math.floor(dh * 0.56), 3, 12, '#e8bf68');
        this.px(ctx, ix + lw + 5, dy + Math.floor(dh * 0.56), 3, 12, '#e8bf68');
      } else {
        this.px(ctx, ix, dy, innerW, dh, woodCol);
        this.px(ctx, ix + 6, dy + 8, innerW - 12, Math.floor(dh * 0.42), glassCol);
        this.px(ctx, ix + innerW - 10, dy + Math.floor(dh * 0.58), 4, 10, '#e8bf68');
      }
      // Woven doormat directly at threshold
      box(ctx, x + 6, y + h - 4, w - 12, 12, '#a87d56', OUT);
      this.px(ctx, x + 10, y + h - 1, w - 20, 4, '#c4986d');
    };

    const menuBoard = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
      box(ctx, x, y, 28, 36, '#7a4e32', OUT);
      this.px(ctx, x + 4, y + 4, 20, 26, '#383230');
      this.px(ctx, x + 7, y + 8, 14, 2, '#f2e8d5');
      this.px(ctx, x + 7, y + 13, 10, 2, '#e8c26d');
      this.px(ctx, x + 7, y + 18, 12, 2, '#f2e8d5');
      this.px(ctx, x + 7, y + 23, 8, 2, '#87b880');
    };

    // 1. KOS MAWAR INDAH (10x8 tiles = 320x256 logical -> 640x512 HD sprite)
    {
      const W = 640;
      const H = 512;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 108, W - 36, H - 118, '#ead9c1', '#21191e');
      this.speckle(ctx, 22, 112, W - 44, H - 140, '#dfd0b8', 3, 4, 4);
      slopedRoof(ctx, 6, 8, W - 12, 108, '#5a5266', '#7b718a', '#3d3747');
      // Rooftop AC + Flower boxes + Upper doors
      acCondenser(ctx, 574, 150);
      for (const ux of [52, 248]) {
        box(ctx, ux, 134, 62, 94, '#a06c47', '#261814');
        this.px(ctx, ux + 8, 144, 46, 34, '#6b4226');
        this.px(ctx, ux + 48, 184, 6, 10, '#ddae52');
        box(ctx, ux + 70, 146, 14, 18, '#ffda79', '#2b1b16');
      }
      glassWindow(ctx, 434, 144, 126, 72, '#ffd875', '#473026');
      // Hanging white signboard "KOS Mawar Indah"
      box(ctx, 118, 198, 256, 62, '#f7f1e8', '#332524');
      this.px(ctx, 124, 204, 244, 50, '#fcf8f2');
      this.oval(ctx, 152, 229, 12, 12, '#d95d5d', 2);
      ctx.fillStyle = '#332524';
      ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KOS', 256, 226);
      ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Mawar Indah', 256, 248);

      // Balcony ledge + iron railing
      box(ctx, 10, 286, W - 20, 18, '#9e928b', '#261e21');
      this.px(ctx, 16, 258, W - 32, 6, '#3b2d2a');
      for (let bx = 24; bx < W - 24; bx += 20) {
        this.px(ctx, bx, 264, 5, 24, '#3b2d2a');
      }
      awning(ctx, 36, 326, 196, 34, '#365891', '#547dc2');
      box(ctx, 290, 342, 64, 154, '#5c4b46', '#21191d');
      box(ctx, 300, 354, 44, 136, '#7d5034', '#241816');
      this.px(ctx, 334, 420, 6, 10, '#ddae52');
      glassWindow(ctx, 434, 348, 136, 78, '#ffe082', '#422c24');
      // Flower boxes beneath lower window + stone plinth
      box(ctx, 438, 426, 128, 22, '#7a4b2c', '#241612');
      this.px(ctx, 444, 414, 116, 14, '#468f42');
      this.px(ctx, 456, 416, 8, 8, '#ff758f');
      this.px(ctx, 496, 415, 8, 8, '#ddae52');
      this.px(ctx, 536, 417, 8, 8, '#ff758f');
      this.px(ctx, 18, H - 28, W - 36, 20, '#857871');
      this.buildings['kos'] = c;
    }

    // 2. COFFEE TIME / KAFE SENJA (10x7 tiles -> 640x448 HD sprite, matching GIF reference)
    {
      const W = 640;
      const H = 448;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 16, 98, W - 32, H - 106, '#7a523c', '#3b2a25');
      for (let wy = 114; wy < H - 18; wy += 20) {
        this.px(ctx, 20, wy, W - 40, 2, 'rgba(58,40,34,0.22)');
      }
      slopedRoof(ctx, 6, 8, W - 12, 96, '#5c4942', '#7a645a', '#40322d');
      // Cozy wooden fascia signboard with glowing coffee icon
      box(ctx, 64, 68, W - 128, 78, '#5a3b2c', '#3b2a25');
      this.px(ctx, 72, 76, W - 144, 62, '#6d4735');
      // Pixel coffee cup icon
      this.px(ctx, 104, 102, 30, 22, '#f7e6c4');
      this.px(ctx, 134, 106, 6, 12, '#f7e6c4');
      this.px(ctx, 110, 91, 4, 8, '#ffe7b3');
      this.px(ctx, 122, 88, 4, 11, '#ffe7b3');
      ctx.fillStyle = '#ffebc2';
      ctx.font = 'italic 800 28px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Coffee Time', W / 2 + 12, 118);

      // Striped warm terracotta-cream scalloped awning
      awning(ctx, 26, 152, W - 52, 26, '#9c5238', '#f5e8d3');
      // Huge warm glowing transparent shopfront windows revealing cozy cafe interior
      box(ctx, 32, 184, W - 64, 212, '#4a3228', '#3b2a25');
      this.px(ctx, 44, 194, W - 88, 192, '#5c4334');
      this.px(ctx, 44, 294, W - 88, 92, '#d1b088');
      this.px(ctx, 44, 194, W - 88, 98, '#ead0ab');
      // Glowing warm pendant lamps + round cafe tables inside
      for (const lx of [126, 232, 408, 514]) {
        this.px(ctx, lx, 194, 3, 24, '#3b2a25');
        this.px(ctx, lx - 9, 218, 22, 12, '#ffeb9e');
        this.oval(ctx, lx + 2, 250, 46, 36, 'rgba(255, 222, 138, 0.36)', 4);
      }
      for (const tx of [100, 444]) {
        this.oval(ctx, tx + 44, 344, 42, 16, '#8c5a3c', 3);
        this.px(ctx, tx + 40, 356, 8, 24, '#593725');
        this.px(ctx, tx - 4, 336, 18, 28, '#6e452e');
        this.px(ctx, tx + 74, 336, 18, 28, '#6e452e');
      }
      // Subtle diagonal glass reflections
      this.px(ctx, 64, 204, 14, 142, 'rgba(255,255,255,0.16)');
      this.px(ctx, 464, 204, 12, 142, 'rgba(255,255,255,0.16)');
      // Window mullions
      this.px(ctx, 212, 192, 10, 196, '#4a3228');
      this.px(ctx, 418, 192, 10, 196, '#4a3228');
      // Central glass wood double door
      box(ctx, 284, 236, 72, 178, '#4a3228', '#3b2a25');
      this.px(ctx, 294, 246, 24, 158, '#f0d5a3');
      this.px(ctx, 322, 246, 24, 158, '#f0d5a3');
      this.px(ctx, 316, 318, 4, 16, '#ddae52');
      this.px(ctx, 324, 318, 4, 16, '#ddae52');
      // Wooden window planter boxes flanking the doorway
      for (const px of [44, 150, 428, 520]) {
        box(ctx, px, 386, 78, 30, '#855336', '#3b2a25');
        this.oval(ctx, px + 22, 380, 18, 10, '#5a944d', 2);
        this.oval(ctx, px + 42, 377, 20, 12, '#6ba65c', 2);
        this.oval(ctx, px + 60, 381, 16, 9, '#4c8040', 2);
      }
      // Doormat
      box(ctx, 292, 412, 56, 16, '#b07b4f', OUT);
      this.px(ctx, 298, 416, 44, 6, '#cf9d6f');
      // Attached wall sconces, hanging baskets & tiny menu board
      wallSconce(ctx, 40, 198);
      wallSconce(ctx, W - 56, 198);
      hangingBasket(ctx, 248, 178, '#f0a692');
      hangingBasket(ctx, 372, 178, '#e89ba8');
      menuBoard(ctx, 244, 374);
      this.buildings['cafe'] = c;
    }

    // 3. MINIMART 24H (9x7 tiles -> 576x448 HD sprite)
    {
      const W = 576;
      const H = 448;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 108, W - 36, H - 118, '#dcd4c9', '#20222b');
      slopedRoof(ctx, 10, 10, W - 20, 110, '#505866', '#6c7687', '#383e4a');
      box(ctx, 444, 16, 44, 52, '#d8dfe8', '#252933');
      acCondenser(ctx, 40, 62);
      acCondenser(ctx, 80, 62);
      signPlaque(ctx, 10, 124, W - 20, 76, '#26538d', OUT, '#e0b86b');
      this.px(ctx, 14, 128, W - 28, 8, '#c2463d');
      this.px(ctx, 14, 182, W - 28, 10, '#e8bc5c');
      ctx.fillStyle = '#fcf6e8';
      ctx.font = '800 30px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MiniMart 24H', W / 2, 170);
      awning(ctx, 20, 198, W - 40, 20, '#2a5c99', '#f7efe1');
      box(ctx, 26, 218, W - 52, 200, '#3a4654', OUT);
      this.px(ctx, 34, 226, W - 68, 182, '#f5e6c4');
      const shelfCols = ['#d45750', '#e8be63', '#3b8c80', '#5897bd', '#de9654'];
      for (let sx = 48; sx < W - 76; sx += 58) {
        box(ctx, sx, 250, 44, 104, '#5a6e85', OUT);
        for (let r = 0; r < 4; r++) {
          this.px(ctx, sx + 6, 258 + r * 22, 14, 13, shelfCols[(sx + r) % 5]);
          this.px(ctx, sx + 24, 258 + r * 22, 14, 13, shelfCols[(sx + r + 2) % 5]);
        }
      }
      doorUnit(ctx, W / 2 - 46, 256, 92, 162, '#5a738e', '#3a4654', '#b8e3f5');
      this.buildings['mart'] = c;
    }

    // 4. WARUNG NASI MBAK YANTI (9x7 tiles -> 576x448 HD sprite)
    {
      const W = 576;
      const H = 448;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 120, W - 36, H - 130, '#eadac3', '#291d19');
      this.speckle(ctx, 22, 124, W - 44, H - 140, '#dfd0b8', 5, 4, 4);
      slopedRoof(ctx, 6, 22, W - 12, 104, '#425e85', '#587aa8', '#2d4361');
      signPlaque(ctx, 52, 102, W - 104, 72, '#a84239', OUT, '#f5ebd6');
      box(ctx, 62, 110, W - 124, 56, '#f5ead6', '#692825');
      ctx.fillStyle = '#a3352f';
      ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Warung Nasi', W / 2, 136);
      ctx.fillStyle = '#52362a';
      ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('"Mbak Yanti"', W / 2, 158);
      awning(ctx, 30, 174, W - 60, 20, '#9e4538', '#f5e8d2');

      box(ctx, 36, 198, W - 72, 174, '#4a3228', OUT);
      this.px(ctx, 44, 206, W - 88, 112, '#f5d9a4');
      box(ctx, 56, 264, 280, 56, '#bfe6fc', '#3a4f5e');
      const laukCols = ['#d97736', '#e09f3e', '#52b788', '#d6524b', '#e8a261'];
      for (let lx = 66; lx < 316; lx += 52) {
        this.px(ctx, lx, 276, 40, 26, laukCols[(lx / 52) % 5]);
      }
      box(ctx, 44, 322, W - 88, 50, '#a06c47', OUT);
      for (const sx of [96, 186, 320, 410]) {
        box(ctx, sx, 384, 36, 26, '#7a4b2c', OUT);
        this.px(ctx, sx + 4, 388, 28, 8, '#ab7249');
      }
      this.buildings['warung'] = c;
    }

    // 5. LAUNDRY KILAT (8x7 -> 512x448)
    {
      const W = 512;
      const H = 448;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 16, 108, W - 32, H - 118, '#e3f2f5', '#21313a');
      slopedRoof(ctx, 8, 12, W - 16, 98, '#388ca3', '#4ea7bf', '#25677a');
      acCondenser(ctx, 456, 124);
      signPlaque(ctx, 64, 120, W - 128, 52, '#2d778c', OUT, '#e3f2f5');
      ctx.fillStyle = '#fcf6eb';
      ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('LAUNDRY KILAT', W / 2, 154);
      awning(ctx, 32, 176, W - 64, 22, '#2d778c', '#f5f0e8');
      box(ctx, 38, 202, W - 76, 186, '#384c59', OUT);
      this.px(ctx, 46, 210, W - 92, 170, '#ccebf2');
      for (const wx of [76, 206, 336]) {
        box(ctx, wx, 258, 84, 104, '#f2ede6', '#4a5a66');
        this.oval(ctx, wx + 42, 314, 24, 24, '#5fa8c9', 2);
        this.oval(ctx, wx + 38, 308, 10, 8, '#c5eaf7', 2);
        this.px(ctx, wx + 12, 266, 24, 6, '#7a8a96');
      }
      this.buildings['laundry'] = c;
    }

    // 6. APARTEMEN ASRI (15x7 -> 960x448)
    {
      const W = 960;
      const H = 448;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 16, 100, W - 32, H - 110, '#dcd5cb', '#262324');
      this.speckle(ctx, 22, 108, W - 44, H - 130, '#cfc7bc', 6, 4, 4);
      slopedRoof(ctx, 8, 12, W - 16, 94, '#505b6b', '#6d7a8f', '#38404d');
      acCondenser(ctx, 140, 210);
      acCondenser(ctx, 360, 210);
      acCondenser(ctx, 680, 210);
      for (let wx = 44; wx < W - 90; wx += 110) {
        glassWindow(ctx, wx, 134, 72, 74, '#f5d998', '#4c5766', true);
        glassWindow(ctx, wx, 246, 72, 74, '#b8deed', '#4c5766');
      }
      awning(ctx, W / 2 - 74, 260, 148, 24, '#3f5675', '#e8dfd3');
      doorUnit(ctx, W / 2 - 54, 286, 108, 136, '#4f6278', '#36414f', '#b8e0f0');
      this.buildings['apt'] = c;
    }

    // 7. MENARA NUSANTARA / TECHNOVA GLASS TOWER (13x10 -> 832x640)
    {
      const W = 832;
      const H = 640;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 14, 10, W - 28, 70, '#23364a', '#131d29');
      this.px(ctx, 22, 16, W - 44, 12, '#3a5875');
      this.px(ctx, 64, 4, 120, 14, '#526f8f');
      this.px(ctx, W - 184, 4, 120, 14, '#526f8f');
      box(ctx, 20, 76, W - 40, H - 84, '#43698c', '#182433');
      // Architectural glass sheen strips
      this.px(ctx, 30, 82, 24, H - 104, 'rgba(255,255,255,0.08)');
      this.px(ctx, W - 64, 82, 24, H - 104, 'rgba(10,16,28,0.16)');
      for (let wy = 104; wy < H - 130; wy += 64) {
        for (let wx = 48; wx < W - 80; wx += 74) {
          const lit = ((wx + wy) / 2) % 3 !== 0;
          box(ctx, wx, wy, 56, 46, lit ? '#ffd978' : '#73b3d9', '#1e2c3b');
          this.px(ctx, wx + 4, wy + 4, 48, 8, 'rgba(255,255,255,0.42)');
        }
      }
      box(ctx, W / 2 - 122, H - 122, 244, 112, '#364454', OUT);
      this.px(ctx, W / 2 - 110, H - 108, 220, 92, '#c5e8f7');
      this.px(ctx, W / 2 - 100, H - 102, 56, 10, 'rgba(255,255,255,0.42)');
      doorUnit(ctx, W / 2 - 50, H - 114, 100, 104, '#4e6782', '#364454', '#b8e6f7');
      awning(ctx, W / 2 - 138, H - 144, 276, 22, '#36506b', '#e8dfd1');
      this.px(ctx, W / 2 - 136, H - 148, 272, 6, '#e0b86b');
      this.buildings['office'] = c;
    }

    // 8. GRAND PLAZA MALL (14x10 -> 896x640)
    {
      const W = 896;
      const H = 640;
      const { c, ctx } = this.makeCanvas(W, H);
      slopedRoof(ctx, 10, 14, W - 20, 96, '#4b3b6b', '#6c5696', '#33274a');
      box(ctx, 18, 106, W - 36, H - 114, '#dcd8e6', '#252130');
      signPlaque(ctx, 180, 98, W - 360, 44, '#4c3d69', OUT, '#e6c98e');
      ctx.fillStyle = '#fae6be';
      ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GRAND PLAZA MALL', W / 2, 127);
      box(ctx, 76, 148, W - 152, 252, '#3a4259', OUT);
      this.px(ctx, 88, 160, W - 176, 228, '#bae0f2');
      this.px(ctx, 98, 170, W - 196, 36, 'rgba(255,255,255,0.34)');
      for (let mx = 160; mx < W - 140; mx += 110) {
        this.px(ctx, mx, 160, 6, 228, '#46546e');
      }
      box(ctx, 90, H - 160, 210, 130, '#443a54', OUT);
      this.px(ctx, 100, H - 150, 190, 110, '#f5d9a4');
      box(ctx, W - 300, H - 160, 210, 130, '#443a54', OUT);
      this.px(ctx, W - 290, H - 150, 190, 110, '#f5d9a4');
      awning(ctx, 86, H - 182, 218, 22, '#5e4b7d', '#f5ebd8');
      awning(ctx, W - 304, H - 182, 218, 22, '#5e4b7d', '#f5ebd8');
      awning(ctx, W / 2 - 110, H - 180, 220, 24, '#4c3d69', '#f2d99b');
      doorUnit(ctx, W / 2 - 90, H - 156, 180, 146, '#465066', '#333b4d', '#c5e8f7');
      this.buildings['mall'] = c;
    }

    // 9. VILLA & WARUNG KOPI KABUT (8x6 -> 512x384)
    {
      const W = 512;
      const H = 384;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 124, W - 36, H - 134, '#7a4d2c', '#241612');
      for (let wy = 144; wy < H - 20; wy += 24) {
        this.px(ctx, 22, wy, W - 44, 3, '#57331a');
      }
      slopedRoof(ctx, 8, 14, W - 16, 116, '#3f5748', '#567863', '#293b30');
      glassWindow(ctx, 56, 152, 110, 74, '#f5d48a', '#4a3226', true);
      glassWindow(ctx, W - 166, 152, 110, 74, '#f5d48a', '#4a3226', true);
      doorUnit(ctx, W / 2 - 44, H - 134, 88, 124, '#9c663e', '#4a3226', '#f2d9a2');
      signPlaque(ctx, W / 2 - 112, 106, 224, 42, '#f5ebd6', OUT, '#3f5748');
      ctx.fillStyle = '#3f5748';
      ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WARUNG KABUT', W / 2, 134);
      this.buildings['villa_cabin'] = c;
    }

    // 10. WARUNG SEAFOOD PESISIR (8x6 -> 512x384)
    {
      const W = 512;
      const H = 384;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 120, W - 36, H - 130, '#e6d8be', '#261c16');
      slopedRoof(ctx, 8, 18, W - 16, 108, '#c27a3e', '#db9253', '#8c5122');
      awning(ctx, 42, 142, W - 84, 20, '#1f6e8c', '#f7e9d2');
      box(ctx, 54, 162, W - 108, 132, '#345870', OUT);
      this.px(ctx, 62, 170, W - 124, 92, '#f5dcae');
      box(ctx, 62, 260, W - 124, 34, '#855534', OUT);
      signPlaque(ctx, W / 2 - 128, 100, 256, 42, '#2d6d85', OUT, '#f5e8d0');
      ctx.fillStyle = '#fcf6e8';
      ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SEAFOOD PESISIR', W / 2, 128);
      this.buildings['beach_warung'] = c;
    }

    // 11. KLINIK SEHAT TEBET (9x7 -> 576x448)
    {
      const W = 576;
      const H = 448;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 106, W - 36, H - 116, '#f4f8fb', '#1d2d3a');
      slopedRoof(ctx, 8, 14, W - 16, 96, '#2a8c82', '#3eb0a4', '#1b5e57');
      box(ctx, W / 2 - 28, 28, 56, 56, '#ffffff', '#18423e');
      this.px(ctx, W / 2 - 8, 38, 16, 36, '#e63946');
      this.px(ctx, W / 2 - 18, 48, 36, 16, '#e63946');
      signPlaque(ctx, 74, 120, W - 148, 46, '#2d756d', OUT, '#cce8e4');
      ctx.fillStyle = '#fcf6eb';
      ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KLINIK SEHAT', W / 2, 151);
      awning(ctx, 38, 170, W - 76, 20, '#368a80', '#f4f8f7');
      glassWindow(ctx, 54, 208, 112, 92, '#ccebf5', '#425963', true);
      glassWindow(ctx, 410, 208, 112, 92, '#ccebf5', '#425963', true);
      doorUnit(ctx, W / 2 - 48, 246, 96, 178, '#4f7a85', '#324c54', '#b8ebfa');
      this.buildings['clinic'] = c;
    }

    // 12. TOKO BUNGA FLORIA (8x6 -> 512x384, matching cozy rosy florist from GIF reference)
    {
      const W = 512;
      const H = 384;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 102, W - 36, H - 112, '#f5ebdf', '#3b2a25');
      this.speckle(ctx, 24, 108, W - 48, H - 124, '#e8d8c5', 4, 4, 5);
      slopedRoof(ctx, 8, 12, W - 16, 94, '#b85c6e', '#d6788a', '#8c3f4e');
      box(ctx, 36, 114, W - 72, 42, '#d47488', '#3b2a25');
      ctx.fillStyle = '#fffaf5';
      ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TOKO BUNGA FLORIA', W / 2, 142);
      awning(ctx, 30, 160, W - 60, 24, '#c96b7e', '#fff6f7');
      // Climbing pixel ivy vines framing left and right corners
      for (let vy = 104; vy < 292; vy += 24) {
        this.oval(ctx, 30 + (vy % 16), vy, 12, 9, '#5d9652', 2);
        this.oval(ctx, W - 30 - (vy % 14), vy + 8, 12, 9, '#5d9652', 2);
        if (vy % 48 === 0) {
          this.px(ctx, 32, vy - 2, 6, 6, '#ffb3c1');
          this.px(ctx, W - 34, vy + 6, 6, 6, '#ffd6a5');
        }
      }
      // Warm glass display windows
      glassWindow(ctx, 48, 200, 140, 92, '#ffe9c2', '#704b3c');
      glassWindow(ctx, W - 188, 200, 140, 92, '#ffe9c2', '#704b3c');
      // Lush flower bucket displays outside
      const fCols = ['#ff7a99', '#ddae52', '#b88ae6', '#ffa07a', '#fff0b3'];
      for (let fx = 42; fx < W - 68; fx += 44) {
        if (fx > W / 2 - 58 && fx < W / 2 + 22) continue;
        box(ctx, fx, 294, 34, 48, '#87573b', '#3b2a25');
        this.oval(ctx, fx + 17, 290, 16, 12, '#5a944d', 2);
        this.px(ctx, fx + 8, 282, 9, 9, fCols[(fx / 44) % 5]);
        this.px(ctx, fx + 20, 284, 8, 8, fCols[(fx / 44 + 2) % 5]);
      }
      box(ctx, W / 2 - 44, 218, 88, 146, '#6e4938', '#3b2a25');
      this.px(ctx, W / 2 - 36, 226, 72, 130, '#f5d9a8');
      this.px(ctx, W / 2 + 20, 288, 6, 10, '#ddae52');
      box(ctx, W / 2 - 32, 354, 64, 14, '#b88a5a', OUT);
      wallSconce(ctx, 44, 190);
      wallSconce(ctx, W - 58, 190);
      hangingBasket(ctx, 184, 182, '#f29eb0');
      hangingBasket(ctx, 306, 182, '#ffd6a5');
      menuBoard(ctx, W - 82, 312);
      this.buildings['florist'] = c;
    }

    // 13. GALERI SENI NUSANTARA (10x7 -> 640x448)
    {
      const W = 640;
      const H = 448;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 20, 100, W - 40, H - 110, '#efe4d4', '#261a16');
      slopedRoof(ctx, 10, 12, W - 20, 94, '#8c4332', '#ad5742', '#612b1f');
      signPlaque(ctx, 90, 116, W - 180, 48, '#4a3228', OUT, '#e0b86b');
      ctx.fillStyle = '#fae09e';
      ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GALERI SENI KOTA', W / 2, 148);
      awning(ctx, 48, 170, W - 96, 20, '#8c4938', '#f5ebd8');
      for (const gx of [60, 440]) {
        box(ctx, gx, 200, 140, 122, '#4a3228', OUT);
        this.px(ctx, gx + 10, 210, 120, 102, '#f5e6cf');
        this.px(ctx, gx + 28, 226, 84, 70, gx < 200 ? '#d96b4d' : '#3a8c80');
        this.px(ctx, gx + 34, 232, 32, 6, 'rgba(255,255,255,0.42)');
      }
      doorUnit(ctx, W / 2 - 50, 242, 100, 184, '#6e4a38', '#423028', '#b8e2f2');
      this.buildings['gallery'] = c;
    }

    // 14. RUMAH JOGLO KELUARGA DI KAMPUNG (11x8 -> 704x512)
    {
      const W = 704;
      const H = 512;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 28, 156, W - 56, H - 166, '#f0dec4', '#291a12');
      slopedRoof(ctx, 174, 8, W - 348, 56, '#9c4128', '#bf573b', '#6e2a17');
      slopedRoof(ctx, 20, 56, W - 40, 106, '#b34b2e', '#d16143', '#7d311c');
      signPlaque(ctx, 36, 172, W - 72, 42, '#784828', OUT, '#e6c98e');
      ctx.fillStyle = '#fae0a2';
      ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RUMAH KELUARGA', W / 2, 201);
      for (const pxPos of [64, 210, 474, 620]) {
        box(ctx, pxPos, 216, 20, H - 230, '#6e3f20', OUT);
      }
      glassWindow(ctx, 104, 248, 86, 84, '#f5d48a', '#57341f', true);
      glassWindow(ctx, 514, 248, 86, 84, '#f5d48a', '#57341f', true);
      doorUnit(ctx, W / 2 - 50, 298, 100, 188, '#996038', '#54331d', '#f5d9a4');
      this.buildings['joglo'] = c;
    }

    // 15. BALAI DESA MEKAR SARI (10x7 -> 640x448)
    {
      const W = 640;
      const H = 448;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 26, 114, W - 52, H - 124, '#f5ebd9', '#291c16');
      slopedRoof(ctx, 14, 18, W - 28, 100, '#8f3924', '#b04e37', '#612314');
      signPlaque(ctx, 88, 124, W - 176, 46, '#2f6950', OUT, '#e6c98e');
      ctx.fillStyle = '#fae09e';
      ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BALAI DESA MEKAR SARI', W / 2, 155);
      glassWindow(ctx, 66, 206, 120, 90, '#f5d98f', '#523420', true);
      glassWindow(ctx, 454, 206, 120, 90, '#f5d98f', '#523420', true);
      doorUnit(ctx, W / 2 - 48, 246, 96, 180, '#8c5835', '#4f311c', '#f2d9a2');
      this.buildings['balai_desa'] = c;
    }

    // 16. MERCUSUAR PANTAI SENJA (5x8 -> 320x512)
    {
      const W = 320;
      const H = 512;
      const { c, ctx } = this.makeCanvas(W, H);
      slopedRoof(ctx, 98, 4, 124, 24, '#243040', '#394b63', '#151d26');
      box(ctx, 108, 24, 104, 72, '#1f2937', '#0f172a');
      this.px(ctx, 122, 36, 76, 44, '#ffe680');
      for (let i = 0; i < 6; i++) {
        const y = 96 + i * 62;
        box(ctx, 76 - i * 4, y, 168 + i * 8, 62, i % 2 === 0 ? '#f8fafc' : '#d63e3e', '#1e2430');
      }
      box(ctx, W / 2 - 32, H - 110, 64, 96, '#3b2419', '#1c120d');
      this.buildings['lighthouse'] = c;
    }

    // 17. ANGKRINGAN KAMPUNG LESEHAN (7x5 -> 448x320)
    {
      const W = 448;
      const H = 320;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 20, 94, W - 40, H - 104, '#e8d7bd', '#291c16');
      slopedRoof(ctx, 10, 14, W - 20, 84, '#6b3e26', '#8a5336', '#4a2817');
      signPlaque(ctx, 44, 106, W - 88, 42, '#99472c', OUT, '#fae0a2');
      ctx.fillStyle = '#fae0a2';
      ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('ANGKRINGAN LESEHAN', W / 2, 134);
      awning(ctx, 32, 150, W - 64, 18, '#8c4328', '#f5ebd6');
      box(ctx, 56, 174, W - 112, 92, '#4a3225', OUT);
      this.px(ctx, 64, 182, W - 128, 72, '#f5d494');
      this.buildings['angkringan'] = c;
    }

    // 18. GALERI PROPERTI HARMONI (10x7 -> 640x448)
    {
      const W = 640;
      const H = 448;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 100, W - 36, H - 110, '#f4efe6', '#211c1a');
      slopedRoof(ctx, 8, 10, W - 16, 94, '#2b5954', '#3b7a73', '#1c3b37');
      signPlaque(ctx, 64, 112, W - 128, 50, '#2a524d', OUT, '#e0b86b');
      ctx.fillStyle = '#f7e1a0';
      ctx.font = '800 21px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GALERI PROPERTI HARMONI', W / 2, 145);
      awning(ctx, 44, 168, W - 88, 20, '#2d5954', '#f2ebde');
      glassWindow(ctx, 56, 202, 164, 122, '#cce9f5', '#3d4f59', true);
      glassWindow(ctx, 420, 202, 164, 122, '#f5deb0', '#4f3d32', true);
      doorUnit(ctx, W / 2 - 50, 238, 100, 186, '#5c4b3f', '#38464d', '#bce6f5');
      this.buildings['property_office'] = c;
    }

    // 19. RUMAH PRIBADI / CLUSTER HARMONI (9x7 -> 576x448)
    {
      const W = 576;
      const H = 448;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 20, 114, W - 40, H - 124, '#f7f2ea', '#241e1c');
      this.px(ctx, 20, 240, 110, H - 250, '#a86f44');
      slopedRoof(ctx, 8, 12, W - 16, 108, '#364156', '#4f5e7a', '#232a38');
      glassWindow(ctx, 50, 148, 110, 74, '#f5d996', '#4a5463', true);
      glassWindow(ctx, 412, 148, 110, 74, '#b8e0f0', '#4a5463', true);
      glassWindow(ctx, 412, 266, 110, 86, '#f5d996', '#4a5463', true);
      doorUnit(ctx, W / 2 - 46, 248, 92, 176, '#8a5838', '#4f3526', '#f2d9a2');
      signPlaque(ctx, W / 2 - 84, 126, 168, 36, '#2f5c57', OUT, '#d8e8e4');
      ctx.fillStyle = '#fcf6e8';
      ctx.font = '800 16px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('RUMAH HARMONI', W / 2, 150);
      this.buildings['house_cluster'] = c;
    }

    // 20. NEIGHBOR CLUSTER HOUSE (8x7 -> 512x448)
    {
      const W = 512;
      const H = 448;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 112, W - 36, H - 122, '#e6ede6', '#212923');
      slopedRoof(ctx, 8, 14, W - 16, 102, '#7d4432', '#9c5843', '#572d20');
      glassWindow(ctx, 50, 154, 102, 74, '#f5d996', '#543c2f', true);
      glassWindow(ctx, 360, 154, 102, 74, '#b8e0f0', '#543c2f', true);
      doorUnit(ctx, W / 2 - 42, 248, 84, 176, '#9c6842', '#4f3526', '#f2d9a2');
      this.buildings['house_neighbor'] = c;
    }

    // 21. STUDIO KREATIF NUSANTARA (11x10 -> 704x640)
    {
      const W = 704;
      const H = 640;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 60, W - 36, H - 68, '#b5563d', '#241412');
      box(ctx, 12, 12, W - 24, 54, '#2b2d42', '#141521');
      this.px(ctx, 24, 24, W - 48, 16, '#ddae52');
      ctx.fillStyle = '#1b1d29';
      ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KREATIF NUSANTARA', W / 2, 48);
      for (let wy = 96; wy < H - 140; wy += 84) {
        for (let wx = 48; wx < W - 80; wx += 116) {
          glassWindow(ctx, wx, wy, 90, 62, (wx + wy) % 24 === 0 ? '#ffe08a' : '#b2e4fc', '#242636');
        }
      }
      awning(ctx, W / 2 - 104, H - 156, 208, 20, '#363a52', '#f2e8d5');
      doorUnit(ctx, W / 2 - 90, H - 134, 180, 124, '#474c66', '#2e3142', '#f5d494');
      this.buildings['office_creative'] = c;
    }

    // 22. WISMA NUSANTARA FINTECH (12x10 -> 768x640)
    {
      const W = 768;
      const H = 640;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 16, 14, W - 32, 64, '#1a2238', '#0d111c');
      this.px(ctx, 32, 24, W - 64, 10, '#f4b41b');
      box(ctx, 20, 74, W - 40, H - 82, '#283655', '#111826');
      for (let wy = 104; wy < H - 130; wy += 64) {
        for (let wx = 44; wx < W - 76; wx += 84) {
          box(ctx, wx, wy, 64, 46, (wx + wy) % 16 === 0 ? '#ffe082' : '#73c2eb', '#162033');
        }
      }
      awning(ctx, W / 2 - 128, H - 150, 256, 20, '#2a3a5c', '#e6c98e');
      doorUnit(ctx, W / 2 - 104, H - 126, 208, 116, '#364a70', '#232e47', '#bce4f5');
      this.buildings['office_fintech'] = c;
    }

    // 23. TECHNOVA HQ (12x10 -> 768x640)
    {
      const W = 768;
      const H = 640;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 16, W - 36, 62, '#1c2430', '#0e131a');
      this.px(ctx, 30, 56, W - 60, 8, '#00e5ff');
      box(ctx, 22, 74, W - 44, H - 82, '#334155', '#151c26');
      for (let wy = 104; wy < H - 130; wy += 66) {
        for (let wx = 46; wx < W - 76; wx += 84) {
          box(ctx, wx, wy, 64, 46, '#90e0ef', '#1a2533');
          this.px(ctx, wx + 4, wy + 4, 56, 8, '#caf0f8');
        }
      }
      awning(ctx, W / 2 - 124, H - 148, 248, 20, '#365066', '#cce8ed');
      doorUnit(ctx, W / 2 - 104, H - 124, 208, 114, '#3d586e', '#283847', '#a8e4e8');
      this.buildings['office_technova'] = c;
    }

    // 24. COWORKING & KOPI SUDIRMAN (10x7 -> 640x448)
    {
      const W = 640;
      const H = 448;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 100, W - 36, H - 110, '#d9d0c5', '#211c1a');
      slopedRoof(ctx, 10, 12, W - 20, 92, '#3a4a5e', '#506680', '#24303d');
      signPlaque(ctx, 70, 114, W - 140, 44, '#314254', OUT, '#a8e4e8');
      ctx.fillStyle = '#c5f0ec';
      ctx.font = '800 20px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('COWORKING SUDIRMAN', W / 2, 144);
      awning(ctx, 38, 162, W - 76, 20, '#3a5066', '#f2ebde');
      glassWindow(ctx, 44, 196, 210, 134, '#f5d9a4', '#3d4d5c', true);
      glassWindow(ctx, 386, 196, 210, 134, '#c2e6f2', '#3d4d5c', true);
      doorUnit(ctx, W / 2 - 48, 240, 96, 184, '#5a6d7d', '#3a4652', '#f5d9a4');
      this.buildings['coworking'] = c;
    }

    // 25. KEDAI TEH PUNCAK (8x6 -> 512x384)
    {
      const W = 512;
      const H = 384;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 20, 112, W - 40, H - 122, '#efe3cf', '#241b16');
      slopedRoof(ctx, 8, 14, W - 16, 102, '#2d6a4f', '#40916c', '#1b4332');
      signPlaque(ctx, 64, 120, W - 128, 42, '#2d5c45', OUT, '#d8f3dc');
      ctx.fillStyle = '#e6f5e8';
      ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KEDAI TEH PUNCAK', W / 2, 148);
      glassWindow(ctx, 44, 186, 120, 84, '#f5dca4', '#4d3528', true);
      glassWindow(ctx, 348, 186, 120, 84, '#f5dca4', '#4d3528', true);
      doorUnit(ctx, W / 2 - 42, 232, 84, 132, '#9c663e', '#4a3226', '#f2d9a2');
      this.buildings['tea_house'] = c;
    }

    // 26. POS PENDAKIAN & OBSERVATORIUM (8x6 -> 512x384)
    {
      const W = 512;
      const H = 384;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 20, 118, W - 40, H - 128, '#cbd5e1', '#212936');
      slopedRoof(ctx, 10, 24, W - 20, 96, '#475569', '#64748b', '#2b3647');
      this.oval(ctx, W / 2, 46, 54, 34, '#334155', 2);
      this.px(ctx, W / 2 - 6, 14, 12, 28, '#ddae52');
      signPlaque(ctx, 74, 128, W - 148, 42, '#364457', OUT, '#e6c98e');
      ctx.fillStyle = '#fae09e';
      ctx.font = '800 16px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('POS PENDAKIAN', W / 2, 156);
      glassWindow(ctx, 48, 198, 110, 74, '#b8e0f0', '#3d4c5c', true);
      glassWindow(ctx, 354, 198, 110, 74, '#b8e0f0', '#3d4c5c', true);
      doorUnit(ctx, W / 2 - 42, 234, 84, 130, '#85583a', '#424f5e', '#f2d9a2');
      this.buildings['observatory'] = c;
    }

    // 27. KLUB SELANCAR & DIVING (9x6 -> 576x384)
    {
      const W = 576;
      const H = 384;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 114, W - 36, H - 124, '#f4ebd9', '#241e18');
      slopedRoof(ctx, 8, 14, W - 16, 102, '#0077b6', '#0096c7', '#023e8a');
      awning(ctx, 36, 154, W - 72, 20, '#d97b38', '#f7f2e8');
      signPlaque(ctx, 74, 112, W - 148, 40, '#29577d', OUT, '#cce8f5');
      ctx.fillStyle = '#cceff7';
      ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('KLUB SELANCAR & DIVING', W / 2, 139);
      box(ctx, 56, 200, 20, 120, '#6bb8d9', OUT);
      box(ctx, 84, 206, 20, 114, '#e8c26d', OUT);
      glassWindow(ctx, 400, 192, 126, 86, '#b8e4f5', '#345066', true);
      doorUnit(ctx, W / 2 - 44, 232, 88, 132, '#5a809c', '#344c61', '#f2d9a2');
      this.buildings['dive_club'] = c;
    }

    // 28. PASAR IKAN & SUVENIR PESISIR (9x6 -> 576x384)
    {
      const W = 576;
      const H = 384;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 112, W - 36, H - 122, '#f7efe1', '#261c14');
      slopedRoof(ctx, 8, 14, W - 16, 98, '#d96b43', '#f4845f', '#9c4324');
      awning(ctx, 36, 142, W - 72, 20, '#1f6e8c', '#fff3e0');
      signPlaque(ctx, 76, 106, W - 152, 40, '#9c4c30', OUT, '#fae0a8');
      ctx.fillStyle = '#fae5b8';
      ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PASAR IKAN & SUVENIR', W / 2, 133);
      box(ctx, 54, 184, W - 108, 118, '#3d515e', OUT);
      this.px(ctx, 64, 194, W - 128, 98, '#f5dea4');
      this.buildings['pasar_pantai'] = c;
    }

    // 29. PASAR RAKYAT MEKAR SARI (10x7 -> 640x448)
    {
      const W = 640;
      const H = 448;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 20, 114, W - 40, H - 124, '#f2e3cc', '#291c14');
      slopedRoof(ctx, 8, 16, W - 16, 100, '#a84a28', '#c9603a', '#732f16');
      signPlaque(ctx, 86, 120, W - 172, 46, '#2f6950', OUT, '#e6c98e');
      ctx.fillStyle = '#fae09e';
      ctx.font = '800 20px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PASAR RAKYAT DESA', W / 2, 150);
      awning(ctx, 42, 178, W - 84, 22, '#a35032', '#f7efe0');
      glassWindow(ctx, 58, 222, 132, 92, '#f5d996', '#543826', true);
      glassWindow(ctx, 450, 222, 132, 92, '#f5d996', '#543826', true);
      doorUnit(ctx, W / 2 - 48, 246, 96, 178, '#996038', '#4f311c', '#f2d9a2');
      this.buildings['pasar_desa'] = c;
    }

    // 30. WARUNG KOPI MBAH (8x6 -> 512x384)
    {
      const W = 512;
      const H = 384;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 20, 114, W - 40, H - 124, '#e6d3b5', '#291c14');
      slopedRoof(ctx, 10, 18, W - 20, 98, '#593622', '#784b31', '#382012');
      signPlaque(ctx, 64, 118, W - 128, 42, '#573a2b', OUT, '#e6c98e');
      ctx.fillStyle = '#f5daa0';
      ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WARUNG KOPI MBAH', W / 2, 146);
      awning(ctx, 36, 164, W - 72, 18, '#6e452e', '#f5ebd6');
      box(ctx, 52, 188, W - 104, 114, '#4a3225', OUT);
      this.px(ctx, 62, 198, W - 124, 94, '#f5d49c');
      this.buildings['kopi_desa'] = c;
    }

    // 31. BUGAR GYM & FIT TEBET (10x6 -> 640x384)
    {
      const W = 640;
      const H = 384;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 16, 86, W - 32, H - 96, '#2b3242', '#12151f');
      box(ctx, 10, 12, W - 20, 74, '#1b202b', '#0d1017');
      this.px(ctx, 22, 66, W - 44, 8, '#ff7b00');
      box(ctx, 90, 22, W - 180, 38, '#e8590c', '#12151f');
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BUGAR GYM TEBET', W / 2, 48);
      glassWindow(ctx, 42, 118, 190, 146, '#90e0ef', '#1a202c');
      glassWindow(ctx, W - 232, 118, 190, 146, '#90e0ef', '#1a202c');
      // Dumbbell window silhouettes
      for (const gx of [90, W - 184]) {
        this.px(ctx, gx, 194, 48, 8, '#1e293b');
        this.px(ctx, gx - 6, 184, 14, 28, '#1e293b');
        this.px(ctx, gx + 40, 184, 14, 28, '#1e293b');
      }
      doorUnit(ctx, W / 2 - 54, 190, 108, 184, '#424b5c', '#2b3242', '#a8e4e8');
      this.buildings['gym'] = c;
    }

    // 32. PERPUSTAKAAN KOTA TEBET (10x6 -> 640x384)
    {
      const W = 640;
      const H = 384;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 104, W - 36, H - 114, '#efe4d4', '#261e1a');
      slopedRoof(ctx, 8, 12, W - 16, 94, '#365878', '#4f7ba3', '#233b52');
      signPlaque(ctx, 80, 108, W - 160, 42, '#344f6b', OUT, '#e6c98e');
      ctx.fillStyle = '#fae6be';
      ctx.font = '800 20px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PERPUSTAKAAN TEBET', W / 2, 136);
      glassWindow(ctx, 46, 174, 150, 108, '#f5d9a4', '#4d3a30', true);
      glassWindow(ctx, W - 196, 174, 150, 108, '#f5d9a4', '#4d3a30', true);
      doorUnit(ctx, W / 2 - 48, 212, 96, 162, '#8c5a3c', '#4d382d', '#f2d69f');
      this.buildings['library'] = c;
    }

    // 33. TOKO BUKU & ATK AKSARA (9x6 -> 576x384)
    {
      const W = 576;
      const H = 384;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 108, W - 36, H - 118, '#f5ebd8', '#261e1a');
      slopedRoof(ctx, 8, 14, W - 16, 96, '#8f472c', '#b55e3d', '#5e2c19');
      signPlaque(ctx, 74, 104, W - 148, 40, '#2d5946', OUT, '#e0b86b');
      ctx.fillStyle = '#fae09e';
      ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TOKO BUKU AKSARA', W / 2, 131);
      awning(ctx, 36, 144, W - 72, 20, '#366b52', '#f7ebd5');
      glassWindow(ctx, 44, 178, 156, 104, '#f5d9a4', '#4d3528', true);
      glassWindow(ctx, W - 200, 178, 156, 104, '#f5d9a4', '#4d3528', true);
      doorUnit(ctx, W / 2 - 44, 222, 88, 152, '#7d4f32', '#4a3225', '#f2d9a2');
      this.buildings['bookstore'] = c;
    }

    // 34. BANK SENTRAL M-CUAN (10x7 -> 640x448)
    {
      const W = 640;
      const H = 448;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 16, 78, W - 32, H - 88, '#e2e8f0', '#1e293b');
      box(ctx, 8, 14, W - 16, 68, '#1c2d4a', '#0f172a');
      this.px(ctx, 22, 68, W - 44, 8, '#f4b41b');
      ctx.fillStyle = '#ddae52';
      ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BANK SENTRAL M-CUAN', W / 2, 54);
      // Classical marble pillars
      for (const pxCol of [48, 144, W - 180, W - 84]) {
        box(ctx, pxCol, 104, 34, H - 124, '#f8fafc', '#475569');
      }
      glassWindow(ctx, 196, 118, 248, 118, '#b8e4f5', '#3d4d5e');
      awning(ctx, W / 2 - 84, 246, 168, 22, '#2d4161', '#e6c98e');
      doorUnit(ctx, W / 2 - 64, 268, 128, 168, '#465873', '#2d3b52', '#c2e6f5');
      this.buildings['bank'] = c;
    }

    // 35. MEGAPLEX CINEMA SUDIRMAN (12x7 -> 768x448)
    {
      const W = 768;
      const H = 448;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 16, 74, W - 32, H - 84, '#241b35', '#100b1a');
      box(ctx, 10, 12, W - 20, 68, '#4c1d95', '#1e1b4b');
      this.px(ctx, 22, 64, W - 44, 8, '#ddae52');
      ctx.fillStyle = '#ffe08a';
      ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MEGAPLEX CINEMA', W / 2, 50);
      // Illuminated Movie Poster Lightboxes
      for (const mx of [58, 194, W - 294, W - 158]) {
        box(ctx, mx, 118, 102, 148, '#ddae52', '#1e1b4b');
        this.px(ctx, mx + 8, 126, 86, 132, mx % 4 === 0 ? '#e63946' : '#38bdf8');
      }
      awning(ctx, W / 2 - 126, 232, 252, 24, '#b8423b', '#f2d98d');
      doorUnit(ctx, W / 2 - 92, 256, 184, 180, '#4f406b', '#33284a', '#e0c2f5');
      this.buildings['cinema'] = c;
    }

    // 36. HOTEL GRAND SUDIRMAN (12x10 -> 768x640)
    {
      const W = 768;
      const H = 640;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 16, 16, W - 32, 60, '#2d2638', '#15111c');
      this.px(ctx, 32, 58, W - 64, 10, '#ddae52');
      ctx.fillStyle = '#ffe5a3';
      ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOTEL GRAND SUDIRMAN', W / 2, 48);
      box(ctx, 20, 74, W - 40, H - 82, '#473e54', '#1d1824');
      for (let wy = 104; wy < H - 134; wy += 64) {
        for (let wx = 48; wx < W - 76; wx += 84) {
          box(ctx, wx, wy, 62, 44, (wx + wy) % 2 === 0 ? '#ffe08a' : '#ffbf69', '#231d2b');
        }
      }
      awning(ctx, W / 2 - 134, H - 140, 268, 22, '#994240', '#f2d98d');
      doorUnit(ctx, W / 2 - 108, H - 118, 216, 108, '#54465c', '#362d3d', '#f5dca4');
      this.buildings['hotel'] = c;
    }

    // 37. SD HARAPAN MEKAR SARI / SEKOLAH DESA (10x7 -> 640x448)
    {
      const W = 640;
      const H = 448;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 114, W - 36, H - 124, '#f8f0dc', '#291c14');
      slopedRoof(ctx, 8, 16, W - 16, 100, '#b54632', '#d65d47', '#7a2b1c');
      signPlaque(ctx, 88, 118, W - 176, 44, '#295742', OUT, '#f5ebd8');
      ctx.fillStyle = '#fcf6e8';
      ctx.font = '800 20px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SD HARAPAN MEKAR SARI', W / 2, 147);
      glassWindow(ctx, 50, 198, 146, 104, '#c2e6f2', '#4f3526', true);
      glassWindow(ctx, W - 196, 198, 146, 104, '#c2e6f2', '#4f3526', true);
      doorUnit(ctx, W / 2 - 50, 240, 100, 196, '#996038', '#4f311c', '#f2d9a2');
      this.buildings['school'] = c;
    }

    // 38. LODGE HUTAN PINUS / VILLA RESORT (9x6 -> 576x384)
    {
      const W = 576;
      const H = 384;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 112, W - 36, H - 122, '#9c6644', '#261812');
      slopedRoof(ctx, 8, 12, W - 16, 102, '#2d6a4f', '#40916c', '#1b4332');
      glassWindow(ctx, 54, 152, 126, 86, '#f5d998', '#4d3224', true);
      glassWindow(ctx, W - 180, 152, 126, 86, '#f5d998', '#4d3224', true);
      doorUnit(ctx, W / 2 - 46, 210, 92, 162, '#a86e44', '#4a3226', '#f2d9a2');
      this.buildings['lodge'] = c;
      this.buildings['resort'] = c;
    }

    // 39. SURAU / BALAI KOPERASI DESA (6x6 -> 384x384)
    {
      const W = 384;
      const H = 384;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 120, W - 36, H - 130, '#f3ebd8', '#241c14');
      slopedRoof(ctx, 12, 34, W - 24, 90, '#2b7a5b', '#3ca37b', '#1b4d3a');
      this.oval(ctx, W / 2, 28, 34, 24, '#ddae52', 2);
      glassWindow(ctx, 42, 164, 72, 86, '#f5d998', '#4d3528', true);
      glassWindow(ctx, W - 114, 164, 72, 86, '#f5d998', '#4d3528', true);
      doorUnit(ctx, W / 2 - 40, 224, 80, 148, '#a06c47', '#4a3226', '#f2d9a2');
      this.buildings['surau'] = c;
    }

    // 40. WARUNG MADURA 24 JAM (8x7 -> 512x448 HD cozy pixel facade)
    {
      const W = 512;
      const H = 448;
      const { c, ctx } = this.makeCanvas(W, H);
      box(ctx, 18, 108, W - 36, H - 118, '#f5e8d2', '#3b2a25');
      this.speckle(ctx, 24, 114, W - 48, H - 130, '#e8d5b8', 4, 4, 5);
      slopedRoof(ctx, 8, 12, W - 16, 98, '#b84238', '#d45a50', '#872a22');
      // Iconic Warung Madura Red-Yellow-White Signboard
      box(ctx, 34, 102, W - 68, 60, '#c4312d', '#3b2a25');
      box(ctx, 42, 110, W - 84, 44, '#fff7e6', '#e0a836');
      ctx.fillStyle = '#c4312d';
      ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('WARUNG MADURA', W / 2, 134);
      ctx.fillStyle = '#3b2a25';
      ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('BUKA 24 JAM • PULSA • E-MONEY • BENSIN', W / 2, 149);
      // Striped red-cream awning
      awning(ctx, 28, 166, W - 56, 22, '#c4312d', '#fff3d6');
      // Bright open shopfront filled with snacks, drinks cooler & hanging coffee sachets
      box(ctx, 36, 192, W - 72, 196, '#5a3b2c', '#3b2a25');
      this.px(ctx, 44, 200, W - 88, 180, '#f5dfb8');
      // Left noodle & snack shelves
      const sCols = ['#e63946', '#ddae52', '#2a9d8f', '#f4a261', '#4ea8de'];
      for (let sy = 216; sy < 308; sy += 24) {
        this.px(ctx, 56, sy, 136, 4, '#6e452e');
        for (let sx = 60; sx < 184; sx += 20) {
          this.px(ctx, sx, sy - 14, 14, 14, sCols[((sx + sy) / 4) % 5]);
        }
      }
      // Chilled drinks glass fridge on right
      box(ctx, 344, 212, 92, 142, '#3c5470', '#3b2a25');
      this.px(ctx, 352, 220, 76, 126, '#bfe8ff');
      for (let ry = 232; ry < 332; ry += 24) {
        this.px(ctx, 356, ry + 14, 68, 3, '#7294b8');
        for (let bx = 360; bx < 416; bx += 14) {
          this.px(ctx, bx, ry, 9, 14, sCols[(bx + ry) % 5]);
        }
      }
      // Hanging glowing bulbs + front wooden counter + Pertamini bottle rack
      for (const lx of [120, 256, 390]) {
        this.px(ctx, lx, 200, 3, 18, '#3b2a25');
        this.px(ctx, lx - 5, 218, 13, 8, '#ffeb9e');
        this.oval(ctx, lx + 1, 232, 34, 24, 'rgba(255,232,145,0.34)', 3);
      }
      box(ctx, 52, 314, 198, 62, '#a06c47', '#3b2a25');
      this.px(ctx, 56, 318, 190, 12, '#b87f4f');
      // Pertamini glass fuel bottles rack right side
      box(ctx, 270, 326, 62, 52, '#734a2d', '#3b2a25');
      for (let fx = 276; fx < 326; fx += 12) {
        this.px(ctx, fx, 310, 8, 16, '#87c4eb');
        this.px(ctx, fx + 1, 316, 6, 10, '#f2c14e');
      }
      this.buildings['warung_madura'] = c;
    }

    // UNIVERSAL COZY ARCHITECTURAL OVERHAUL PASS across ALL 40+ exterior buildings:
    // Applies uniform warm-cool muted material toning, espresso outlines, stucco texture, stone plinths,
    // corner pilasters, subtle eaves shadow, warm wall sconces, hanging planters, climbing ivy & contact shadow
    // with ZERO roads, sidewalks, vehicles, NPCs, or UI baked in!
    const retailKeys = new Set(['warung', 'warung_madura', 'cafe', 'mart', 'laundry', 'florist', 'bookstore', 'bakery', 'beach_warung', 'angkringan', 'pasar_pantai', 'pasar_desa', 'kopi_desa', 'tea_house', 'coworking', 'mall', 'cinema', 'gym']);
    const civicKeys = new Set(['clinic', 'library', 'gallery', 'balai_desa', 'property_office', 'bank', 'school', 'surau', 'observatory']);
    const woodKeys = new Set(['cafe', 'warung', 'warung_madura', 'villa_cabin', 'joglo', 'lodge', 'resort', 'angkringan', 'kopi_desa', 'tea_house', 'bookstore', 'house_cluster']);
    const brickKeys = new Set(['office_creative', 'gallery', 'school', 'pasar_desa', 'library']);
    const noExtraProps = new Set(['lighthouse']);
    const skipCornerPlanter = new Set(['cafe', 'florist', 'lighthouse']);
    const menuKeys = new Set(['warung', 'warung_madura', 'beach_warung', 'angkringan', 'kopi_desa', 'tea_house', 'bakery', 'pasar_desa', 'pasar_pantai', 'coworking']);
    const ivyKeys = new Set(['florist', 'house_neighbor', 'house_cluster', 'joglo', 'villa_cabin', 'lodge', 'resort', 'tea_house', 'kopi_desa', 'kos', 'bookstore']);

    const bEntries = Object.entries(this.buildings);
    for (let idx = 0; idx < bEntries.length; idx++) {
      const [key, bCanvas] = bEntries[idx];
      if (!bCanvas || (key === 'resort' && bCanvas === this.buildings['lodge'])) continue;
      const bCtx = bCanvas.getContext('2d');
      if (!bCtx) continue;
      const W = bCanvas.width;
      const H = bCanvas.height;

      // 1) Color harmony pass: convert harsh blacks to warm espresso (#3b2a25) & gently calm hyper-saturated tones
      const img = bCtx.getImageData(0, 0, W, H);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3];
        if (a < 40) continue;
        let r = d[i];
        let g = d[i + 1];
        let b = d[i + 2];
        // Soften cold pure blacks / charcoals into warm espresso outline
        if (a > 160 && r < 52 && g < 46 && b < 62) {
          d[i] = 58;
          d[i + 1] = 40;
          d[i + 2] = 34;
          continue;
        }
        // Subtle warm-cool cozy desaturation & cream-shift (keeps signage sharp and vibrant enough)
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
        if (sat > 0.62 && maxC > 170) {
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          r = Math.round(r * 0.80 + lum * 0.20 + 6);
          g = Math.round(g * 0.82 + lum * 0.18 + 3);
          b = Math.round(b * 0.78 + lum * 0.22);
        }
        // Gently soften stark #ffffff glare into warm ivory
        if (r > 246 && g > 246 && b > 246) {
          r = 247;
          g = 240;
          b = 228;
        }
        // Subtle warm atmospheric tint shift (very gentle so original colors stay recognizable)
        d[i] = Math.min(255, Math.max(0, Math.round(r * 0.99 + 4)));
        d[i + 1] = Math.min(255, Math.max(0, Math.round(g * 0.97 + 2)));
        d[i + 2] = Math.min(255, Math.max(0, Math.round(b * 0.94)));
      }
      bCtx.putImageData(img, 0, 0);

      // 2) Material micro-texture overlays (applied delicately only inside the wall bounds, preserving signage!)
      if (!noExtraProps.has(key) && W >= 320 && H >= 280) {
        const wallTop = Math.round(H * 0.25);
        const wallH = H - wallTop - 24;
        if (woodKeys.has(key) && key !== 'cafe') {
          bCtx.save();
          bCtx.globalAlpha = 0.20;
          woodSiding(bCtx, 22, wallTop, W - 44, wallH);
          bCtx.restore();
        } else if (brickKeys.has(key)) {
          bCtx.save();
          bCtx.globalAlpha = 0.14;
          brickTexture(bCtx, 22, wallTop, W - 44, wallH, 'rgba(150,88,68,0.45)', 'rgba(116,66,52,0.45)', 'rgba(58,40,34,0.28)');
          bCtx.restore();
        } else {
          plasterTexture(bCtx, 20, wallTop, W - 40, wallH, 'rgba(58,40,34,0.04)', 'rgba(255,248,230,0.06)', idx + 3);
        }

        // Subtle warm sunlit top-to-bottom wall gradient for soft volumetric depth
        const wg = bCtx.createLinearGradient(0, wallTop, 0, H - 10);
        wg.addColorStop(0, 'rgba(255, 240, 210, 0.06)');
        wg.addColorStop(0.55, 'rgba(255, 240, 210, 0)');
        wg.addColorStop(1, 'rgba(58, 40, 34, 0.14)');
        bCtx.fillStyle = wg;
        bCtx.fillRect(18, wallTop, W - 36, H - wallTop - 10);

        // Soft corner masonry quoins / pilaster accents for rich silhouette edges
        for (const qx of [18, W - 30]) {
          for (let qy = wallTop + 12; qy < H - 36; qy += 28) {
            bCtx.fillStyle = 'rgba(255, 246, 228, 0.12)';
            bCtx.fillRect(qx, qy, 12, 18);
            bCtx.fillStyle = 'rgba(58, 40, 34, 0.14)';
            bCtx.fillRect(qx, qy + 18, 12, 2);
          }
        }

        // Subtle horizontal roof-eave contact shadow
        bCtx.fillStyle = 'rgba(58, 40, 34, 0.14)';
        bCtx.fillRect(18, wallTop, W - 36, 7);

        // Grounded textured stone plinth skirting base (leaves doorway area open visually)
        stonePlinth(bCtx, 18, H - 24, W - 36, 16);

        // Subtle downspout pipe on the left or right wall edge
        const pipeX = idx % 2 === 0 ? 22 : W - 28;
        bCtx.fillStyle = '#574e4a';
        bCtx.fillRect(pipeX, wallTop - 4, 6, H - wallTop - 16);
        bCtx.fillStyle = 'rgba(255,248,230,0.22)';
        bCtx.fillRect(pipeX + 1, wallTop - 4, 2, H - wallTop - 16);
        bCtx.fillStyle = OUT;
        bCtx.fillRect(pipeX - 1, wallTop + 44, 8, 3);
        bCtx.fillRect(pipeX - 1, H - 72, 8, 3);
      }

      // 3) Warm base contact shadow directly beneath building footprint
      bCtx.fillStyle = 'rgba(58, 40, 34, 0.24)';
      bCtx.fillRect(12, H - 10, W - 24, 9);
      bCtx.fillStyle = 'rgba(58, 40, 34, 0.14)';
      bCtx.fillRect(8, H - 5, W - 16, 5);

      // 4) Attached architectural props tailored by building type (never blocking center doorway)
      if (!noExtraProps.has(key) && W >= 380) {
        // Cozy flanking wall sconces with warm light wash on walls
        if (key !== 'cafe' && key !== 'florist' && key !== 'office' && key !== 'office_fintech' && key !== 'office_technova') {
          wallSconce(bCtx, 36, Math.round(H * 0.48));
          wallSconce(bCtx, W - 52, Math.round(H * 0.48));
        }
        // Subtle climbing ivy vines on residential, village, and cozy shopfront corners
        if (ivyKeys.has(key) && key !== 'florist') {
          const ivySide = idx % 2 === 0 ? 28 : W - 30;
          for (let vy = Math.round(H * 0.3); vy < H - 54; vy += 24) {
            this.oval(bCtx, ivySide + (vy % 12) - 4, vy, 9, 7, '#4f8545', 2);
            this.oval(bCtx, ivySide + (vy % 10) - 2, vy - 2, 5, 4, '#70a864', 2);
            if (vy % 72 === 0) {
              this.px(bCtx, ivySide - 2, vy - 3, 4, 4, idx % 3 === 0 ? '#f0a6b3' : '#f5d27a');
            }
          }
        }
        // Hanging flower baskets on retail / cozy civic eaves
        if ((retailKeys.has(key) || civicKeys.has(key)) && key !== 'cafe' && key !== 'florist' && W >= 512) {
          hangingBasket(bCtx, 58, Math.round(H * 0.42), key === 'clinic' ? '#b8e0d2' : '#f0a692');
          hangingBasket(bCtx, W - 82, Math.round(H * 0.42), key === 'clinic' ? '#b8e0d2' : '#e89ba8');
        }
        // Small wooden A-frame chalkboard menu beside food/retail doors
        if (menuKeys.has(key) && W >= 480) {
          menuBoard(bCtx, W - 110, H - 54);
        }
        // Lush multi-tone corner planter boxes flanking storefronts
        if (!skipCornerPlanter.has(key)) {
          const pBlossom = retailKeys.has(key) ? '#e89ba8' : civicKeys.has(key) ? '#e8d299' : '#f0b88f';
          planterBox(bCtx, 22, H - 36, 48, 22, pBlossom);
          planterBox(bCtx, W - 70, H - 36, 48, 22, pBlossom);
          // Second inner smaller potted accent for wide facades
          if (W >= 700) {
            planterBox(bCtx, 80, H - 30, 34, 18, '#f5d27a');
            planterBox(bCtx, W - 114, H - 30, 34, 18, '#f5d27a');
          }
        }
      }
    }
  }

  getCharSheet(spec: CharacterSpec): HTMLCanvasElement {
    const key = JSON.stringify(spec);
    if (this.chars[key]) return this.chars[key];
    // 2x Supersampled HD Pixel-Art Sprite Sheet (64x96 per frame -> 192x384 total)
    const { c, ctx } = this.makeCanvas(192, 384);
    const dirs: Direction[] = ['down', 'up', 'left', 'right'];
    for (let r = 0; r < 4; r++) {
      for (let f = 0; f < 3; f++) {
        this.drawCharFrameHD(ctx, f * 64, r * 96, dirs[r], f, spec);
      }
    }
    this.chars[key] = c;
    return c;
  }

  private drawCharFrameHD(
    ctx: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    dir: Direction,
    frame: number,
    spec: CharacterSpec
  ) {
    // True integer pixel-art helper (32x48 logical grid -> 64x96 crisp 2x2 blocks)
    // Silhouette/proportion modeled after chunky chibi-adventurer pixel art reference:
    // big tousled 3-tone hair, snug square face, compact sturdy shoulders/arms, tapered pants, chunky boots
    const S = 2;
    const p = (x: number, y: number, w: number, h: number, col: string) => {
      ctx.fillStyle = col;
      ctx.fillRect(ox + Math.round(x) * S, oy + Math.round(y) * S, Math.round(w) * S, Math.round(h) * S);
    };

    const hexToRgb = (hex: string): [number, number, number] => {
      const clean = hex.replace('#', '');
      const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
      const n = parseInt(full, 16);
      if (Number.isNaN(n)) return [90, 90, 100];
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    const shadeHex = (hex: string, factor: number, tint = 0): string => {
      const [r, g, b] = hexToRgb(hex);
      const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
      const nr = clamp(r * factor + tint);
      const ng = clamp(g * factor + tint * 0.85);
      const nb = clamp(b * factor + tint * 1.1);
      return `rgb(${nr},${ng},${nb})`;
    };

    // Soft warm dark espresso-brown outline (matching cozy kamar_kos & mall reference!)
    const out = '#382721';
    const skin = spec.skin || '#efc3a0';
    const skinSh = shadeHex(skin, 0.85);
    const skinHi = shadeHex(skin, 1.07, 6);
    const hair = spec.hair || '#4a2e22';
    const hairDk = shadeHex(hair, 0.72);
    const hairHi = shadeHex(hair, 1.26, 10);
    const shirt = spec.shirt || '#4d7da6';
    const outfitStyle = spec.portrait?.outfitStyle || (spec.apron ? 'apron' : spec.tie ? 'blazer' : 'casual');
    const topBase = outfitStyle === 'doctor' ? '#edf2f7' : shirt;
    const topDk = shadeHex(topBase, 0.78);
    const topHi = shadeHex(topBase, 1.18, 8);
    const pants = spec.pants || '#3d4452';
    const pantsDk = shadeHex(pants, 0.74);
    const pantsHi = shadeHex(pants, 1.22, 6);
    const boot = '#6e4933';
    const bootDk = '#472e20';
    const bootHi = '#9c6c4e';

    const hairStyle = spec.portrait?.hairStyle || (spec.longHair ? 'wavy' : 'short');
    const isHijab = hairStyle === 'hijab';
    const eyeCol = spec.portrait?.eyeColor || '#2f6da8';

    // Walk bounce & stride
    const bob = frame === 0 ? 0 : -1;
    const stepL = frame === 1 ? -2 : frame === 2 ? 1 : 0;
    const stepR = frame === 2 ? -2 : frame === 1 ? 1 : 0;
    const armL = frame === 1 ? 1 : frame === 2 ? -1 : 0;
    const armR = frame === 2 ? 1 : frame === 1 ? -1 : 0;

    // --------------------------------------------------------
    // 1. LEGS & CHUNKY STURDY BOOTS (rows 30..44)
    // --------------------------------------------------------
    if (dir === 'left' || dir === 'right') {
      const s = frame === 1 ? -2 : frame === 2 ? 2 : 0;
      // Back leg
      p(14 - s, 30, 5, 10, out);
      p(15 - s, 30, 3, 9, pantsDk);
      p(14 - s, 39, 5, 5, out);
      p(15 - s, 40, 3, 3, bootDk);
      // Front leg
      p(12 + s, 30, 7, 10, out);
      p(13 + s, 30, 5, 9, pants);
      p(14 + s, 31, 2, 6, pantsHi);
      // Front chunky shoe/boot
      const bx = dir === 'left' ? 11 + s : 12 + s;
      p(bx, 39, 8, 5, out);
      p(bx + 1, 40, 6, 3, boot);
      p(bx + 1, 40, 4, 1, bootHi);
      p(bx + 1, 43, 6, 1, bootDk);
    } else {
      // Left leg
      p(10, 30 + stepL, 6, 10, out);
      p(11, 30 + stepL, 4, 9, pants);
      p(12, 31 + stepL, 2, 6, pantsHi);
      p(9, 39 + stepL, 7, 5, out);
      p(10, 40 + stepL, 5, 3, boot);
      p(10, 40 + stepL, 3, 1, bootHi);
      p(10, 43 + stepL, 5, 1, bootDk);
      // Right leg
      p(16, 30 + stepR, 6, 10, out);
      p(17, 30 + stepR, 4, 9, pants);
      p(18, 31 + stepR, 2, 6, pantsHi);
      p(16, 39 + stepR, 7, 5, out);
      p(17, 40 + stepR, 5, 3, boot);
      p(17, 40 + stepR, 3, 1, bootHi);
      p(17, 43 + stepR, 5, 1, bootDk);
      // Inner crotch seam
      p(15, 30, 2, 4, pantsDk);
    }

    // Back long hair layer behind torso
    if (!isHijab && (hairStyle === 'wavy' || hairStyle === 'bob')) {
      const len = hairStyle === 'wavy' ? 18 : 12;
      p(7, 11 + bob, 18, len, out);
      p(8, 12 + bob, 16, len - 2, hairDk);
      p(9, 13 + bob, 14, len - 4, hair);
    }

    // --------------------------------------------------------
    // 2. STURDY COMPACT TORSO & LAYERED SHOULDERS (rows 20..32)
    // --------------------------------------------------------
    if (dir === 'left' || dir === 'right') {
      p(10, 20 + bob, 12, 12, out);
      p(11, 21 + bob, 10, 10, topBase);
      p(11, 21 + bob, 10, 2, topHi);
      p(11, 29 + bob, 10, 2, topDk);
      // Hip/belt accent
      if (!spec.apron) p(11, 29 + bob, 10, 1, '#261e24');
      // Single centered swinging side arm
      const ax = dir === 'left' ? 14 : 13;
      p(ax, 21 + bob + armL, 5, 10, out);
      p(ax + 1, 22 + bob + armL, 3, 6, topBase);
      p(ax + 1, 22 + bob + armL, 3, 2, topHi);
      p(ax + 1, 28 + bob + armL, 3, 2, skin);
    } else {
      // Shoulder flares (chunky cape-like silhouette from ref)
      p(7, 20 + bob, 18, 11, out);
      p(8, 21 + bob, 16, 9, topBase);
      p(8, 21 + bob, 16, 2, topHi);
      p(9, 28 + bob, 14, 2, topDk);
      // Lower hem taper
      p(9, 30 + bob, 14, 3, out);
      p(10, 29 + bob, 12, 3, topBase);
      p(10, 31 + bob, 12, 1, topDk);

      // Left arm (compact chunky sleeve + white cuff + skin hand)
      p(6, 22 + bob + armL, 4, 9, out);
      p(7, 22 + bob + armL, 2, 5, topBase);
      p(7, 22 + bob + armL, 2, 1, topHi);
      p(7, 27 + bob + armL, 2, 1, '#eef2f6');
      p(7, 28 + bob + armL, 2, 2, skin);

      // Right arm
      p(22, 22 + bob + armR, 4, 9, out);
      p(23, 22 + bob + armR, 2, 5, topBase);
      p(23, 22 + bob + armR, 2, 1, topHi);
      p(23, 27 + bob + armR, 2, 1, '#eef2f6');
      p(23, 28 + bob + armR, 2, 2, skin);

      // Outfit-specific pixel accents (front)
      if (dir === 'down') {
        if (!spec.apron) {
          p(10, 29 + bob, 12, 1, '#261e24');
          p(15, 29 + bob, 2, 1, '#d9b26f');
        }
        if (outfitStyle === 'blazer') {
          p(13, 21 + bob, 6, 8, '#f7f2e8');
          p(11, 21 + bob, 2, 6, topDk);
          p(19, 21 + bob, 2, 6, topDk);
          p(15, 26 + bob, 2, 1, '#d4af37');
        } else if (outfitStyle === 'hoodie') {
          p(13, 21 + bob, 1, 5, '#f2ede4');
          p(18, 21 + bob, 1, 5, '#f2ede4');
          p(12, 26 + bob, 8, 3, topDk);
        } else if (outfitStyle === 'batik') {
          p(11, 23 + bob, 2, 2, '#ddae52');
          p(19, 23 + bob, 2, 2, '#ddae52');
          p(15, 25 + bob, 2, 2, '#ddae52');
          p(12, 27 + bob, 2, 1, '#e09f3e');
          p(18, 27 + bob, 2, 1, '#e09f3e');
        } else if (outfitStyle === 'doctor') {
          p(14, 21 + bob, 4, 8, '#7ec8c0');
          p(12, 22 + bob, 1, 6, '#334155');
          p(19, 22 + bob, 1, 6, '#334155');
        } else if (outfitStyle === 'sport') {
          p(10, 21 + bob, 1, 8, '#f8fafc');
          p(21, 21 + bob, 1, 8, '#f8fafc');
        } else {
          p(15, 24 + bob, 2, 1, 'rgba(255,255,255,0.45)');
          p(15, 27 + bob, 2, 1, 'rgba(255,255,255,0.45)');
        }
        // Clean collar / scarf neckband
        p(12, 20 + bob, 8, 2, isHijab ? topBase : '#f5ede0');
        if (!isHijab) p(14, 20 + bob, 4, 2, skinSh);
        if (spec.tie) {
          p(15, 21 + bob, 2, 8, spec.tie);
        }
        if (spec.apron) {
          p(11, 23 + bob, 10, 8, '#f5ebd6');
          p(11, 29 + bob, 10, 2, '#d8ccb5');
          p(12, 20 + bob, 2, 4, '#f5ebd6');
          p(18, 20 + bob, 2, 4, '#f5ebd6');
        }
      }
    }

    // --------------------------------------------------------
    // 3. HEAD, BIG TOUSLED PIXEL HAIR & EXPRESSIVE FACE (rows 3..21)
    // --------------------------------------------------------
    // Base face block (compact & crisp)
    p(9, 10 + bob, 14, 11, out);
    p(10, 11 + bob, 12, 9, skin);
    p(10, 19 + bob, 12, 1, skinSh);
    p(11, 11 + bob, 10, 2, skinSh); // shadow under bangs
    p(12, 13 + bob, 8, 1, skinHi);

    if (isHijab) {
      // Sculpted rounded Hijab wrapping head cleanly onto shoulders
      p(8, 5 + bob, 16, 15, out);
      p(9, 6 + bob, 14, 6, topBase);
      p(10, 6 + bob, 10, 2, topHi);
      p(9, 11 + bob, 2, 9, topDk);
      p(21, 11 + bob, 2, 9, topDk);
      p(9, 19 + bob, 14, 4, topBase);
      p(10, 20 + bob, 12, 2, topHi);
      if (dir === 'down') p(11, 11 + bob, 10, 8, skin);
      if (dir === 'up') p(9, 6 + bob, 14, 14, topBase);
      if (dir === 'left') {
        p(10, 11 + bob, 5, 8, skin);
        p(15, 11 + bob, 7, 8, topDk);
      }
      if (dir === 'right') {
        p(17, 11 + bob, 5, 8, skin);
        p(10, 11 + bob, 7, 8, topDk);
      }
    } else {
      // BIG FLUFFY TOUSLED HAIR matching the exact silhouette of reference image!
      // Outer dark silhouette cluster
      p(10, 4 + bob, 12, 2, out);
      p(8, 5 + bob, 16, 3, out);
      p(6, 7 + bob, 20, 7, out);
      p(5, 10 + bob, 22, 4, out);
      p(7, 13 + bob, 18, 3, out);
      // Base tousled hair fill
      p(11, 5 + bob, 10, 2, hairHi);
      p(9, 6 + bob, 14, 3, hair);
      p(7, 8 + bob, 18, 6, hair);
      p(6, 11 + bob, 20, 2, hair);
      // Lush 3-tone specular highlight clusters across crown
      p(10, 6 + bob, 5, 2, hairHi);
      p(16, 7 + bob, 4, 2, hairHi);
      p(8, 9 + bob, 3, 2, hairHi);
      // Deep shadow under side/back volume
      p(7, 12 + bob, 18, 2, hairDk);
      p(8, 14 + bob, 16, 1, hairDk);

      // Hair style distinct silhouette add-ons
      if (hairStyle === 'spiky') {
        p(9, 2 + bob, 3, 3, out);
        p(10, 3 + bob, 2, 2, hairHi);
        p(14, 1 + bob, 4, 4, out);
        p(15, 2 + bob, 2, 3, hairHi);
        p(20, 3 + bob, 3, 3, out);
        p(21, 4 + bob, 1, 2, hair);
      } else if (hairStyle === 'bun') {
        p(12, 1 + bob, 8, 5, out);
        p(13, 2 + bob, 6, 3, hair);
        p(14, 2 + bob, 3, 1, hairHi);
      } else if (hairStyle === 'ponytail' && dir !== 'down') {
        const px = dir === 'left' ? 21 : dir === 'right' ? 6 : 13;
        p(px, 12 + bob, 6, 12, out);
        p(px + 1, 13 + bob, 4, 10, hair);
        p(px + 1, 13 + bob, 2, 4, hairHi);
      } else if (hairStyle === 'ponytail' && dir === 'down') {
        p(22, 9 + bob, 5, 11, out);
        p(23, 10 + bob, 3, 9, hair);
        p(23, 10 + bob, 2, 3, hairHi);
      } else if (hairStyle === 'wavy' || hairStyle === 'bob') {
        const drop = hairStyle === 'wavy' ? 14 : 9;
        p(6, 12 + bob, 4, drop, out);
        p(7, 12 + bob, 2, drop - 1, hair);
        p(22, 12 + bob, 4, drop, out);
        p(23, 12 + bob, 2, drop - 1, hair);
      }

      // Direction-specific face & bangs cutout
      if (dir === 'up') {
        // Full back tousled hair covering rear head cleanly
        p(8, 12 + bob, 16, 8, out);
        p(9, 12 + bob, 14, 7, hairDk);
        p(10, 12 + bob, 12, 5, hair);
        p(12, 13 + bob, 4, 2, hairHi);
        p(17, 15 + bob, 3, 2, hairHi);
      } else if (dir === 'down') {
        // Expose warm compact face under jagged bangs!
        p(10, 14 + bob, 12, 5, skin);
        p(10, 18 + bob, 12, 1, skinSh);
        // Jagged tousled bangs dipping asymmetrically (iconic ref look!)
        p(9, 12 + bob, 4, 4, hair);
        p(13, 12 + bob, 2, 3, hairDk);
        p(15, 12 + bob, 4, 4, hair);
        p(19, 12 + bob, 4, 4, hair);
        // Sideburns framing cheeks
        p(9, 14 + bob, 2, 4, hairDk);
        p(21, 14 + bob, 2, 4, hairDk);
        // Crisp expressive RPG pixel eyes (warm espresso top + bright iris + white sparkle)
        p(11, 15 + bob, 2, 1, out);
        p(19, 15 + bob, 2, 1, out);
        p(11, 16 + bob, 2, 2, '#2d201c');
        p(19, 16 + bob, 2, 2, '#2d201c');
        p(12, 17 + bob, 1, 1, eyeCol);
        p(19, 17 + bob, 1, 1, eyeCol);
        p(11, 16 + bob, 1, 1, '#fffdf7');
        p(20, 16 + bob, 1, 1, '#fffdf7');
        // Soft cheek blush & tiny warm smile
        p(10, 18 + bob, 2, 1, 'rgba(227,132,126,0.48)');
        p(20, 18 + bob, 2, 1, 'rgba(227,132,126,0.48)');
        p(15, 18 + bob, 2, 1, '#9e5d4e');
        if (spec.glasses) {
          p(10, 15 + bob, 4, 3, 'rgba(198,232,245,0.42)');
          p(18, 15 + bob, 4, 3, 'rgba(198,232,245,0.42)');
          p(14, 16 + bob, 4, 1, '#4a3d38');
        }
      } else if (dir === 'left') {
        p(9, 14 + bob, 7, 5, skin);
        p(14, 12 + bob, 8, 8, hair);
        p(15, 14 + bob, 6, 5, hairDk);
        p(10, 15 + bob, 2, 1, out);
        p(10, 16 + bob, 2, 2, '#1b161c');
        p(10, 17 + bob, 1, 1, eyeCol);
        p(10, 16 + bob, 1, 1, '#ffffff');
      } else if (dir === 'right') {
        p(16, 14 + bob, 7, 5, skin);
        p(10, 12 + bob, 8, 8, hair);
        p(11, 14 + bob, 6, 5, hairDk);
        p(20, 15 + bob, 2, 1, out);
        p(20, 16 + bob, 2, 2, '#1b161c');
        p(21, 17 + bob, 1, 1, eyeCol);
        p(20, 16 + bob, 1, 1, '#ffffff');
      }
    }

    // Optional cap (Ojol, Chef, Worker)
    if (spec.cap) {
      p(8, 3 + bob, 16, 5, out);
      p(9, 4 + bob, 14, 3, spec.cap);
      p(10, 4 + bob, 8, 1, 'rgba(255,255,255,0.3)');
      p(7, 7 + bob, 18, 2, out);
    }
  }
}

export const ART = new PixelArtCache();
