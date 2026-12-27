import { Check, Palette, Save, Sparkles, UserCheck } from 'lucide-react';
import { AccessoryIcon, CharacterIcon } from './GameIcons';
import PreviewCanvas from '../three/PreviewCanvas';
import {
  ACCENT_COLORS,
  ACCESSORY_OPTIONS,
  CHARACTER_OPTIONS,
  PRIMARY_COLORS,
} from '../three/characterBuilder';
import { AccessibilitySettings, AvatarConfig } from '../types/game';
import { triggerHaptic } from '../utils/haptics';

interface CustomizationStudioProps {
  avatar: AvatarConfig;
  onChange: (next: AvatarConfig) => void;
  onSaveProfile?: () => void;
  saving?: boolean;
  savedToast?: boolean;
  accessibility: AccessibilitySettings;
}

export default function CustomizationStudio({
  avatar,
  onChange,
  onSaveProfile,
  saving,
  savedToast,
  accessibility,
}: CustomizationStudioProps) {
  const highContrast = accessibility.highContrast;
  const subTextCls = highContrast ? 'text-slate-200' : 'text-slate-700';

  const update = (patch: Partial<AvatarConfig>) => {
    triggerHaptic('tap', accessibility.vibrationEnabled);
    onChange({ ...avatar, ...patch });
  };

  return (
    <section
      aria-label="Kustomisasi Karakter 3D"
      className={`rounded-3xl p-5 sm:p-6 ${
        highContrast
          ? 'game-panel-gold-dark text-white'
          : 'game-panel-gold text-slate-900'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
            Pilih &amp; Hias Karakter 3D
          </h2>
          <p className={`text-sm font-medium mt-0.5 ${subTextCls}`}>
            Atur bentuk, warna, dan aksesori pelarimu sebelum lomba dimulai.
          </p>
        </div>

        {onSaveProfile && (
          <button
            type="button"
            onClick={() => {
              triggerHaptic('correct', accessibility.vibrationEnabled, 'Tampilan Karakter Disimpan');
              onSaveProfile();
            }}
            disabled={saving}
            className="btn-3d-blue inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-extrabold disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {savedToast ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Tersimpan!</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>{saving ? 'Menyimpan...' : 'Simpan Karakter'}</span>
              </>
            )}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Live 3D Golden-Pedestal Turntable Viewport */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <PreviewCanvas avatar={avatar} />

          <div
            className={`rounded-2xl p-3 border-[3px] ${
              highContrast
                ? 'bg-slate-900 border-amber-400'
                : 'bg-gradient-to-b from-amber-50 to-amber-100/90 border-amber-300 shadow-sm'
            }`}
          >
            <label
              htmlFor="runner-name-input"
              className={`block text-xs font-extrabold uppercase tracking-wide mb-1.5 ${
                highContrast ? 'text-amber-300' : 'text-amber-900'
              }`}
            >
              Nama Pelari di Lomba
            </label>
            <div className="relative">
              <UserCheck
                className="w-4 h-4 text-sky-600 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="runner-name-input"
                type="text"
                maxLength={32}
                value={avatar.displayName}
                onChange={(e) => onChange({ ...avatar, displayName: e.target.value })}
                placeholder="Masukkan nama kamu..."
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-sky-400 ${
                  highContrast
                    ? 'bg-slate-950 text-white border-amber-400 placeholder:text-slate-400'
                    : 'bg-white text-slate-900 border-sky-300 placeholder:text-slate-400 shadow-inner'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Right: Glossy Cartoon Customization Controls */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-5">
          {/* 1. Character Type */}
          <div>
            <p className="text-sm font-extrabold mb-2.5">1. Pilih Bentuk Karakter Kartun 3D</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {CHARACTER_OPTIONS.map((opt) => {
                const active = avatar.characterType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      update({
                        characterType: opt.id,
                        ...(opt.defaultPrimary ? { primaryColor: opt.defaultPrimary } : {}),
                        ...(opt.defaultAccent ? { accentColor: opt.defaultAccent } : {}),
                      })
                    }
                    className={`flex flex-col items-center justify-center p-2.5 rounded-2xl text-center transition-all cursor-pointer min-h-[100px] ${
                      active
                        ? 'btn-3d-blue ring-2 ring-amber-300 -translate-y-0.5'
                        : highContrast
                        ? 'bg-slate-900 text-white border-2 border-slate-700 hover:border-amber-400'
                        : 'game-tile-light text-slate-800'
                    }`}
                  >
                    <div className="mb-1">
                      <CharacterIcon type={opt.id} />
                    </div>
                    <span className="text-xs sm:text-sm font-extrabold leading-tight">
                      {opt.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Primary Color & Accent Color */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-extrabold mb-2">
                <Palette className="w-4 h-4 text-sky-600" aria-hidden="true" />
                <span>2. Warna Utama</span>
              </p>
              <div className="grid grid-cols-3 gap-2">
                {PRIMARY_COLORS.map((c) => {
                  const selected = avatar.primaryColor.toLowerCase() === c.hex.toLowerCase();
                  return (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => update({ primaryColor: c.hex })}
                      title={c.name}
                      aria-label={`Warna utama ${c.name}`}
                      className={`flex items-center gap-2 px-2.5 py-2.5 rounded-xl border-2 text-xs font-extrabold cursor-pointer transition-all ${
                        selected
                          ? 'bg-sky-500 text-white border-amber-300 ring-2 ring-sky-300 shadow-[0_3px_0_#0369a1]'
                          : highContrast
                          ? 'border-slate-700 bg-slate-900 text-white hover:border-amber-400'
                          : 'bg-white/95 border-slate-200 text-slate-800 shadow-[0_2px_0_rgba(148,163,184,0.35)] hover:border-sky-300'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border-2 border-white shadow-sm shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span className="truncate">{c.name.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="flex items-center gap-1.5 text-sm font-extrabold mb-2">
                <Sparkles className="w-4 h-4 text-amber-500" aria-hidden="true" />
                <span>3. Warna Aksen &amp; Sepatu</span>
              </p>
              <div className="grid grid-cols-3 gap-2">
                {ACCENT_COLORS.map((c) => {
                  const selected = avatar.accentColor.toLowerCase() === c.hex.toLowerCase();
                  return (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => update({ accentColor: c.hex })}
                      title={c.name}
                      aria-label={`Warna aksen ${c.name}`}
                      className={`flex items-center gap-2 px-2.5 py-2.5 rounded-xl border-2 text-xs font-extrabold cursor-pointer transition-all ${
                        selected
                          ? 'bg-amber-400 text-slate-950 border-white ring-2 ring-amber-400 shadow-[0_3px_0_#b45309]'
                          : highContrast
                          ? 'border-slate-700 bg-slate-900 text-white hover:border-amber-400'
                          : 'bg-white/95 border-slate-200 text-slate-800 shadow-[0_2px_0_rgba(148,163,184,0.35)] hover:border-amber-300'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border-2 border-white shadow-sm shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span className="truncate">{c.name.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. Accessory */}
          <div>
            <p className="text-sm font-extrabold mb-2.5">4. Aksesori Penampilan</p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {ACCESSORY_OPTIONS.map((acc) => {
                const active = avatar.accessory === acc.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => update({ accessory: acc.id })}
                    className={`flex flex-col items-center justify-center px-2 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${
                      active
                        ? 'btn-3d-gold -translate-y-0.5'
                        : highContrast
                        ? 'bg-slate-900 text-white border-2 border-slate-700 hover:border-amber-400'
                        : 'bg-gradient-to-b from-amber-50 to-orange-50 text-amber-950 border-2 border-amber-300/90 shadow-[0_3px_0_rgba(217,119,6,0.28)] hover:border-amber-400 hover:-translate-y-0.5'
                    }`}
                  >
                    <div className="mb-1">
                      <AccessoryIcon type={acc.id} />
                    </div>
                    <span className="whitespace-nowrap">{acc.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
