window.AS2 = window.AS2 || {};

window.AS2.Audio = (() => {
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
      master.gain.value = 0.28;
      master.connect(ctx.destination);

      const len = ctx.sampleRate * 1.0;
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  function playNoise(duration, filterFreq, filterType, vol, decayPow = 1.6) {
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

  function playWeapon(profile) {
    if (muted) return;
    switch (profile) {
      case "nail_pop":
        playTone("triangle", 520, 140, 0.06, 0.28);
        playNoise(0.04, 1800, "bandpass", 0.22);
        break;
      case "hand_cannon":
        playTone("sawtooth", 240, 55, 0.14, 0.45);
        playNoise(0.14, 950, "lowpass", 0.55);
        break;
      case "shotgun_pump":
      case "shotgun_heavy":
        playTone("triangle", 160, 42, 0.2, 0.55);
        playNoise(0.22, 850, "lowpass", 0.72);
        break;
      case "rifle_ak":
      case "minigun_brrrt":
        playTone("sawtooth", 260 + Math.random() * 50, 75, 0.075, 0.26);
        playNoise(0.07, 1400, "bandpass", 0.36);
        break;
      case "rocket_whoosh":
      case "rocket_barrage":
        playTone("sawtooth", 180, 65, 0.24, 0.32);
        playNoise(0.28, 600, "bandpass", 0.42);
        break;
      case "flame_roar":
        playNoise(0.09, 520 + Math.random() * 220, "bandpass", 0.22);
        break;
      case "plasma_bolt":
        playTone("sine", 980, 210, 0.14, 0.34);
        playTone("sawtooth", 640, 140, 0.1, 0.18);
        break;
      case "ion_beam":
        playTone("sawtooth", 1500, 190, 0.22, 0.42);
        playNoise(0.14, 2400, "highpass", 0.26);
        break;
      case "magma_rotary":
        playTone("sawtooth", 340, 90, 0.1, 0.34);
        playNoise(0.1, 900, "lowpass", 0.38);
        break;
      default:
        playNoise(0.08, 1200, "bandpass", 0.3);
    }
  }

  return {
    unlock: ensure,
    setMuted(v) { muted = v; },
    isMuted() { return muted; },
    playWeapon,
    playExplosion() {
      if (muted) return;
      playTone("sine", 110, 26, 0.48, 0.75);
      playNoise(0.5, 420, "lowpass", 0.85);
    },
    playHit() {
      if (muted) return;
      playTone("triangle", 190 + Math.random() * 60, 80, 0.045, 0.14);
    },
    playKill() {
      if (muted) return;
      playNoise(0.11, 700, "bandpass", 0.22);
      playTone("sine", 145, 55, 0.09, 0.18);
    },
    playPickup() {
      if (muted) return;
      playTone("sine", 620, 980, 0.09, 0.24);
    },
    playLevelUp() {
      if (muted) return;
      playTone("triangle", 440, 660, 0.16, 0.3);
      setTimeout(() => playTone("triangle", 660, 880, 0.24, 0.32), 110);
    },
    playShopBuy() {
      if (muted) return;
      playTone("sine", 520, 780, 0.1, 0.25);
    },
    playEmpty() {
      if (muted) return;
      playTone("square", 320, 220, 0.04, 0.14);
    },
    playReload() {
      if (muted) return;
      playTone("triangle", 260, 420, 0.1, 0.2);
    },
    playPlayerHurt() {
      if (muted) return;
      playTone("sawtooth", 140, 65, 0.15, 0.35);
    }
  };
})();
