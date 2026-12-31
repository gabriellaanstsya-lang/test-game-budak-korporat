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
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#17151a]">
      {/* Full-bleed Pixel Art Jakarta at Dusk Backdrop */}
      <img
        src="/assets/aistudio/Budak_Korporat__Jakarta_at_Dusk_e5d39484.png"
        alt="Budak Korporat Jakarta at Dusk"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center select-none"
      />

      {/* Localized Bottom-Left Scrim so Buttons Pop Without Covering Monas, LRT, or Built-in Logo */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#211a1a]/82 via-[#24202a]/28 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0b0812]/90 via-[#0b0812]/40 to-transparent" />

      {/* Editorial title panel: metropolitan life, warm brass and dark glass. */}
      <div className="relative z-10 flex h-full w-full items-end p-4 sm:p-7 lg:p-10">
        <div className="w-full max-w-[440px] rounded-[22px] border border-[#e7c887]/65 bg-[#1e2230]/88 p-4 shadow-[0_24px_70px_rgba(8,7,12,.58),inset_0_1px_rgba(255,255,255,.09)] backdrop-blur-xl sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <span className="h-px w-8 bg-[#ddae52]" />
            <span className="text-[10px] font-black tracking-[.28em] text-[#f2cf83] uppercase">A metropolitan life story</span>
            <span className="h-px flex-1 bg-gradient-to-r from-[#ddae52]/70 to-transparent" />
          </div>
          <div className="mb-1 text-[clamp(27px,4.4vw,48px)] font-black leading-[.96] tracking-[-.055em] text-[#fff4df] [text-shadow:0_3px_0_#59402f,0_8px_24px_rgba(0,0,0,.45)]">
            BUDAK <span className="text-[#f0c36e]">KORPORAT</span>
          </div>
          <div className="mb-4 text-[11px] font-extrabold tracking-[.3em] text-[#d8c4a2] uppercase">Indonesian Urban Life</div>
          <p className="max-w-[370px] text-xs leading-relaxed text-[#e8dfd0] sm:text-[13px]">
            Dari kamar kos sederhana hingga gedung perkantoran Jakarta. Bangun karier, rawat hubungan, kelola hidup, dan temukan ceritamu sendiri.
          </p>
          <div className="my-4 grid grid-cols-3 gap-2 border-y border-white/10 py-3">
            {[
              { value: '01', label: 'KARIER' },
              { value: '02', label: 'RELASI' },
              { value: '03', label: 'KOTA' }
            ].map((item) => (
              <div key={item.label} className="border-l border-[#ddae52]/45 pl-2.5">
                <div className="text-lg font-black leading-none text-[#f0c36e]">{item.value}</div>
                <div className="mt-1 text-[9px] font-bold tracking-[.16em] text-[#c7bca9]">{item.label}</div>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <button type="button" onClick={() => { AUDIO.resume(); AUDIO.sfx('click'); setModal('new'); }}
              className="group flex min-h-11 cursor-pointer items-center justify-between rounded-xl border border-[#ffe5a1] bg-gradient-to-r from-[#f0bd5f] to-[#d99b3f] px-4 py-2.5 text-left text-sm font-black text-[#2a1c14] shadow-[0_4px_0_#805322,0_10px_22px_rgba(0,0,0,.2)] transition hover:brightness-110 active:translate-y-0.5 active:shadow-none">
              <span>Mulai Hidup Baru</span><span className="text-lg transition-transform group-hover:translate-x-1">↗</span>
            </button>
            <button type="button" disabled={!hasSave} onClick={() => { AUDIO.resume(); onLoadSave(); }}
              className="flex min-h-10 cursor-pointer items-center justify-between rounded-xl border border-[#d9c49a]/40 bg-[#111722]/70 px-4 py-2 text-left text-xs font-bold text-[#f5ead7] transition hover:border-[#f0c36e] hover:bg-[#283143]/90 disabled:cursor-not-allowed disabled:opacity-40">
              <span>Lanjutkan Save</span><span className="text-[10px] tracking-wider text-[#a8cdb6]">{hasSave ? 'SAVE TERSEDIA' : 'BELUM ADA SAVE'}</span>
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => { AUDIO.resume(); AUDIO.sfx('click'); setModal('settings'); }}
                className="min-h-9 cursor-pointer rounded-xl border border-white/15 bg-white/[.055] px-3 text-xs font-bold text-[#e9dfcf] transition hover:border-[#ddae52]/70 hover:bg-white/10">Pengaturan</button>
              <button type="button" onClick={() => { AUDIO.resume(); AUDIO.sfx('click'); setModal('credits'); }}
                className="min-h-9 cursor-pointer rounded-xl border border-white/15 bg-white/[.055] px-3 text-xs font-bold text-[#e9dfcf] transition hover:border-[#ddae52]/70 hover:bg-white/10">Kisah</button>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] font-semibold text-[#bdb6aa]">
            <span><b className="text-[#f0c36e]">WASD</b> bergerak</span>
            <span><b className="text-[#f0c36e]">SPACE</b> interaksi</span>
            <span><b className="text-[#f0c36e]">E</b> ponsel</span>
            <span><b className="text-[#f0c36e]">M</b> peta</span>
          </div>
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
          <div className="w-full max-w-[440px] rounded-lg border-2 border-[#ddae52] bg-[#1e2230] p-5 text-[#fdf4e3] shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
            <div className="mb-4 flex items-center justify-between border-b border-[#514039] pb-2">
              <div>
                <h2 className="text-base font-extrabold text-[#ddae52]">Buat Karakter Perantau</h2>
                <p className="text-[11px] text-[#cbb6a0]">
                  Atur identitasmu sebelum menginjakkan kaki di Kos Mawar Tebet
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="cursor-pointer rounded bg-[#29313e] px-2.5 py-1 text-xs font-bold text-[#ddae52]"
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
                  className="w-full rounded border border-[#6e4532] bg-[#151a25] px-3 py-2 text-sm text-white outline-none focus:border-[#ddae52]"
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
                    className="w-full rounded border border-[#6e4532] bg-[#151a25] px-2.5 py-2 text-xs text-white outline-none focus:border-[#ddae52]"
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
                    className="w-full rounded border border-[#6e4532] bg-[#151a25] px-2.5 py-2 text-xs text-white outline-none focus:border-[#ddae52]"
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
                className="flex-1 cursor-pointer rounded border-2 border-[#ddae52] bg-[#a06c47] py-2.5 text-sm font-extrabold text-white transition hover:bg-[#c99566]"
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
          <div className="w-full max-w-[430px] space-y-4 rounded-lg border-2 border-[#ddae52] bg-[#1e2230] p-5 text-xs text-[#fdf4e3] shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
            <div className="flex items-center justify-between border-b border-[#514039] pb-2">
              <h2 className="text-base font-extrabold text-[#ddae52]">⚙️ Pengaturan & Kontrol</h2>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="cursor-pointer rounded bg-[#29313e] px-2.5 py-1 text-xs font-bold text-[#ddae52]"
              >
                ✖
              </button>
            </div>

            <div className="space-y-2.5 rounded border border-[#5c3e2e] bg-[#151a25] p-3">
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

            <div className="space-y-1.5 rounded border border-[#5c3e2e] bg-[#151a25] p-3 leading-relaxed text-[#dfd0be]">
              <div className="font-bold text-[#ddae52]">Panduan Tombol:</div>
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
              className="w-full cursor-pointer rounded bg-[#a06c47] py-2 font-bold text-white hover:bg-[#c99566]"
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
          <div className="w-full max-w-[440px] space-y-3 rounded-lg border-2 border-[#ddae52] bg-[#1e2230] p-5 text-xs text-[#fdf4e3] shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
            <div className="flex items-center justify-between border-b border-[#514039] pb-2">
              <h2 className="text-base font-extrabold text-[#ddae52]">📖 Tentang Budak Korporat</h2>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="cursor-pointer rounded bg-[#29313e] px-2.5 py-1 text-xs font-bold text-[#ddae52]"
              >
                ✖
              </button>
            </div>
            <p className="leading-relaxed text-[#dfd0be]">
              Mulai dari kamar kos sederhana di Tebet, bangun kariermu di Menara Nusantara, kelola kesehatan & keuangan 12 bulan penuh tahun demi tahun, bangun kisah cinta bersama karakter favorit hingga berpacaran resmi, berlibur ke Puncak & Pantai, lalu pulang melepas rindu bersama Ibu dan Ayah di Desa Mekar Sari.
            </p>
            <div className="rounded border border-[#5c3e2e] bg-[#151a25] p-3 space-y-1 text-[#9be0d6]">
              <div>• 5 Wilayah Luas: Tebet, Sudirman, Desa Mekar Sari, Puncak Pinus, Pantai Senja</div>
              <div>• 14 Interior Bangunan Penuh Detail &amp; Warga Berbeda per Daerah</div>
              <div>• 8 Love Interest dengan Pacaran Resmi di Kedekatan 100</div>
              <div>• 7 Bab Alur Cerita Terarah dengan Hadiah Progresif</div>
            </div>
            <button
              type="button"
              onClick={() => setModal(null)}
              className="w-full cursor-pointer rounded bg-[#a06c47] py-2 font-bold text-white hover:bg-[#c99566]"
            >
              Kembali
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
