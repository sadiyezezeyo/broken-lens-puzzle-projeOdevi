// Web Audio API sound effects + gentle ambient music synthesizer (zero external audio files)

let audioCtx: AudioContext | null = null;
let musicInterval: number | null = null;
let sfxEnabled = true;
let sfxVolume = 0.7;
let musicEnabled = false;
let musicVolume = 0.35;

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

export function startAmbientMusic() {
  if (typeof window === 'undefined' || musicInterval !== null) return;
  const ctx = getCtx();
  if (!ctx) return;

  const chords = [
    [220, 261.63, 329.63, 392.0], // Am7
    [174.61, 220, 261.63, 349.23], // Fmaj7
    [196.0, 246.94, 293.66, 392.0], // G6
    [164.81, 196.0, 246.94, 329.63], // Em7
  ];
  let step = 0;

  const playChord = () => {
    if (!musicEnabled) return;
    const c = getCtx();
    if (!c) return;
    const chord = chords[step % chords.length];
    step++;
    const now = c.currentTime;

    chord.forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);

      const peak = Math.max(0.005, musicVolume * 0.045);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(peak, now + idx * 0.14 + 0.6);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 3.4);

      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 3.5);
    });
  };

  playChord();
  musicInterval = window.setInterval(playChord, 3400);
}

export function stopAmbientMusic() {
  if (musicInterval !== null) {
    window.clearInterval(musicInterval);
    musicInterval = null;
  }
}

export function playShutterSound() {
  if (!sfxEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1100, now);
  osc.frequency.exponentialRampToValueAtTime(180, now + 0.08);

  gain.gain.setValueAtTime(0.18 * sfxVolume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.12);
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

  gain.gain.setValueAtTime(0.15 * sfxVolume, now);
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

  gain.gain.setValueAtTime(0.12 * sfxVolume, now);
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
    gain.gain.setValueAtTime(0.15 * sfxVolume, now + i * 0.07);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.07);
    osc.stop(now + i * 0.07 + 0.24);
  });
}
