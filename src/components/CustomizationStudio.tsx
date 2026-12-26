import { Check, Palette, Save, Sparkles, UserCheck } from 'lucide-react';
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
  const cardCls = highContrast
    ? 'bg-slate-950 text-white border-amber-400'
    : 'bg-white text-slate-900 border-slate-200';
  const subTextCls = highContrast ? 'text-slate-200' : 'text-slate-600';

  const update = (patch: Partial<AvatarConfig>) => {
    triggerHaptic('tap', accessibility.vibrationEnabled);
    onChange({ ...avatar, ...patch });
  };

  return (
    <section
      aria-label="Kustomisasi Karakter 3D"
      className={`rounded-2xl border p-5 sm:p-6 shadow-sm ${cardCls}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
            Pilih &amp; Hias Karakter 3D
          </h2>
          <p className={`text-sm mt-0.5 ${subTextCls}`}>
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
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {savedToast ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Tersimpan</span>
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
        {/* Left: Live 3D Turntable Viewport */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4">
          <PreviewCanvas avatar={avatar} />

          <div>
            <label
              htmlFor="runner-name-input"
              className="block text-sm font-semibold mb-1.5"
            >
              Nama Pelari di Lomba
            </label>
            <div className="relative">
              <UserCheck
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="runner-name-input"
                type="text"
                maxLength={32}
                value={avatar.displayName}
                onChange={(e) => onChange({ ...avatar, displayName: e.target.value })}
                placeholder="Masukkan nama kamu..."
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-sky-500 ${
                  highContrast
                    ? 'bg-slate-900 text-white border-amber-400 placeholder:text-slate-400'
                    : 'bg-slate-50 text-slate-900 border-slate-300 placeholder:text-slate-400'
                }`}
              />
            </div>
          </div>
        </div>

        {/* Right: Visual Customization Controls */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-5">
          {/* 1. Character Type */}
          <div>
            <p className="text-sm font-semibold mb-2">1. Pilih Bentuk Karakter Kartun 3D</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {CHARACTER_OPTIONS.map((opt) => {
                const active = avatar.characterType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => update({ characterType: opt.id })}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-colors cursor-pointer min-h-[88px] ${
                      active
                        ? 'bg-sky-600 text-white border-sky-700 shadow-sm'
                        : highContrast
                        ? 'bg-slate-900 text-white border-slate-700 hover:border-amber-400'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-sky-50 hover:border-sky-300'
                    }`}
                  >
                    <span className="text-2xl mb-1" aria-hidden="true">
                      {opt.emoji}
                    </span>
                    <span className="text-sm font-bold leading-tight">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Primary Color & Accent Color */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold mb-2">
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
                      className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                        selected
                          ? 'border-sky-600 ring-2 ring-sky-400 bg-sky-50 text-slate-900'
                          : highContrast
                          ? 'border-slate-700 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span className="truncate">{c.name.split(' ')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="flex items-center gap-1.5 text-sm font-semibold mb-2">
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
                      className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                        selected
                          ? 'border-amber-500 ring-2 ring-amber-300 bg-amber-50 text-slate-900'
                          : highContrast
                          ? 'border-slate-700 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/20 shrink-0"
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
            <p className="text-sm font-semibold mb-2">4. Aksesori Penampilan</p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {ACCESSORY_OPTIONS.map((acc) => {
                const active = avatar.accessory === acc.id;
                return (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => update({ accessory: acc.id })}
                    className={`flex flex-col items-center justify-center px-2 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-sm'
                        : highContrast
                        ? 'bg-slate-900 text-white border-slate-700 hover:border-amber-400'
                        : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-amber-50'
                    }`}
                  >
                    <span className="text-xl mb-0.5" aria-hidden="true">
                      {acc.emoji}
                    </span>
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
