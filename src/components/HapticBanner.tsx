import { useEffect, useState } from 'react';
import { Contrast, Type, Vibrate, Volume2, VolumeX } from 'lucide-react';
import { AccessibilitySettings } from '../types/game';
import {
  HapticVisualSignal,
  subscribeHapticSignal,
  triggerHaptic,
} from '../utils/haptics';
import { playCoinSound, unlockAudio } from '../utils/soundEffects';

interface HapticBannerProps {
  settings: AccessibilitySettings;
  onChange: (next: AccessibilitySettings) => void;
  showToolbar?: boolean;
}

const TONE_STYLES: Record<HapticVisualSignal['tone'], string> = {
  emerald: 'bg-emerald-600 text-white border-emerald-700',
  rose: 'bg-rose-600 text-white border-rose-700',
  amber: 'bg-amber-500 text-slate-950 border-amber-600',
  sky: 'bg-sky-600 text-white border-sky-700',
};

export default function HapticBanner({
  settings,
  onChange,
  showToolbar = true,
}: HapticBannerProps) {
  const [activeSignal, setActiveSignal] = useState<HapticVisualSignal | null>(null);

  useEffect(() => {
    let timer = 0;
    const unsub = subscribeHapticSignal((sig) => {
      setActiveSignal(sig);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setActiveSignal(null), 1800);
    });
    return () => {
      unsub();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <>
      {activeSignal && (
        <div
          key={activeSignal.id}
          role="status"
          aria-live="polite"
          className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-2.5 rounded-xl border shadow-lg animate-haptic-shake ${
            TONE_STYLES[activeSignal.tone]
          }`}
        >
          <Vibrate className="w-5 h-5 shrink-0" aria-hidden="true" />
          <div className="text-sm leading-tight">
            <p className="font-bold whitespace-nowrap">{activeSignal.label}</p>
            <p className="text-xs opacity-90 whitespace-nowrap">
              Getaran: {activeSignal.patternLabel}
            </p>
          </div>
        </div>
      )}

      {showToolbar && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onChange({ ...settings, highContrast: !settings.highContrast });
              triggerHaptic('tap', settings.vibrationEnabled);
            }}
            aria-pressed={settings.highContrast}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border-2 transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm ${
              settings.highContrast
                ? 'bg-slate-950 text-amber-300 border-amber-400'
                : 'bg-white/95 text-slate-800 border-white/80 hover:bg-white'
            }`}
          >
            <Contrast className="w-4 h-4" aria-hidden="true" />
            <span>Kontras Tinggi</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onChange({ ...settings, largeText: !settings.largeText });
              triggerHaptic('tap', settings.vibrationEnabled);
            }}
            aria-pressed={settings.largeText}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border-2 transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm ${
              settings.largeText
                ? 'btn-3d-blue'
                : settings.highContrast
                ? 'bg-slate-900 text-slate-100 border-slate-600 hover:border-amber-400'
                : 'bg-white/95 text-slate-800 border-white/80 hover:bg-white'
            }`}
          >
            <Type className="w-4 h-4" aria-hidden="true" />
            <span>Teks Besar</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !settings.vibrationEnabled;
              onChange({ ...settings, vibrationEnabled: next });
              if (next) triggerHaptic('correct', true, 'Notifikasi Getaran Aktif');
            }}
            aria-pressed={settings.vibrationEnabled}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border-2 transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm ${
              settings.vibrationEnabled
                ? 'btn-3d-green'
                : settings.highContrast
                ? 'bg-slate-900 text-slate-100 border-slate-600 hover:border-amber-400'
                : 'bg-white/95 text-slate-800 border-white/80 hover:bg-white'
            }`}
          >
            <Vibrate className="w-4 h-4" aria-hidden="true" />
            <span>{settings.vibrationEnabled ? 'Getaran: Aktif' : 'Getaran: Mati'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !settings.soundEnabled;
              unlockAudio();
              onChange({ ...settings, soundEnabled: next });
              if (next) playCoinSound(true);
            }}
            aria-pressed={settings.soundEnabled}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border-2 transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm ${
              settings.soundEnabled
                ? 'btn-3d-blue'
                : settings.highContrast
                ? 'bg-slate-900 text-slate-100 border-slate-600 hover:border-amber-400'
                : 'bg-white/95 text-slate-800 border-white/80 hover:bg-white'
            }`}
          >
            {settings.soundEnabled ? (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{settings.soundEnabled ? 'Suara: Aktif' : 'Suara: Mati'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              unlockAudio();
              triggerHaptic('boost', true, 'Uji Pola Getaran & Suara');
              playCoinSound(settings.soundEnabled);
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border-2 transition-all whitespace-nowrap shrink-0 cursor-pointer shadow-sm ${
              settings.highContrast
                ? 'bg-amber-400 text-slate-950 border-amber-200 hover:bg-amber-300'
                : 'bg-white/95 text-sky-900 border-sky-200 hover:bg-sky-50'
            }`}
          >
            <span>Tes Getar</span>
          </button>
        </div>
      )}
    </>
  );
}
