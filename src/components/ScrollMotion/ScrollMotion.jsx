/* ============================================================
   SCROLL MOTION — cards drift, swing and settle as you scroll.

   Nothing here touches the cards' own animation (framer-motion's
   reveal / hover / tilt). It only sets three CSS custom properties
   (--smx, --smy, --smr) on each card; ScrollMotion.css feeds them to
   the *individual* `translate` and `rotate` properties, which stack
   on top of `transform` instead of fighting it.

   Each theme has its own character (amounts live in ScrollMotion.css
   as --sm-* variables on <html>):
     terminal  quiet, precise lift
     kinetic   big, poster-like swing
     pearl     slow editorial float
     gotham    slides in sideways, slightly off-kilter
     voyage    bobs like a boat on a swell
     bharat    sways like a hanging lamp

   - Only cards near the viewport are measured (IntersectionObserver).
   - One rAF loop, eased, that goes idle as soon as motion settles.
   - Does nothing at all for visitors who prefer reduced motion.
   ============================================================ */
import { useEffect } from 'react';
import { useThemeContext } from '../../context/ThemeContext';
import './ScrollMotion.css';

const SELECTOR = [
  '.project-card', '.skill-card', '.exp-card', '.svc-card',
  '.phil-card', '.timeline-card', '.cert-panel',
].join(',');

// Small cards in tight grids (skills) move as one calm wave — no alternating
// lag or tilt, which would read as a misaligned grid.
const DENSE = '.skill-card';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const num = (v, fallback = 0) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : fallback;
};

export default function ScrollMotion() {
  const { theme } = useThemeContext();

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (reduce?.matches) return undefined;

    const state = new Map();      // el -> { dir, idx, x, y, r }
    const visible = new Set();
    let cfg = { y: 0, x: 0, r: 0, bob: 0, sway: 0, lag2: 0.55 };
    let raf = 0;
    let moTimer = 0;

    const readConfig = () => {
      const cs = getComputedStyle(document.documentElement);
      const phone = window.innerWidth < 700;
      const k = phone ? 0.6 : 1;
      cfg = {
        y: num(cs.getPropertyValue('--sm-y')) * k,
        x: phone ? 0 : num(cs.getPropertyValue('--sm-x')),   // never push cards sideways on phones
        r: num(cs.getPropertyValue('--sm-r')) * (phone ? 0.7 : 1),
        bob: num(cs.getPropertyValue('--sm-bob')) * k,
        sway: num(cs.getPropertyValue('--sm-sway')) * (phone ? 0.7 : 1),
        lag2: num(cs.getPropertyValue('--sm-lag2'), 0.55),
      };
    };

    const request = () => { if (!raf) raf = requestAnimationFrame(tick); };

    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
        e.target.classList.toggle('sm-live', e.isIntersecting);
      });
      request();
    }, { rootMargin: '30% 0px' });

    function tick() {
      raf = 0;
      if (!(cfg.y || cfg.x || cfg.r || cfg.bob || cfg.sway)) return;
      const vh = window.innerHeight || 800;
      const sy = window.scrollY || 0;
      let moving = false;

      // read every card's geometry first, write after — no layout thrash
      const batch = [];
      visible.forEach((el) => {
        const st = state.get(el);
        if (!st) return;
        const rect = el.getBoundingClientRect();
        // take our own offset back out so we measure where the card *is*
        const centre = rect.top + rect.height / 2 - st.y;
        batch.push([el, st, clamp((centre - vh / 2) / (vh / 2 + rect.height / 2), -1, 1)]);
      });

      batch.forEach(([el, st, p]) => {
        const lag = st.dense || st.dir > 0 ? 1 : cfg.lag2;
        let ty = -p * cfg.y * lag * (st.dense ? 0.6 : 1);
        const tx = st.dense ? 0 : p * cfg.x * st.dir;
        let tr = st.dense ? 0 : p * cfg.r * st.dir;
        if (cfg.bob && !st.dense) {
          const ph = sy / 170 + st.idx * 0.9;
          ty += Math.sin(ph) * cfg.bob;
          tr += Math.cos(ph) * cfg.bob * 0.07;
        }
        if (cfg.sway && !st.dense) tr += Math.sin(sy / 210 + st.idx * 1.7) * cfg.sway;

        const nx = st.x + (tx - st.x) * 0.16;
        const ny = st.y + (ty - st.y) * 0.16;
        const nr = st.r + (tr - st.r) * 0.16;
        if (Math.abs(tx - nx) > 0.04 || Math.abs(ty - ny) > 0.04 || Math.abs(tr - nr) > 0.01) moving = true;
        st.x = nx; st.y = ny; st.r = nr;
        el.style.setProperty('--smx', `${nx.toFixed(2)}px`);
        el.style.setProperty('--smy', `${ny.toFixed(2)}px`);
        el.style.setProperty('--smr', `${nr.toFixed(3)}deg`);
      });

      if (moving) request();
    }

    const collect = () => {
      const found = new Set(document.querySelectorAll(SELECTOR));
      let i = 0;
      found.forEach((el) => {
        if (!state.has(el)) {
          state.set(el, { dir: i % 2 === 0 ? 1 : -1, idx: i, x: 0, y: 0, r: 0, dense: el.matches(DENSE) });
          el.setAttribute('data-sm', '');
          io.observe(el);
        }
        i += 1;
      });
      state.forEach((_, el) => {
        if (!found.has(el)) {
          state.delete(el);
          visible.delete(el);
          io.unobserve(el);
        }
      });
    };

    const onScroll = () => request();
    const onResize = () => { readConfig(); request(); };

    readConfig();
    collect();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    // Cards arrive late (lazy sections, CMS data, filter changes): re-collect,
    // debounced so typing animations etc. don't cause churn.
    const mo = new MutationObserver(() => {
      clearTimeout(moTimer);
      moTimer = setTimeout(collect, 350);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      mo.disconnect();
      io.disconnect();
      clearTimeout(moTimer);
      if (raf) cancelAnimationFrame(raf);
      state.forEach((_, el) => {
        el.removeAttribute('data-sm');
        el.classList.remove('sm-live');
        el.style.removeProperty('--smx');
        el.style.removeProperty('--smy');
        el.style.removeProperty('--smr');
      });
    };
  }, [theme]);

  return null;
}
