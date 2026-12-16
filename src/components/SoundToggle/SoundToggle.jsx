/* ============================================================
   SOUND TOGGLE — speaker button in the navbar, plus a one-time,
   dismissible nudge so visitors discover the calm soundscape
   (audio can't start by itself — the browser needs a tap).
   ============================================================ */
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSoundContext } from '../../context/SoundContext';
import './SoundToggle.css';

const HINT_KEY = 'portfolio_sound_hint_seen';
const CHOICE_KEY = 'portfolio_sound_muted';

export default function SoundToggle() {
  const { muted, toggleMute, soundscape } = useSoundContext();
  const [hintReady, setHintReady] = useState(false);
  const [hintDismissed, setHintDismissed] = useState(false);

  // Offer the soundscape once, a few seconds after arrival — only to
  // visitors who haven't already chosen sound on/off themselves.
  useEffect(() => {
    let alreadyKnown = true;
    try {
      alreadyKnown = localStorage.getItem(HINT_KEY) !== null || localStorage.getItem(CHOICE_KEY) !== null;
    } catch { /* storage blocked: skip the nudge */ }
    if (alreadyKnown) return undefined;
    const show = setTimeout(() => setHintReady(true), 6500);
    return () => clearTimeout(show);
  }, []);

  const showHint = hintReady && !hintDismissed && muted;

  // …and let it go quietly if ignored.
  useEffect(() => {
    if (!showHint) return undefined;
    const hide = setTimeout(() => dismissHint(), 14000);
    return () => clearTimeout(hide);
  }, [showHint]);

  function dismissHint() {
    setHintDismissed(true);
    try { localStorage.setItem(HINT_KEY, '1'); } catch { /* ignore */ }
  }

  const label = muted ? 'Enable sound' : 'Mute sound';

  return (
    <>
      <button
        className="sound-toggle"
        data-on={muted ? undefined : ''}
        onClick={() => { if (showHint) dismissHint(); toggleMute(); }}
        data-cursor-hover
        data-cursor-text={muted ? 'Sound on' : 'Mute'}
        aria-label={label}
        title={soundscape ? `${label} — ${soundscape}` : label}
      >
        {muted ? (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" width="17" height="17">
            <path d="M11 5 6 9H2v6h4l5 4V5z" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" width="17" height="17">
            <path d="M11 5 6 9H2v6h4l5 4V5z" />
            <path d="M15.5 8.5a5 5 0 010 7" />
            <path d="M18.5 5.5a9 9 0 010 13" />
          </svg>
        )}
      </button>

      {showHint && createPortal(
        <div className="sound-hint" role="status">
          <p className="sound-hint-text">
            Calm sound for this theme: <strong>{soundscape}</strong>.
            <span className="sound-hint-more"> Tap a skill or project to hear its own note.</span>
          </p>
          <div className="sound-hint-actions">
            <button
              type="button"
              className="sound-hint-play"
              onClick={() => { dismissHint(); toggleMute(); }}
            >
              Play sound
            </button>
            <button type="button" className="sound-hint-skip" onClick={dismissHint}>
              Not now
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
