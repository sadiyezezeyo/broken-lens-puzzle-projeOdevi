// Web Audio API: Map-specific music, footsteps, distance-based water ambience & shutter SFX

let audioCtx: AudioContext | null = null;
let musicInterval: number | null = null;
let waterGainNode: GainNode | null = null;
let waterSourceStarted = false;

let sfxEnabled = true;
let sfxVolume = 0.75;
let musicEnabled = true;
let musicVolume = 0.4;
let currentMapIndex = 0; // 0 = menu, 1..10 = maps
let lastStepTime = 0;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockAudioOnInteraction() {
  const ctx = getCtx();
  if (!ctx) return;
  if (musicEnabled && musicInterval === null) {
    startAmbientMusic();
  }
}

export function setAudioSettings(opts: {
  sfxEnabled?: boolean;
  sfxVolume?: number;
  musicEnabled?: boolean;
  musicVolume?: number;
}) {
  if (opts.sfxEnabled !== undefined) sfxEnabled = opts.sfxEnabled;
  if (opts.sfxVolume !== undefined) sfxVolume = opts.sfxVolume;
  if (opts.musicVolume !== undefined) musicVolume = opts.musicVolume;
  if (opts.musicEnabled !== undefined) {
    musicEnabled = opts.musicEnabled;
    if (musicEnabled) startAmbientMusic();
    else stopAmbientMusic();
  }
}

export function setCurrentMapTheme(orderIndex: number) {
  currentMapIndex = orderIndex;
  if (musicEnabled) {
    stopAmbientMusic();
    startAmbientMusic();
  }
}

const MAP_PROGRESSIONS: Record<number, { wave: OscillatorType; chords: number[][] }> = {
  0: { wave: 'sine', chords: [[261.63, 329.63, 392.0], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]] },
  1: { wave: 'sine', chords: [[220, 261.63, 329.63, 440], [196, 246.94, 293.66, 392], [174.61, 220, 261.63, 349.23]] },
  2: { wave: 'triangle', chords: [[246.94, 293.66, 369.99], [220, 277.18, 329.63], [196, 246.94, 293.66]] },
  3: { wave: 'sine', chords: [[196, 233.08, 293.66, 392], [174.61, 207.65, 261.63, 349.23], [155.56, 196, 233.08]] },
  4: { wave: 'triangle', chords: [[261.63, 293.66, 392, 440], [220, 261.63, 329.63, 392], [196, 246.94, 329.63]] },
  5: { wave: 'sine', chords: [[146.83, 174.61, 220], [130.81, 164.81, 196], [116.54, 146.83, 174.61]] },
  6: { wave: 'sine', chords: [[293.66, 349.23, 440], [261.63, 329.63, 392], [220, 261.63, 349.23]] },
  7: { wave: 'triangle', chords: [[164.81, 196, 246.94, 311.13], [146.83, 174.61, 220, 293.66]] },
  8: { wave: 'sine', chords: [[293.66, 369.99, 440, 523.25], [246.94, 329.63, 392], [220, 277.18, 329.63]] },
  9: { wave: 'sine', chords: [[174.61, 220, 261.63, 329.63], [164.81, 196, 246.94, 329.63]] },
  10: { wave: 'sine', chords: [[130.81, 196, 261.63, 392], [146.83, 220, 293.66, 440], [164.81, 246.94, 329.63, 493.88]] },
};

export function startAmbientMusic() {
  if (typeof window === 'undefined' || musicInterval !== null) return;
  const ctx = getCtx();
  if (!ctx) return;

  const theme = MAP_PROGRESSIONS[currentMapIndex] ?? MAP_PROGRESSIONS[0];
  let step = 0;

  const playChord = () => {
    if (!musicEnabled) return;
    const c = getCtx();
    if (!c || c.state !== 'running') return;
    const chord = theme.chords[step % theme.chords.length];
    step++;
    const now = c.currentTime;

    chord.forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = theme.wave;
      osc.frequency.setValueAtTime(freq, now + idx * 0.22);

      const peak = Math.max(0.004, musicVolume * 0.055);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.22);
      gain.gain.exponentialRampToValueAtTime(peak, now + idx * 0.22 + 0.55);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.22 + 2.9);

      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + idx * 0.22);
      osc.stop(now + idx * 0.22 + 3.0);
    });
  };

  playChord();
  musicInterval = window.setInterval(playChord, 2800);
}

export function stopAmbientMusic() {
  if (musicInterval !== null) {
    window.clearInterval(musicInterval);
    musicInterval = null;
  }
}

export function updateWaterAmbience(distance: number | null) {
  if (!sfxEnabled || distance === null) {
    if (waterGainNode && audioCtx) {
      waterGainNode.gain.setTargetAtTime(0, audioCtx.currentTime, 0.2);
    }
    return;
  }

  const ctx = getCtx();
  if (!ctx || ctx.state !== 'running') return;

  if (!waterSourceStarted) {
    waterSourceStarted = true;
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.9;

    waterGainNode = ctx.createGain();
    waterGainNode.gain.value = 0;

    noise.connect(filter);
    filter.connect(waterGainNode);
    waterGainNode.connect(ctx.destination);
    noise.start();
  }

  if (waterGainNode) {
    const proximity = Math.max(0, 1 - distance / 16);
    const targetGain = proximity * proximity * sfxVolume * 0.14;
    waterGainNode.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.15);
  }
}

export function playFootstepSound() {
  if (!sfxEnabled) return;
  const nowMs = performance.now();
  if (nowMs - lastStepTime < 340) return;
  lastStepTime = nowMs;

  const ctx = getCtx();
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(115 + Math.random() * 20, now);
  osc.frequency.exponentialRampToValueAtTime(48, now + 0.07);

  gain.gain.setValueAtTime(0.14 * sfxVolume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.09);
}

export function playShutterSound() {
  if (!sfxEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Mechanical double click (mirror + shutter)
  [0, 0.045].forEach((delay, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(idx === 0 ? 1400 : 950, now + delay);
    osc.frequency.exponentialRampToValueAtTime(160, now + delay + 0.05);

    gain.gain.setValueAtTime(0.22 * sfxVolume, now + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.06);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + delay);
    osc.stop(now + delay + 0.07);
  });
}

export function playEquipSound(isEquipping: boolean) {
  if (!sfxEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(isEquipping ? 420 : 580, now);
  osc.frequency.exponentialRampToValueAtTime(isEquipping ? 720 : 300, now + 0.09);

  gain.gain.setValueAtTime(0.18 * sfxVolume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.11);
}

export function playTeleportSound() {
  if (!sfxEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(280, now);
  osc.frequency.exponentialRampToValueAtTime(640, now + 0.16);

  gain.gain.setValueAtTime(0.14 * sfxVolume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.19);
}

export function playCollectibleSound() {
  if (!sfxEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const notes = [523.25, 659.25, 783.99, 1046.5];
  const now = ctx.currentTime;
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + i * 0.07);
    gain.gain.setValueAtTime(0.18 * sfxVolume, now + i * 0.07);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.07);
    osc.stop(now + i * 0.07 + 0.24);
  });
}
