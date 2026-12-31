import React, { useEffect, useState } from 'react';
import { AUDIO } from '../game/audio';
import { CharacterSpec, DialogState } from '../game/types';

interface DialogOverlayProps {
  dialog: DialogState | null;
}

export const AnimePortrait: React.FC<{
  name: string;
  accent?: string;
  spec?: CharacterSpec;
  compact?: boolean;
}> = ({ name, accent = '#ffd166', spec, compact = false }) => {
  const skin = spec?.skin || '#d9a47e';
  const hair = spec?.hair || '#261e1c';
  const shirt = spec?.shirt || '#2b9348';
  const tie = spec?.tie || null;
  const apron = spec?.apron || false;
  const longHair = spec?.longHair || false;
  const glasses = spec?.glasses || false;
  const cap = spec?.cap;
  const p = spec?.portrait;

  let nameHash = 0;
  for (let i = 0; i < name.length; i++) {
    nameHash = (nameHash * 31 + name.charCodeAt(i)) >>> 0;
  }
  const maleFallbacks = ['short', 'spiky', 'side'] as const;
  const femaleFallbacks = ['wavy', 'bob', 'ponytail', 'bun'] as const;
  const fallbackEyes = ['#2c1e24', '#3b2c20', '#233042', '#3d2430', '#1f2b24'];
  const hairStyle =
    p?.hairStyle ||
    (longHair
      ? femaleFallbacks[nameHash % femaleFallbacks.length]
      : maleFallbacks[nameHash % maleFallbacks.length]);
  const outfitStyle = p?.outfitStyle || (apron ? 'apron' : tie ? 'blazer' : 'casual');
  const eyeColor = p?.eyeColor || fallbackEyes[(nameHash >> 2) % fallbackEyes.length];
  const bgTint = p?.bgTint || accent;

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-end overflow-hidden bg-gradient-to-b from-[#231d2c] via-[#1b1824] to-[#110e16]">
      <div
        className="absolute inset-0 opacity-28"
        style={{
          background: `radial-gradient(circle at 50% 28%, ${bgTint}, transparent 72%)`
        }}
      />
      <svg
        viewBox="0 0 160 210"
        className={compact ? 'relative z-10 h-full w-full scale-[1.18] translate-y-2' : 'relative z-10 h-[96%] w-[96%]'}
        aria-hidden="true"
      >
        {/* Back Hair Layer */}
        {hairStyle === 'wavy' && (
          <path
            d="M34 62 C26 112, 24 156, 32 198 L128 198 C136 156, 134 112, 126 62 C116 26, 44 26, 34 62 Z"
            fill={hair}
            stroke="#140f12"
            strokeWidth="3"
          />
        )}
        {hairStyle === 'bob' && (
          <path
            d="M36 60 C32 98, 34 126, 44 138 L116 138 C126 126, 128 98, 124 60 C116 28, 44 28, 36 60 Z"
            fill={hair}
            stroke="#140f12"
            strokeWidth="3"
          />
        )}
        {hairStyle === 'ponytail' && (
          <>
            <path
              d="M108 66 C132 76, 140 128, 130 176 C120 156, 118 118, 108 92 Z"
              fill={hair}
              stroke="#140f12"
              strokeWidth="3"
            />
            <circle cx="112" cy="70" r="6" fill={accent} stroke="#140f12" strokeWidth="2" />
          </>
        )}
        {hairStyle === 'bun' && (
          <>
            <circle cx="80" cy="30" r="17" fill={hair} stroke="#140f12" strokeWidth="3" />
            <path d="M68 38 Q80 34 92 38" stroke={accent} strokeWidth="3" fill="none" />
          </>
        )}
        {hairStyle === 'hijab' && (
          <path
            d="M34 68 C32 32, 128 32, 126 68 C132 114, 134 164, 136 206 L24 206 C26 164, 28 114, 34 68 Z"
            fill={shirt}
            stroke="#140f12"
            strokeWidth="3.2"
          />
        )}

        {/* Torso & Outfit */}
        <path
          d="M18 210 C22 150, 44 136, 80 136 C116 136, 138 150, 142 210 Z"
          fill={outfitStyle === 'doctor' ? '#f4f7fb' : shirt}
          stroke="#140f12"
          strokeWidth="3.5"
        />
        {outfitStyle === 'blazer' && (
          <>
            <path d="M46 138 L68 184 L80 176 L92 184 L114 138" fill="#1f2533" stroke="#140f12" strokeWidth="2.5" />
            <path d="M58 138 L80 176 L102 138 Z" fill="#f7efe4" stroke="#140f12" strokeWidth="2" />
          </>
        )}
        {outfitStyle === 'hoodie' && (
          <>
            <path d="M48 140 Q80 162 112 140" fill="none" stroke="#140f12" strokeWidth="3" />
            <line x1="70" y1="152" x2="68" y2="176" stroke="#f4f1ea" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="90" y1="152" x2="92" y2="176" stroke="#f4f1ea" strokeWidth="2.4" strokeLinecap="round" />
          </>
        )}
        {outfitStyle === 'doctor' && (
          <>
            <path d="M58 138 L80 174 L102 138 Z" fill={shirt} stroke="#140f12" strokeWidth="2" />
            <path d="M56 144 Q52 178 68 190" fill="none" stroke="#2f3b4c" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M104 144 Q108 178 92 190" fill="none" stroke="#2f3b4c" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="92" cy="190" r="4.5" fill="#9fb2c9" stroke="#140f12" strokeWidth="1.5" />
          </>
        )}
        {outfitStyle === 'batik' && (
          <>
            <path d="M58 138 L80 170 L102 138 Z" fill="#4f2d1d" stroke="#140f12" strokeWidth="2" />
            <circle cx="52" cy="168" r="5" fill="#ffd166" opacity="0.7" />
            <circle cx="108" cy="168" r="5" fill="#ffd166" opacity="0.7" />
            <circle cx="64" cy="190" r="4" fill="#ffd166" opacity="0.65" />
            <circle cx="96" cy="190" r="4" fill="#ffd166" opacity="0.65" />
          </>
        )}
        {outfitStyle === 'sport' && (
          <>
            <path d="M60 138 L80 162 L100 138" fill="none" stroke="#ffffff" strokeWidth="3" />
            <path d="M36 168 L52 210 M124 168 L108 210" stroke="#ffffff" strokeWidth="3" opacity="0.65" />
          </>
        )}
        {outfitStyle === 'beach' && (
          <path d="M62 138 Q80 162 98 138" fill={skin} stroke="#140f12" strokeWidth="2" />
        )}
        {outfitStyle === 'casual' && (
          <path d="M62 138 Q80 156 98 138" fill="#f7efe4" stroke="#140f12" strokeWidth="2" />
        )}

        {tie && outfitStyle !== 'hoodie' && outfitStyle !== 'sport' && (
          <path d="M75 142 L85 142 L83 182 L80 190 L77 182 Z" fill={tie} stroke="#140f12" strokeWidth="1.5" />
        )}
        {(apron || outfitStyle === 'apron') && (
          <path d="M48 150 L112 150 L118 210 L42 210 Z" fill="#f4efe6" stroke="#140f12" strokeWidth="2.5" />
        )}

        {/* Neck */}
        <rect x="68" y="114" width="24" height="28" rx="8" fill={skin} stroke="#140f12" strokeWidth="3" />
        {/* Ears */}
        {hairStyle !== 'hijab' && (
          <>
            <circle cx="45" cy="88" r="7" fill={skin} stroke="#140f12" strokeWidth="2.5" />
            <circle cx="115" cy="88" r="7" fill={skin} stroke="#140f12" strokeWidth="2.5" />
          </>
        )}

        {/* Head */}
        <path
          d="M46 68 C46 42, 114 42, 114 68 C116 106, 102 126, 80 128 C58 126, 44 106, 46 68 Z"
          fill={skin}
          stroke="#140f12"
          strokeWidth="3.5"
        />

        {/* Hair / Hijab Front */}
        {hairStyle === 'hijab' ? (
          <path
            d="M42 74 C44 34, 116 34, 118 74 C112 52, 48 52, 42 74 Z"
            fill={shirt}
            stroke="#140f12"
            strokeWidth="3"
          />
        ) : hairStyle === 'spiky' ? (
          <path
            d="M42 68 L38 48 L56 50 L62 32 L78 46 L94 30 L102 48 L120 46 L116 68 C102 52, 92 56, 80 62 C68 54, 54 54, 42 68 Z"
            fill={hair}
            stroke="#140f12"
            strokeWidth="3"
          />
        ) : hairStyle === 'side' ? (
          <path
            d="M42 68 C44 30, 116 30, 118 68 C104 52, 86 52, 56 76 C48 64, 44 62, 42 68 Z"
            fill={hair}
            stroke="#140f12"
            strokeWidth="3"
          />
        ) : (
          <path
            d="M42 66 C44 30, 116 30, 118 66 C106 54, 92 52, 80 64 C68 50, 52 54, 42 66 Z"
            fill={hair}
            stroke="#140f12"
            strokeWidth="3"
          />
        )}

        {/* Optional Cap */}
        {cap && (
          <>
            <path d="M41 58 C44 29, 116 29, 119 58 Z" fill={cap} stroke="#140f12" strokeWidth="3" />
            <path d="M36 58 Q80 47 125 60 L114 66 Q80 55 44 66 Z" fill={cap} stroke="#140f12" strokeWidth="2.5" />
          </>
        )}

        {/* Eyebrows */}
        <path d="M56 76 Q65 71 72 76" fill="none" stroke="#1c1412" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M88 76 Q95 71 104 76" fill="none" stroke="#1c1412" strokeWidth="2.8" strokeLinecap="round" />

        {/* Anime Eyes */}
        <ellipse cx="64" cy="86" rx="5.5" ry="6.2" fill="#ffffff" stroke="#140f12" strokeWidth="1.6" />
        <ellipse cx="96" cy="86" rx="5.5" ry="6.2" fill="#ffffff" stroke="#140f12" strokeWidth="1.6" />
        <ellipse cx="64" cy="86.5" rx="3.8" ry="4.8" fill={eyeColor} />
        <ellipse cx="96" cy="86.5" rx="3.8" ry="4.8" fill={eyeColor} />
        <circle cx="65.6" cy="84" r="1.7" fill="#ffffff" />
        <circle cx="97.6" cy="84" r="1.7" fill="#ffffff" />

        {/* Glasses */}
        {glasses && (
          <g fill="none" stroke="#2a2a36" strokeWidth="2.4">
            <rect x="52" y="78" width="23" height="15" rx="3.5" />
            <rect x="85" y="78" width="23" height="15" rx="3.5" />
            <line x1="75" y1="85" x2="85" y2="85" />
          </g>
        )}

        {/* Blush & Nose & Smile */}
        <ellipse cx="54" cy="96" rx="5" ry="2.5" fill="#e57a72" opacity="0.36" />
        <ellipse cx="106" cy="96" rx="5" ry="2.5" fill="#e57a72" opacity="0.36" />
        <path d="M79 94 L77 99 L81 99" fill="none" stroke="#a6694a" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M69 107 Q80 115 91 106" fill="none" stroke="#8c4435" strokeWidth="2.7" strokeLinecap="round" />
      </svg>
      <span className="sr-only">{name}</span>
    </div>
  );
};

export const DialogOverlay: React.FC<DialogOverlayProps> = ({ dialog }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [dialog?.portraitUrl, dialog?.name]);

  if (!dialog) return null;

  const accent = dialog.accentColor || '#ffd166';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto w-[min(1040px,98vw)] px-2 pb-3 sm:pb-4 persona-enter">
      {/* Subtle bottom vignette so portrait and dialog read clearly */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/65 via-black/25 to-transparent" />

      <div className="relative flex flex-col justify-end">
        {/* Top Row: Overlapping Bust Cut-In (Left) + Cozy Choice Buttons (Right) */}
        <div className="pointer-events-none relative z-30 flex items-end justify-between gap-3">
          {/* Bust Pop-Out */}
          <div
            className="relative -mb-6 sm:-mb-14 ml-1 sm:ml-4 h-[182px] w-[140px] sm:h-[296px] sm:w-[228px] shrink-0"
            style={{
              filter:
                'drop-shadow(0 2px 0 rgba(255,244,224,0.85)) drop-shadow(0 14px 26px rgba(0,0,0,0.75))'
            }}
          >
            <div
              className="h-full w-full overflow-hidden rounded-t-2xl bg-[#161118]"
              style={{
                maskImage: 'linear-gradient(to bottom, black 78%, transparent 100%)',
                WebkitMaskImage: 'linear-gradient(to bottom, black 78%, transparent 100%)'
              }}
            >
              {dialog.portraitUrl && !imgFailed ? (
                <img
                  src={dialog.portraitUrl}
                  alt={`Ilustrasi ${dialog.name}`}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <AnimePortrait name={dialog.name} accent={accent} spec={dialog.spec} />
              )}
            </div>
          </div>

          {/* Choice Stack */}
          {dialog.choices.length > 0 && (
            <div className="pointer-events-auto ml-auto mb-2 sm:mb-3 mr-1 sm:mr-2 flex max-w-[min(520px,64vw)] flex-col items-stretch gap-2">
              {dialog.choices.map((c, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    AUDIO.sfx('click');
                    c.onSelect();
                  }}
                  className="group flex cursor-pointer items-center gap-2.5 rounded-[12px] border border-[#d6c29d]/42 bg-[#241e1c]/90 px-4 py-2 text-left text-xs sm:text-[13.5px] font-medium text-[#f5ebdc] shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-[8px] transition-all duration-150 hover:-translate-x-1 hover:border-[#e8d5b0] hover:bg-[#332925]/95 focus-visible:outline-2 focus-visible:outline-[#e8d5b0] whitespace-normal"
                >
                  <span
                    className="shrink-0 text-[10px] font-bold transition-transform group-hover:translate-x-0.5"
                    style={{ color: accent }}
                  >
                    ▸
                  </span>
                  <span className="leading-snug">{c.text}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Modern Warm Dark-Glass RPG Dialog Box */}
        <div className="pointer-events-auto relative z-20 mx-1 sm:mx-2 rounded-[14px] border border-[#d6c29d]/42 bg-[#241e1c]/92 px-5 py-4 sm:pl-60 sm:pr-7 sm:py-5 shadow-[0_18px_46px_rgba(0,0,0,0.62)] backdrop-blur-[8px]">
          {/* Speaker Header */}
          <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#d6c29d]/20 pb-1.5">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h3 className="m-0 text-base sm:text-[17px] font-semibold tracking-tight" style={{ color: accent }}>
                {dialog.name}
              </h3>
              <span className="text-[11.5px] text-[#cfc0a8]">{dialog.meta}</span>
            </div>
            {dialog.choices.length === 1 && (
              <span className="hidden sm:inline text-[10.5px] font-medium text-[#e8c678]">
                [SPACE] lanjut
              </span>
            )}
          </div>

          {/* Dialog Body */}
          <p className="m-0 min-h-[46px] text-[14px] sm:text-[15.5px] leading-relaxed font-normal text-[#f7eedf]">
            {dialog.text}
          </p>
        </div>
      </div>
    </div>
  );
};
