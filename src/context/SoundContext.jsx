/* ============================================================
   SOUND CONTEXT — subtle synthesized UI sound + ambient music
   No audio files — every sound (UI blips AND the background
   ambience below) is synthesized live via the Web Audio API,
   so there's nothing to license or load.
   Muted by default (respecting the visitor + browser autoplay
   rules); persists the visitor's choice in localStorage. The
   same mute toggle controls both UI blips and ambient music —
   there's only ever one "sound on/off" decision for the visitor.
   ============================================================ */
import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { useThemeContext } from './ThemeContext';

const SoundContext = createContext({
  muted: true,
  toggleMute: () => {},
  playHover: () => {},
  playClick: () => {},
  playSuccess: () => {},
});

const STORAGE_KEY = 'portfolio_sound_muted';
const INTERACTIVE_SELECTOR = '[data-cursor-hover]';

/* ── Ambient pad recipes, one calm/feel-good chord per theme ──
   Each is a soft, slow-moving major chord (sine/triangle voices
   through a lowpass filter with a gentle LFO "breathing" on the
   cutoff) — same synthesis approach as playTone() below, just
   sustained instead of one-shot. Notes are plain frequencies
   (Hz) so no extra music-theory helpers are needed. */
const AMBIENT_RECIPES = {
  // Terminal Precision — warm, focused, amber. A major, low-mid register.
  terminal: { notes: [220.00, 277.18, 329.63, 440.00], waveform: 'sine',     filterFreq: 900,  filterQ: 0.6, lfoRate: 0.05, lfoDepth: 250, gain: 0.065 },
  // Kinetic — bright, airy, uplifting. D major, higher and lighter.
  kinetic:  { notes: [293.66, 369.99, 440.00, 587.33], waveform: 'triangle', filterFreq: 1400, filterQ: 0.5, lfoRate: 0.08, lfoDepth: 400, gain: 0.055 },
  // Hyderabad Pearl — warm, cozy, unhurried. F major, lower and soft.
  pearl:    { notes: [174.61, 220.00, 261.63, 349.23], waveform: 'sine',     filterFreq: 700,  filterQ: 0.7, lfoRate: 0.04, lfoDepth: 180, gain: 0.065 },
  // Gotham — hushed and calm rather than dark. G major, muffled/soft-lit.
  gotham:   { notes: [196.00, 246.94, 293.66, 392.00], waveform: 'sine',     filterFreq: 650,  filterQ: 0.6, lfoRate: 0.045,lfoDepth: 180, gain: 0.055 },
  // Voyage — bright, open, golden-hour. C major, wide and breezy.
  voyage:   { notes: [261.63, 329.63, 392.00, 523.25], waveform: 'triangle', filterFreq: 1100, filterQ: 0.5, lfoRate: 0.06, lfoDepth: 300, gain: 0.060 },
};

export function SoundProvider({ children }) {
  const ctxRef = useRef(null);
  const { theme } = useThemeContext(); // SoundProvider is nested inside ThemeProvider in App.jsx
  const [muted, setMuted] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });

  const getCtx = useCallback(() => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    if (ctxRef.current.state === 'suspended') ctxRef.current.resume();
    return ctxRef.current;
  }, []);

  const playTone = useCallback(({ freq = 800, duration = 0.06, type = 'sine', gain = 0.04, glideTo }) => {
    const ctx = getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g   = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, ctx.currentTime + duration);
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }, [getCtx]);

  /* ── Ambient background music (per theme) ─────────────────
     A handful of long-running oscillator "voices" + a filter
     with a slow LFO on its cutoff, so the pad gently breathes
     instead of sitting static. Refs (not state) hold the live
     nodes so start/stop doesn't trigger re-renders. */
  const ambientNodesRef = useRef([]);      // oscillators to stop() on teardown
  const ambientMasterRef = useRef(null);   // master GainNode for fade in/out

  const stopAmbient = useCallback((fadeSeconds = 1.2) => {
    const ctx = ctxRef.current;
    const master = ambientMasterRef.current;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
    master.gain.exponentialRampToValueAtTime(0.0001, now + fadeSeconds);

    const nodesToStop = ambientNodesRef.current;
    setTimeout(() => {
      nodesToStop.forEach(n => {
        try { n.stop(); } catch { /* already stopped */ }
        try { n.disconnect(); } catch { /* already disconnected */ }
      });
    }, fadeSeconds * 1000 + 60);

    ambientNodesRef.current = [];
    ambientMasterRef.current = null;
  }, []);

  const startAmbient = useCallback((themeId) => {
    const ctx = getCtx();
    if (!ctx) return;
    const recipe = AMBIENT_RECIPES[themeId] || AMBIENT_RECIPES.terminal;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    // 1.2s fade-in — quick enough that toggling sound on has an audible,
    // noticeable result instead of a 3-second silence that reads as "broken".
    master.gain.exponentialRampToValueAtTime(recipe.gain, ctx.currentTime + 1.2);
    master.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = recipe.filterFreq;
    filter.Q.value = recipe.filterQ;
    filter.connect(master);

    // Slow LFO modulating the filter cutoff — the "breathing" motion
    const lfo = ctx.createOscillator();
    lfo.frequency.value = recipe.lfoRate;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = recipe.lfoDepth;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    const voices = [lfo];
    recipe.notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = recipe.waveform;
      osc.frequency.value = freq;
      osc.detune.value = i % 2 === 0 ? -4 : 4; // gentle width, no beating
      const voiceGain = ctx.createGain();
      voiceGain.gain.value = 1 / recipe.notes.length;
      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start();
      voices.push(osc);
    });

    ambientNodesRef.current = voices;
    ambientMasterRef.current = master;
  }, [getCtx]);

  const playHover = useCallback(() => {
    if (muted) return;
    playTone({ freq: 1400, duration: 0.045, type: 'sine', gain: 0.02 });
  }, [muted, playTone]);

  const playClick = useCallback(() => {
    if (muted) return;
    playTone({ freq: 700, duration: 0.08, type: 'triangle', gain: 0.045, glideTo: 320 });
  }, [muted, playTone]);

  const playSuccess = useCallback(() => {
    if (muted) return;
    playTone({ freq: 660, duration: 0.1, type: 'sine', gain: 0.05 });
    setTimeout(() => playTone({ freq: 990, duration: 0.14, type: 'sine', gain: 0.05 }), 90);
  }, [muted, playTone]);

  const toggleMute = useCallback(() => {
    setMuted(prev => {
      const next = !prev;
      try { localStorage.setItem(STORAGE_KEY, String(next)); } catch { /* ignore */ }
      if (!next) getCtx(); // unlock audio context on the user gesture that unmutes
      return next;
    });
  }, [getCtx]);

  // Global delegated listeners — curated to [data-cursor-hover] so it stays
  // tasteful (primary buttons/cards) instead of firing on every nav link.
  useEffect(() => {
    if (muted) return;
    const onOver = (e) => { if (e.target.closest?.(INTERACTIVE_SELECTOR)) playHover(); };
    const onDown = (e) => { if (e.target.closest?.(INTERACTIVE_SELECTOR)) playClick(); };
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mousedown', onDown);
    };
  }, [muted, playHover, playClick]);

  // Start/stop/crossfade the ambient pad for the current theme. Muted is
  // the default, so this never runs (and never touches AudioContext)
  // until the visitor explicitly turns sound on via the same toggle
  // that controls the hover/click blips.
  useEffect(() => {
    if (muted) {
      stopAmbient();
      return;
    }
    if (ambientMasterRef.current) {
      // Already playing a (different) theme's pad — crossfade to the new one.
      stopAmbient(0.8);
      const t = setTimeout(() => startAmbient(theme), 850);
      return () => clearTimeout(t);
    }
    // Nothing playing yet — start immediately, no artificial delay.
    startAmbient(theme);
  }, [muted, theme, startAmbient, stopAmbient]);

  // Safety net: stop any live ambient nodes if the provider itself ever
  // unmounts (in practice it wraps the whole app, so this rarely fires).
  useEffect(() => () => stopAmbient(0.05), [stopAmbient]);

  return (
    <SoundContext.Provider value={{ muted, toggleMute, playHover, playClick, playSuccess }}>
      {children}
    </SoundContext.Provider>
  );
}

export function useSoundContext() {
  return useContext(SoundContext);
}