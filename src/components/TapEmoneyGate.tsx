import React, { useEffect, useRef, useState } from 'react';
import { rp } from '../game/data';

interface TapEmoneyGateProps {
  modeLabel: string;
  destLabel: string;
  fare: number;
  emoneyBalance: number;
  cashBalance: number;
  bankBalance: number;
  onTopUp: () => void;
  onTapSuccess: () => void;
  onCancel: () => void;
}

export const TapEmoneyGate: React.FC<TapEmoneyGateProps> = ({
  modeLabel,
  destLabel,
  fare,
  emoneyBalance,
  cashBalance,
  bankBalance,
  onTopUp,
  onTapSuccess,
  onCancel
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const readerRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const [dragging, setDragging] = useState(false);
  const [overReader, setOverReader] = useState(false);
  const [status, setStatus] = useState<'idle' | 'success' | 'low_balance'>('idle');
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragStartRef = useRef<{ px: number; py: number; ox: number; oy: number }>({
    px: 0,
    py: 0,
    ox: 0,
    oy: 0
  });

  useEffect(() => {
    if (status === 'low_balance' && emoneyBalance >= fare) {
      setStatus('idle');
    }
  }, [emoneyBalance, fare, status]);

  const checkOverlap = (): boolean => {
    const r = readerRef.current?.getBoundingClientRect();
    const c = cardRef.current?.getBoundingClientRect();
    if (!r || !c) return false;
    const cx = c.left + c.width / 2;
    const cy = c.top + c.height / 2;
    return cx >= r.left - 18 && cx <= r.right + 18 && cy >= r.top - 18 && cy <= r.bottom + 18;
  };

  const triggerSuccess = () => {
    if (emoneyBalance < fare) {
      setStatus('low_balance');
      setPos({ x: 0, y: 0 });
      setOverReader(false);
      return;
    }
    setStatus('success');
    setOverReader(true);
    window.setTimeout(() => {
      onTapSuccess();
    }, 820);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (status === 'success') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = { px: e.clientX, py: e.clientY, ox: pos.x, oy: pos.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || status === 'success') return;
    const dx = e.clientX - dragStartRef.current.px;
    const dy = e.clientY - dragStartRef.current.py;
    const nextX = Math.max(-220, Math.min(220, dragStartRef.current.ox + dx));
    const nextY = Math.max(-240, Math.min(90, dragStartRef.current.oy + dy));
    setPos({ x: nextX, y: nextY });
    setOverReader(checkOverlap());
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
    setDragging(false);
    if (checkOverlap()) {
      triggerSuccess();
    } else {
      setPos({ x: 0, y: 0 });
      setOverReader(false);
    }
  };

  const isEnough = emoneyBalance >= fare;

  return (
    <div ref={stageRef} className="select-none space-y-3 text-xs">
      {/* Station Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#5b4436] pb-2">
        <div>
          <div className="font-bold text-[#f4d79b]">{modeLabel}</div>
          <div className="text-[11px] text-[#c9b7a3]">Tujuan: {destLabel}</div>
        </div>
        <div className="text-right font-mono-num">
          <div className="text-[11px] text-[#c9b7a3]">Tarif Tap-In</div>
          <div className="text-sm font-extrabold text-[#9ae6b4]">{rp(fare)}</div>
        </div>
      </div>

      {/* Turnstile Gate Scene */}
      <div className="relative overflow-hidden rounded-lg border border-[#4a5568] bg-gradient-to-b from-[#2b3442] via-[#1f2631] to-[#171c24] p-4 shadow-inner">
        {/* Floor yellow tactile guide strip */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-[repeating-linear-gradient(90deg,#d69e2e_0px,#d69e2e_18px,#b7791f_18px,#b7791f_22px)] opacity-25" />

        <div className="relative flex flex-col items-center gap-4">
          {/* Stainless Turnstile Housing */}
          <div className="relative flex w-full max-w-[380px] items-center justify-between rounded-md border-2 border-[#718096] bg-gradient-to-b from-[#cbd5e0] via-[#a0aec0] to-[#718096] px-4 py-3 shadow-[0_10px_24px_rgba(0,0,0,0.45)]">
            {/* Animated Gate Barrier Flap */}
            <div className="flex flex-1 flex-col items-center pr-3">
              <div className="mb-1 flex items-center gap-1.5 text-[10px] font-extrabold tracking-wider text-[#1a202c]">
                <span
                  className={`inline-block h-2.5 w-2.5 rounded-full border border-black/30 shadow ${
                    status === 'success'
                      ? 'bg-[#22c55e] shadow-[0_0_10px_#22c55e]'
                      : status === 'low_balance'
                      ? 'bg-[#ef4444] shadow-[0_0_10px_#ef4444]'
                      : 'bg-[#f59e0b]'
                  }`}
                />
                <span>
                  {status === 'success'
                    ? 'GERBANG TERBUKA'
                    : status === 'low_balance'
                    ? 'SALDO KURANG'
                    : 'GERBANG TERKUNCI'}
                </span>
              </div>
              <div className="relative h-14 w-full overflow-hidden rounded border border-[#4a5568] bg-[#1a202c]">
                {/* Glass barrier doors */}
                <div
                  className={`absolute inset-y-1.5 left-1.5 w-[44%] rounded-sm border border-[#e53e3e]/70 bg-gradient-to-r from-[#fc8181]/75 to-[#f56565]/55 transition-transform duration-500 ${
                    status === 'success' ? '-translate-x-full border-[#48bb78] from-[#68d391]/70' : 'translate-x-0'
                  }`}
                />
                <div
                  className={`absolute inset-y-1.5 right-1.5 w-[44%] rounded-sm border border-[#e53e3e]/70 bg-gradient-to-l from-[#fc8181]/75 to-[#f56565]/55 transition-transform duration-500 ${
                    status === 'success' ? 'translate-x-full border-[#48bb78] from-[#68d391]/70' : 'translate-x-0'
                  }`}
                />
                <div className="absolute inset-0 flex items-center justify-center text-[11px] font-black tracking-widest text-[#e2e8f0]">
                  {status === 'success' ? '▲ SILAKAN MASUK ▲' : '✕ TAP IN'}
                </div>
              </div>
            </div>

            {/* RFID Tap Pad */}
            <div
              ref={readerRef}
              className={`relative flex h-24 w-28 shrink-0 flex-col items-center justify-center rounded-md border-2 transition-all duration-150 ${
                status === 'success'
                  ? 'border-[#22c55e] bg-[#064e3b] shadow-[0_0_22px_rgba(34,197,94,0.75)]'
                  : overReader
                  ? 'scale-105 border-[#38bdf8] bg-[#0c4a6e] shadow-[0_0_20px_rgba(56,189,248,0.8)]'
                  : 'border-[#1e293b] bg-[#0f172a] shadow-[inset_0_2px_8px_rgba(0,0,0,0.65)]'
              }`}
            >
              {/* Contactless wave icon */}
              <svg
                viewBox="0 0 36 36"
                fill="none"
                stroke={status === 'success' ? '#4ade80' : overReader ? '#7dd3fc' : '#38bdf8'}
                strokeWidth="2.4"
                strokeLinecap="round"
                className="h-9 w-9"
              >
                <circle cx="11" cy="18" r="2.2" fill="currentColor" stroke="none" />
                <path d="M16 13.5a7 7 0 0 1 0 9" />
                <path d="M20.5 10a12 12 0 0 1 0 16" />
                <path d="M25 6.5a17 17 0 0 1 0 23" />
              </svg>
              <span
                className={`mt-1 text-[9.5px] font-black tracking-wide ${
                  status === 'success' ? 'text-[#86efac]' : 'text-[#bae6fd]'
                }`}
              >
                {status === 'success' ? 'BERHASIL!' : overReader ? 'LEPAS!' : 'TAP DI SINI'}
              </span>
            </div>
          </div>

          {/* Instruction Copy */}
          <div className="text-center text-[11.5px] text-[#e2e8f0]">
            {status === 'success'
              ? 'Beep! Saldo terpotong, gerbang otomatis terbuka...'
              : status === 'low_balance'
              ? 'Saldo E-Money belum cukup. Isi ulang dulu di bawah ini.'
              : 'Geser kartu E-Money dengan mouse/sentuhan ke kotak biru RFID di atas.'}
          </div>

          {/* Draggable Indonesian E-Money Card */}
          <div className="relative flex h-28 w-full items-center justify-center pt-1">
            <div
              ref={cardRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{
                transform: `translate(${pos.x}px, ${pos.y}px) rotate(${dragging ? -4 : 0}deg)`,
                touchAction: 'none'
              }}
              className={`relative z-20 flex h-24 w-44 flex-col justify-between rounded-lg border border-[#f6d365]/70 bg-gradient-to-br from-[#1e3a5f] via-[#1b4965] to-[#0f2940] p-2.5 text-white shadow-[0_12px_26px_rgba(0,0,0,0.55)] ${
                status === 'success' ? 'cursor-default opacity-80' : dragging ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[10px] font-extrabold tracking-widest text-[#f6d365]">e-Money</div>
                  <div className="text-[8.5px] text-[#93c5fd]">NusaTransit Card</div>
                </div>
                {/* EMV Gold Chip */}
                <div className="h-5 w-7 rounded-[3px] border border-[#b7791f] bg-gradient-to-br from-[#fef08a] to-[#d69e2e]" />
              </div>

              <div>
                <div className="text-[9px] text-[#bfdbfe]">Saldo Kartu</div>
                <div
                  className={`text-sm font-black font-mono-num ${
                    isEnough ? 'text-[#fef08a]' : 'text-[#fca5a5]'
                  }`}
                >
                  {rp(emoneyBalance)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Low Balance Helper / Fallback Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {!isEnough && (
            <button
              type="button"
              disabled={bankBalance < 50000 && cashBalance < 50000}
              onClick={onTopUp}
              className="cursor-pointer rounded bg-[#b7791f] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#d69e2e] disabled:cursor-not-allowed disabled:bg-[#4a5568]"
            >
              Top-Up Cepat +Rp 50.000
            </button>
          )}
          <span className="text-[10.5px] text-[#b8a99a] font-mono-num">
            Tunai {rp(cashBalance)} · Bank {rp(bankBalance)}
          </span>
        </div>

        <button
          type="button"
          onClick={onCancel}
          disabled={status === 'success'}
          className="cursor-pointer rounded border border-[#6b4f3a] bg-[#2a1f1c] px-3 py-1.5 text-[11px] font-semibold text-[#e6d7c3] hover:border-[#d6a96f] disabled:opacity-50"
        >
          Batal
        </button>
      </div>
    </div>
  );
};
