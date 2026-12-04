let audioCtx = null;

function getCtx() {
  if (!audioCtx && typeof window !== "undefined") {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioCtx = new AudioContext();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

// Deep, muffled wooden impact (no high-pitched whistles or beeps)
function playHeavyThud({ lowpassFreq = 320, startPitch = 95, endPitch = 36, duration = 0.075, volume = 0.55 }) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  // 1. Short muffled wooden surface knock (heavily low-passed noise)
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.18));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(lowpassFreq, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(volume, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);

  // 2. Deep sub-bass wooden board thump
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(startPitch, now);
  osc.frequency.exponentialRampToValueAtTime(endPitch, now + duration);

  oscGain.gain.setValueAtTime(volume * 0.9, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

// Serious, low resonant double-pulse for Check (like a deep brass/wood warning)
function playSeriousCheck() {
  const ctx = getCtx();
  if (!ctx) return;

  [196, 164.81].forEach((freq, i) => {
    const start = ctx.currentTime + i * 0.12;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, start);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(480, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.32, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.26);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.28);
  });
}

// Serious, deep cinematic low chord for Checkmate
function playSeriousCheckmate() {
  const ctx = getCtx();
  if (!ctx) return;

  // Deep low piano/cello-style triad (D2 + A2 + D3)
  [73.42, 110.0, 146.83].forEach((freq) => {
    const start = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, start);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(360, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.24, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.85);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.88);
  });
}

export function playChessSound(moveObj, isCheck = false, isCheckmate = false, enabled = true) {
  if (!enabled || !moveObj) return;

  // 1. Checkmate (heavy board slam + deep low resonant chord)
  if (isCheckmate) {
    playHeavyThud({ lowpassFreq: 520, startPitch: 120, endPitch: 32, duration: 0.09, volume: 0.65 });
    setTimeout(playSeriousCheckmate, 55);
    return;
  }

  // 2. Check (solid piece thud + deep low warning pulse)
  if (isCheck) {
    playHeavyThud({ lowpassFreq: 420, startPitch: 105, endPitch: 35, duration: 0.075, volume: 0.58 });
    setTimeout(playSeriousCheck, 50);
    return;
  }

  // 3. Castling (two solid wooden knocks)
  if (moveObj.flags && (moveObj.flags.includes("k") || moveObj.flags.includes("q"))) {
    playHeavyThud({ lowpassFreq: 310, startPitch: 92, endPitch: 36, duration: 0.065, volume: 0.5 });
    setTimeout(() => playHeavyThud({ lowpassFreq: 350, startPitch: 98, endPitch: 38, duration: 0.065, volume: 0.52 }), 90);
    return;
  }

  // 4. Capture (heavier, sharper wooden snap)
  if (moveObj.captured) {
    playHeavyThud({ lowpassFreq: 540, startPitch: 118, endPitch: 34, duration: 0.08, volume: 0.65 });
    return;
  }

  // 5. Normal Move (subtle, deep wooden piece placement)
  playHeavyThud({ lowpassFreq: 310, startPitch: 92, endPitch: 36, duration: 0.068, volume: 0.52 });
}
