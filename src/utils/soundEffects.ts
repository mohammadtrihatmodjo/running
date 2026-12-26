// Web Audio API synthesizer for responsive arcade sound effects (coins, correct answers, boost, traps, finish)

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;

  if (!sharedCtx) {
    try {
      sharedCtx = new Ctx();
    } catch {
      return null;
    }
  }

  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {
      // Ignore autoplay restriction until user interacts
    });
  }
  return sharedCtx;
}

export function unlockAudio(): void {
  getAudioContext();
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.18,
  endFreq?: number
): void {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** Bright arcade chime when collecting a coin or point orb */
export function playCoinSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, 987.77, 0, 0.09, 'triangle', 0.22); // B5
  playTone(ctx, 1318.51, 0.075, 0.22, 'sine', 0.24); // E6
}

/** Uplifting major chord arpeggio when answering a question correctly */
export function playCorrectSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, 523.25, 0, 0.12, 'triangle', 0.2); // C5
  playTone(ctx, 659.25, 0.08, 0.12, 'triangle', 0.2); // E5
  playTone(ctx, 783.99, 0.16, 0.14, 'triangle', 0.22); // G5
  playTone(ctx, 1046.5, 0.24, 0.28, 'sine', 0.25); // C6
}

/** Energetic ascending sweep for speed booster */
export function playBoostSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, 360, 0, 0.28, 'sawtooth', 0.1, 1080);
  playTone(ctx, 720, 0.08, 0.24, 'sine', 0.16, 1440);
}

/** Gentle low double-tone when an answer is wrong */
export function playWrongSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, 310, 0, 0.14, 'triangle', 0.18, 250);
  playTone(ctx, 240, 0.14, 0.22, 'triangle', 0.16, 180);
}

/** Cartoon downward slide when hitting banana peel or mousetrap */
export function playTrapSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, 740, 0, 0.38, 'sine', 0.2, 160);
  playTone(ctx, 220, 0.25, 0.18, 'triangle', 0.15, 110);
}

/** Victory fanfare when reaching finish line */
export function playFinishSound(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  playTone(ctx, 523.25, 0, 0.12, 'triangle', 0.22);
  playTone(ctx, 659.25, 0.11, 0.12, 'triangle', 0.22);
  playTone(ctx, 783.99, 0.22, 0.12, 'triangle', 0.22);
  playTone(ctx, 1046.5, 0.33, 0.45, 'sine', 0.28);
}
