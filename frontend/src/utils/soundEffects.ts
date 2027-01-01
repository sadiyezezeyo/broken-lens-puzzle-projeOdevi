// Web Audio API: Distinct per-map music (tempo, waveform, bass + arpeggio), footsteps, distance water & shutter

let audioCtx: AudioContext | null = null;
let musicInterval: number | null = null;
let waterGainNode: GainNode | null = null;
let waterSourceStarted = false;

let sfxEnabled = true;
let sfxVolume = 0.75;
let musicEnabled = true;
let musicVolume = 0.4;
let currentMapIndex = 0;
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
  if (currentMapIndex === orderIndex && musicInterval !== null) return;
  currentMapIndex = orderIndex;
  if (musicEnabled) {
    stopAmbientMusic();
    startAmbientMusic();
  }
}

interface MapMusicTheme {
  wave: OscillatorType;
  bassWave: OscillatorType;
  stepMs: number;
  notes: number[];
  bass: number[];
}

const MAP_THEMES: Record<number, MapMusicTheme> = {
  // Menu: warm cozy forest arpeggio
  0: { wave: 'sine', bassWave: 'sine', stepMs: 420, notes: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 349.23], bass: [130.81, 130.81, 110.0, 110.0] },
  // 1. Crystal Cavern: glassy high chimes
  1: { wave: 'sine', bassWave: 'triangle', stepMs: 480, notes: [523.25, 659.25, 783.99, 987.77, 783.99, 659.25], bass: [130.81, 146.83, 164.81] },
  // 2. Mushroom Swamp: bouncy marimba-like pentatonic
  2: { wave: 'triangle', bassWave: 'sine', stepMs: 310, notes: [293.66, 369.99, 440.0, 587.33, 440.0, 329.63], bass: [146.83, 110.0, 123.47] },
  // 3. Starlight Canyon: slow deep cosmic swell
  3: { wave: 'sine', bassWave: 'sawtooth', stepMs: 650, notes: [220.0, 329.63, 440.0, 659.25, 587.33, 440.0], bass: [110.0, 98.0, 87.31] },
  // 4. Firefly Pine Forest: gentle folk pluck
  4: { wave: 'triangle', bassWave: 'sine', stepMs: 360, notes: [329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 329.63, 293.66], bass: [164.81, 146.83, 130.81, 146.83] },
  // 5. Ancient Temple: low mysterious pulse
  5: { wave: 'sawtooth', bassWave: 'triangle', stepMs: 520, notes: [196.0, 233.08, 293.66, 233.08, 174.61, 220.0], bass: [98.0, 87.31, 82.41] },
  // 6. Glacier Coast: crisp icy bells
  6: { wave: 'sine', bassWave: 'sine', stepMs: 540, notes: [587.33, 698.46, 880.0, 1046.5, 880.0, 698.46], bass: [146.83, 130.81, 116.54] },
  // 7. Rainy Night City: lo-fi minor jazz groove
  7: { wave: 'triangle', bassWave: 'triangle', stepMs: 340, notes: [261.63, 311.13, 392.0, 466.16, 392.0, 349.23], bass: [130.81, 116.54, 103.83, 98.0] },
  // 8. Sunset Wind Hills: warm major progression
  8: { wave: 'sine', bassWave: 'triangle', stepMs: 390, notes: [349.23, 440.0, 523.25, 659.25, 523.25, 440.0], bass: [174.61, 196.0, 164.81] },
  // 9. Sunken Ruins: deep underwater echo
  9: { wave: 'sine', bassWave: 'sine', stepMs: 600, notes: [246.94, 293.66, 369.99, 493.88, 369.99, 293.66], bass: [123.47, 110.0, 98.0] },
  // 10. Cosmic Observatory: grand finale synth
  10: { wave: 'triangle', bassWave: 'sawtooth', stepMs: 440, notes: [261.63, 392.0, 523.25, 659.25, 783.99, 659.25], bass: [130.81, 146.83, 164.81, 196.0] },
};

export function startAmbientMusic() {
  if (typeof window === 'undefined' || musicInterval !== null) return;
  const ctx = getCtx();
  if (!ctx) return;

  const theme = MAP_THEMES[currentMapIndex] ?? MAP_THEMES[0];
  let step = 0;

  const tick = () => {
    if (!musicEnabled) return;
    const c = getCtx();
    if (!c || c.state !== 'running') return;

    const now = c.currentTime;
    const note = theme.notes[step % theme.notes.length];

    // Melody note
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = theme.wave;
    osc.frequency.setValueAtTime(note, now);

    const melPeak = Math.max(0.004, musicVolume * 0.06);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(melPeak, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + theme.stepMs / 1000 + 0.25);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + theme.stepMs / 1000 + 0.3);

    // Bass note every 2 steps
    if (step % 2 === 0) {
      const bassNote = theme.bass[Math.floor(step / 2) % theme.bass.length];
      const bOsc = c.createOscillator();
      const bGain = c.createGain();
      const filter = c.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 320;

      bOsc.type = theme.bassWave;
      bOsc.frequency.setValueAtTime(bassNote, now);

      const bassPeak = Math.max(0.004, musicVolume * 0.05);
      bGain.gain.setValueAtTime(0.0001, now);
      bGain.gain.exponentialRampToValueAtTime(bassPeak, now + 0.08);
      bGain.gain.exponentialRampToValueAtTime(0.0001, now + (theme.stepMs * 2) / 1000);

      bOsc.connect(filter);
      filter.connect(bGain);
      bGain.connect(c.destination);
      bOsc.start(now);
      bOsc.stop(now + (theme.stepMs * 2) / 1000 + 0.05);
    }

    step++;
  };

  tick();
  musicInterval = window.setInterval(tick, theme.stepMs);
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
    filter.frequency.value = 460;
    filter.Q.value = 0.85;

    waterGainNode = ctx.createGain();
    waterGainNode.gain.value = 0;

    noise.connect(filter);
    filter.connect(waterGainNode);
    waterGainNode.connect(ctx.destination);
    noise.start();
  }

  if (waterGainNode) {
    const proximity = Math.max(0, 1 - distance / 18);
    const targetGain = proximity * proximity * sfxVolume * 0.16;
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

  gain.gain.setValueAtTime(0.15 * sfxVolume, now);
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

  // 1. Crisp double shutter click + plastic body thump
  [0, 0.028].forEach((offset, idx) => {
    const clickLen = Math.floor(ctx.sampleRate * 0.022);
    const buf = ctx.createBuffer(1, clickLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < clickLen; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (clickLen * 0.18));
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(idx === 0 ? 1800 : 2600, now + offset);
    const g = ctx.createGain();
    g.gain.setValueAtTime((idx === 0 ? 0.55 : 0.4) * sfxVolume, now + offset);
    src.connect(hp);
    hp.connect(g);
    g.connect(ctx.destination);
    src.start(now + offset);
  });

  // Low plastic thump
  const thump = ctx.createOscillator();
  const thumpGain = ctx.createGain();
  thump.type = 'sine';
  thump.frequency.setValueAtTime(190, now);
  thump.frequency.exponentialRampToValueAtTime(65, now + 0.045);
  thumpGain.gain.setValueAtTime(0.35 * sfxVolume, now);
  thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  thump.connect(thumpGain);
  thumpGain.connect(ctx.destination);
  thump.start(now);
  thump.stop(now + 0.055);

  // 2. Realistic Polaroid gear-whir + paper slide (0.06s .. 0.46s)
  const wStart = now + 0.06;
  const wDur = 0.4;

  // Spinning plastic gear carrier + flutter LFO
  const gearOsc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const gearFilter = ctx.createBiquadFilter();
  const gearGain = ctx.createGain();

  gearOsc.type = 'triangle';
  gearOsc.frequency.setValueAtTime(520, wStart);
  gearOsc.frequency.linearRampToValueAtTime(640, wStart + 0.12);
  gearOsc.frequency.linearRampToValueAtTime(480, wStart + wDur);

  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(34, wStart); // rapid gear teeth chatter
  lfoGain.gain.setValueAtTime(95, wStart);
  lfo.connect(lfoGain);
  lfoGain.connect(gearOsc.frequency);

  gearFilter.type = 'bandpass';
  gearFilter.frequency.setValueAtTime(1150, wStart);
  gearFilter.Q.value = 1.4;

  gearGain.gain.setValueAtTime(0.001, wStart);
  gearGain.gain.linearRampToValueAtTime(0.16 * sfxVolume, wStart + 0.03);
  gearGain.gain.setValueAtTime(0.15 * sfxVolume, wStart + wDur - 0.06);
  gearGain.gain.exponentialRampToValueAtTime(0.001, wStart + wDur);

  gearOsc.connect(gearFilter);
  gearFilter.connect(gearGain);
  gearGain.connect(ctx.destination);
  gearOsc.start(wStart);
  lfo.start(wStart);
  gearOsc.stop(wStart + wDur + 0.02);
  lfo.stop(wStart + wDur + 0.02);

  // Paper film slide hiss
  const slideLen = Math.floor(ctx.sampleRate * wDur);
  const slideBuf = ctx.createBuffer(1, slideLen, ctx.sampleRate);
  const sData = slideBuf.getChannelData(0);
  for (let i = 0; i < slideLen; i++) {
    sData[i] = Math.random() * 2 - 1;
  }
  const slideSrc = ctx.createBufferSource();
  slideSrc.buffer = slideBuf;
  const slideFilter = ctx.createBiquadFilter();
  slideFilter.type = 'bandpass';
  slideFilter.frequency.setValueAtTime(3200, wStart);
  slideFilter.Q.value = 1.8;
  const slideGain = ctx.createGain();
  slideGain.gain.setValueAtTime(0.001, wStart);
  slideGain.gain.linearRampToValueAtTime(0.11 * sfxVolume, wStart + 0.05);
  slideGain.gain.exponentialRampToValueAtTime(0.001, wStart + wDur);

  slideSrc.connect(slideFilter);
  slideFilter.connect(slideGain);
  slideGain.connect(ctx.destination);
  slideSrc.start(wStart);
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
