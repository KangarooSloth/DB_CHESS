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

// Generates a realistic percussive wooden tap using filtered noise + low body thump
function playWoodTap({ cutoff = 900, bodyFreq = 140, duration = 0.055, volume = 0.35 }) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  // 1. Short filtered white-noise transient (the "clack" of wood hitting wood)
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(cutoff, now);
  filter.Q.setValueAtTime(2.2, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(volume, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);

  // 2. Low-frequency wooden board resonance (the "thud")
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(bodyFreq, now);
  osc.frequency.exponentialRampToValueAtTime(48, now + duration);

  oscGain.gain.setValueAtTime(volume * 0.85, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

// Crisp, unmistakable two-note bell chime for Check
function playCheckAlert() {
  const ctx = getCtx();
  if (!ctx) return;

  const notes = [880, 1174.66]; // A5 -> D6 clear bell interval
  notes.forEach((freq, idx) => {
    const start = ctx.currentTime + idx * 0.085;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.22, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.29);
  });
}

// Grand, unmistakable 4-note resolution for Checkmate
function playCheckmateFanfare() {
  const ctx = getCtx();
  if (!ctx) return;

  const chord = [523.25, 659.25, 783.99, 1046.5]; // C5 -> E5 -> G5 -> C6
  chord.forEach((freq, idx) => {
    const start = ctx.currentTime + idx * 0.11;
    const duration = idx === chord.length - 1 ? 0.65 : 0.24;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.24, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  });
}

export function playChessSound(moveObj, isCheck = false, isCheckmate = false, enabled = true) {
  if (!enabled || !moveObj) return;

  // 1. Checkmate (highest priority — plays board impact + clear 4-note resolution)
  if (isCheckmate) {
    playWoodTap({ cutoff: 1100, bodyFreq: 165, duration: 0.065, volume: 0.42 });
    setTimeout(playCheckmateFanfare, 60);
    return;
  }

  // 2. Check (plays piece tap + sharp, clear 2-note bell chime)
  if (isCheck) {
    playWoodTap({ cutoff: 980, bodyFreq: 150, duration: 0.055, volume: 0.36 });
    setTimeout(playCheckAlert, 45);
    return;
  }

  // 3. Castling (two distinct wooden piece taps)
  if (moveObj.flags && (moveObj.flags.includes("k") || moveObj.flags.includes("q"))) {
    playWoodTap({ cutoff: 850, bodyFreq: 135, duration: 0.05, volume: 0.34 });
    setTimeout(() => playWoodTap({ cutoff: 950, bodyFreq: 145, duration: 0.05, volume: 0.34 }), 95);
    return;
  }

  // 4. Capture (heavier, sharper wooden snap)
  if (moveObj.captured) {
    playWoodTap({ cutoff: 1250, bodyFreq: 175, duration: 0.065, volume: 0.44 });
    return;
  }

  // 5. Normal Move (subtle, realistic wooden piece placement)
  playWoodTap({ cutoff: 820, bodyFreq: 135, duration: 0.05, volume: 0.32 });
}
