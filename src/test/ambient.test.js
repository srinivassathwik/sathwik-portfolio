import { describe, it, expect, vi } from 'vitest';
import { SCENES, SCENE_IDS, createAmbient, createNotePlayer, motifFor, hashString, sceneLabel } from '../lib/ambient';
import { THEMES } from '../context/ThemeContext';

describe('ambient scenes', () => {
  it('every theme has its own soundscape (adding a theme without one fails here)', () => {
    THEMES.forEach((t) => {
      expect(SCENES[t.id], `scene for ${t.id}`).toBeTruthy();
      expect(sceneLabel(t.id)).toMatch(/\S/);
    });
    expect(new Set(SCENE_IDS.map((id) => SCENES[id].label)).size).toBe(SCENE_IDS.length);
  });

  it.each(SCENE_IDS)('"%s" starts and stops cleanly on an AudioContext', (id) => {
    vi.useFakeTimers();
    const ctx = new window.AudioContext();
    let handle;
    expect(() => { handle = createAmbient(ctx, id, { seed: 3 }); }).not.toThrow();
    vi.advanceTimersByTime(6000);                 // a few scheduler ticks
    expect(() => handle.stop(0.1)).not.toThrow();
    vi.advanceTimersByTime(1000);
    vi.useRealTimers();
  });
});

describe('per-item piano phrases', () => {
  it('the same name always gives the same phrase, regardless of case/spacing', () => {
    THEMES.forEach(({ id }) => {
      expect(motifFor('Python', id)).toEqual(motifFor('  python ', id));
    });
    expect(hashString('Python')).toBe(hashString('python'));
  });

  it('different items get different phrases — new skills/projects need no setup', () => {
    const names = ['Python', 'Flask', 'SQL', 'JavaScript', 'Playwright', 'Selenium', 'Prompt Engineering',
      'RAG', 'Vitest & Testing Library', 'Supabase', 'Bihar Welfare Schemes Scraper',
      'Bihar MLA Social Media Analyzer', 'Fake Image Detection System', 'A skill added next year'];
    const sig = (n) => { const m = motifFor(n, 'terminal'); return m.freqs.join('-') + '|' + m.times.map((t) => t.toFixed(2)).join(','); };
    expect(new Set(names.map(sig)).size).toBe(names.length);
  });

  it('phrases are short, in a comfortable piano range, and never repeat a note back-to-back', () => {
    THEMES.forEach(({ id }) => {
      for (let i = 0; i < 80; i++) {
        const { freqs, times } = motifFor(`item ${i}`, id);
        expect(freqs.length).toBeGreaterThanOrEqual(3);
        expect(freqs.length).toBeLessThanOrEqual(4);
        expect(times).toHaveLength(freqs.length);
        freqs.forEach((f, j) => {
          expect(f).toBeGreaterThanOrEqual(190);
          expect(f).toBeLessThanOrEqual(800);
          if (j) expect(f).not.toBe(freqs[j - 1]);
        });
        expect(times[times.length - 1]).toBeLessThan(1.2);   // snappy enough for a tap
      }
    });
  });

  it('the note player plays a full phrase on tap and only one quiet note on hover', () => {
    const ctx = new window.AudioContext();
    const starts = [];
    const origCreate = ctx.createOscillator.bind(ctx);
    ctx.createOscillator = () => { const o = origCreate(); const s = o.start; o.start = (...a) => { starts.push(1); return s(...a); }; return o; };
    const player = createNotePlayer(ctx);
    player.play('Python', 'terminal');
    const full = starts.length;
    starts.length = 0;
    player.play('Python', 'terminal', { preview: true });
    expect(full).toBeGreaterThan(starts.length);
    expect(starts.length).toBeGreaterThan(0);
  });
});
