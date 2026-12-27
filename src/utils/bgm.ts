export type BgmTrack = 'menu' | 'game';

const TRACK_URLS: Record<BgmTrack, string> = {
  menu: '/audio/bgm-menu.mp3',
  game: '/audio/bgm-game.mp3',
};

const DEFAULT_VOLUME = 0.35;

let currentTrack: BgmTrack | null = null;
let currentAudio: HTMLAudioElement | null = null;
let isEnabled = true;
let unlockListenerAttached = false;

function tryPlayCurrent(): void {
  if (!currentAudio || !isEnabled) return;
  currentAudio.play().catch(() => {
    // Autoplay blocked until first user interaction
    if (!unlockListenerAttached && typeof window !== 'undefined') {
      unlockListenerAttached = true;
      const resume = () => {
        unlockListenerAttached = false;
        window.removeEventListener('pointerdown', resume);
        window.removeEventListener('keydown', resume);
        tryPlayCurrent();
      };
      window.addEventListener('pointerdown', resume, { once: true });
      window.addEventListener('keydown', resume, { once: true });
    }
  });
}

export function setBgmTrack(track: BgmTrack, enabled: boolean): void {
  isEnabled = enabled;

  if (currentTrack !== track) {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    }
    currentTrack = track;
    if (typeof Audio !== 'undefined') {
      currentAudio = new Audio(TRACK_URLS[track]);
      currentAudio.loop = true;
      currentAudio.volume = DEFAULT_VOLUME;
    }
  }

  if (!currentAudio) return;

  if (enabled) {
    tryPlayCurrent();
  } else {
    currentAudio.pause();
  }
}

export function stopBgm(): void {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
  }
  currentTrack = null;
}
