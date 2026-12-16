/* ============================================================
   SOUND CONTEXT — UI sound + calm ambient soundscape per theme
   No audio files — everything is synthesized live via the Web
   Audio API (see src/lib/ambient.js), so there's nothing to
   license or load.
     • Ambient: a calm, ASMR-style scene for each theme (rain,
       wind chimes, fireside, ocean, tanpura…), crossfaded when the
       theme changes.
     • Taps on anything marked data-note="<name>" (skills,
       projects, services…) play that item's own short piano phrase,
       derived from its name — so newly added items automatically
       get a sound of their own. Hover plays just its first note,
       quietly.
     • Everything else interactive keeps the small blip.
   Muted by default (respecting the visitor + browser autoplay
   rules); persists the visitor's choice in localStorage. One
   mute toggle controls all of it.
   ============================================================ */
import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { useThemeContext } from './ThemeContext';
import { createAmbient, createNotePlayer, sceneLabel } from '../lib/ambient';

const SoundContext = createContext({
  muted: true,
  toggleMute: () => {},
  playHover: () => {},
  playClick: () => {},
  playSuccess: () => {},
  playNote: () => {},
  soundscape: '',
});

const STORAGE_KEY = 'portfolio_sound_muted';
const INTERACTIVE_SELECTOR = '[data-cursor-hover]';
const NOTE_SELECTOR = '[data-note]';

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

  /* ── Ambient soundscape (per theme) ───────────────────────
     The engine owns all the nodes; we only keep its handle so we
     can fade it out or crossfade to another theme's scene. */
  const ambientRef = useRef(null);

  const stopAmbient = useCallback((fadeSeconds = 1.2) => {
    const live = ambientRef.current;
    ambientRef.current = null;
    if (live) live.stop(fadeSeconds);
  }, []);

  const startAmbient = useCallback((themeId) => {
    const ctx = getCtx();
    if (!ctx) return;
    try {
      ambientRef.current = createAmbient(ctx, themeId);
    } catch {
      ambientRef.current = null; // never let audio break the page
    }
  }, [getCtx]);

  /* ── Per-item piano phrases ───────────────────────────────── */
  const playerRef = useRef(null);
  const playNote = useCallback((key, { preview = false } = {}) => {
    if (muted || !key) return;
    const ctx = getCtx();
    if (!ctx) return;
    try {
      if (!playerRef.current) playerRef.current = createNotePlayer(ctx);
      playerRef.current.play(key, theme, { preview });
    } catch { /* audio is a nicety, never a failure */ }
  }, [muted, theme, getCtx]);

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

  // Global delegated listeners — curated: items carrying data-note get
  // their own piano phrase; other [data-cursor-hover] things keep the blip.
  const lastNoteElRef = useRef(null);
  const lastNoteAtRef = useRef(0);
  useEffect(() => {
    if (muted) return;
    const onOver = (e) => {
      const noteEl = e.target.closest?.(NOTE_SELECTOR);
      if (noteEl) {
        const now = performance.now();
        if (noteEl !== lastNoteElRef.current && now - lastNoteAtRef.current > 140) {
          lastNoteElRef.current = noteEl;
          lastNoteAtRef.current = now;
          playNote(noteEl.dataset.note, { preview: true });
        }
        return;
      }
      lastNoteElRef.current = null;
      if (e.target.closest?.(INTERACTIVE_SELECTOR)) playHover();
    };
    const onDown = (e) => {
      const noteEl = e.target.closest?.(NOTE_SELECTOR);
      if (noteEl) { playNote(noteEl.dataset.note); return; }
      if (e.target.closest?.(INTERACTIVE_SELECTOR)) playClick();
    };
    document.addEventListener('mouseover', onOver);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mousedown', onDown);
    };
  }, [muted, playHover, playClick, playNote]);

  // Start/stop/crossfade the ambient scene for the current theme. Muted is
  // the default, so this never runs (and never touches AudioContext)
  // until the visitor explicitly turns sound on via the same toggle
  // that controls the hover/click blips.
  useEffect(() => {
    if (muted) {
      stopAmbient();
      return;
    }
    if (ambientRef.current) {
      // Already playing a (different) theme's scene — crossfade to the new one.
      stopAmbient(0.8);
      const t = setTimeout(() => startAmbient(theme), 850);
      return () => clearTimeout(t);
    }
    // Nothing playing yet — start immediately, no artificial delay.
    startAmbient(theme);
  }, [muted, theme, startAmbient, stopAmbient]);

  // Be a good tab citizen: pause audio while the tab is in the background.
  useEffect(() => {
    const onVis = () => {
      const ctx = ctxRef.current;
      if (!ctx) return;
      try {
        if (document.hidden) ctx.suspend?.();
        else if (!muted) ctx.resume?.();
      } catch { /* ignore */ }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [muted]);

  // Safety net: stop any live ambient nodes if the provider itself ever
  // unmounts (in practice it wraps the whole app, so this rarely fires).
  useEffect(() => () => stopAmbient(0.05), [stopAmbient]);

  return (
    <SoundContext.Provider
      value={{ muted, toggleMute, playHover, playClick, playSuccess, playNote, soundscape: sceneLabel(theme) }}
    >
      {children}
    </SoundContext.Provider>
  );
}

export function useSoundContext() {
  return useContext(SoundContext);
}