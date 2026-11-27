// Gobble Dash — every sound is synthesized with WebAudio: no audio files,
// no network, just oscillators and noise shaped into gobbles and jingles.
export function createSoundBank() {
  let context = null;
  let muted = false;
  let musicTimer = null;

  function ensureContext() {
    if (context) return context;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
    return context;
  }
  function tone(freq, seconds, type, volume, when = 0, slideTo = 0) {
    const ctx = ensureContext();
    if (!ctx || muted) return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }
  function noiseBurst(seconds, volume, when = 0) {
    const ctx = ensureContext();
    if (!ctx || muted) return;
    const start = ctx.currentTime + when;
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    source.buffer = buffer;
    source.connect(gain).connect(ctx.destination);
    source.start(start);
  }

  // The turkey's signature: a two-syllable gobble, low then high.
  function playGobble() { tone(180, 0.09, 'sawtooth', 0.16, 0, 320); tone(260, 0.12, 'sawtooth', 0.14, 0.09, 420); }
  function playJump() { tone(300, 0.16, 'sine', 0.14, 0, 620); }
  function playDash() { noiseBurst(0.22, 0.2); tone(500, 0.2, 'sine', 0.1, 0, 900); }
  function playPickup() { tone(660, 0.09, 'triangle', 0.16); tone(880, 0.12, 'triangle', 0.16, 0.08); }
  function playPowerup() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.12, 'triangle', 0.15, i * 0.07)); }
  function playHit() { noiseBurst(0.25, 0.3); tone(140, 0.3, 'sawtooth', 0.22, 0, 60); }
  function playCaught() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.28, 'sawtooth', 0.18, i * 0.22)); }
  function playEscape() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.18, i * 0.12)); }
  function playZoneChange() { tone(440, 0.1, 'triangle', 0.14); tone(587, 0.14, 'triangle', 0.14, 0.1); }
  function playBark() { tone(220, 0.08, 'square', 0.12, 0, 140); tone(200, 0.08, 'square', 0.12, 0.11, 130); }

  // A cheerful autumn banjo-ish loop: plucked triangle notes over a bass walk.
  const MELODY = [392, 440, 523, 587, 659, 587, 523, 440];
  const BASS = [131, 98, 110, 131];
  function startMusic() {
    if (musicTimer || muted) return;
    let step = 0;
    musicTimer = window.setInterval(() => {
      if (muted) return;
      const note = MELODY[step % MELODY.length];
      tone(note, 0.22, 'triangle', 0.07);
      if (step % 2 === 0) tone(BASS[(step / 2) % BASS.length | 0], 0.3, 'sine', 0.09);
      step += 1;
    }, 260);
  }
  function stopMusic() {
    if (musicTimer) { window.clearInterval(musicTimer); musicTimer = null; }
  }
  function toggleMute() {
    muted = !muted;
    if (muted) stopMusic();
    return muted;
  }

  return {
    unlock() { ensureContext(); },
    playGobble, playJump, playDash, playPickup, playPowerup, playHit,
    playCaught, playEscape, playZoneChange, playBark,
    startMusic, stopMusic, toggleMute,
    get muted() { return muted; },
  };
}
