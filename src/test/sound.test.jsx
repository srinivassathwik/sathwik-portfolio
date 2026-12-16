import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import App from '../App';
import { THEMES } from '../context/ThemeContext';

const STORAGE_KEY = 'portfolio_sound_muted';

describe('Ambient background music', () => {
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    document.documentElement.removeAttribute('data-theme');
    localStorage.removeItem(STORAGE_KEY);
  });

  // Same filter theme.test.jsx / App.smoke.test.jsx use — jsdom's rAF timing
  // means React sometimes warns about updates outside act(); that's a known
  // benign artifact of the test environment, not a real bug.
  const realErrors = () =>
    consoleErrorSpy.mock.calls.filter((args) => !String(args[0]).includes('not wrapped in act'));

  it.each(THEMES.map((t) => t.id))(
    'starts the ambient pad for "%s" on mount without throwing when sound is already on',
    async (themeId) => {
      localStorage.setItem(STORAGE_KEY, 'false'); // sound on from the start
      document.documentElement.setAttribute('data-theme', themeId);

      expect(() => render(<App />)).not.toThrow();

      // Generous timeout: the very first render in a fresh test run pays a
      // one-time cost to resolve the lazy-loaded Contact chunk, which can
      // occasionally be slower than testing-library's 1000ms default.
      await waitFor(
        () => {
          expect(document.querySelector('#contact')).toBeInTheDocument();
        },
        { timeout: 5000 }
      );

      expect(realErrors()).toEqual([]);
    }
  );

  it('mute toggle starts and stops the ambient pad cleanly, in both directions', async () => {
    document.documentElement.setAttribute('data-theme', 'terminal');
    render(<App />); // muted by default (no localStorage value set)

    // The Loader wraps the main content in `visibility: hidden` until its
    // intro animation finishes, which makes accessibility-aware getByRole
    // correctly (but unhelpfully, here) skip it — same reasoning as
    // App.smoke.test.jsx's navbar check. Query the toggle directly instead.
    await waitFor(() => {
      expect(document.querySelector('.sound-toggle')).toBeInTheDocument();
    });
    const toggle = document.querySelector('.sound-toggle');
    expect(toggle.getAttribute('aria-label')).toMatch(/enable sound/i);

    // Unmute — should start the ambient pad for the current theme.
    fireEvent.click(toggle);
    await waitFor(() => {
      expect(toggle.getAttribute('aria-label')).toMatch(/mute sound/i);
    });

    // Mute again — should fade out cleanly.
    fireEvent.click(toggle);
    await waitFor(() => {
      expect(toggle.getAttribute('aria-label')).toMatch(/enable sound/i);
    });

    expect(realErrors()).toEqual([]);
  });

  it('crossfades the ambient pad when the theme is switched via the command palette', async () => {
    localStorage.setItem(STORAGE_KEY, 'false'); // sound on from the start
    document.documentElement.setAttribute('data-theme', 'terminal');
    render(<App />);

    await waitFor(() => {
      expect(document.querySelector('#contact')).toBeInTheDocument();
    });

    window.dispatchEvent(new Event('open-command-palette'));
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/jump to a section/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText(/switch to kinetic/i));

    // Crossfade path schedules the new pad ~850ms after the old one fades —
    // give it enough headroom to run without throwing.
    await new Promise((resolve) => setTimeout(resolve, 950));

    expect(realErrors()).toEqual([]);
  });
});