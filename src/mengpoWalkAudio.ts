let walkAudio: HTMLAudioElement | null = null;
let configuredSrc = '';
let sfxEnabled = true;
let sfxVolume = .55;
const activeSources = new Set<string>();

function ensureAudio() {
  if (typeof Audio === 'undefined') return null;
  if (!walkAudio) {
    walkAudio = new Audio();
    walkAudio.id = 'mengpo-walk-sfx';
    walkAudio.loop = true;
    walkAudio.preload = 'auto';
    walkAudio.hidden = true;
    walkAudio.setAttribute('aria-hidden', 'true');
    document.body?.appendChild(walkAudio);
    walkAudio.addEventListener('ended', () => {
      if (!walkAudio || !sfxEnabled || activeSources.size === 0) return;
      walkAudio.currentTime = 0;
      syncPlayback();
    });
  }
  return walkAudio;
}

function syncPlayback() {
  const audio = ensureAudio();
  if (!audio) return;
  if (!sfxEnabled || activeSources.size === 0) {
    audio.pause();
    return;
  }
  audio.loop = true;
  audio.volume = Math.min(1, Math.max(0, sfxVolume));
  if (audio.paused) {
    void audio.play().catch((error) => console.warn('[SFX] Mengpo walking playback failed', error));
  }
}

export function configureMengpoWalkAudio(src: string, enabled: boolean, volume: number) {
  const sourceChanged = configuredSrc !== src;
  configuredSrc = src;
  sfxEnabled = enabled;
  sfxVolume = volume;
  const audio = ensureAudio();
  if (!audio) return;
  if (sourceChanged) {
    audio.pause();
    audio.src = src;
    audio.currentTime = 0;
    audio.load();
  }
  if (!enabled) {
    audio.pause();
    audio.currentTime = 0;
  }
  syncPlayback();
}

export function setMengpoWalking(source: string, walking: boolean) {
  if (walking) activeSources.add(source);
  else activeSources.delete(source);
  syncPlayback();
}

export function stopMengpoWalking(source: string) {
  activeSources.delete(source);
  const audio = ensureAudio();
  if (!audio) return;
  if (activeSources.size === 0) {
    audio.pause();
    audio.currentTime = 0;
  }
}

export function resetMengpoWalkAudio() {
  activeSources.clear();
  if (!walkAudio) return;
  walkAudio.pause();
  walkAudio.currentTime = 0;
}
