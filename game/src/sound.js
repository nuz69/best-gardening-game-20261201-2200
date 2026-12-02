// Small procedural sounds — no audio files, everything is a WebAudio blip.
// One clear job: turn game events into sounds, and stay silent when muted.

let ctx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function audio() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, dur, type, vol, when = 0, slide = 0) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide !== 0) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, vol, when = 0, low = 1200) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = low;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  plant() {
    tone(320, 0.12, "triangle", 0.18, 0, -120);
    noise(0.08, 0.08, 0.02, 900);
  },
  water() {
    noise(0.35, 0.12, 0, 2400);
    tone(520, 0.2, "sine", 0.05, 0.05, -220);
  },
  harvest() {
    tone(660, 0.1, "triangle", 0.2, 0, 220);
    tone(880, 0.14, "triangle", 0.16, 0.08, 0);
  },
  coin() {
    tone(988, 0.09, "square", 0.1);
    tone(1319, 0.16, "square", 0.1, 0.08);
  },
  weed() {
    noise(0.12, 0.14, 0, 700);
    tone(180, 0.1, "sawtooth", 0.06, 0, -60);
  },
  buy() {
    tone(740, 0.1, "triangle", 0.16);
    tone(1108, 0.12, "triangle", 0.14, 0.07);
  },
  error() {
    tone(160, 0.14, "square", 0.08, 0, -40);
  },
  sleep() {
    tone(392, 0.22, "sine", 0.14);
    tone(523, 0.22, "sine", 0.14, 0.18);
    tone(659, 0.34, "sine", 0.14, 0.36);
  },
  win() {
    [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, "triangle", 0.16, i * 0.16));
    tone(1319, 0.5, "triangle", 0.14, 0.7);
  },
  crow() {
    tone(700, 0.09, "sawtooth", 0.07, 0, -260);
    tone(640, 0.09, "sawtooth", 0.07, 0.12, -220);
  },
};
