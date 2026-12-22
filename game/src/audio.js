// audio.js — every sound is synthesised in the browser: no files, no network.
// Clicks have weight, locks land with a clunk, and the escape ends on a bell.

let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.08, delay = 0, lowpass = 900) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = lowpass;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t);
}

export const sounds = {
  click() { noise(0.05, 0.05, 0, 2400); tone(620, 0.05, "triangle", 0.04); },
  pickup() { tone(880, 0.09, "triangle", 0.08); tone(1320, 0.12, "triangle", 0.07, null, 0.07); },
  page() { noise(0.18, 0.05, 0, 1600); },
  rattle() { noise(0.07, 0.09, 0, 700); noise(0.07, 0.07, 0.09, 600); tone(140, 0.1, "square", 0.03); },
  unlock() {
    noise(0.06, 0.1, 0, 1200);
    tone(220, 0.16, "triangle", 0.12, 160, 0.05);
    tone(660, 0.2, "sine", 0.09, null, 0.14);
    tone(990, 0.28, "sine", 0.08, null, 0.24);
  },
  beep() { tone(1040, 0.07, "sine", 0.06); },
  buzz() { tone(160, 0.28, "sawtooth", 0.07, 130); },
  tick() { noise(0.04, 0.08, 0, 3000); tone(480, 0.05, "triangle", 0.05); },
  meow() { tone(720, 0.32, "sine", 0.06, 980); tone(980, 0.22, "sine", 0.05, 640, 0.3); },
  escape() {
    noise(0.7, 0.05, 0, 500);
    tone(523, 0.5, "sine", 0.1);
    tone(659, 0.5, "sine", 0.1, null, 0.18);
    tone(784, 0.7, "sine", 0.11, null, 0.36);
    tone(1046, 1.1, "sine", 0.1, null, 0.56);
    tone(392, 1.4, "triangle", 0.06, null, 0.56);
  },
};
