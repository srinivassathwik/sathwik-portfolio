import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';
import { THEMES } from '../context/ThemeContext';

describe('Loader tagline + guide mascot, per theme', () => {
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    document.documentElement.removeAttribute('data-theme');
  });

  const realErrors = () =>
    consoleErrorSpy.mock.calls.filter((args) => !String(args[0]).includes('not wrapped in act'));

  const EXPECTED_TAGLINE = {
    terminal: /initializing workspace/i,
    kinetic:  /warming up the motion engine/i,
    pearl:    /setting the mood, gently/i,
    gotham:   /the city is quiet\. not for long\./i,
    voyage:   /setting a course for the horizon/i,
  };

  it.each(THEMES.map((t) => t.id))(
    'shows the "%s" theme\'s own loader tagline and mascot shape, without throwing',
    (themeId) => {
      document.documentElement.setAttribute('data-theme', themeId);

      expect(() => render(<App />)).not.toThrow();

      // The loader is visible immediately on mount (before its intro
      // animation completes), so the tagline is there from the first render.
      expect(screen.getByText(EXPECTED_TAGLINE[themeId])).toBeInTheDocument();

      // Exactly one mascot shape for this theme, and it carries the
      // per-theme class the new Gotham/Voyage flourishes hook into.
      const shapes = document.querySelectorAll(`.guide-shape--${themeId}`);
      expect(shapes.length).toBe(1);

      expect(realErrors()).toEqual([]);
    }
  );
});