/* ============================================================
   useProfilePicture
   ============================================================
   - Fetches the current profile picture URL from the
     `site_settings` table (key = 'profile_picture_url').
   - uploadPicture(file) uploads to Supabase Storage bucket
     'site-assets' and updates the URL in site_settings.
   - Falls back to `null` (caller shows a placeholder) if
     Supabase isn't configured or nothing has been uploaded yet.

   WHY THE PHOTO USED TO "SOMETIMES NOT LOAD"
   ------------------------------------------
   1. Several Indian ISPs (Jio, Airtel, ACT) have blocked or
      intermittently failed DNS for *.supabase.co since Feb 2026.
      For those visitors the URL lookup failed silently and the
      placeholder was shown, with no retry and no memory of the
      last good URL.
   2. Hero and About each called this hook, so every page view
      made two separate lookups; either could fail on its own.
   3. Every upload reused the same file name (profile/profile.jpg),
      so Supabase's CDN and browsers could keep serving an old or
      deleted copy for up to an hour.

   What this version does:
   - One shared lookup for the whole page (module-level store).
   - Remembers the last good URL in localStorage and shows it
     instantly on the next visit, even if Supabase is unreachable.
   - Retries the lookup twice with a short back-off.
   - Exposes `fallbackUrl` — a copy of the photo bundled with the
     site at /profile.jpg (drop your photo into public/profile.jpg)
     that EditablePhoto falls back to if the remote image fails.
   - Uploads get a unique file name, so the new photo shows
     immediately everywhere; old copies are cleaned up afterwards.
   ============================================================ */
import { useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const STORAGE_KEY = 'ssm:profile_picture_url';
export const LOCAL_PROFILE_PHOTO = '/profile.jpg';

function readCache() {
  try { return localStorage.getItem(STORAGE_KEY) || null; } catch { return null; }
}
function writeCache(value) {
  try {
    if (value) localStorage.setItem(STORAGE_KEY, value);
    else localStorage.removeItem(STORAGE_KEY);
  } catch { /* storage can be disabled — ignore */ }
}

/* ── Shared store: one fetch, many subscribers ───────────── */
const store = {
  url: readCache(),
  loading: true,
  inflight: null,
  listeners: new Set(),
};

function emit() {
  store.listeners.forEach(fn => fn({ url: store.url, loading: store.loading }));
}

function setStore(patch) {
  Object.assign(store, patch);
  emit();
}

const wait = (ms) => new Promise(r => setTimeout(r, ms));

async function fetchOnce() {
  const { data, error } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', 'profile_picture_url')
    .maybeSingle();
  return { data, error };
}

function loadProfileUrl({ force = false } = {}) {
  if (!isSupabaseConfigured) {
    setStore({ loading: false });
    return Promise.resolve();
  }
  if (store.inflight && !force) return store.inflight;

  store.inflight = (async () => {
    setStore({ loading: true });
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const { data, error } = await fetchOnce();
        if (!error) {
          // Reached Supabase: trust its answer (including "no photo").
          const next = data?.value || null;
          writeCache(next);
          setStore({ url: next, loading: false });
          return;
        }
      } catch { /* network error — retry below */ }
      if (attempt < 2) await wait(800 * (attempt + 1));
    }
    // Supabase unreachable: keep whatever we already had (cached URL).
    setStore({ loading: false });
  })().finally(() => { store.inflight = null; });

  return store.inflight;
}

export function useProfilePicture() {
  const [state, setState] = useState({ url: store.url, loading: store.loading });

  useEffect(() => {
    store.listeners.add(setState);
    loadProfileUrl();
    return () => { store.listeners.delete(setState); };
  }, []);

  const refresh = useCallback(() => loadProfileUrl({ force: true }), []);

  const uploadPicture = async (file) => {
    if (!isSupabaseConfigured) {
      return { error: 'Supabase not configured' };
    }

    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
    // Unique name per upload, so CDNs/browsers can never serve a stale copy.
    const path = `profile/profile-${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('site-assets')
      .upload(path, file, { upsert: true, cacheControl: '31536000' });

    if (uploadError) {
      return { error: uploadError.message };
    }

    const { data: publicData } = supabase.storage
      .from('site-assets')
      .getPublicUrl(path);

    const newUrl = publicData.publicUrl;

    const { error: dbError } = await supabase
      .from('site_settings')
      .upsert({ key: 'profile_picture_url', value: newUrl, updated_at: new Date().toISOString() });

    if (dbError) {
      return { error: dbError.message };
    }

    writeCache(newUrl);
    setStore({ url: newUrl, loading: false });

    // Clean up previous photos (best-effort; never blocks the upload).
    try {
      const { data: files } = await supabase.storage.from('site-assets').list('profile');
      // Only previous profile photos (profile.jpg, profile-<timestamp>.png …);
      // anything else stored in this folder is left alone.
      const isOldPhoto = (name) => /^profile(-\d+)?\.(jpe?g|png|webp|gif|avif)$/i.test(name);
      const stale = (files || [])
        .filter(f => isOldPhoto(f.name))
        .map(f => `profile/${f.name}`)
        .filter(p => p !== path);
      if (stale.length) await supabase.storage.from('site-assets').remove(stale);
    } catch { /* ignore */ }

    return { url: newUrl, error: null };
  };

  return {
    url: state.url,
    loading: state.loading,
    fallbackUrl: LOCAL_PROFILE_PHOTO,
    uploadPicture,
    refresh,
  };
}

// Test helper — resets the shared store between tests.
export function __resetProfilePictureStore() {
  store.url = readCache();
  store.loading = true;
  store.inflight = null;
}
