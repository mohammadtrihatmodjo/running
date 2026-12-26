export type HapticEventType =
  | 'tap'
  | 'correct'
  | 'wrong'
  | 'coin'
  | 'boost'
  | 'start'
  | 'gate'
  | 'slipped'
  | 'opponent'
  | 'finish';

export interface HapticVisualSignal {
  id: number;
  type: HapticEventType;
  label: string;
  patternLabel: string;
  tone: 'emerald' | 'rose' | 'amber' | 'sky';
}

type Listener = (signal: HapticVisualSignal) => void;

const listeners = new Set<Listener>();
let nextSignalId = 1;

const PATTERNS: Record<HapticEventType, number[]> = {
  tap: [20],
  correct: [60, 40, 110],
  wrong: [130, 50, 130, 50, 180],
  coin: [35],
  boost: [40, 30, 60, 30, 140],
  start: [80, 50, 80, 50, 180],
  gate: [70, 35, 70],
  slipped: [180, 60, 180, 60, 240],
  opponent: [90, 40, 90],
  finish: [150, 60, 150, 60, 300],
};

const LABELS: Record<
  HapticEventType,
  { label: string; patternLabel: string; tone: HapticVisualSignal['tone'] }
> = {
  tap: { label: 'Sentuhan Tombol', patternLabel: '1x Getar Pendek', tone: 'sky' },
  correct: { label: 'Jawaban Benar! Gerbang Terbuka!', patternLabel: '2x Getar Mantap', tone: 'emerald' },
  wrong: { label: 'Salah! Soal Diganti', patternLabel: '3x Getar Peringatan', tone: 'rose' },
  coin: { label: 'Bonus Poin & Koin!', patternLabel: '1x Ketukan Koin', tone: 'amber' },
  boost: { label: 'Booster Kecepatan Aktif!', patternLabel: 'Getar Turbo Beruntun', tone: 'sky' },
  start: { label: 'Lomba Dimulai! Ayo Lari!', patternLabel: 'Getar Mulai Lari', tone: 'emerald' },
  gate: { label: 'Memasuki Gerbang Soal!', patternLabel: '2x Getar Gerbang', tone: 'sky' },
  slipped: { label: 'Terpeleset Kulit Pisang! Ulang dari Awal!', patternLabel: 'Getar Jatuh Panjang', tone: 'rose' },
  opponent: { label: 'Lawan Melaju Cepat!', patternLabel: '2x Getar Waspada', tone: 'amber' },
  finish: { label: 'Garis Finis Tercapai!', patternLabel: 'Getar Juara Panjang', tone: 'emerald' },
};

export function subscribeHapticSignal(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function triggerHaptic(
  type: HapticEventType,
  enabled: boolean,
  customLabel?: string
): void {
  if (!enabled) return;

  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(PATTERNS[type]);
    } catch {
      // Vibration API unsupported or blocked in current browser context
    }
  }

  const meta = LABELS[type];
  const signal: HapticVisualSignal = {
    id: nextSignalId++,
    type,
    label: customLabel ?? meta.label,
    patternLabel: meta.patternLabel,
    tone: meta.tone,
  };

  listeners.forEach((cb) => cb(signal));
}
