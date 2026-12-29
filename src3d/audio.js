let ctx = null;
let master = null;
let noiseBuffer = null;
let muted = false;

function ensure() {
  if (muted) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.25;
    master.connect(ctx.destination);

    const len = ctx.sampleRate;
    noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function playNoise(duration, filterFreq, filterType, vol) {
  const c = ensure();
  if (!c || !noiseBuffer) return;
  const now = c.currentTime;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = c.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(filterFreq, now);
  const gain = c.createGain();
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(now);
  src.stop(now + duration);
}

function playTone(type, startFreq, endFreq, duration, vol) {
  const c = ensure();
  if (!c) return;
  const now = c.currentTime;
  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  const gain = c.createGain();
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(master);
  osc.start(now);
  osc.stop(now + duration);
}

export const SFX = {
  unlock: ensure,
  setMuted(v) { muted = v; },
  isMuted() { return muted; },
  playWeapon(profile) {
    if (muted) return;
    switch (profile) {
      case 'nail_pop':
        playTone('triangle', 520, 140, 0.06, 0.28);
        playNoise(0.04, 1800, 'bandpass', 0.22);
        break;
      case 'hand_cannon':
        playTone('sawtooth', 240, 55, 0.14, 0.45);
        playNoise(0.14, 950, 'lowpass', 0.55);
        break;
      case 'shotgun_pump':
      case 'shotgun_heavy':
        playTone('triangle', 155, 40, 0.22, 0.55);
        playNoise(0.24, 820, 'lowpass', 0.72);
        break;
      case 'rifle_ak':
      case 'minigun_brrrt':
        playTone('sawtooth', 260 + Math.random() * 50, 75, 0.075, 0.24);
        playNoise(0.07, 1400, 'bandpass', 0.34);
        break;
      case 'rocket_whoosh':
      case 'rocket_barrage':
        playTone('sawtooth', 180, 65, 0.24, 0.32);
        playNoise(0.28, 600, 'bandpass', 0.42);
        break;
      case 'flame_roar':
        playNoise(0.09, 520 + Math.random() * 220, 'bandpass', 0.22);
        break;
      case 'plasma_bolt':
        playTone('sine', 980, 210, 0.14, 0.32);
        playTone('sawtooth', 640, 140, 0.1, 0.16);
        break;
      case 'ion_beam':
        playTone('sawtooth', 1500, 190, 0.22, 0.42);
        playNoise(0.14, 2400, 'highpass', 0.26);
        break;
      case 'magma_rotary':
        playTone('sawtooth', 340, 90, 0.1, 0.34);
        playNoise(0.1, 900, 'lowpass', 0.38);
        break;
      default:
        playNoise(0.08, 1200, 'bandpass', 0.28);
    }
  },
  playMelee() {
    if (muted) return;
    playTone('sawtooth', 320, 62, 0.22, 0.55);
    playNoise(0.18, 1100, 'bandpass', 0.6);
  },
  playSuper() {
    if (muted) return;
    playTone('sawtooth', 140, 620, 0.42, 0.52);
    playTone('sine', 280, 880, 0.55, 0.4);
    playNoise(0.45, 700, 'lowpass', 0.5);
  },
  playLightning() {
    if (muted) return;
    playTone('sawtooth', 1650, 240, 0.12, 0.24);
    playNoise(0.09, 2800, 'highpass', 0.25);
  },
  playExplosion() {
    if (muted) return;
    playTone('sine', 105, 25, 0.5, 0.78);
    playNoise(0.52, 420, 'lowpass', 0.85);
  },
  playHit() {
    if (muted) return;
    playTone('triangle', 185 + Math.random() * 60, 80, 0.045, 0.12);
  },
  playKill() {
    if (muted) return;
    playNoise(0.16, 620, 'bandpass', 0.32);
    playNoise(0.12, 1850, 'bandpass', 0.22);
    playTone('sawtooth', 165, 38, 0.14, 0.26);
  },
  playCoin() {
    if (muted) return;
    playTone('sine', 920, 1420, 0.08, 0.2);
  },
  playPickup() {
    if (muted) return;
    playTone('sine', 620, 980, 0.09, 0.24);
  },
  playLevelUp() {
    if (muted) return;
    playTone('triangle', 440, 660, 0.16, 0.32);
    setTimeout(() => playTone('triangle', 660, 990, 0.26, 0.34), 110);
  },
  playLegendary() {
    if (muted) return;
    playTone('triangle', 523, 659, 0.18, 0.35);
    setTimeout(() => playTone('triangle', 659, 784, 0.2, 0.35), 110);
    setTimeout(() => playTone('triangle', 784, 1046, 0.36, 0.42), 230);
  },
  playBossAlert() {
    if (muted) return;
    playTone('sawtooth', 140, 95, 0.55, 0.48);
    setTimeout(() => playTone('sawtooth', 125, 80, 0.6, 0.48), 320);
  },
  playShopBuy() {
    if (muted) return;
    playTone('sine', 520, 780, 0.1, 0.25);
  },
  playEmpty() {
    if (muted) return;
    playTone('square', 320, 220, 0.04, 0.14);
  },
  playReload() {
    if (muted) return;
    playTone('triangle', 260, 420, 0.1, 0.2);
  },
  playPlayerHurt() {
    if (muted) return;
    playTone('sawtooth', 140, 65, 0.15, 0.34);
  }
};
