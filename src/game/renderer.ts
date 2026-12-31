import { ART } from './art';
import { NPCS, TILE, VIEW_H, VIEW_W } from './data';
import { MAPS } from './maps';
import { getCharacterDepth, getCharacterFootBounds } from './visualBible';
import {
  AmbientActor,
  BuildingDef,
  CharacterPose,
  CharacterSpec,
  Direction,
  GameMap,
  GameState,
  NpcDef,
  PropDef,
  TrafficVehicle,
  TransitScene
} from './types';

export interface ActiveNpc {
  npc: NpcDef;
  tx: number;
  ty: number;
}

export function getActiveNPCsInMap(state: GameState, mapId: string): ActiveNpc[] {
  const wknd = state.weekday >= 5;
  const res: ActiveNpc[] = [];
  for (const npc of NPCS) {
    if (state.flags.followingPartnerId && npc.id === state.flags.followingPartnerId) continue;
    const pos = npc.schedule(state.timeMin, wknd);
    if (pos.map === mapId) {
      res.push({ npc, tx: pos.x, ty: pos.y });
    }
  }
  return res;
}

export function collidesAt(map: GameMap, px: number, py: number): boolean {
  // Collision uses the same ground-contact footprint as the render/depth anchor.
  const foot = getCharacterFootBounds(px, py);
  const left = Math.floor(foot.left / TILE);
  const right = Math.floor(foot.right / TILE);
  const top = Math.floor(foot.top / TILE);
  const bottom = Math.floor(foot.bottom / TILE);
  for (let ty = top; ty <= bottom; ty++) {
    for (let tx = left; tx <= right; tx++) {
      if (tx < 0 || ty < 0 || tx >= map.w || ty >= map.h) return true;
      if (map.col[ty][tx] === 1) return true;
    }
  }
  return false;
}

export interface RainDrop {
  x: number;
  y: number;
  len: number;
  spd: number;
}

export interface NearestTarget {
  label: string;
  x: number;
  y: number;
  npcId?: string;
  ambientActor?: AmbientActor;
  actionId?: string;
  actionArg?: string;
}

export function findNearestInteractable(
  state: GameState,
  partnerPos?: { npcId: string; x: number; y: number } | null
): NearestTarget | null {
  const map = MAPS[state.mapId];
  const p = state.player;
  const cx = p.x + 16;
  const cy = p.y + 22;
  const dirOff: Record<Direction, [number, number]> = {
    up: [0, -28],
    down: [0, 26],
    left: [-28, 0],
    right: [28, 0]
  };
  const fx = cx + dirOff[p.dir][0];
  const fy = cy + dirOff[p.dir][1];

  let best: NearestTarget | null = null;
  let bestDist = 56;

  for (const item of getActiveNPCsInMap(state, state.mapId)) {
    const nx = item.tx * TILE + 16;
    const ny = item.ty * TILE + 18;
    const md = Math.min(Math.hypot(nx - fx, ny - fy), Math.hypot(nx - cx, ny - cy));
    if (md < bestDist) {
      bestDist = md;
      best = { label: `Bicara: ${item.npc.name}`, x: nx, y: item.ty * TILE - 8, npcId: item.npc.id };
    }
  }

  for (const amb of map.ambientActors) {
    if (!amb.dialogLines || amb.dialogLines.length === 0) continue;
    const nx = amb.x * TILE + 16;
    const ny = amb.y * TILE + 18;
    const md = Math.min(Math.hypot(nx - fx, ny - fy), Math.hypot(nx - cx, ny - cy));
    if (md < bestDist) {
      bestDist = md;
      best = { label: `Sapa: ${amb.name}`, x: nx, y: amb.y * TILE - 8, ambientActor: amb };
    }
  }

  for (const it of map.interactables) {
    const ix = it.x * TILE + 16;
    const iy = it.y * TILE + 16;
    const d = Math.min(Math.hypot(ix - fx, iy - fy), Math.hypot(ix - cx, iy - cy));
    if (d < bestDist) {
      bestDist = d;
      best = { label: it.label, x: ix, y: it.y * TILE - 4, actionId: it.actionId, actionArg: it.actionArg };
    }
  }

  if (partnerPos && state.flags.followingPartnerId === partnerPos.npcId) {
    const pNpc = NPCS.find((n) => n.id === partnerPos.npcId);
    if (pNpc) {
      const px = partnerPos.x + 16;
      const py = partnerPos.y + 18;
      const md = Math.min(Math.hypot(px - fx, py - fy), Math.hypot(px - cx, py - cy));
      if (!best || md < bestDist - 8) {
        best = {
          label: `Pacar: ${pNpc.name}`,
          x: px,
          y: partnerPos.y - 8,
          actionId: 'talk_partner',
          actionArg: pNpc.id
        };
      }
    }
  }

  return best;
}

function drawPillLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  textColor = '#fff7e6',
  borderColor = '#ddae52',
  font = '700 11px "Plus Jakarta Sans", sans-serif'
) {
  ctx.save();
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const padX = 8;
  const w = Math.ceil(metrics.width) + padX * 2;
  const h = 19;
  const x = Math.round(cx - w / 2);
  const y = Math.round(cy - h);

  ctx.fillStyle = 'rgba(30, 34, 48, 0.94)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(244, 235, 218, 0.07)';
  ctx.fillRect(x + 2, y + 2, Math.max(0, w - 4), 3);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, y + h / 2 + 0.5);
  ctx.restore();
}

export const FLOOR_OR_WALL_PROP_TYPES = new Set([
  'rug_warm',
  'rug_office',
  'bath_mat',
  'doormat',
  'side_window',
  'wall_window',
  'wall_poster',
  'wall_shelf',
  'poster_quote',
  'poster_sunset',
  'pegboard',
  'wall_calendar',
  'wall_clock',
  'menu_board',
  'whiteboard',
  'ac_unit',
  'chiller',
  'chair_office',
  'shelter_tj',
  'terminal_bus',
  'station_mrt',
  'station_krl',
  'warung_banner',
  'hanging_pots',
  'wall_fan',
  'neon_coffee_sign',
  'pendant_lamp',
  'mart_sign',
  'batik_banner'
]);

export function renderGameFrame(
  ctx: CanvasRenderingContext2D,
  minimapCanvas: HTMLCanvasElement | null,
  state: GameState,
  cam: { x: number; y: number },
  rainDrops: RainDrop[],
  transitScene: TransitScene | null,
  frozen: boolean
) {
  const map = MAPS[state.mapId];
  // Soft 16-bit presentation: retain pixel-art source shapes while allowing gentle resampling.
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = map.outdoor ? '#1b261c' : '#1b1821';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  if (transitScene) {
    renderTransitCutscene(ctx, transitScene);
    return;
  }

  ctx.save();
  ctx.translate(-cam.x, -cam.y);

  const startCol = Math.max(0, Math.floor(cam.x / TILE));
  const endCol = Math.min(map.w - 1, Math.ceil((cam.x + VIEW_W) / TILE));
  const startRow = Math.max(0, Math.floor(cam.y / TILE));
  const endRow = Math.min(map.h - 1, Math.ceil((cam.y + VIEW_H) / TILE));
  const tSec = performance.now() / 1000;
  const isNight = state.timeMin >= 1095 || state.timeMin < 330;

  if (!map.outdoor) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(-10, -8, map.w * TILE + 24, map.h * TILE + 20);
  }

  // 1. Ground & Wall Tiles
  for (let y = startRow; y <= endRow; y++) {
    for (let x = startCol; x <= endCol; x++) {
      const tileName = map.ground[y][x];
      const img = ART.tiles[tileName] || ART.tiles['grass_0'];
      ctx.drawImage(img, x * TILE, y * TILE);
      if (tileName === 'water') {
        const shimmer = Math.sin(tSec * 3 + x + y) > 0.25;
        if (shimmer) {
          ctx.fillStyle = 'rgba(255,255,255,0.38)';
          ctx.fillRect(x * TILE + 6, y * TILE + 12, 12, 2);
        }
      }
    }
  }

  if (!map.outdoor) {
    drawInteriorRoomShell(ctx, map);
  }

  // 2. Floor Rugs, Mats, Wall Decor & Open Transit Shelters (behind characters!)
  for (const pr of map.props) {
    if (FLOOR_OR_WALL_PROP_TYPES.has(pr.type)) {
      drawProp(ctx, pr, isNight, tSec, state.timeMin);
    }
  }

  // 3. Outdoor Buildings
  for (const b of map.buildings) {
    drawBuilding(ctx, b, isNight, tSec);
  }

  // 4. Depth-sorted Entities (Furniture + Characters + NPCs + Trees + Vehicles)
  const entities: { ySort: number; draw: () => void }[] = [];

  for (const pr of map.props) {
    if (!FLOOR_OR_WALL_PROP_TYPES.has(pr.type)) {
      const phTiles = pr.h || 1;
      entities.push({
        ySort: (pr.y + phTiles) * TILE - 1,
        draw: () => drawProp(ctx, pr, isNight, tSec, state.timeMin)
      });
    }
  }

  entities.push({
    ySort: getCharacterDepth(state.player.y),
    draw: () =>
      drawCharacter(
        ctx,
        state.player.spec,
        state.player.x,
        state.player.y,
        state.player.dir,
        state.player.animFrame,
        state.player.pose
      )
  });

  // Main Interactive NPCs
  for (const item of getActiveNPCsInMap(state, state.mapId)) {
    const nx = item.tx * TILE;
    const ny = item.ty * TILE;
    entities.push({
      ySort: getCharacterDepth(ny),
      draw: () => {
        drawCharacter(ctx, item.npc.spec, nx, ny, 'down', 0, 'stand');
        drawPillLabel(
          ctx,
          item.npc.romanceable ? `♥ ${item.npc.name}` : item.npc.name,
          nx + 16,
          ny - 15,
          item.npc.romanceable ? '#ffe28a' : '#f8f2e6',
          item.npc.romanceable ? '#e88b9c' : '#8c694a',
          '700 10.5px "Plus Jakarta Sans", sans-serif'
        );
      }
    });
  }

  // Ambient Living Actors
  for (const amb of map.ambientActors) {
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
    }

    entities.push({
      ySort: getCharacterDepth(ay),
      draw: () => drawAmbientActor(ctx, amb, ax, ay, dir, frame, tSec)
    });
  }

  for (const [tx, ty] of map.trees) {
    entities.push({
      ySort: ty * TILE + 26,
      draw: () => drawTree(ctx, tx * TILE, ty * TILE, tSec)
    });
  }

  if (map.traffic) {
    for (const v of map.traffic) {
      entities.push({
        ySort: v.laneY + 34,
        draw: () => drawVehicle(ctx, v, isNight)
      });
    }
  }

  entities.sort((a, b) => a.ySort - b.ySort);
  for (const e of entities) e.draw();

  // Animated outdoor ambient petals / warm sunlit motes & Jakarta utility wires
  if (map.outdoor) {
    drawOutdoorUtilityWires(ctx, map);
    if (state.weather !== 'Hujan') {
      for (let i = 0; i < 14; i++) {
        const mx = ((i * 113 + tSec * (14 + (i % 4) * 5)) % (map.w * TILE));
        const my = ((i * 79 + Math.sin(tSec * 1.4 + i) * 28) % (map.h * TILE));
        ctx.fillStyle = isNight ? 'rgba(255, 232, 130, 0.55)' : 'rgba(255, 235, 240, 0.65)';
        ctx.fillRect(Math.round(mx), Math.round(my), 3, 3);
      }
    }
  }

  // Draw transit station sign labels ABOVE characters/trees so labels stay legible
  for (const pr of map.props) {
    if (
      pr.type === 'shelter_tj' ||
      pr.type === 'terminal_bus' ||
      pr.type === 'station_mrt' ||
      pr.type === 'station_krl'
    ) {
      const x = pr.x * TILE;
      const y = pr.y * TILE;
      const pw = (pr.w || 1) * TILE;
      drawPillLabel(
        ctx,
        pr.label || 'STASIUN',
        x + pw / 2,
        y - 24,
        '#ffffff',
        pr.type === 'shelter_tj'
          ? '#72b6f5'
          : pr.type === 'terminal_bus'
          ? '#52b788'
          : pr.type === 'station_mrt'
          ? '#4ecdc4'
          : '#ff6b6b'
      );
    }
  }

  // Re-draw South Cut-Away Wall front lip over floor edge for crisp 2.5D room framing
  if (!map.outdoor) {
    drawInteriorSouthWall(ctx, map);
  }

  // 5. Crisp HD Interaction Prompt
  if (!frozen) {
    const near = findNearestInteractable(state);
    if (near) {
      const floatY = Math.sin(tSec * 5) * 3;
      drawPillLabel(
        ctx,
        `[SPACE] ${near.label}`,
        near.x,
        near.y - 12 + floatY,
        '#ddae52',
        '#ddae52',
        '700 11.5px "Plus Jakarta Sans", sans-serif'
      );
    }
  }

  ctx.restore();

  // 6. Shared visual-bible material finish and day/night atmosphere.
  // A restrained warm/slate glaze unifies procedural tiles, buildings, vehicles and actors.
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  ctx.fillStyle = map.outdoor ? 'rgba(205, 185, 151, 0.055)' : 'rgba(207, 198, 181, 0.045)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.restore();
  if (map.outdoor) {
    let tint: string | null = null;
    if (state.timeMin < 360) tint = 'rgba(14, 18, 42, 0.45)';
    else if (state.timeMin < 430) tint = 'rgba(255, 190, 120, 0.1)';
    else if (state.timeMin >= 1020 && state.timeMin < 1110) tint = 'rgba(235, 120, 65, 0.2)';
    else if (state.timeMin >= 1110) tint = 'rgba(12, 16, 40, 0.42)';
    if (tint) {
      ctx.fillStyle = tint;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
    if (state.weather === 'Hujan') {
      ctx.fillStyle = 'rgba(30, 45, 70, 0.16)';
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.strokeStyle = 'rgba(185, 225, 255, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (const r of rainDrops) {
        const rx = r.x * 2;
        const ry = r.y * 2;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + r.len * 2);
      }
      ctx.stroke();
    }
  }

  if (minimapCanvas) {
    renderMinimap(minimapCanvas, state, map);
  }
}

function drawOutdoorUtilityWires(ctx: CanvasRenderingContext2D, map: GameMap) {
  if (map.id !== 'distrik_kos' && map.id !== 'pusat_kota') return;
  const wireRowY = map.id === 'distrik_kos' ? 12 * TILE + 8 : 14 * TILE + 8;
  const poleSpacing = 11 * TILE;
  ctx.save();
  ctx.strokeStyle = 'rgba(28, 22, 32, 0.55)';
  ctx.lineWidth = 1.25;
  for (let px = 4 * TILE; px < (map.w - 4) * TILE; px += poleSpacing) {
    // Thin steel pole along curb edge
    ctx.fillStyle = '#3c404a';
    ctx.fillRect(px, wireRowY - 44, 4, 48);
    ctx.fillStyle = '#252830';
    ctx.fillRect(px - 6, wireRowY - 40, 16, 3);
    // Sagging cables to next pole
    const nextPx = px + poleSpacing;
    if (nextPx < map.w * TILE) {
      ctx.beginPath();
      ctx.moveTo(px + 2, wireRowY - 38);
      ctx.quadraticCurveTo((px + nextPx) / 2, wireRowY - 22, nextPx + 2, wireRowY - 38);
      ctx.moveTo(px + 2, wireRowY - 34);
      ctx.quadraticCurveTo((px + nextPx) / 2, wireRowY - 19, nextPx + 2, wireRowY - 34);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawInteriorRoomShell(ctx: CanvasRenderingContext2D, map: GameMap) {
  const mw = map.w * TILE;
  const mh = map.h * TILE;

  // Inner wall/floor ambient contact shadow along top and sides
  ctx.fillStyle = 'rgba(26, 18, 22, 0.16)';
  ctx.fillRect(TILE, TILE * 2, mw - TILE * 2, 10);
  ctx.fillRect(TILE, TILE * 2, 10, mh - TILE * 3);
  ctx.fillRect(mw - TILE - 10, TILE * 2, 10, mh - TILE * 3);

  // Top Back Wall Crown Trim
  ctx.fillStyle = '#362d36';
  ctx.fillRect(0, 0, mw, 6);
  ctx.fillStyle = '#ede4d8';
  ctx.fillRect(4, 3, mw - 8, 5);

  // Minimarket iconic blue/yellow/red back wall stripe
  if (map.id === 'minimarket') {
    ctx.fillStyle = '#1e50a2';
    ctx.fillRect(TILE, 8, mw - TILE * 2, 6);
    ctx.fillStyle = '#ddae52';
    ctx.fillRect(TILE, 14, mw - TILE * 2, 4);
    ctx.fillStyle = '#b85a49';
    ctx.fillRect(TILE, 18, mw - TILE * 2, 2);
  }

  // Left & Right Thick Cut-Away Walls (matching Cozy Studio & Shop references!)
  ctx.fillStyle = '#2d252b';
  ctx.fillRect(0, 0, TILE, mh);
  ctx.fillRect(mw - TILE, 0, TILE, mh);

  // Inner plaster highlight on left/right walls
  ctx.fillStyle = '#d6cabd';
  ctx.fillRect(6, 6, TILE - 10, mh - 12);
  ctx.fillRect(mw - TILE + 4, 6, TILE - 10, mh - 12);

  // Side wall top ledge bevel
  ctx.fillStyle = '#a89b8d';
  ctx.fillRect(6, 6, 8, mh - 12);
  ctx.fillRect(mw - 14, 6, 8, mh - 12);

  // Corner pillar caps
  ctx.fillStyle = '#4c434d';
  ctx.fillRect(2, 2, 16, 16);
  ctx.fillRect(mw - 18, 2, 16, 16);
}

function drawInteriorSouthWall(ctx: CanvasRenderingContext2D, map: GameMap) {
  const mw = map.w * TILE;
  const mh = map.h * TILE;
  const wallY = mh - TILE;
  const doorX = map.exitPos ? map.exitPos.x * TILE : Math.floor(map.w / 2) * TILE;
  const isGlassStorefront = map.id === 'kafe' || map.id === 'minimarket' || map.id === 'mall';

  const drawSegment = (sx: number, sw: number) => {
    if (sw <= 0) return;
    if (isGlassStorefront) {
      ctx.fillStyle = '#2d2933';
      ctx.fillRect(sx, wallY + 4, sw, TILE - 4);
      ctx.fillStyle = '#606d80';
      ctx.fillRect(sx + 3, wallY + 7, sw - 6, 4);
      // Translucent blue glass panes
      ctx.fillStyle = 'rgba(138, 206, 238, 0.45)';
      ctx.fillRect(sx + 4, wallY + 11, sw - 8, TILE - 16);
      if (map.id === 'minimarket') {
        ctx.fillStyle = '#1e50a2';
        ctx.fillRect(sx + 4, wallY + 17, sw - 8, 3);
      }
      // Subtle vertical mullions
      ctx.fillStyle = '#3c4352';
      for (let mx = sx + 28; mx < sx + sw - 12; mx += 32) {
        ctx.fillRect(mx, wallY + 9, 3, TILE - 14);
      }
    } else {
      ctx.fillStyle = '#2b232a';
      ctx.fillRect(sx, wallY + 4, sw, TILE - 4);
      ctx.fillStyle = map.id === 'warung' ? '#9e7d6c' : '#857882';
      ctx.fillRect(sx + 2, wallY + 7, sw - 4, TILE - 11);
      ctx.fillStyle = map.id === 'warung' ? '#bfa391' : '#a395a0';
      ctx.fillRect(sx + 4, wallY + 9, Math.max(0, sw - 8), 6);
    }
  };

  drawSegment(0, doorX);
  drawSegment(doorX + TILE, mw - (doorX + TILE));

  // Bottom corner rounded caps
  ctx.fillStyle = '#4f4652';
  ctx.fillRect(2, wallY + 2, 16, 22);
  ctx.fillRect(mw - 18, wallY + 2, 16, 22);

  // Door Frame at South Exit (Glass sliding doors for shops, warm oak door for kos/warung)
  if (isGlassStorefront) {
    ctx.fillStyle = '#262b36';
    ctx.fillRect(doorX - 4, wallY + 2, TILE + 8, TILE - 2);
    ctx.fillStyle = 'rgba(162, 224, 250, 0.58)';
    ctx.fillRect(doorX, wallY + 6, TILE, TILE - 8);
    ctx.fillStyle = '#3e4756';
    ctx.fillRect(doorX + TILE / 2 - 1, wallY + 6, 2, TILE - 8);
  } else {
    ctx.fillStyle = '#291a16';
    ctx.fillRect(doorX - 4, wallY + 2, TILE + 8, TILE - 2);
    ctx.fillStyle = '#a06c47';
    ctx.fillRect(doorX, wallY + 6, TILE, TILE - 8);
    ctx.fillStyle = '#a86e44';
    ctx.fillRect(doorX + 3, wallY + 9, TILE - 6, TILE - 14);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(doorX + TILE - 7, wallY + 14, 3, 7);
  }
}

function drawAmbientActor(
  ctx: CanvasRenderingContext2D,
  amb: AmbientActor,
  x: number,
  y: number,
  dir: Direction,
  frame: number,
  tSec: number
) {
  // Small oval contact shadow anchors every ambient actor to the ground plane.
  ctx.save();
  ctx.fillStyle = 'rgba(38, 31, 29, 0.24)';
  ctx.beginPath();
  ctx.ellipse(Math.round(x + 16), Math.round(y + 49), 13, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawCharacter(ctx, amb.spec, x, y, dir, frame, amb.pose);
  drawPillLabel(
    ctx,
    amb.name,
    x + 16,
    y - 14,
    '#cfd8e6',
    '#4c5b75',
    '600 9.5px "Plus Jakarta Sans", sans-serif'
  );
  if (amb.bubbleText && Math.sin(tSec * 1.3 + amb.x) > 0.2) {
    drawPillLabel(
      ctx,
      amb.bubbleText,
      x + 16,
      y - 36,
      '#fff8dc',
      '#e9c46a',
      '600 9.5px "Plus Jakarta Sans", sans-serif'
    );
  }
}

function drawCharacter(
  ctx: CanvasRenderingContext2D,
  spec: CharacterSpec,
  x: number,
  y: number,
  dir: Direction,
  frame: number,
  pose: CharacterPose
) {
  const sheet = ART.getCharSheet(spec);
  const row = { down: 0, up: 1, left: 2, right: 3 }[dir] || 0;
  // Offset -14px upward so feet sit squarely inside tile (tx, ty) Stardew-style
  let drawY = y - 2;
  if (pose === 'sit' || pose === 'work') drawY += 2;
  // Enlarged 40x60 display keeps the player readable against detailed interiors and street assets.
  ctx.drawImage(sheet, frame * 32, row * 48, 32, 48, Math.round(x - 4), Math.round(drawY - 24), 40, 60);
}

function drawTree(ctx: CanvasRenderingContext2D, x: number, y: number, tSec: number) {
  const treeImg = ART.props['tree'];
  const sway = Math.round(Math.sin(tSec * 1.8 + x * 0.04) * 1.5);
  if (treeImg) {
    ctx.drawImage(treeImg, x - 16 + sway, y - 48);
  }
}

function drawBuilding(ctx: CanvasRenderingContext2D, b: BuildingDef, isNight: boolean, tSec: number) {
  const px = b.x * TILE;
  const py = b.y * TILE;
  const pw = b.w * TILE;
  const ph = b.h * TILE;
  const roofH = b.style === 'kos' ? Math.floor(ph * 0.25) : Math.floor(ph * 0.38);
  const wallY = py + roofH;
  const wallH = ph - roofH;

  // Keep the Canvas fallback visually aligned with Pixi: use the authored HD facade sprite
  // instead of the simplified emergency geometry whenever a matching building style exists.
  const authoredFacade = ART.buildings[b.style];
  if (authoredFacade) {
    ctx.drawImage(authoredFacade, px, py, pw, ph);
    drawPillLabel(
      ctx,
      b.name,
      px + pw / 2,
      py + 8,
      '#f4ebda',
      '#ddae52',
      '800 10.5px "Plus Jakarta Sans", sans-serif'
    );
    return;
  }

  // Layered pixel-art ground shadow with a soft contact edge.
  ctx.fillStyle = 'rgba(46, 42, 64, 0.16)';
  ctx.fillRect(px + 3, py + ph + 5, pw + 2, 7);
  ctx.fillStyle = 'rgba(46, 42, 64, 0.25)';
  ctx.fillRect(px + 7, py + ph, pw - 8, 5);

  // Dark crisp outer building outline
  ctx.fillStyle = '#3b2a25';
  ctx.fillRect(px - 2, wallY - 2, pw + 4, wallH + 4);

  // Main Facade Wall
  ctx.fillStyle = b.wall;
  ctx.fillRect(px, wallY, pw, wallH);
  if (b.style !== 'office' && b.style !== 'mall') {
    ctx.fillStyle = 'rgba(59,42,37,0.07)';
    for (let sy = wallY + 8; sy < wallY + wallH - 12; sy += 8) {
      ctx.fillRect(px, sy, pw, 2);
    }
  }
  // Stone foundation baseboard
  ctx.fillStyle = '#8c8988';
  ctx.fillRect(px, wallY + wallH - 12, pw, 12);
  ctx.fillStyle = '#514039';
  ctx.fillRect(px, wallY + wallH - 3, pw, 3);

  // Roof with dark outline + rooftop water tanks / AC units
  ctx.fillStyle = '#3b2a25';
  ctx.fillRect(px - 6, py - 2, pw + 12, roofH + 4);
  ctx.fillStyle = b.roof;
  ctx.fillRect(px - 4, py, pw + 8, roofH);
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(px - 4, py, pw + 8, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.fillRect(px - 4, py + roofH - 8, pw + 8, 8);

  // Blue rooftop water tanks on cafe/mart/kos/warung (classic Jakarta skyline detail!)
  if (b.style === 'cafe' || b.style === 'mart' || b.style === 'kos') {
    ctx.fillStyle = '#293746';
    ctx.fillRect(px + pw - 36, py + 4, 16, 18);
    ctx.fillStyle = '#637a91';
    ctx.fillRect(px + pw - 34, py + 6, 12, 14);
    ctx.fillStyle = '#a9bdca';
    ctx.fillRect(px + pw - 32, py + 7, 4, 10);
  }

  if (b.style === 'office' || b.style === 'mall') {
    for (let wy = py + 16; wy < py + ph - 40; wy += 28) {
      for (let wx = px + 16; wx < px + pw - 24; wx += 28) {
        const lit = !isNight || (wx + wy) % 3 !== 0;
        ctx.fillStyle = '#253140';
        ctx.fillRect(wx - 2, wy - 2, 22, 22);
        ctx.fillStyle = lit ? (isNight ? '#ffdf82' : '#9ed9f0') : '#2c3d4f';
        ctx.fillRect(wx, wy, 18, 18);
        ctx.fillStyle = 'rgba(255,255,255,0.32)';
        ctx.fillRect(wx + 1, wy + 1, 16, 4);
      }
    }
  } else if (b.style === 'kos') {
    // 2-story Kos Mawar Indah with upper balcony, twin room doors & warm hanging porch bulbs!
    const midY = wallY + Math.floor(wallH * 0.48);
    // Upper floor warm balcony doors + windows
    for (let ux = px + 20; ux < px + pw - 44; ux += 62) {
      ctx.fillStyle = '#514039';
      ctx.fillRect(ux, wallY + 12, 24, 38);
      ctx.fillStyle = '#a06c47';
      ctx.fillRect(ux + 3, wallY + 15, 18, 34);
      ctx.fillStyle = '#ffe082';
      ctx.fillRect(ux + 28, wallY + 16, 5, 7);
      // Room window
      ctx.fillStyle = '#514039';
      ctx.fillRect(ux + 36, wallY + 18, 22, 20);
      ctx.fillStyle = '#ffd269';
      ctx.fillRect(ux + 39, wallY + 21, 16, 14);
    }
    // Concrete balcony slab + railing bars
    ctx.fillStyle = '#9b9188';
    ctx.fillRect(px - 2, midY, pw + 4, 10);
    ctx.fillStyle = '#514039';
    ctx.fillRect(px, midY - 12, pw, 3);
    for (let rx = px + 6; rx < px + pw - 6; rx += 12) {
      ctx.fillRect(rx, midY - 11, 2, 12);
    }
    // Lower porch warm awning
    ctx.fillStyle = '#637a91';
    ctx.fillRect(px + 8, midY + 14, pw - 16, 12);
  } else if (b.style === 'mart') {
    // Iconic MiniMart red/yellow/blue horizontal fascia & glowing glass storefront!
    ctx.fillStyle = '#637a91';
    ctx.fillRect(px + 4, wallY + 6, pw - 8, 24);
    ctx.fillStyle = '#ddae52';
    ctx.fillRect(px + 4, wallY + 24, pw - 8, 5);
    ctx.fillStyle = '#d93838';
    ctx.fillRect(px + 4, wallY + 4, pw - 8, 3);
    // Illuminated interior glass storefront
    ctx.fillStyle = '#252d3b';
    ctx.fillRect(px + 12, wallY + 34, pw - 24, wallH - 46);
    ctx.fillStyle = '#ffefc2';
    ctx.fillRect(px + 16, wallY + 38, pw - 32, wallH - 54);
    // Colorful snack shelves glow inside
    for (let sx = px + 24; sx < px + pw - 36; sx += 26) {
      ctx.fillStyle = '#4e6782';
      ctx.fillRect(sx, wallY + 46, 18, 22);
      ctx.fillStyle = '#d9826a';
      ctx.fillRect(sx + 2, wallY + 48, 6, 6);
      ctx.fillStyle = '#ddae52';
      ctx.fillRect(sx + 10, wallY + 48, 6, 6);
    }
  } else if (b.style === 'cafe') {
    // Cozy Coffee Time wood facade with glowing panoramic window & pendant lights
    ctx.fillStyle = '#6e4532';
    ctx.fillRect(px + 6, wallY + 4, pw - 12, wallH - 16);
    ctx.fillStyle = '#3b2a25';
    ctx.fillRect(px + 14, wallY + 24, pw - 28, wallH - 36);
    ctx.fillStyle = '#e2b879';
    ctx.fillRect(px + 18, wallY + 28, pw - 36, wallH - 44);
    // Glowing hanging pendant bulbs visible through glass!
    for (let lx = px + 36; lx < px + pw - 36; lx += 44) {
      const pulse = Math.sin(tSec * 2.5 + lx) > 0 ? '#fff9d6' : '#ffe082';
      ctx.fillStyle = '#362724';
      ctx.fillRect(lx, wallY + 28, 3, 10);
      ctx.fillStyle = pulse;
      ctx.fillRect(lx - 4, wallY + 36, 11, 8);
    }
  } else if (b.style === 'warung') {
    // Open-front Indonesian Warung Nasi with glass lauk showcase & wooden stools!
    ctx.fillStyle = '#3b2a25';
    ctx.fillRect(px + 12, wallY + 22, pw - 24, wallH - 34);
    ctx.fillStyle = '#f4ebda';
    ctx.fillRect(px + 16, wallY + 26, pw - 32, wallH - 42);
    // Visible front lauk glass display & wooden stools
    ctx.fillStyle = '#a9bdca';
    ctx.fillRect(px + 20, wallY + 46, pw - 60, 14);
    for (let sx = px + 24; sx < px + pw - 56; sx += 26) {
      ctx.fillStyle = '#a06c47';
      ctx.fillRect(sx, wallY + 64, 14, 10);
    }
  } else {
    // Standard cozy building shingles & flowerbox windows
    ctx.fillStyle = 'rgba(59,42,37,0.18)';
    for (let ry = py + 14; ry < py + roofH - 10; ry += 14) {
      ctx.fillRect(px - 2, ry, pw + 4, 3);
    }
    for (let wx = px + 22; wx < px + pw - 42; wx += 58) {
      if (b.door && Math.abs(wx - b.door.x * TILE) < 36) continue;
      ctx.fillStyle = '#514039';
      ctx.fillRect(wx - 2, wallY + 18, 34, 30);
      ctx.fillStyle = isNight ? '#ffd269' : '#95d4f0';
      ctx.fillRect(wx + 2, wallY + 22, 26, 22);
    }
  }

  // Framed Door + Stone Threshold
  if (b.door) {
    const dx = b.door.x * TILE;
    const dy = b.door.y * TILE;
    ctx.fillStyle = '#3b2a25';
    ctx.fillRect(dx - 3, dy - 14, 38, 46);
    ctx.fillStyle = '#6e4532';
    ctx.fillRect(dx - 1, dy - 12, 34, 44);
    ctx.fillStyle = b.style === 'office' || b.style === 'mall' || b.style === 'mart' ? '#92daf7' : '#804d30';
    ctx.fillRect(dx + 2, dy - 8, 28, 38);
    ctx.fillStyle = '#ddae52';
    ctx.fillRect(dx + 24, dy + 12, 4, 4);
    ctx.fillStyle = '#b5ab9e';
    ctx.fillRect(dx, dy + 29, 32, 4);
  }

  drawPillLabel(
    ctx,
    b.name,
    px + pw / 2,
    wallY + 5,
    '#f4ebda',
    '#ddae52',
    '800 10.5px "Plus Jakarta Sans", sans-serif'
  );
}

function drawProp(
  ctx: CanvasRenderingContext2D,
  p: PropDef,
  isNight: boolean,
  tSec: number,
  timeMin: number
) {
  const x = p.x * TILE;
  const y = p.y * TILE;
  const pw = (p.w || 1) * TILE;
  const ph = (p.h || 1) * TILE;

  // Check pre-rendered modern 2D pixel-art sprites first!
  const cachedSprite = ART.props[p.type];
  if (cachedSprite) {
    if (p.type === 'wardrobe') {
      ctx.drawImage(cachedSprite, x, y - 44);
    } else if (p.type === 'fridge') {
      ctx.drawImage(cachedSprite, x, y - 34);
    } else if (p.type === 'desk_pc') {
      ctx.drawImage(cachedSprite, x, y - 18);
      if (isNight) {
        ctx.fillStyle = 'rgba(255, 220, 125, 0.16)';
        ctx.beginPath();
        ctx.arc(x + 14, y - 6, 36, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.type === 'side_credenza') {
      ctx.drawImage(cachedSprite, x, y - 4);
    } else if (p.type === 'plant') {
      ctx.drawImage(cachedSprite, x, y - 8);
    } else if (p.type === 'warteg_case' || p.type === 'stove_lpg') {
      ctx.drawImage(cachedSprite, x, y - 22);
    } else if (p.type === 'espresso_bar') {
      ctx.drawImage(cachedSprite, x, y - 12);
      const sy = Math.sin(tSec * 4) * 3;
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillRect(x + 82, y - 14 + sy, 4, 8);
    } else if (p.type === 'table_food' || p.type === 'table_cafe' || p.type === 'table') {
      ctx.drawImage(cachedSprite, x, y + 4);
    } else if (p.type === 'cashier_desk') {
      ctx.drawImage(cachedSprite, x, y - 10);
    } else if (p.type === 'shelf_mart') {
      ctx.drawImage(cachedSprite, x + 2, y - 16);
    } else if (p.type === 'side_bar_counter') {
      ctx.drawImage(cachedSprite, x + 6, y);
    } else if (p.type === 'warung_banner' || p.type === 'mart_sign') {
      ctx.drawImage(cachedSprite, x, y + 8);
    } else if (p.type === 'neon_coffee_sign') {
      ctx.drawImage(cachedSprite, x + 6, y + 8);
      ctx.fillStyle = 'rgba(255, 200, 100, 0.16)';
      ctx.beginPath();
      ctx.arc(x + 44, y + 30, 42, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'pendant_lamp') {
      ctx.drawImage(cachedSprite, x + 4, y);
      ctx.fillStyle = 'rgba(255, 215, 130, 0.2)';
      ctx.beginPath();
      ctx.arc(x + 16, y + 24, 34, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'hanging_pots' || p.type === 'wall_fan') {
      ctx.drawImage(cachedSprite, x, y + 12);
    } else if (p.type === 'gallon_stand' || p.type === 'soft_serve_machine' || p.type === 'ice_cream_freezer') {
      ctx.drawImage(cachedSprite, x, y - 16);
    } else if (p.type === 'aframe_sign' || p.type === 'kaki_lima_cart') {
      ctx.drawImage(cachedSprite, x, y - 18);
    } else if (p.type === 'vending_machine' || p.type === 'atm_kiosk' || p.type === 'arcade_cabinet') {
      ctx.drawImage(cachedSprite, x - 2, y - 20);
    } else if (p.type === 'bulletin_board') {
      ctx.drawImage(cachedSprite, x - 8, y - 12);
    } else if (p.type === 'office_printer' || p.type === 'water_dispenser') {
      ctx.drawImage(cachedSprite, x - 2, y - 14);
    } else if (p.type === 'mall_display' || p.type === 'coffee_grinder_shelf') {
      ctx.drawImage(cachedSprite, x, y - 14);
    } else if (p.type === 'flower_rack') {
      ctx.drawImage(cachedSprite, x, y - 4);
    } else if (p.type === 'terrarium_table') {
      ctx.drawImage(cachedSprite, x + 4, y - 4);
    } else if (p.type === 'teppan_grill' || p.type === 'seafood_grill') {
      ctx.drawImage(cachedSprite, x - 2, y - 6);
      const sy = Math.sin(tSec * 3.8 + x) * 3;
      ctx.fillStyle = 'rgba(255, 245, 225, 0.48)';
      ctx.fillRect(x + 20, y - 10 + sy, 4, 7);
      ctx.fillRect(x + 38, y - 14 - sy, 4, 7);
    } else if (p.type === 'fireplace_hearth') {
      ctx.drawImage(cachedSprite, x, y - 10);
      ctx.fillStyle = `rgba(255, 165, 65, ${0.18 + Math.sin(tSec * 6) * 0.04})`;
      ctx.beginPath();
      ctx.arc(x + 32, y + 26, 48, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'villa_bed') {
      ctx.drawImage(cachedSprite, x + 4, y - 8);
    } else if (p.type === 'coconut_bar') {
      ctx.drawImage(cachedSprite, x, y - 10);
    } else if (p.type === 'batik_banner') {
      ctx.drawImage(cachedSprite, x, y + 6);
    } else if (p.type === 'meeting_table') {
      ctx.drawImage(cachedSprite, x, y + 4);
    } else if (p.type === 'stone_lantern') {
      ctx.drawImage(cachedSprite, x, y - 12);
      if (isNight) {
        ctx.fillStyle = 'rgba(255, 214, 120, 0.25)';
        ctx.beginPath();
        ctx.arc(x + 16, y + 4, 34, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (p.type === 'fountain') {
      ctx.drawImage(cachedSprite, x, y);
      const splash = Math.sin(tSec * 6) * 4;
      ctx.fillStyle = '#caf0f8';
      ctx.fillRect(x + pw / 2 - 4, y + ph / 2 - 12 + splash, 8, 8);
    } else {
      ctx.drawImage(cachedSprite, x, y);
    }
    return;
  }

  if (p.type === 'rug_warm') {
    ctx.fillStyle = '#4d3b38';
    ctx.fillRect(x - 2, y - 2, pw + 4, ph + 4);
    ctx.fillStyle = '#9c867a';
    ctx.fillRect(x, y, pw, ph);
    ctx.fillStyle = '#b59f91';
    ctx.fillRect(x + 4, y + 4, pw - 8, ph - 8);
    ctx.fillStyle = '#8a7367';
    ctx.fillRect(x + 10, y + 10, pw - 20, ph - 20);
  } else if (p.type === 'rug_office') {
    ctx.fillStyle = '#38485c';
    ctx.fillRect(x, y, pw, ph);
    ctx.fillStyle = '#4d6480';
    ctx.fillRect(x + 4, y + 4, pw - 8, ph - 8);
  } else if (p.type === 'bath_mat') {
    ctx.fillStyle = '#26364d';
    ctx.fillRect(x + 3, y + 4, TILE - 6, TILE - 6);
    ctx.fillStyle = '#4d6b94';
    ctx.fillRect(x + 5, y + 6, TILE - 10, TILE - 10);
    ctx.fillStyle = '#688ab8';
    ctx.fillRect(x + 7, y + 8, TILE - 14, TILE - 14);
  } else if (p.type === 'doormat') {
    ctx.fillStyle = '#4f3020';
    ctx.fillRect(x + 3, y + 12, TILE - 6, TILE - 14);
    ctx.fillStyle = '#b57b45';
    ctx.fillRect(x + 5, y + 14, TILE - 10, TILE - 18);
  } else if (p.type === 'side_window') {
    // Perspective left-wall window + sunlit floor shaft!
    const skyCol = isNight ? '#1b2645' : timeMin >= 1020 ? '#eb9363' : '#9edcf7';
    ctx.fillStyle = '#2d2326';
    ctx.fillRect(x + 10, y - 4, 18, ph + 8);
    ctx.fillStyle = '#5c4943';
    ctx.fillRect(x + 12, y - 2, 14, ph + 4);
    ctx.fillStyle = skyCol;
    ctx.fillRect(x + 15, y + 2, 9, ph - 4);
    ctx.fillStyle = '#3b2c29';
    ctx.fillRect(x + 15, y + ph / 2 - 2, 9, 3);
    if (!isNight) {
      ctx.fillStyle = 'rgba(255, 240, 195, 0.14)';
      ctx.beginPath();
      ctx.moveTo(x + 28, y + 4);
      ctx.lineTo(x + 92, y + 28);
      ctx.lineTo(x + 92, y + ph + 20);
      ctx.lineTo(x + 28, y + ph - 2);
      ctx.closePath();
      ctx.fill();
    }
  } else if (p.type === 'wall_window') {
    const skyCol = isNight ? '#1b2645' : timeMin >= 1020 ? '#eb8c5b' : '#8ed6f5';
    ctx.fillStyle = '#514039';
    ctx.fillRect(x + 4, y + 10, pw - 8, 38);
    ctx.fillStyle = skyCol;
    ctx.fillRect(x + 8, y + 14, pw - 16, 30);
    ctx.fillStyle = '#514039';
    ctx.fillRect(x + pw / 2 - 2, y + 14, 4, 30);
    ctx.fillRect(x + 8, y + 28, pw - 16, 3);
  } else if (p.type === 'wall_poster') {
    ctx.fillStyle = '#2d232a';
    ctx.fillRect(x + 6, y + 12, pw - 12, 24);
    ctx.fillStyle = '#e07a5f';
    ctx.fillRect(x + 9, y + 15, pw - 18, 18);
  } else if (p.type === 'wall_clock') {
    ctx.fillStyle = '#f4f1ea';
    ctx.beginPath();
    ctx.arc(x + 16, y + 22, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#514039';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#1d1c24';
    ctx.fillRect(x + 15, y + 16, 2, 7);
    ctx.fillRect(x + 15, y + 21, 6, 2);
  } else if (p.type === 'ac_unit') {
    ctx.fillStyle = '#363b47';
    ctx.fillRect(x + 5, y + 9, pw - 10, 18);
    ctx.fillStyle = '#eef2f6';
    ctx.fillRect(x + 6, y + 10, pw - 12, 16);
    ctx.fillStyle = '#9aa5b5';
    ctx.fillRect(x + 10, y + 21, pw - 20, 3);
    ctx.fillStyle = '#40c057';
    ctx.fillRect(x + pw - 14, y + 14, 3, 3);
  } else if (p.type === 'menu_board') {
    ctx.fillStyle = '#221c24';
    ctx.fillRect(x + 4, y + 10, pw - 8, 22);
    ctx.strokeStyle = '#ddae52';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x + 4.5, y + 10.5, pw - 9, 21);
    ctx.fillStyle = '#ddae52';
    ctx.font = '700 9.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.label || 'MENU', x + pw / 2, y + 24);
  } else if (p.type === 'whiteboard') {
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(x + 4, y + 10, pw - 8, 26);
    ctx.strokeStyle = '#6c757d';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 4, y + 10, pw - 8, 26);
    ctx.fillStyle = '#e63946';
    ctx.fillRect(x + 14, y + 24, 14, 8);
    ctx.fillStyle = '#2a9d8f';
    ctx.fillRect(x + 32, y + 18, 14, 14);
    ctx.fillStyle = '#457b9d';
    ctx.fillRect(x + 50, y + 14, 14, 18);
  } else if (p.type === 'chiller') {
    ctx.fillStyle = '#1d3557';
    ctx.fillRect(x + 2, y + 14, pw - 4, 38);
    ctx.fillStyle = '#a8dadc';
    ctx.fillRect(x + 6, y + 18, pw - 12, 30);
    const cols = ['#e63946', '#f4a261', '#2a9d8f', '#ddae52', '#457b9d'];
    for (let cx = x + 10; cx < x + pw - 16; cx += 12) {
      ctx.fillStyle = cols[Math.floor(cx / 12) % cols.length];
      ctx.fillRect(cx, y + 22, 8, 10);
      ctx.fillStyle = cols[(Math.floor(cx / 12) + 2) % cols.length];
      ctx.fillRect(cx, y + 35, 8, 10);
    }
  } else if (p.type === 'shelter_tj') {
    // Open-back shelter canopy so waiting NPCs stand clearly in front!
    ctx.fillStyle = '#143c6b';
    ctx.fillRect(x + 2, y - 14, pw - 4, 16);
    ctx.fillStyle = '#1b5fa8';
    ctx.fillRect(x, y - 16, pw, 14);
    ctx.fillStyle = '#6ec2ff';
    ctx.fillRect(x + 4, y - 4, pw - 8, 3);
    // Steel side pillars & glass rear panel
    ctx.fillStyle = '#3c4959';
    ctx.fillRect(x + 4, y - 2, 6, 28);
    ctx.fillRect(x + pw - 10, y - 2, 6, 28);
    ctx.fillStyle = 'rgba(155, 224, 255, 0.45)';
    ctx.fillRect(x + 10, y, pw - 20, 22);
    ctx.fillStyle = '#d6e2f0';
    ctx.fillRect(x + 8, y + 20, pw - 16, 4);
  } else if (p.type === 'terminal_bus') {
    ctx.fillStyle = '#164234';
    ctx.fillRect(x, y - 16, pw, 18);
    ctx.fillStyle = '#236e54';
    ctx.fillRect(x + 2, y - 18, pw - 4, 13);
    ctx.fillStyle = '#f4b41b';
    ctx.fillRect(x + 4, y - 4, pw - 8, 3);
    ctx.fillStyle = '#3a424d';
    ctx.fillRect(x + 6, y, 7, 28);
    ctx.fillRect(x + pw - 13, y, 7, 28);
    ctx.fillStyle = '#263242';
    ctx.fillRect(x + 14, y + 2, 32, 22);
    ctx.fillStyle = '#ddae52';
    ctx.fillRect(x + 18, y + 6, 24, 10);
    ctx.fillStyle = '#dde6e1';
    ctx.fillRect(x + 8, y + 26, pw - 16, 5);
  } else if (p.type === 'station_mrt' || p.type === 'station_krl') {
    ctx.fillStyle = p.type === 'station_mrt' ? '#16525e' : '#7d2222';
    ctx.fillRect(x, y - 16, pw, 18);
    ctx.fillStyle = p.type === 'station_mrt' ? '#238294' : '#b83535';
    ctx.fillRect(x + 2, y - 18, pw - 4, 14);
    ctx.fillStyle = 'rgba(180, 231, 245, 0.55)';
    ctx.fillRect(x + 12, y + 2, pw - 24, 24);
    ctx.fillStyle = '#242933';
    ctx.fillRect(x + pw / 2 - 22, y + 8, 44, 22);
    ctx.fillStyle = '#4a5568';
    ctx.fillRect(x + pw / 2 - 18, y + 12, 36, 18);
  } else if (p.type === 'ojol_sign') {
    ctx.fillStyle = '#1a5e2d';
    ctx.fillRect(x + 14, y + 12, 4, 18);
    ctx.fillStyle = '#2b9348';
    ctx.fillRect(x + 5, y - 12, 22, 26);
    ctx.fillStyle = '#55d66b';
    ctx.fillRect(x + 7, y - 10, 18, 22);
    drawPillLabel(ctx, 'OJOL', x + 16, y - 14, '#a7f3d0', '#55d66b', '800 10px "Plus Jakarta Sans", sans-serif');
  } else if (p.type === 'lamp') {
    ctx.fillStyle = '#252933';
    ctx.fillRect(x + 14, y - 28, 4, 48);
    ctx.fillStyle = '#3b4252';
    ctx.fillRect(x + 12, y + 14, 8, 6);
    ctx.fillStyle = isNight ? '#ffe28a' : '#cfd6e3';
    ctx.fillRect(x + 9, y - 34, 14, 9);
    if (isNight) {
      ctx.fillStyle = 'rgba(255, 224, 125, 0.24)';
      ctx.beginPath();
      ctx.arc(x + 16, y - 24, 38, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p.type === 'hoop') {
    ctx.fillStyle = '#ddd';
    ctx.fillRect(x + 4, y - 16, 24, 18);
    ctx.fillStyle = '#d94e4e';
    ctx.fillRect(x + 10, y - 8, 12, 8);
    ctx.fillStyle = '#f48c06';
    ctx.fillRect(x + 12, y + 2, 8, 4);
  } else if (p.type === 'kuliner_stall') {
    ctx.fillStyle = '#2b1c18';
    ctx.fillRect(x - 10, y - 18, 52, 44);
    ctx.fillStyle = '#e76f51';
    ctx.fillRect(x - 8, y - 16, 48, 16);
    ctx.fillStyle = '#f4a261';
    ctx.fillRect(x - 4, y, 40, 24);
    const steamOff = Math.sin(tSec * 3 + x) * 3;
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fillRect(x + 10 + steamOff, y - 22, 4, 6);
    ctx.fillRect(x + 22 - steamOff, y - 26, 4, 6);
    drawPillLabel(ctx, p.label || 'Kuliner', x + 16, y - 16, '#f4ebda', '#f4a261');
  } else if (p.type === 'pantry_coffee') {
    ctx.fillStyle = '#6b4528';
    ctx.fillRect(x, y + 4, pw, ph - 4);
    ctx.fillStyle = '#d9e2ec';
    ctx.fillRect(x + 4, y - 6, 20, 24);
    ctx.fillStyle = '#4ea8de';
    ctx.fillRect(x + 8, y - 12, 12, 10);
    ctx.fillStyle = '#2b2d42';
    ctx.fillRect(x + 30, y, 22, 18);
    const sy = Math.sin(tSec * 4) * 3;
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(x + 38, y - 10 + sy, 3, 6);
  } else if (p.type === 'rice_cooker') {
    ctx.fillStyle = '#f8f9fa';
    ctx.fillRect(x + 6, y + 6, 20, 20);
    ctx.fillStyle = '#e63946';
    ctx.fillRect(x + 12, y + 16, 8, 5);
    const sy = Math.sin(tSec * 3.5) * 3;
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(x + 14, y - 4 + sy, 4, 6);
  } else if (p.type === 'counter' || p.type === 'shelf') {
    ctx.fillStyle = '#261a18';
    ctx.fillRect(x - 1, y - 1, pw + 2, ph + 2);
    ctx.fillStyle = p.type === 'shelf' ? '#516a87' : '#7a4d32';
    ctx.fillRect(x, y, pw, ph);
    ctx.fillStyle = '#cfa77e';
    ctx.fillRect(x + 4, y + 4, pw - 8, ph - 10);
  } else if (p.type === 'fountain') {
    ctx.fillStyle = '#3c4352';
    ctx.fillRect(x - 2, y - 2, pw + 4, ph + 4);
    ctx.fillStyle = '#8d99ae';
    ctx.fillRect(x, y, pw, ph);
    ctx.fillStyle = '#48cae4';
    ctx.fillRect(x + 6, y + 6, pw - 12, ph - 12);
    const splash = Math.sin(tSec * 6) * 4;
    ctx.fillStyle = '#caf0f8';
    ctx.fillRect(x + pw / 2 - 4, y + ph / 2 - 6 + splash, 8, 8);
  }
}

function drawVehicle(ctx: CanvasRenderingContext2D, v: TrafficVehicle, isNight: boolean) {
  const img = ART.vehicles[v.type];
  if (!img) return;
  ctx.save();
  if (v.dir < 0) {
    ctx.translate(v.x + img.width, v.laneY);
    ctx.scale(-1, 1);
    ctx.drawImage(img, 0, 0);
    if (isNight) {
      ctx.fillStyle = 'rgba(255, 240, 150, 0.35)';
      ctx.fillRect(img.width - 4, 16, 36, 16);
    }
  } else {
    ctx.drawImage(img, v.x, v.laneY);
    if (isNight) {
      ctx.fillStyle = 'rgba(255, 240, 150, 0.35)';
      ctx.fillRect(v.x + img.width - 4, v.laneY + 16, 36, 16);
    }
  }
  ctx.restore();
}

function renderTransitCutscene(ctx: CanvasRenderingContext2D, sc: TransitScene) {
  const prog = sc.timer / sc.duration;
  ctx.fillStyle = '#182438';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.fillStyle = '#253552';
  for (let i = 0; i < 14; i++) {
    const bx = (((i * 140 - sc.timer * 220) % 1200) + 1200) % 1200 - 160;
    const bh = 120 + (i % 4) * 56;
    ctx.fillRect(bx, 360 - bh, 96, bh);
    ctx.fillStyle = '#ddae52';
    ctx.fillRect(bx + 18, 360 - bh + 20, 12, 12);
    ctx.fillRect(bx + 46, 360 - bh + 44, 12, 12);
    ctx.fillStyle = '#253552';
  }

  const isRail = sc.spriteKey === 'mrt' || sc.spriteKey === 'krl';
  if (isRail) {
    ctx.fillStyle = '#474c57';
    ctx.fillRect(0, 360, VIEW_W, 180);
    ctx.fillStyle = '#5c412c';
    for (let i = 0; i < 22; i++) {
      const lx = (((i * 68 - sc.timer * 480) % 1400) + 1400) % 1400 - 80;
      ctx.fillRect(lx, 412, 16, 48);
    }
    ctx.fillStyle = '#adb5bd';
    ctx.fillRect(0, 418, VIEW_W, 6);
    ctx.fillRect(0, 448, VIEW_W, 6);
  } else {
    ctx.fillStyle = '#323640';
    ctx.fillRect(0, 360, VIEW_W, 180);
    ctx.fillStyle = '#e0e0d0';
    for (let i = 0; i < 10; i++) {
      const lx = (((i * 160 - sc.timer * 480) % 1120) + 1120) % 1120 - 120;
      ctx.fillRect(lx, 444, 72, 8);
    }
  }

  const img = ART.vehicles[sc.spriteKey] || ART.vehicles['bus'];
  const bounce = isRail ? Math.sin(sc.timer * 24) * 1.1 : Math.sin(sc.timer * 18) * 2.4;
  ctx.drawImage(img, 400, 332 + bounce, img.width * 1.5, img.height * 1.5);

  ctx.fillStyle = 'rgba(18, 14, 22, 0.9)';
  ctx.fillRect(180, 40, 600, 84);
  ctx.strokeStyle = '#ddae52';
  ctx.lineWidth = 2;
  ctx.strokeRect(181, 41, 598, 82);
  ctx.fillStyle = '#ddae52';
  ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Dalam Perjalanan (${sc.modeLabel})`, VIEW_W / 2, 74);
  ctx.fillStyle = '#b9f0e4';
  ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Menuju ${sc.destName}... (${Math.min(100, Math.round(prog * 100))}%)`, VIEW_W / 2, 102);
}

export function renderMinimap(mc: HTMLCanvasElement, state: GameState, map: GameMap) {
  const mctx = mc.getContext('2d');
  if (!mctx) return;
  mctx.fillStyle = '#151922';
  mctx.fillRect(0, 0, mc.width, mc.height);
  const sx = mc.width / map.w;
  const sy = mc.height / map.h;

  for (let y = 0; y < map.h; y++) {
    for (let x = 0; x < map.w; x++) {
      const g = map.ground[y][x];
      if (g.includes('road') || g === 'busway') mctx.fillStyle = '#3f4554';
      else if (g === 'rail_track') mctx.fillStyle = '#686b75';
      else if (g === 'water' || g === 'ocean_water' || g === 'irrigation_canal') mctx.fillStyle = '#2d82b5';
      else if (g === 'wood_pier' || g === 'wooden_bridge') mctx.fillStyle = '#a3673c';
      else if (g === 'village_dirt') mctx.fillStyle = '#b58d5d';
      else if (g === 'paddy_field') mctx.fillStyle = '#529e4c';
      else if (g === 'tea_field') mctx.fillStyle = '#3d8043';
      else if (g === 'sand_wet') mctx.fillStyle = '#d1b382';
      else if (g === 'sand') mctx.fillStyle = '#f0dbb0';
      else if (g === 'stone_path') mctx.fillStyle = '#9b948b';
      else if (g.includes('mountain_grass')) mctx.fillStyle = '#396e47';
      else if (g.includes('grass')) mctx.fillStyle = '#447037';
      else mctx.fillStyle = '#756f68';
      mctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy));
    }
  }

  for (const b of map.buildings) {
    mctx.fillStyle = b.roof;
    mctx.fillRect(b.x * sx, b.y * sy, b.w * sx, b.h * sy);
    mctx.strokeStyle = '#ddae52';
    mctx.lineWidth = 0.8;
    mctx.strokeRect(b.x * sx, b.y * sy, b.w * sx, b.h * sy);
  }

  // Crisp landmark abbreviations for quick map reading
  mctx.save();
  mctx.font = '700 7px "Plus Jakarta Sans", sans-serif';
  mctx.textAlign = 'center';
  mctx.textBaseline = 'middle';

  const shortTag: Record<string, string> = {
    kos: 'KOS',
    warung: 'YANTI',
    minimarket: 'MART',
    laundry: 'LND',
    kafe: 'KAFE',
    klinik: 'KLINIK',
    toko_bunga: 'BUNGA',
    kantor_properti: 'PROP',
    rumah_pribadi: 'RUMAH',
    apartemen: 'APT ASRI',
    apartemen_2: 'APT BARU',
    cluster_1: 'CLST',
    cluster_2: 'CLST',
    ruko1: 'APT',
    kantor: 'MENARA',
    kantor_kreatif: 'KREATIF',
    kantor_fintech: 'FINTECH',
    kantor_technova: 'TECH',
    coworking_kota: 'COWORK',
    mall: 'MALL',
    technova: 'RESTO',
    galeri: 'GALERI',
    villa_kabut: 'VILA',
    kedai_teh: 'TEH',
    pos_pendakian: 'POS',
    beach_warung: 'SEA',
    club_pantai: 'SURF',
    pasar_pantai: 'PASAR',
    mercusuar: 'MERC',
    rumah_keluarga: 'RUMAH',
    balai_desa: 'BALAI',
    pasar_desa: 'PASAR',
    kopi_desa: 'WARKOP',
    angkringan: 'ANGK',
    gym_tebet: 'GYM',
    perpus_tebet: 'PERPUS',
    toko_buku: 'BUKU',
    ruko_tebet: 'RUKO',
    hotel_sudirman: 'HOTEL',
    bank_pusat: 'BANK',
    bioskop_kota: 'BIOSKOP',
    lodge_pinus: 'LODGE',
    pasar_puncak: 'PASAR',
    agrowisata_stroberi: 'KEBUN',
    kafe_pantai: 'GELATO',
    resort_pantai: 'VILLA',
    lumbung_padi: 'LUMBUNG',
    surau_desa: 'SURAU',
    sekolah_desa: 'SD DESA'
  };

  const drawTag = (txt: string, cx: number, cy: number, color = '#fff7e6') => {
    mctx.fillStyle = 'rgba(12,10,16,0.78)';
    const w = Math.max(18, txt.length * 4.5 + 4);
    mctx.fillRect(cx - w / 2, cy - 4.5, w, 9);
    mctx.fillStyle = color;
    mctx.fillText(txt, cx, cy);
  };

  for (const b of map.buildings) {
    const tag = shortTag[b.id] || b.name.slice(0, 4);
    drawTag(tag, (b.x + b.w / 2) * sx, (b.y + b.h / 2) * sy, '#ffe599');
  }

  for (const pr of map.props) {
    if (pr.type === 'shelter_tj') {
      drawTag('TJ', (pr.x + (pr.w || 2) / 2) * sx, (pr.y + 1) * sy, '#72b6f5');
    } else if (pr.type === 'terminal_bus') {
      drawTag('TERM', (pr.x + (pr.w || 2) / 2) * sx, (pr.y + 1) * sy, '#69db7c');
    } else if (pr.type === 'station_mrt') {
      drawTag('MRT', (pr.x + (pr.w || 2) / 2) * sx, (pr.y + 1) * sy, '#4ecdc4');
    } else if (pr.type === 'station_krl') {
      drawTag('KRL', (pr.x + (pr.w || 2) / 2) * sx, (pr.y + 1) * sy, '#ff8f8f');
    } else if (pr.type === 'hot_spring') {
      drawTag('PANAS', (pr.x + (pr.w || 2) / 2) * sx, (pr.y + 1) * sy, '#8be8fa');
    } else if (pr.type === 'fishing_spot') {
      drawTag('MANCING', (pr.x + 0.5) * sx, (pr.y - 1) * sy, '#80ed99');
    }
  }
  mctx.restore();

  // Active named NPC indicators on minimap
  for (const item of getActiveNPCsInMap(state, map.id)) {
    const nx = item.tx * sx;
    const ny = item.ty * sy;
    mctx.fillStyle = item.npc.romanceable ? '#ff7aa2' : '#74c69d';
    mctx.fillRect(nx - 1.5, ny - 1.5, 4, 4);
  }

  // Player indicator dot
  const px = (state.player.x / TILE) * sx;
  const py = (state.player.y / TILE) * sy;
  mctx.fillStyle = '#140f17';
  mctx.fillRect(px - 2.5, py - 2.5, 7, 7);
  mctx.fillStyle = '#ddae52';
  mctx.fillRect(px - 1.5, py - 1.5, 5, 5);
}
