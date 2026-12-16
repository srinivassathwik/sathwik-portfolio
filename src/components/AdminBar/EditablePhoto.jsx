/* ============================================================
   EditablePhoto
   ============================================================
   Renders an <img> if a URL is provided, otherwise renders
   `placeholder` (e.g. the existing SVG icon placeholder).

   If the logged-in admin hovers over it, an overlay with
   "Change photo" appears — clicking opens a file picker and
   uploads the chosen image via uploadPicture().

   Resilient loading: if the image fails (flaky network, CDN
   hiccup, ISP block on the image host) it retries once with a
   cache-busting query, then tries `fallbackSrc` (a copy bundled
   with the site), and only then shows the placeholder.

   Props:
     src         : current image URL (or null)
     fallbackSrc : optional local copy to use if `src` fails / is null
     placeholder : JSX to show when no image can be shown
     isAdmin     : boolean
     onUpload    : async (file) => { url?, error? }
     alt         : alt text for the <img>
     priority    : true for the above-the-fold (hero) photo
   ============================================================ */
import { useEffect, useState } from 'react';
import './EditablePhoto.css';

function withBuster(url) {
  const sep = url.includes('?') ? '&' : '?';
  return `${url}${sep}r=${Date.now()}`;
}

export default function EditablePhoto({
  src, fallbackSrc, placeholder, isAdmin, onUpload, alt, priority = false,
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  // stage: 0 = src, 1 = src retried, 2 = fallbackSrc, 3 = give up
  const [stage, setStage] = useState(src ? 0 : 2);
  const [retryUrl, setRetryUrl] = useState(null);

  // New URL (e.g. after an upload or once the lookup succeeds) → start over.
  useEffect(() => {
    setStage(src ? 0 : 2);
    setRetryUrl(null);
  }, [src]);

  let current = null;
  if (stage === 0) current = src;
  else if (stage === 1) current = retryUrl;
  else if (stage === 2) current = fallbackSrc || null;

  const handleError = () => {
    if (stage === 0 && src) {
      setRetryUrl(withBuster(src));
      setStage(1);
    } else if (stage <= 1 && fallbackSrc) {
      setStage(2);
    } else {
      setStage(3);
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);
    const result = await onUpload(file);
    setUploading(false);

    if (result?.error) {
      setError(result.error);
    }
    e.target.value = '';
  };

  const hasImage = Boolean(current);

  return (
    <div className="editable-photo">
      {hasImage ? (
        <img
          key={current}
          src={current}
          alt={alt}
          onError={handleError}
          decoding="async"
          loading={priority ? 'eager' : 'lazy'}
          // Lowercase HTML attribute: React 18 warns on `fetchPriority`,
          // and the spread keeps the lint rule from flagging it.
          {...{ fetchpriority: priority ? 'high' : 'auto' }}
        />
      ) : (
        placeholder
      )}

      {isAdmin && (
        <label className="editable-photo-overlay">
          <span>{src ? 'Change photo' : 'Upload photo'}</span>
          <input type="file" accept="image/*" onChange={handleFileChange} />
        </label>
      )}

      {uploading && (
        <div className="editable-photo-uploading">Uploading…</div>
      )}

      {error && (
        <div className="editable-photo-uploading" style={{ color: '#F472B6' }}>
          {error}
        </div>
      )}
    </div>
  );
}
