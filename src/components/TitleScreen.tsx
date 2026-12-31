import React, { useState } from 'react';
import { AUDIO } from '../game/audio';
import { Gender, OutfitId } from '../game/types';

interface TitleScreenProps {
  hasSave: boolean;
  onStartNew: (name: string, gender: Gender, outfit: OutfitId) => void;
  onLoadSave: () => void;
}

type MenuModal = 'new' | 'settings' | 'credits' | null;

export const TitleScreen: React.FC<TitleScreenProps> = ({ hasSave, onStartNew, onLoadSave }) => {
  const [modal, setModal] = useState<MenuModal>(null);
  const [name, setName] = useState('Raka');
  const [gender, setGender] = useState<Gender>('pria');
  const [outfit, setOutfit] = useState<OutfitId>('casual_blue');
  const [audioUi, setAudioUi] = useState({ bgm: AUDIO.bgmVol, sfx: AUDIO.sfxVol, muted: AUDIO.muted });

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#100d18]">
      {/* Full-bleed Pixel Art Jakarta at Dusk Backdrop */}
      <img
        src="/assets/aistudio/Budak_Korporat__Jakarta_at_Dusk_e5d39484.png"
        alt="Budak Korporat Jakarta at Dusk"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center select-none"
      />

      {/* Localized Bottom-Left Scrim so Buttons Pop Without Covering Monas, LRT, or Built-in Logo */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#17111b]/88 via-[#17121d]/34 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0b0812]/90 via-[#0b0812]/40 to-transparent" />

      {/* Left Foreground RPG Main Menu Column (Positioned below built-in top-left artwork logo) */}
      <div className="relative z-10 flex h-full w-full flex-col justify-end p-5 sm:max-w-[430px] sm:p-8 lg:pb-10">
        <div className="mb-3 rounded-xl border border-[#d9b36c]/45 bg-[#171820]/78 px-3.5 py-2.5 shadow-[0_12px_32px_rgba(8,7,12,0.38)] backdrop-blur-md">
          <div className="text-[11px] font-bold tracking-[0.18em] text-[#ffd166] uppercase">
            Simulasi Hidup &amp; Karier Jakarta
          </div>
          <p className="mt-1 text-xs leading-relaxed text-[#efe4d4]">
            Kerja, berkarier, jalin asmara di kota metropolitan, liburan ke alam, hingga pulang ke Desa Mekar Sari.
          </p>
        </div>

        {/* Classic Vertical RPG Menu Buttons */}
        <div className="flex w-full max-w-[320px] flex-col gap-2">
          <button
            type="button"
            onClick={() => {
              AUDIO.resume();
              AUDIO.sfx('click');
              setModal('new');
            }}
            className="flex cursor-pointer items-center justify-between rounded-md border-2 border-[#ffe08a] bg-[#f0b429] px-4 py-2.5 text-left text-sm font-black text-[#26160c] shadow-[0_4px_0_#7d4b12] transition hover:bg-[#ffd166] active:translate-y-0.5"
          >
            <span>▶ Mulai Hidup Baru</span>
            <span className="text-[11px] font-extrabold opacity-80">BARU</span>
          </button>

          <button
            type="button"
            disabled={!hasSave}
            onClick={() => {
              AUDIO.resume();
              onLoadSave();
            }}
            className="flex cursor-pointer items-center justify-between rounded-md border border-[#e8c987]/70 bg-[#161820]/78 backdrop-blur-sm px-4 py-2.5 text-left text-sm font-bold text-[#f4f7ff] shadow-[0_4px_0_#141926] transition hover:border-[#ffd166] hover:bg-[#262934]/90 active:translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>📂 Lanjutkan Save</span>
            <span className="text-[11px] font-semibold text-[#9be0d6]">
              {hasSave ? 'SIAP' : 'KOSONG'}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                AUDIO.resume();
                AUDIO.sfx('click');
                setModal('settings');
              }}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#e8c987]/50 bg-[#161820]/78 backdrop-blur-sm px-3 py-2 text-xs font-bold text-[#e6ecf8] shadow-[0_3px_0_#121622] transition hover:border-[#ffd166] hover:bg-[#262934]/90 active:translate-y-0.5"
            >
              <span>⚙️ Pengaturan</span>
            </button>

            <button
              type="button"
              onClick={() => {
                AUDIO.resume();
                AUDIO.sfx('click');
                setModal('credits');
              }}
              className="flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#e8c987]/50 bg-[#161820]/78 backdrop-blur-sm px-3 py-2 text-xs font-bold text-[#e6ecf8] shadow-[0_3px_0_#121622] transition hover:border-[#ffd166] hover:bg-[#262934]/90 active:translate-y-0.5"
            >
              <span>📖 Kisah</span>
            </button>
          </div>
        </div>

        <div className="mt-3 text-[11px] font-medium text-[#e0d2c0]/90 drop-shadow">
          <strong className="text-[#ffd166]">WASD / Panah</strong> gerak ·{' '}
          <strong className="text-[#ffd166]">SPACE</strong> aksi ·{' '}
          <strong className="text-[#ffd166]">M</strong> peta ·{' '}
          <strong className="text-[#ffd166]">E</strong> ponsel
        </div>
      </div>

      {/* Modal: New Character Setup */}
      {modal === 'new' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <div className="w-full max-w-[440px] rounded-lg border-2 border-[#c98c50] bg-[#1e1516] p-5 text-[#fdf4e3] shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
            <div className="mb-4 flex items-center justify-between border-b border-[#4d3426] pb-2">
              <div>
                <h2 className="text-base font-extrabold text-[#ffd166]">Buat Karakter Perantau</h2>
                <p className="text-[11px] text-[#cbb6a0]">
                  Atur identitasmu sebelum menginjakkan kaki di Kos Mawar Tebet
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="cursor-pointer rounded bg-[#362724] px-2.5 py-1 text-xs font-bold text-[#ffd166]"
              >
                ✖
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label htmlFor="inp-name" className="mb-1 block font-semibold text-[#e8d2b5]">
                  Nama Panggilan
                </label>
                <input
                  id="inp-name"
                  type="text"
                  maxLength={16}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded border border-[#8a5b3c] bg-[#140f10] px-3 py-2 text-sm text-white outline-none focus:border-[#ffd166]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="inp-gender" className="mb-1 block font-semibold text-[#e8d2b5]">
                    Gaya Karakter
                  </label>
                  <select
                    id="inp-gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value as Gender)}
                    className="w-full rounded border border-[#8a5b3c] bg-[#140f10] px-2.5 py-2 text-xs text-white outline-none focus:border-[#ffd166]"
                  >
                    <option value="pria">Pria Kantoran</option>
                    <option value="wanita">Wanita Kantoran</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="inp-outfit" className="mb-1 block font-semibold text-[#e8d2b5]">
                    Outfit Awal
                  </label>
                  <select
                    id="inp-outfit"
                    value={outfit}
                    onChange={(e) => setOutfit(e.target.value as OutfitId)}
                    className="w-full rounded border border-[#8a5b3c] bg-[#140f10] px-2.5 py-2 text-xs text-white outline-none focus:border-[#ffd166]"
                  >
                    <option value="casual_blue">Kemeja Biru Muda</option>
                    <option value="casual_sage">Kaos & Jaket Sage</option>
                    <option value="formal_charcoal">Blazer Abu Elegan</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => onStartNew(name, gender, outfit)}
                className="flex-1 cursor-pointer rounded border-2 border-[#ffd166] bg-[#b86a27] py-2.5 text-sm font-extrabold text-white transition hover:bg-[#d47e33]"
              >
                Berangkat ke Jakarta ▶
              </button>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="cursor-pointer rounded border border-[#6a5042] bg-[#302320] px-4 py-2.5 text-xs font-bold text-[#e6d7c3]"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Settings & Controls */}
      {modal === 'settings' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <div className="w-full max-w-[430px] space-y-4 rounded-lg border-2 border-[#c98c50] bg-[#1e1516] p-5 text-xs text-[#fdf4e3] shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
            <div className="flex items-center justify-between border-b border-[#4d3426] pb-2">
              <h2 className="text-base font-extrabold text-[#ffd166]">⚙️ Pengaturan & Kontrol</h2>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="cursor-pointer rounded bg-[#362724] px-2.5 py-1 text-xs font-bold text-[#ffd166]"
              >
                ✖
              </button>
            </div>

            <div className="space-y-2.5 rounded border border-[#5c3e2e] bg-[#140f10] p-3">
              <label className="flex items-center justify-between gap-3">
                <span>Musik Latar (BGM)</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={audioUi.bgm}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    AUDIO.setVolumes(v, audioUi.sfx, audioUi.muted);
                    setAudioUi({ ...audioUi, bgm: v });
                  }}
                />
              </label>
              <label className="flex items-center justify-between gap-3">
                <span>Efek Suara (SFX)</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={audioUi.sfx}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    AUDIO.setVolumes(audioUi.bgm, v, audioUi.muted);
                    setAudioUi({ ...audioUi, sfx: v });
                  }}
                />
              </label>
              <label className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  checked={audioUi.muted}
                  onChange={(e) => {
                    const m = e.target.checked;
                    AUDIO.setVolumes(audioUi.bgm, audioUi.sfx, m);
                    setAudioUi({ ...audioUi, muted: m });
                  }}
                />
                <span>Matikan Semua Suara</span>
              </label>
            </div>

            <div className="space-y-1.5 rounded border border-[#5c3e2e] bg-[#140f10] p-3 leading-relaxed text-[#dfd0be]">
              <div className="font-bold text-[#ffd166]">Panduan Tombol:</div>
              <div>• <strong>WASD / Tombol Panah</strong>: Berjalan & jelajahi bangunan</div>
              <div>• <strong>SPACE</strong>: Berinteraksi, bicara NPC, masuk gedung & memancing</div>
              <div>• <strong>E</strong>: Buka Ponsel NusaPhone OS (KerjaKuy, ChatKu, Relasi, OjolGo)</div>
              <div>• <strong>M</strong>: Peta Dunia & Lokasi Karakter</div>
              <div>• <strong>J</strong>: Jurnal Alur Cerita Utama (7 Bab)</div>
              <div>• <strong>ESC</strong>: Tutup menu atau buka Pause</div>
            </div>

            <button
              type="button"
              onClick={() => setModal(null)}
              className="w-full cursor-pointer rounded bg-[#b86a27] py-2 font-bold text-white hover:bg-[#d47e33]"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Modal: Credits & Story Intro */}
      {modal === 'credits' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <div className="w-full max-w-[440px] space-y-3 rounded-lg border-2 border-[#c98c50] bg-[#1e1516] p-5 text-xs text-[#fdf4e3] shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
            <div className="flex items-center justify-between border-b border-[#4d3426] pb-2">
              <h2 className="text-base font-extrabold text-[#ffd166]">📖 Tentang Budak Korporat</h2>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="cursor-pointer rounded bg-[#362724] px-2.5 py-1 text-xs font-bold text-[#ffd166]"
              >
                ✖
              </button>
            </div>
            <p className="leading-relaxed text-[#dfd0be]">
              Mulai dari kamar kos sederhana di Tebet, bangun kariermu di Menara Nusantara, kelola kesehatan & keuangan 12 bulan penuh tahun demi tahun, bangun kisah cinta bersama karakter favorit hingga berpacaran resmi, berlibur ke Puncak & Pantai, lalu pulang melepas rindu bersama Ibu dan Ayah di Desa Mekar Sari.
            </p>
            <div className="rounded border border-[#5c3e2e] bg-[#140f10] p-3 space-y-1 text-[#9be0d6]">
              <div>• 5 Wilayah Luas: Tebet, Sudirman, Desa Mekar Sari, Puncak Pinus, Pantai Senja</div>
              <div>• 14 Interior Bangunan Penuh Detail &amp; Warga Berbeda per Daerah</div>
              <div>• 8 Love Interest dengan Pacaran Resmi di Kedekatan 100</div>
              <div>• 7 Bab Alur Cerita Terarah dengan Hadiah Progresif</div>
            </div>
            <button
              type="button"
              onClick={() => setModal(null)}
              className="w-full cursor-pointer rounded bg-[#b86a27] py-2 font-bold text-white hover:bg-[#d47e33]"
            >
              Kembali
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
