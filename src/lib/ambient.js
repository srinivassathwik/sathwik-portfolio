/* ============================================================
   AMBIENT ENGINE — calm, ASMR-style soundscapes, one per theme.

   Nothing is downloaded: every layer is synthesised live with the
   Web Audio API, so there is no audio file to license or load.

   Each scene is built from the same four ingredients, mixed to feel
   different:
     1. BED     looped, filtered noise — rain, wind, fire-room, waves —
                with slow, irregular "breathing" on level and tone.
     2. PAD     a soft, slow chord underneath (very quiet).
     3. TEXTURE tiny random events: rain drops or fire crackles.
     4. VOICE   sparse, unhurried notes (chimes / music box / piano /
                kalimba) from a pentatonic scale, so any two notes
                always sound good together. They drift through a
                synthetic reverb and across the stereo field.

   The scheduler looks a few seconds ahead, so it keeps working even
   when the tab is busy. `createAmbient` also accepts an
   OfflineAudioContext (see `offline` option), which is how the scenes
   are rendered and measured for loudness in tests/tooling.
   ============================================================ */

/* ── Scene recipes ─────────────────────────────────────────── */
export const SCENES = {
  // Terminal — late-night rain on a window, warm low pad, soft electric-piano notes.
  terminal: {
    label: 'Late-night rain',
    level: 0.9,
    reverb: { seconds: 2.6, wet: 0.32 },
    bed: [
      { noise: 'pink',  filter: 'bandpass', freq: 3200, q: 0.35, gain: 0.40, ampLfo: { rate: 0.05, depth: 0.08 }, freqLfo: { rate: 0.03, depth: 500 } },
      { noise: 'brown', filter: 'lowpass',  freq: 380,  q: 0.5,  gain: 0.09, ampLfo: { rate: 0.04, depth: 0.05 } },
    ],
    drops:  { rate: 9, freq: [1800, 5200], q: 2.4, gain: 0.050 },
    pad:    { notes: [110.0, 164.81, 220.0, 277.18], type: 'sine', cutoff: 520, lfoRate: 0.045, lfoDepth: 140, gain: 0.050 },
    voice:  { kind: 'epiano', scale: [220.0, 246.94, 277.18, 329.63, 369.99, 440.0, 493.88, 554.37], gain: 0.060, every: [4.5, 9], cluster: [1, 2], decay: 3.4 },
  },
  // Kinetic — wind through high places, wind chimes.
  kinetic: {
    label: 'Wind chimes',
    level: 0.9,
    reverb: { seconds: 3.2, wet: 0.45 },
    bed: [
      { noise: 'pink', filter: 'bandpass', freq: 650, q: 0.6, gain: 0.46, ampLfo: { rate: 0.07, depth: 0.14 }, freqLfo: { rate: 0.05, depth: 260 } },
      { noise: 'pink', filter: 'highpass', freq: 3800, q: 0.4, gain: 0.040, ampLfo: { rate: 0.09, depth: 0.02 } },
    ],
    pad:    { notes: [146.83, 220.0, 293.66, 369.99], type: 'triangle', cutoff: 620, lfoRate: 0.06, lfoDepth: 180, gain: 0.040 },
    voice:  { kind: 'bell', scale: [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66, 1318.51], gain: 0.055, every: [2.4, 6], cluster: [1, 3], decay: 5.0 },
  },
  // Pearl — a fire in a quiet room, music-box notes.
  pearl: {
    label: 'Fireside',
    level: 0.9,
    reverb: { seconds: 2.0, wet: 0.26 },
    bed: [
      { noise: 'pink', filter: 'bandpass', freq: 750, q: 0.3, gain: 0.30, ampLfo: { rate: 0.11, depth: 0.10 }, freqLfo: { rate: 0.07, depth: 160 } },
      { noise: 'pink',  filter: 'bandpass', freq: 1400, q: 0.5, gain: 0.07, ampLfo: { rate: 0.17, depth: 0.02 } },
    ],
    crackle: { rate: 3.4, gain: 0.9 },
    pad:     { notes: [174.61, 261.63, 349.23, 440.0], type: 'sine', cutoff: 560, lfoRate: 0.04, lfoDepth: 120, gain: 0.032 },
    voice:   { kind: 'musicbox', scale: [349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99], gain: 0.050, every: [4, 9], cluster: [1, 3], decay: 2.4 },
  },
  // Gotham — steady night rain on a roof, sparse piano.
  gotham: {
    label: 'Night rain & piano',
    level: 0.9,
    reverb: { seconds: 3.8, wet: 0.40 },
    bed: [
      { noise: 'pink',  filter: 'bandpass', freq: 2300, q: 0.3, gain: 0.42, ampLfo: { rate: 0.035, depth: 0.07 }, freqLfo: { rate: 0.025, depth: 380 } },
      { noise: 'brown', filter: 'lowpass',  freq: 260,  q: 0.5, gain: 0.12, ampLfo: { rate: 0.03, depth: 0.06 } },
    ],
    drops:  { rate: 6, freq: [900, 3200], q: 1.6, gain: 0.050 },
    pad:    { notes: [98.0, 146.83, 196.0, 233.08], type: 'sine', cutoff: 420, lfoRate: 0.035, lfoDepth: 110, gain: 0.050 },
    voice:  { kind: 'piano', scale: [196.0, 233.08, 261.63, 293.66, 349.23, 392.0, 466.16, 523.25], gain: 0.070, every: [6, 12], cluster: [1, 2], decay: 5.2 },
  },
  // Voyage — slow ocean waves, soft kalimba.
  voyage: {
    label: 'Ocean waves',
    level: 0.9,
    reverb: { seconds: 3.0, wet: 0.34 },
    bed: [
      { noise: 'pink',  filter: 'bandpass', freq: 900, q: 0.4, gain: 0.46, ampLfo: { rate: 0.085, depth: 0.40 }, freqLfo: { rate: 0.085, depth: 520 } },
      { noise: 'brown', filter: 'lowpass',  freq: 300, q: 0.5, gain: 0.22, ampLfo: { rate: 0.06, depth: 0.12 } },
      { noise: 'pink',  filter: 'highpass', freq: 2600, q: 0.4, gain: 0.050, ampLfo: { rate: 0.085, depth: 0.045 } },
    ],
    pad:    { notes: [130.81, 196.0, 261.63, 329.63], type: 'sine', cutoff: 560, lfoRate: 0.05, lfoDepth: 150, gain: 0.040 },
    voice:  { kind: 'kalimba', scale: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25], gain: 0.060, every: [3.5, 8], cluster: [1, 3], decay: 2.2 },
  },
  // Bharat — a tanpura drone (Pa · Sa · Sa · low Sa), a bansuri phrasing slowly
  // in Raag Bhoopali (D E F# A B — a calm, evening pentatonic), a far-off temple bell.
  bharat: {
    label: 'Tanpura & bansuri',
    level: 0.9,
    reverb: { seconds: 3.4, wet: 0.38 },
    bed: [
      { noise: 'pink', filter: 'bandpass', freq: 520,  q: 0.5, gain: 0.12, ampLfo: { rate: 0.06, depth: 0.12 }, freqLfo: { rate: 0.04, depth: 180 } },
      { noise: 'pink', filter: 'highpass', freq: 4200, q: 0.4, gain: 0.020, ampLfo: { rate: 0.19, depth: 0.5 } },
    ],
    tanpura: { notes: [110.0, 146.83, 146.83, 73.42], gap: 1.6, gain: 0.050 },
    pad:    { notes: [146.83, 220.0, 293.66], type: 'sine', cutoff: 480, lfoRate: 0.04, lfoDepth: 120, gain: 0.022 },
    voice:  { kind: 'bansuri', scale: [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99], gain: 0.050, every: [6, 12], cluster: [2, 4], decay: 3.0 },
    extra:  { kind: 'bell', scale: [293.66, 440.0], gain: 0.030, every: [20, 38], cluster: [1, 1], decay: 8 },
  },
};

export const SCENE_IDS = Object.keys(SCENES);
export const sceneLabel = (themeId) => (SCENES[themeId] || SCENES.terminal).label;

/* ── Small helpers ─────────────────────────────────────────── */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const between = (rand, [lo, hi]) => lo + (hi - lo) * rand();

/* Per-context caches so the (relatively) expensive buffers are built once. */
const caches = new WeakMap();
function cacheFor(ctx) {
  let c = caches.get(ctx);
  if (!c) { c = {}; caches.set(ctx, c); }
  return c;
}

/* Seamlessly-looping stereo noise: generate a little extra, then blend the
   tail into the head so the loop point has no click. */
function noiseBuffer(ctx, kind) {
  const c = cacheFor(ctx);
  if (c[kind]) return c[kind];
  const seconds = 6;
  const N = Math.floor(ctx.sampleRate * seconds);
  const F = Math.floor(ctx.sampleRate * 0.12);
  const buf = ctx.createBuffer(2, N, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    const raw = new Float32Array(N + F);
    if (kind === 'brown') {
      let last = 0;
      for (let i = 0; i < raw.length; i++) {
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
        raw[i] = last * 3.5;
      }
    } else if (kind === 'white') {
      for (let i = 0; i < raw.length; i++) raw[i] = (Math.random() * 2 - 1) * 0.5;
    } else {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < raw.length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856;
        b4 = 0.55 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.016898;
        raw[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
        b6 = w * 0.115926;
      }
    }
    for (let i = 0; i < N; i++) {
      if (i < F) {
        const w = i / F;
        data[i] = raw[i] * w + raw[N + i] * (1 - w);
      } else {
        data[i] = raw[i];
      }
    }
  }
  c[kind] = buf;
  return buf;
}

/* Synthetic room/hall: exponentially-decaying, progressively darker noise. */
function impulseResponse(ctx, seconds) {
  const c = cacheFor(ctx);
  const key = `ir${seconds}`;
  if (c[key]) return c[key];
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const env = Math.pow(1 - t, 2.6);
      const k = 0.62 - 0.5 * t; // one-pole low-pass that darkens over time
      lp += k * ((Math.random() * 2 - 1) - lp);
      d[i] = lp * env;
    }
  }
  c[key] = buf;
  return buf;
}

/* ── Voices (one note each) ────────────────────────────────── */
function envelope(g, t, peak, attack, decay) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}

function partial(ctx, out, { type = 'sine', freq, t, peak, attack = 0.01, decay, detune = 0 }) {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (detune) osc.detune.setValueAtTime(detune, t);
  envelope(g, t, peak, attack, decay);
  osc.connect(g);
  g.connect(out);
  osc.start(t);
  osc.stop(t + attack + decay + 0.1);
  osc.onended = () => { try { g.disconnect(); osc.disconnect(); } catch { /* gone */ } };
}

const VOICES = {
  // Glassy chime: inharmonic upper partials, long tail.
  bell(ctx, out, f, t, gain, decay) {
    partial(ctx, out, { freq: f,        t, peak: gain,        attack: 0.004, decay });
    partial(ctx, out, { freq: f * 2.76, t, peak: gain * 0.30, attack: 0.004, decay: decay * 0.55 });
    partial(ctx, out, { freq: f * 5.40, t, peak: gain * 0.10, attack: 0.004, decay: decay * 0.30 });
  },
  // Mellow electric piano: sine + a touch of 2nd harmonic with a soft bark.
  epiano(ctx, out, f, t, gain, decay) {
    partial(ctx, out, { freq: f,       t, peak: gain,        attack: 0.012, decay });
    partial(ctx, out, { freq: f * 2,   t, peak: gain * 0.28, attack: 0.012, decay: decay * 0.5 });
    partial(ctx, out, { freq: f * 4.01, t, peak: gain * 0.05, attack: 0.008, decay: decay * 0.15 });
  },
  // Music box: bright triangle, short, high.
  musicbox(ctx, out, f, t, gain, decay) {
    partial(ctx, out, { type: 'triangle', freq: f,     t, peak: gain,        attack: 0.003, decay });
    partial(ctx, out, { type: 'sine',     freq: f * 3, t, peak: gain * 0.22, attack: 0.003, decay: decay * 0.4 });
  },
  // Upright-ish piano: warm fundamentals, gentle overtones, long decay.
  piano(ctx, out, f, t, gain, decay) {
    partial(ctx, out, { freq: f,       t, peak: gain,        attack: 0.015, decay });
    partial(ctx, out, { freq: f * 2,   t, peak: gain * 0.40, attack: 0.015, decay: decay * 0.65 });
    partial(ctx, out, { freq: f * 3,   t, peak: gain * 0.16, attack: 0.015, decay: decay * 0.40 });
    partial(ctx, out, { freq: f * 0.5, t, peak: gain * 0.18, attack: 0.02,  decay: decay * 0.8 });
  },
  // Kalimba: round, quick-decaying, with a metallic "tink" on top.
  kalimba(ctx, out, f, t, gain, decay) {
    partial(ctx, out, { freq: f,       t, peak: gain,        attack: 0.002, decay });
    partial(ctx, out, { freq: f * 5.4, t, peak: gain * 0.10, attack: 0.002, decay: decay * 0.12 });
  },
  // Bansuri (bamboo flute): breathy swell, gentle vibrato that arrives late.
  bansuri(ctx, out, f, t, gain, decay) {
    const dur = Math.min(decay, 2.8);
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();
    const g2 = ctx.createGain();
    osc.type = 'sine';  osc.frequency.setValueAtTime(f, t);
    osc2.type = 'sine'; osc2.frequency.setValueAtTime(f * 2, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.2);
    g.gain.setValueAtTime(gain, t + dur * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g2.gain.value = 0.16;
    // vibrato: ~5 Hz, ±0.7 %, fading in after the note has opened up
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 5.1;
    lfoGain.gain.setValueAtTime(0.0001, t);
    lfoGain.gain.linearRampToValueAtTime(f * 0.007, t + 0.9);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    osc.connect(g);
    osc2.connect(g2);
    g2.connect(g);
    g.connect(out);
    [osc, osc2, lfo].forEach((n) => { n.start(t); n.stop(t + dur + 0.1); });
    osc.onended = () => { try { g.disconnect(); g2.disconnect(); lfoGain.disconnect(); } catch { /* gone */ } };
  },
  // One tanpura string: bright, buzzing attack that mellows into a long drone.
  tanpura(ctx, out, f, t, gain) {
    [0, 7].forEach((cents, i) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      osc.detune.setValueAtTime(cents, t);
      lp.type = 'lowpass';
      lp.Q.value = 1.4;
      lp.frequency.setValueAtTime(2600, t);
      lp.frequency.exponentialRampToValueAtTime(520, t + 1.1);
      envelope(g, t, gain * (i === 0 ? 0.55 : 0.30), 0.006, 5.2);
      osc.connect(lp);
      lp.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 5.4);
      osc.onended = () => { try { g.disconnect(); lp.disconnect(); osc.disconnect(); } catch { /* gone */ } };
    });
    partial(ctx, out, { freq: f, t, peak: gain * 0.6, attack: 0.01, decay: 5.5 });
  },
};

/* ── Engine ───────────────────────────────────────────────── */
/**
 * Start a scene on `ctx`. Returns { stop(fadeSeconds), scene }.
 *
 * opts.offline  true when `ctx` is an OfflineAudioContext: all events are
 *               scheduled up-front for opts.duration seconds, no timers.
 * opts.seed     seeds the random event pattern (makes offline renders repeatable).
 */
export function createAmbient(ctx, themeId, opts = {}) {
  const scene = SCENES[themeId] || SCENES.terminal;
  const rand = mulberry32(opts.seed ?? Math.floor(Math.random() * 1e9));
  const persistent = [];                 // nodes with .stop() to tear down
  const timers = new Set();
  let stopped = false;

  /* Output chain: everything → compressor (safety net) → master → speakers */
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(scene.level, ctx.currentTime + 1.6);

  let tail = master;
  if (ctx.createDynamicsCompressor) {
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    comp.attack.value = 0.02;
    comp.release.value = 0.4;
    comp.connect(master);
    tail = comp;
  }
  master.connect(ctx.destination);

  const dry = ctx.createGain();
  dry.connect(tail);

  const wetSend = ctx.createGain();
  wetSend.gain.value = 1;
  const convolver = ctx.createConvolver();
  convolver.buffer = impulseResponse(ctx, scene.reverb.seconds);
  const wet = ctx.createGain();
  wet.gain.value = scene.reverb.wet;
  wetSend.connect(convolver);
  convolver.connect(wet);
  wet.connect(tail);

  /* A voice/texture output with its own pan, feeding both dry and reverb. */
  const makeOut = (pan = 0) => {
    const g = ctx.createGain();
    let node = g;
    if (ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      g.connect(p);
      node = p;
    }
    node.connect(dry);
    node.connect(wetSend);
    return { in: g, end: node };
  };
  const cleanup = (out) => () => { try { out.in.disconnect(); out.end.disconnect(); } catch { /* gone */ } };

  /* 1 ─ BED: looped noise, shaped + slowly modulated */
  scene.bed.forEach((layer) => {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx, layer.noise);
    src.loop = true;
    // Start each layer at a different point so layers don't phase together.
    const offset = rand() * 5;

    const filter = ctx.createBiquadFilter();
    filter.type = layer.filter;
    filter.frequency.value = layer.freq;
    filter.Q.value = layer.q;

    const amp = ctx.createGain();
    amp.gain.value = layer.gain;

    src.connect(filter);
    filter.connect(amp);
    amp.connect(dry);
    amp.connect(wetSend);

    if (layer.ampLfo) {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = layer.ampLfo.rate;
      const depth = ctx.createGain();
      depth.gain.value = layer.gain * layer.ampLfo.depth * 2.2;
      lfo.connect(depth);
      depth.connect(amp.gain);
      lfo.start(ctx.currentTime + rand() * 3);
      persistent.push(lfo);
    }
    if (layer.freqLfo) {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = layer.freqLfo.rate * (0.8 + rand() * 0.4);
      const depth = ctx.createGain();
      depth.gain.value = layer.freqLfo.depth;
      lfo.connect(depth);
      depth.connect(filter.frequency);
      lfo.start(ctx.currentTime + rand() * 3);
      persistent.push(lfo);
    }
    src.start(ctx.currentTime, offset);
    persistent.push(src);
  });

  /* 2 ─ PAD: a few slow sustained voices through a breathing low-pass */
  {
    const p = scene.pad;
    const padGain = ctx.createGain();
    padGain.gain.value = p.gain;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = p.cutoff;
    filter.Q.value = 0.5;
    filter.connect(padGain);
    padGain.connect(dry);
    padGain.connect(wetSend);

    const lfo = ctx.createOscillator();
    lfo.frequency.value = p.lfoRate;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = p.lfoDepth;
    lfo.connect(lfoDepth);
    lfoDepth.connect(filter.frequency);
    lfo.start();
    persistent.push(lfo);

    p.notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = p.type;
      osc.frequency.value = freq;
      osc.detune.value = i % 2 === 0 ? -5 : 5;
      const vg = ctx.createGain();
      vg.gain.value = 1 / p.notes.length;
      osc.connect(vg);
      vg.connect(filter);
      osc.start();
      persistent.push(osc);
    });
  }

  /* 3 + 4 ─ TEXTURE and VOICE events, scheduled a few seconds ahead */
  const burst = (t, { freq, q, gain, dur, type = 'bandpass', pan }) => {
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx, 'white');
    const filter = ctx.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const out = makeOut(pan);
    src.connect(filter);
    filter.connect(g);
    g.connect(out.in);
    src.start(t, rand() * 4, dur + 0.05);
    src.onended = () => { try { src.disconnect(); filter.disconnect(); g.disconnect(); } catch { /* gone */ } cleanup(out)(); };
  };

  // setTimeout that forgets itself once it has fired (no growing Set).
  const later = (fn, ms) => {
    const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
    timers.add(id);
  };

  const startAt = ctx.currentTime;
  const voiceStates = [scene.voice, scene.extra].filter(Boolean).map((cfg, i) => ({
    cfg,
    next: startAt + (i === 0 ? 2.0 + rand() * 2 : 9 + rand() * 8),
  }));
  let nextDrop = startAt + 0.4;
  let nextCrackle = startAt + 0.6;
  let nextTanpura = startAt + 0.3;
  let tanpuraStep = 0;
  const poisson = (rate) => -Math.log(1 - rand()) / rate;

  const scheduleUntil = (to) => {
    if (stopped) return;
    voiceStates.forEach((vs) => {
      const v = vs.cfg;
      while (vs.next < to) {
        const notes = Math.round(between(rand, v.cluster));
        let t = vs.next;
        let last = -1;
        for (let n = 0; n < notes; n++) {
          let idx = Math.floor(rand() * v.scale.length);
          if (idx === last && v.scale.length > 1) idx = (idx + 2) % v.scale.length;
          last = idx;
          const out = makeOut((rand() * 2 - 1) * 0.7);
          out.in.gain.value = 1;
          VOICES[v.kind](ctx, out.in, v.scale[idx], t, v.gain * (0.75 + rand() * 0.5), v.decay);
          later(cleanup(out), (t - ctx.currentTime + v.decay + 1) * 1000 + 500);
          t += 0.22 + rand() * 0.55;
        }
        vs.next += between(rand, v.every);
      }
    });
    if (scene.tanpura) {
      const tp = scene.tanpura;
      while (nextTanpura < to) {
        const out = makeOut(-0.25 + (tanpuraStep % 2) * 0.5);
        VOICES.tanpura(ctx, out.in, tp.notes[tanpuraStep % tp.notes.length], nextTanpura, tp.gain);
        later(cleanup(out), (nextTanpura - ctx.currentTime + 7) * 1000);
        tanpuraStep += 1;
        // each string a touch late or early, like a hand, not a clock
        nextTanpura += tp.gap * (0.94 + rand() * 0.12);
      }
    }
    if (scene.drops) {
      const d = scene.drops;
      while (nextDrop < to) {
        burst(nextDrop, {
          freq: between(rand, d.freq), q: d.q, gain: d.gain * (0.4 + rand() * 0.9),
          dur: 0.012 + rand() * 0.02, pan: (rand() * 2 - 1) * 0.9,
        });
        nextDrop += poisson(d.rate);
      }
    }
    if (scene.crackle) {
      const c = scene.crackle;
      while (nextCrackle < to) {
        const big = rand() < 0.12;
        burst(nextCrackle, {
          freq: 700 + rand() * 2800, q: 0.9 + rand() * 1.4,
          gain: c.gain * (big ? 1.6 : 0.3 + rand() * 0.5),
          dur: big ? 0.02 + rand() * 0.03 : 0.004 + rand() * 0.014,
          pan: (rand() * 2 - 1) * 0.6,
        });
        // pops arrive in little flurries, then a pause
        nextCrackle += rand() < 0.35 ? 0.03 + rand() * 0.08 : poisson(c.rate);
      }
    }
  };

  if (opts.offline) {
    scheduleUntil(startAt + (opts.duration ?? 30));
  } else {
    const LOOKAHEAD = 6;
    const tick = () => {
      if (stopped) return;
      scheduleUntil(ctx.currentTime + LOOKAHEAD);
      later(tick, 2000);
    };
    tick();
  }

  return {
    scene,
    stop(fade = 1.2) {
      if (stopped) return;
      stopped = true;
      timers.forEach(clearTimeout);
      timers.clear();
      const now = ctx.currentTime;
      try {
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + fade);
      } catch { /* context closed */ }
      setTimeout(() => {
        persistent.forEach((n) => {
          try { n.stop(); } catch { /* already stopped */ }
          try { n.disconnect(); } catch { /* already disconnected */ }
        });
        try { master.disconnect(); } catch { /* gone */ }
      }, fade * 1000 + 80);
    },
  };
}


/* ============================================================
   PER-ITEM PIANO PHRASES
   Every skill / project / service gets its own short phrase, derived
   from its name — so new items added later automatically have their
   own sound, and the same item always sounds the same.

   The phrase is picked from the active theme's own scale (so it sits
   nicely over that theme's ambient bed) and played with a soft piano
   voice through a little room reverb.
   ============================================================ */

/* FNV-1a 32-bit — small, fast, stable string hash. */
export function hashString(str) {
  let h = 0x811c9dc5;
  const s = String(str).trim().toLowerCase();
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/* The theme's scale folded into one comfortable piano octave, then two
   octaves of it, ascending: 2 × scale.length playable notes. */
function pianoScale(themeId) {
  const base = (SCENES[themeId] || SCENES.terminal).voice.scale
    .map((f) => { let x = f; while (x >= 392) x /= 2; while (x < 196) x *= 2; return x; })
    .sort((a, b) => a - b);
  const uniq = base.filter((f, i) => i === 0 || Math.abs(f - base[i - 1]) > 0.5);
  return [...uniq, ...uniq.map((f) => f * 2)];
}

/**
 * The phrase for an item: { freqs: Hz[], times: seconds from start, gap }.
 * 3 or 4 notes; contour, rhythm and tempo all depend on the name's hash.
 */
export function motifFor(key, themeId) {
  const scale = pianoScale(themeId);
  const top = scale.length - 1;
  const k = String(key).trim().toLowerCase();   // 'Python', ' python ' → same phrase
  const h = hashString(k);
  const h2 = hashString(`${k}\u00b7`);              // independent bits for the contour
  const steps = [1, 2, 3, -1, -2, -3];
  let idx = 1 + (h % (scale.length - 4));       // leave headroom both ways
  const freqs = [scale[idx]];
  const count = 3 + ((h >>> 13) & 1);
  for (let n = 1; n < count; n++) {
    const move = steps[(h2 >>> (n * 5)) % steps.length];
    let next = idx + move;
    if (next < 0 || next > top) next = idx - move;   // bounce off the ends, never repeat a note
    idx = next;
    freqs.push(scale[idx]);
  }
  // a hash-picked rhythm: even, swung, or "long-short"
  const feel = [[1, 1, 1, 1], [1, 0.62, 1.38, 0.8], [1.35, 0.7, 1, 1.2]][(h >>> 15) % 3];
  const base = [0.12, 0.17, 0.23][(h >>> 11) % 3];
  const times = [0];
  for (let n = 1; n < count; n++) times.push(times[n - 1] + base * feel[n - 1]);
  return { freqs, times, gap: base };
}

/**
 * A small piano player for UI taps. Returns { play(key, themeId, opts) }.
 * opts.preview  play only the first note, quietly (used for hover).
 */
export function createNotePlayer(ctx) {
  const bus = ctx.createGain();
  bus.gain.value = 1;
  bus.connect(ctx.destination);
  let wetSend = null;
  try {
    wetSend = ctx.createGain();
    const convolver = ctx.createConvolver();
    convolver.buffer = impulseResponse(ctx, 1.8);
    const wet = ctx.createGain();
    wet.gain.value = 0.30;
    wetSend.connect(convolver);
    convolver.connect(wet);
    wet.connect(ctx.destination);
  } catch { wetSend = null; }

  return {
    play(key, themeId, { preview = false } = {}) {
      const { freqs, times } = motifFor(key, themeId);
      const list = preview ? freqs.slice(0, 1) : freqs;
      const now = ctx.currentTime + 0.01;
      list.forEach((f, i) => {
        const out = ctx.createGain();
        out.connect(bus);
        if (wetSend) out.connect(wetSend);
        const vel = preview ? 0.35 : (i === 0 ? 1 : 0.8 - i * 0.05);
        VOICES.piano(ctx, out, f, now + times[i], 0.17 * vel, preview ? 1.4 : 2.4);
        setTimeout(() => { try { out.disconnect(); } catch { /* gone */ } }, (times[i] + 3.4) * 1000);
      });
    },
  };
}
