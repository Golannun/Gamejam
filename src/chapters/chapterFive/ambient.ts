type Ctx = AudioContext;

let ctx: Ctx | null = null;
let master: GainNode | null = null;
let riverNodes: { source: AudioBufferSourceNode; gain: GainNode } | null = null;
let muted = false;

function ensure(): Ctx | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    try {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.8;
      master.connect(ctx.destination);
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function unlockAudio() {
  ensure();
}

export function setMuted(next: boolean) {
  muted = next;
  if (ctx && master) master.gain.setTargetAtTime(next ? 0 : 0.8, ctx.currentTime, 0.05);
}

export function isMuted() {
  return muted;
}

function noiseBuffer(context: Ctx, seconds = 2) {
  const length = Math.floor(context.sampleRate * seconds);
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let index = 0; index < length; index += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[index] = last * 3.5;
  }
  return buffer;
}

export function startRiver() {
  const context = ensure();
  if (!context || !master || riverNodes) return;
  const source = context.createBufferSource();
  source.buffer = noiseBuffer(context, 3);
  source.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = context.createGain();
  gain.gain.value = 0;
  source.connect(filter).connect(gain).connect(master);
  source.start();
  gain.gain.setTargetAtTime(0.16, context.currentTime, 1.2);
  const lfo = context.createOscillator();
  lfo.frequency.value = 0.12;
  const lfoGain = context.createGain();
  lfoGain.gain.value = 80;
  lfo.connect(lfoGain).connect(filter.frequency);
  lfo.start();
  riverNodes = { source, gain };
}

export function stopRiver() {
  const context = ensure();
  if (!context || !riverNodes) return;
  const { source, gain } = riverNodes;
  gain.gain.setTargetAtTime(0, context.currentTime, 0.4);
  const nodes = riverNodes;
  riverNodes = null;
  window.setTimeout(() => {
    try {
      source.stop();
    } catch {
      /* already stopped */
    }
    void nodes;
  }, 1600);
}

function tone(frequency: number, duration: number, options: { type?: OscillatorType; delay?: number; volume?: number; endFrequency?: number } = {}) {
  const context = ensure();
  if (!context || !master) return;
  const { type = 'sine', delay = 0, volume = 0.2, endFrequency } = options;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const start = context.currentTime + delay;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(master);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

function noiseBurst(duration: number, from: number, to: number, volume = 0.25, delay = 0) {
  const context = ensure();
  if (!context || !master) return;
  const source = context.createBufferSource();
  source.buffer = noiseBuffer(context, 1);
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  const start = context.currentTime + delay;
  filter.frequency.setValueAtTime(from, start);
  filter.frequency.exponentialRampToValueAtTime(to, start + duration);
  const gain = context.createGain();
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  source.connect(filter).connect(gain).connect(master);
  source.start(start);
  source.stop(start + duration + 0.05);
}

export function chime() {
  tone(660, 1.6, { volume: 0.12 });
  tone(990, 1.9, { volume: 0.08, delay: 0.12 });
  tone(1320, 2.2, { volume: 0.05, delay: 0.26 });
}

export function drinkSound() {
  noiseBurst(0.5, 1200, 300, 0.18);
  tone(220, 0.28, { endFrequency: 90, volume: 0.16, delay: 0.3 });
  tone(160, 0.3, { endFrequency: 70, volume: 0.14, delay: 0.55 });
}

export function thud() {
  tone(72, 0.5, { endFrequency: 42, volume: 0.4 });
  noiseBurst(0.25, 300, 90, 0.2);
}

export function whoosh() {
  noiseBurst(1.6, 220, 1400, 0.1);
}

export function grimHit() {
  tone(96, 0.9, { type: 'triangle', endFrequency: 60, volume: 0.22 });
  noiseBurst(0.7, 500, 120, 0.14);
}
