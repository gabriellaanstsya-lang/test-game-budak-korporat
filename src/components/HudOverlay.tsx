import React, { useState } from 'react';
import { DAYS, formatClock, MONTHS, NPCS, rp, STORY_CHAPTERS } from '../game/data';
import { MAPS } from '../game/maps';
import { GameState } from '../game/types';

interface HudOverlayProps {
  state: GameState;
  objectiveText: string;
  toasts: { id: number; text: string }[];
  touchEnabled: boolean;
  minimapRef: React.RefObject<HTMLCanvasElement | null>;
  onOpenPhone: () => void;
  onOpenBag: () => void;
  onOpenStatus: () => void;
  onOpenStory: () => void;
  onOpenMap: () => void;
  onOpenPause: () => void;
  onOpenNotifications?: () => void;
  onOpenCalendar?: () => void;
  onToggleTouch: () => void;
  onInteract: () => void;
  onInteractPartner?: () => void;
  onTouchDir: (dir: string, pressed: boolean) => void;
}

const PixelIcon: React.FC<{ name: string; className?: string }> = ({ name, className = 'h-4 w-4 shrink-0' }) => {
  switch (name) {
    case 'hunger':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="6" y="3" width="5" height="5" fill="#e58c44" />
          <rect x="5" y="4" width="7" height="4" fill="#d97530" />
          <rect x="7" y="2" width="3" height="1" fill="#f5b371" />
          <rect x="7" y="4" width="2" height="1" fill="#f7c894" />
          <rect x="4" y="8" width="2" height="2" fill="#e8dcc8" />
          <rect x="3" y="10" width="2" height="2" fill="#e8dcc8" />
          <rect x="2" y="11" width="2" height="2" fill="#d4c4aa" />
          <rect x="11" y="5" width="1" height="2" fill="#a8501c" />
        </svg>
      );
    case 'thirst':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="7" y="2" width="2" height="2" fill="#5cb8f5" />
          <rect x="6" y="4" width="4" height="2" fill="#46a3e6" />
          <rect x="5" y="6" width="6" height="3" fill="#3a92d4" />
          <rect x="4" y="9" width="8" height="3" fill="#2e7fc2" />
          <rect x="5" y="12" width="6" height="2" fill="#246aa8" />
          <rect x="6" y="7" width="1" height="3" fill="#a8e0ff" />
          <rect x="7" y="5" width="1" height="2" fill="#d4f2ff" />
        </svg>
      );
    case 'energy':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="8" y="1" width="3" height="3" fill="#ffd966" />
          <rect x="6" y="4" width="4" height="3" fill="#f5c042" />
          <rect x="4" y="7" width="7" height="2" fill="#ffd966" />
          <rect x="7" y="9" width="3" height="3" fill="#f5c042" />
          <rect x="5" y="12" width="3" height="3" fill="#e6a525" />
        </svg>
      );
    case 'hygiene':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="4" y="5" width="8" height="6" fill="#5ed68e" />
          <rect x="5" y="4" width="6" height="8" fill="#46bd77" />
          <rect x="6" y="6" width="2" height="1" fill="#b8f7cf" />
          <rect x="11" y="2" width="2" height="2" fill="#d9ffe7" />
          <rect x="2" y="3" width="2" height="2" fill="#9ef2be" />
          <rect x="11" y="11" width="2" height="2" fill="#b8f7cf" />
        </svg>
      );
    case 'mood':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="3" y="4" width="4" height="3" fill="#eb5e7a" />
          <rect x="9" y="4" width="4" height="3" fill="#eb5e7a" />
          <rect x="2" y="5" width="12" height="3" fill="#e04c6a" />
          <rect x="3" y="8" width="10" height="2" fill="#d43f5e" />
          <rect x="5" y="10" width="6" height="2" fill="#bf3250" />
          <rect x="7" y="12" width="2" height="2" fill="#a82843" />
          <rect x="4" y="5" width="2" height="1" fill="#ffb3c2" />
        </svg>
      );
    case 'health':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="6" y="2" width="4" height="12" fill="#5ed68e" />
          <rect x="2" y="6" width="12" height="4" fill="#5ed68e" />
          <rect x="7" y="3" width="2" height="10" fill="#8df0b4" />
          <rect x="3" y="7" width="10" height="2" fill="#8df0b4" />
        </svg>
      );
    case 'pin':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="5" y="2" width="6" height="6" fill="#e8be6b" />
          <rect x="4" y="3" width="8" height="4" fill="#d9a54a" />
          <rect x="7" y="4" width="2" height="2" fill="#3a281d" />
          <rect x="6" y="8" width="4" height="3" fill="#c79238" />
          <rect x="7" y="11" width="2" height="3" fill="#a87628" />
        </svg>
      );
    case 'weather':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="4" y="7" width="8" height="4" fill="#dfe4eb" />
          <rect x="5" y="5" width="5" height="3" fill="#eef1f5" />
          <rect x="3" y="8" width="10" height="3" fill="#c7ced9" />
          <rect x="4" y="10" width="8" height="1" fill="#adb6c4" />
        </svg>
      );
    case 'cash':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="1" y="4" width="14" height="8" fill="#3c734b" />
          <rect x="2" y="5" width="12" height="6" fill="#5aa86e" />
          <rect x="6" y="6" width="4" height="4" fill="#9de3ae" />
          <rect x="3" y="6" width="1" height="1" fill="#2c5737" />
          <rect x="12" y="9" width="1" height="1" fill="#2c5737" />
        </svg>
      );
    case 'card':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="1" y="4" width="14" height="8" fill="#3d6182" />
          <rect x="2" y="5" width="12" height="6" fill="#5885ad" />
          <rect x="1" y="6" width="14" height="2" fill="#253b52" />
          <rect x="3" y="9" width="3" height="2" fill="#ebd278" />
        </svg>
      );
    case 'phone':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="4" y="1" width="8" height="14" fill="#2b3847" />
          <rect x="5" y="2" width="6" height="11" fill="#5ba3d9" />
          <rect x="6" y="3" width="3" height="4" fill="#9cd4ff" />
          <rect x="7" y="13" width="2" height="1" fill="#d9e4ed" />
        </svg>
      );
    case 'bag':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="6" y="2" width="4" height="2" fill="#8f5a38" />
          <rect x="3" y="4" width="10" height="10" fill="#b87646" />
          <rect x="4" y="5" width="8" height="4" fill="#d4935d" />
          <rect x="4" y="9" width="8" height="4" fill="#9e6237" />
          <rect x="7" y="7" width="2" height="2" fill="#f0c878" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="1" y="3" width="14" height="10" fill="#8f5a38" />
          <rect x="2" y="4" width="5" height="8" fill="#f2e6cf" />
          <rect x="9" y="4" width="5" height="8" fill="#e6d6b8" />
          <rect x="7" y="3" width="2" height="10" fill="#6e4226" />
          <rect x="3" y="6" width="3" height="1" fill="#b09e82" />
          <rect x="3" y="8" width="3" height="1" fill="#b09e82" />
          <rect x="10" y="6" width="3" height="1" fill="#b09e82" />
        </svg>
      );
    case 'user':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="5" y="2" width="6" height="5" fill="#9a72cf" />
          <rect x="6" y="3" width="4" height="3" fill="#c09df0" />
          <rect x="3" y="9" width="10" height="5" fill="#7c56b0" />
          <rect x="4" y="10" width="8" height="3" fill="#a27bd6" />
        </svg>
      );
    case 'gear':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="6" y="1" width="4" height="14" fill="#9da9ba" />
          <rect x="1" y="6" width="14" height="4" fill="#9da9ba" />
          <rect x="3" y="3" width="10" height="10" fill="#c7d0dc" />
          <rect x="6" y="6" width="4" height="4" fill="#3a3330" />
        </svg>
      );
    case 'touch':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="6" y="2" width="3" height="7" fill="#e8ba8a" />
          <rect x="3" y="7" width="9" height="6" fill="#d9a573" />
          <rect x="4" y="8" width="7" height="4" fill="#f0c79e" />
          <rect x="9" y="5" width="2" height="3" fill="#e8ba8a" />
        </svg>
      );
    case 'bell':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="7" y="2" width="2" height="2" fill="#f0c875" />
          <rect x="5" y="4" width="6" height="5" fill="#e8b85a" />
          <rect x="4" y="8" width="8" height="3" fill="#d9a441" />
          <rect x="3" y="10" width="10" height="2" fill="#f0c875" />
          <rect x="7" y="12" width="2" height="2" fill="#c48f2d" />
        </svg>
      );
    case 'calendar':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="2" y="3" width="12" height="11" fill="#d6c8b6" />
          <rect x="2" y="3" width="12" height="3" fill="#857468" />
          <rect x="4" y="1" width="2" height="3" fill="#f2e6d5" />
          <rect x="10" y="1" width="2" height="3" fill="#f2e6d5" />
          <rect x="4" y="8" width="2" height="2" fill="#6b5c52" />
          <rect x="7" y="8" width="2" height="2" fill="#d9895b" />
          <rect x="10" y="8" width="2" height="2" fill="#6b5c52" />
          <rect x="4" y="11" width="2" height="2" fill="#6b5c52" />
        </svg>
      );
    case 'quest':
      return (
        <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
          <rect x="5" y="2" width="6" height="2" fill="#f0c875" />
          <rect x="6" y="4" width="4" height="4" fill="#d99a42" />
          <rect x="4" y="8" width="8" height="2" fill="#f0c875" />
          <rect x="7" y="10" width="2" height="4" fill="#b8c2cc" />
        </svg>
      );
    default:
      return null;
  }
};

export const HudOverlay: React.FC<HudOverlayProps> = ({
  state,
  objectiveText,
  toasts,
  touchEnabled,
  minimapRef,
  onOpenPhone,
  onOpenBag,
  onOpenStatus,
  onOpenStory,
  onOpenMap,
  onOpenPause,
  onOpenNotifications,
  onOpenCalendar,
  onToggleTouch,
  onInteract,
  onInteractPartner,
  onTouchDir
}) => {
  const [questOpen, setQuestOpen] = useState(true);
  const map = MAPS[state.mapId];
  const followingPartner = state.flags.followingPartnerId
    ? NPCS.find((n) => n.id === state.flags.followingPartnerId)
    : null;

  const needsList: { key: keyof typeof state.player.needs; label: string; icon: string; lowColor: string }[] = [
    { key: 'hunger', label: 'Lapar', icon: 'hunger', lowColor: '#e87e4d' },
    { key: 'thirst', label: 'Haus', icon: 'thirst', lowColor: '#ef6042' },
    { key: 'energy', label: 'Energi', icon: 'energy', lowColor: '#f0b842' },
    { key: 'hygiene', label: 'Bersih', icon: 'hygiene', lowColor: '#e0677a' },
    { key: 'mood', label: 'Mood', icon: 'mood', lowColor: '#df5c7a' },
    { key: 'health', label: 'Sehat', icon: 'health', lowColor: '#ef5350' }
  ];

  const activeChapter =
    STORY_CHAPTERS.find((c) => c.chapter === state.story.chapter) ||
    STORY_CHAPTERS[STORY_CHAPTERS.length - 1];
  const allChaptersDone = state.story.completed.length >= STORY_CHAPTERS.length;
  const xpPct = Math.min(100, Math.round((state.player.xp / Math.max(1, state.player.xpNext)) * 100));

  const glassCard =
    'rounded-[14px] border border-[#e7c887]/55 bg-[#1e2230]/84 shadow-[0_12px_30px_rgba(10,12,20,.38),inset_0_1px_rgba(255,255,255,.06)] backdrop-blur-xl';

  return (
    <>
      {/* TOP-LEFT: Compact Floating Time, Level, Location, Money & Collapsible Quest Tab */}
      <div className="pointer-events-none absolute top-3 left-3 z-20 flex flex-col gap-1.5 w-[238px]">
        <div className={`pointer-events-auto ${glassCard} px-3 py-2 text-[#f6ede0]`}>
          {/* Row 1: Date | Time | Weather */}
          <div className="flex items-center justify-between gap-1.5 text-[10.5px] font-medium text-[#ede1ce]">
            <span className="truncate">
              {DAYS[state.weekday].slice(0, 3)}, {state.day} {MONTHS[state.month - 1].slice(0, 3)}
            </span>
            <span className="text-[#d6c29d]/40">|</span>
            <span className="font-mono-num font-semibold text-[#f5d58e] shrink-0">
              {formatClock(state.timeMin)}
            </span>
            <span className="text-[#d6c29d]/40">|</span>
            <span className="flex items-center gap-1 shrink-0 text-[#dfe3ea]">
              <PixelIcon name="weather" className="h-3.5 w-3.5" />
              <span>{state.weather}</span>
            </span>
          </div>

          {/* Row 2: Level + slim gold EXP bar */}
          <div className="mt-1.5 flex items-center gap-2 border-t border-white/10 pt-1.5">
            <span className="text-[11px] font-semibold text-[#f7ebd9] shrink-0 font-mono-num">
              Lv. {state.player.level}
            </span>
            <div className="h-[5px] flex-1 overflow-hidden rounded-full bg-[#120e0c]/90 border border-[#d6c29d]/20">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#d4a24d] to-[#f7d883] transition-[width] duration-300"
                style={{ width: `${xpPct}%` }}
              />
            </div>
            <span className="text-[9.5px] text-[#cbbca8] font-mono-num shrink-0">
              {state.player.xp}/{state.player.xpNext}
            </span>
          </div>

          {/* Row 3: Location */}
          <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-[#f2e5d0]">
            <PixelIcon name="pin" className="h-3.5 w-3.5" />
            <span className="truncate">{map.name}</span>
          </div>

          {/* Row 4: Cash & Bank Side by Side */}
          <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-white/10 pt-1.5 text-[10.5px] font-semibold font-mono-num">
            <span className="flex items-center gap-1 text-[#c9e8b8] truncate">
              <PixelIcon name="cash" className="h-3.5 w-3.5" />
              <span className="truncate">{rp(state.finances.cash)}</span>
            </span>
            <span className="flex items-center gap-1 text-[#b2d6f0] shrink-0">
              <PixelIcon name="card" className="h-3.5 w-3.5" />
              <span>{rp(state.finances.bank)}</span>
            </span>
          </div>
        </div>

        {/* Collapsible Quest Tab */}
        <div className="pointer-events-auto flex items-stretch gap-1">
          <button
            type="button"
            onClick={onOpenStory}
            title="Buka Jurnal Kisah Utama [J]"
            className={`${glassCard} flex-1 min-w-0 cursor-pointer px-2.5 py-1.5 text-left transition hover:border-[#f0cf88]/65`}
          >
            <div className="flex items-center justify-between gap-1 text-[10.5px] font-semibold text-[#f5d58e]">
              <span className="flex items-center gap-1 truncate">
                <PixelIcon name="quest" className="h-3 w-3" />
                <span className="truncate">{allChaptersDone ? 'Kisah Tamat' : activeChapter.title}</span>
              </span>
              <span className="shrink-0 text-[9.5px] text-[#cbbca8] font-mono-num">[J]</span>
            </div>
            {questOpen && (
              <div className="mt-0.5 line-clamp-1 text-[10px] text-[#dfd1be]">{objectiveText}</div>
            )}
          </button>
          <button
            type="button"
            onClick={() => setQuestOpen((v) => !v)}
            title={questOpen ? 'Lipat panel misi' : 'Buka panel misi'}
            className={`${glassCard} flex w-6 shrink-0 cursor-pointer items-center justify-center text-[#d9cbb7] transition hover:border-[#f0cf88]/65 hover:text-[#f5d58e]`}
          >
            <svg
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className={`h-3 w-3 transition-transform duration-150 ${questOpen ? '' : 'rotate-180'}`}
            >
              <path d="M7.5 2.5L4 6l3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* Partner Companion pill tucked neatly underneath when active */}
        {followingPartner && onInteractPartner && (
          <button
            type="button"
            onClick={onInteractPartner}
            className="pointer-events-auto flex w-full cursor-pointer items-center justify-between gap-2 rounded-[10px] border border-[#e398b2]/55 bg-[#2e1e24]/85 px-2.5 py-1.5 text-[10.5px] font-medium text-[#ffe0ec] shadow-md backdrop-blur-[6px] transition hover:border-[#f5aec7]"
          >
            <span className="truncate">{followingPartner.name} menemani</span>
            <span className="shrink-0 text-[9.5px] text-[#ffc2d7]">Sapa</span>
          </button>
        )}
      </div>

      {/* TOP-CENTER: Slim Horizontal Capsule Status Bar (6 Colored Pixel Icons + %) */}
      <div className="pointer-events-auto absolute top-3 left-1/2 z-20 hidden -translate-x-1/2 md:flex items-center gap-1 rounded-full border border-[#e7c887]/55 bg-[#1e2230]/88 px-2 py-1.5 shadow-[0_8px_24px_rgba(12,8,7,0.42)] backdrop-blur-[6px]">
        {needsList.map((n) => {
          const val = Math.round(state.player.needs[n.key]);
          const isLow = val <= 30;
          return (
            <div
              key={n.key}
              title={`${n.label}: ${val}%`}
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold font-mono-num transition-colors ${
                isLow
                  ? 'border border-[#ef6343]/90 bg-[#3a1f1a]/88 text-[#ffd7cc]'
                  : 'border border-white/10 bg-[#181412]/72 text-[#f4ead9]'
              }`}
            >
              <PixelIcon name={n.icon} className="h-3.5 w-3.5" />
              <span>{val}%</span>
            </div>
          );
        })}
      </div>

      {/* Mobile compact needs fallback: keep all six needs visible without hiding data. */}
      <div className="pointer-events-auto absolute top-3 left-1/2 z-20 flex max-w-[calc(100vw-270px)] -translate-x-1/2 flex-wrap items-center justify-center gap-0.5 rounded-2xl border border-[#e7c887]/45 bg-[#1e2230]/88 px-1.5 py-1 backdrop-blur-[6px] md:hidden">
        {needsList.map((n) => {
          const val = Math.round(state.player.needs[n.key]);
          const isLow = val <= 30;
          return (
            <div
              key={n.key}
              title={`${n.label}: ${val}%`}
              className={`flex items-center gap-0.5 rounded-full px-1 py-0.5 text-[9px] font-semibold font-mono-num ${
                isLow ? 'border border-[#ef6343]/90 bg-[#3a1f1a]/70 text-[#ffd7cc]' : 'text-[#f4ead9]'
              }`}
            >
              <PixelIcon name={n.icon} className="h-3 w-3" />
              <span>{val}</span>
            </div>
          );
        })}
      </div>

      {/* TOP-RIGHT: Clean & Open — Only 2 Small Icon Buttons (Bell & Calendar) */}
      <div className="pointer-events-auto absolute top-3 right-3 z-20 flex items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenNotifications || onOpenPhone}
          title="Notifikasi & Pesan"
          className={`${glassCard} relative flex h-9 w-9 cursor-pointer items-center justify-center transition hover:border-[#f0cf88]/70 hover:bg-[#302825]/88`}
        >
          <PixelIcon name="bell" className="h-4 w-4" />
          {state.phone.unread > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#e0524f] px-1 text-[9px] font-bold text-white font-mono-num">
              {state.phone.unread}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={onOpenCalendar || onOpenStatus}
          title="Kalender & Jadwal"
          className={`${glassCard} flex h-9 w-9 cursor-pointer items-center justify-center transition hover:border-[#f0cf88]/70 hover:bg-[#302825]/88`}
        >
          <PixelIcon name="calendar" className="h-4 w-4" />
        </button>
      </div>

      {/* BOTTOM-CENTER: Floating App Dock (6 Rounded-Square Buttons — NO Duplicate Map Button) */}
      <div className="pointer-events-auto absolute bottom-3 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-[16px] border border-[#e7c887]/55 bg-[#1e2230]/90 px-2.5 py-1.5 shadow-[0_10px_28px_rgba(12,8,7,0.52)] backdrop-blur-[8px]">
        {[
          { label: 'Ponsel (E)', icon: 'phone', onClick: onOpenPhone, badge: state.phone.unread },
          { label: 'Tas', icon: 'bag', onClick: onOpenBag },
          { label: 'Cerita (J)', icon: 'book', onClick: onOpenStory },
          { label: 'Profil', icon: 'user', onClick: onOpenStatus },
          { label: 'Menu', icon: 'gear', onClick: onOpenPause },
          { label: 'Touch', icon: 'touch', onClick: onToggleTouch, active: touchEnabled }
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={item.onClick}
            className={`relative flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-[11px] px-2.5 py-1.5 transition hover:bg-white/10 active:translate-y-0.5 min-w-[54px] sm:min-w-[60px] ${
              item.active ? 'bg-[#d6c29d]/20 ring-1 ring-[#f0cf88]/60' : ''
            }`}
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-[8px] border border-white/10 bg-[#1a1514]/80 shadow-inner">
              <PixelIcon name={item.icon} className="h-4 w-4" />
            </div>
            <span className="text-[9.5px] font-medium tracking-tight text-[#ebe0cf] whitespace-nowrap">
              {item.label}
            </span>
            {item.badge && item.badge > 0 ? (
              <span className="absolute top-0.5 right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#e0524f] px-1 text-[9px] font-bold text-white font-mono-num">
                {item.badge}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {/* BOTTOM-RIGHT: Modern Circular GPS-Style Minimap ("Peta [M]") */}
      <button
        type="button"
        onClick={onOpenMap}
        title="Buka Peta [M]"
        className="pointer-events-auto absolute right-3 bottom-3 z-20 flex cursor-pointer flex-col items-center gap-1 group"
      >
        <div className="relative h-[108px] w-[108px] sm:h-[118px] sm:w-[118px] overflow-hidden rounded-full border-2 border-[#e7c887]/70 bg-[#1e2230]/94 shadow-[0_10px_28px_rgba(12,8,7,0.58),inset_0_0_0_2px_rgba(36,30,28,0.85)] transition group-hover:border-[#f2d085]">
          <canvas
            ref={minimapRef}
            width={144}
            height={144}
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/15" />
        </div>
        <div className="flex items-center gap-1 rounded-full border border-[#d6c29d]/35 bg-[#241e1c]/84 px-2.5 py-0.5 text-[10px] font-medium text-[#f2e6d5] backdrop-blur-[4px] transition group-hover:border-[#f2d085]/75">
          <PixelIcon name="pin" className="h-3 w-3" />
          <span>Peta [M]</span>
        </div>
      </button>

      {/* Touch D-Pad Controls */}
      {touchEnabled && (
        <div className="pointer-events-none fixed inset-0 z-25">
          <div className="pointer-events-auto absolute bottom-24 left-4 grid h-[126px] w-[126px] grid-cols-3 grid-rows-3 gap-1.5">
            <div />
            <button
              type="button"
              onPointerDown={() => onTouchDir('w', true)}
              onPointerUp={() => onTouchDir('w', false)}
              onPointerLeave={() => onTouchDir('w', false)}
              className="rounded-lg border border-[#e7c887]/55 bg-[#1e2230]/86 text-sm font-bold text-[#f7ebd9] backdrop-blur-[4px] touch-none"
            >
              ▲
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => onTouchDir('a', true)}
              onPointerUp={() => onTouchDir('a', false)}
              onPointerLeave={() => onTouchDir('a', false)}
              className="rounded-lg border border-[#e7c887]/55 bg-[#1e2230]/86 text-sm font-bold text-[#f7ebd9] backdrop-blur-[4px] touch-none"
            >
              ◀
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => onTouchDir('d', true)}
              onPointerUp={() => onTouchDir('d', false)}
              onPointerLeave={() => onTouchDir('d', false)}
              className="rounded-lg border border-[#e7c887]/55 bg-[#1e2230]/86 text-sm font-bold text-[#f7ebd9] backdrop-blur-[4px] touch-none"
            >
              ▶
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => onTouchDir('s', true)}
              onPointerUp={() => onTouchDir('s', false)}
              onPointerLeave={() => onTouchDir('s', false)}
              className="rounded-lg border border-[#e7c887]/55 bg-[#1e2230]/86 text-sm font-bold text-[#f7ebd9] backdrop-blur-[4px] touch-none"
            >
              ▼
            </button>
            <div />
          </div>
          <div className="pointer-events-auto absolute right-4 bottom-36 flex gap-2.5">
            <button
              type="button"
              onClick={onInteract}
              className="h-14 w-14 rounded-full border border-[#f0cf88]/65 bg-[#241e1c]/85 text-[11px] font-bold text-[#f7ebd9] backdrop-blur-[4px] touch-none"
            >
              AKSI
            </button>
          </div>
        </div>
      )}

      {/* Toasts positioned cleanly below top-center status bar */}
      <div className="pointer-events-none fixed top-16 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center gap-1.5">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="toast-enter rounded-full border border-[#d6c29d]/55 bg-[#241e1c]/90 px-4 py-1.5 text-[11.5px] font-medium text-[#f7eedf] shadow-lg backdrop-blur-[6px]"
          >
            {t.text}
          </div>
        ))}
      </div>
    </>
  );
};
