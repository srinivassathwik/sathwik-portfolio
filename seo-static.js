/* ============================================================
   seo-static — Vite plugin
   ------------------------------------------------------------
   Why: the site is a client-side React app. Googlebot runs
   JavaScript, but the crawlers behind ChatGPT search, Claude,
   and Perplexity (OAI-SearchBot, ChatGPT-User, Claude-SearchBot,
   PerplexityBot, …) do NOT — they only ever saw an empty
   <div id="root"></div>.

   What: at build (and dev) time this plugin writes a plain-HTML
   version of the key content INSIDE #root, generated from the
   SAME data files the React components render
   (src/data/portfolioData.js, src/data/faqData.js), so it can't
   drift from what visitors see. React's createRoot() replaces it
   the moment the app mounts, so humans get the normal site and
   every crawler gets real text. Same content for everyone — not
   cloaking, just server-readable HTML.

   The FAQPage and Service JSON-LD also live inside this block,
   so non-JS crawlers see them; once React mounts, the FAQ and
   Freelance components render their own (CMS-synced) copies,
   so there is never a duplicate.
   ============================================================ */
import {
  personal, about, skills, experience, projects, freelanceServices, certifications,
} from './src/data/portfolioData.js';
import { faqData } from './src/data/faqData.js';

const SITE = 'https://sathwik-portfolio-web.onrender.com';

const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const clean = (s = '') => String(s).replace(/\s+/g, ' ').trim();
const jsonLd = (obj) =>
  `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

function groupSkills() {
  const groups = new Map();
  for (const s of skills) {
    if (!groups.has(s.category)) groups.set(s.category, []);
    groups.get(s.category).push(s.name);
  }
  return [...groups.entries()];
}

export function renderStaticContent() {
  const exp = experience.map((e) => `
      <article>
        <h3>${esc(e.role)} — ${esc(e.company)}</h3>
        <p>${esc(e.period)} · ${esc(e.location)} · ${esc(e.type)}</p>
        <ul>${e.achievements.map((a) => `<li>${esc(clean(a))}</li>`).join('')}</ul>
      </article>`).join('');

  const proj = projects.map((p) => `
      <article>
        <h3>${esc(p.title)}</h3>
        <p><em>${esc(p.subtitle)}</em> · ${esc(p.client)} · ${esc(p.year)}</p>
        <p>${esc(clean(p.description))}</p>
        ${p.impact ? `<p>Impact: ${esc(clean(p.impact))}</p>` : ''}
        <p>Stack: ${esc((p.techStack || []).join(', '))}</p>
      </article>`).join('');

  const svc = freelanceServices.map((s) => `
      <li><strong>${esc(s.title)}</strong> — ${esc(clean(s.description))}</li>`).join('');

  const faq = faqData.map((f) => `
      <dt>${esc(f.question)}</dt><dd>${esc(clean(f.answer))}</dd>`).join('');

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqData.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: clean(f.answer) },
    })),
  };
  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    serviceType: 'AI Automation & Software Development',
    provider: { '@id': `${SITE}/#person` },
    areaServed: 'Worldwide',
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Freelance Services',
      itemListElement: freelanceServices.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.title, description: clean(s.description) },
      })),
    },
  };

  return `
    <div class="seo-static">
      <header>
        <p>Software Developer &amp; AI Engineer · Hyderabad, India</p>
        <h1>${esc(personal.name)}</h1>
        <p>${esc(personal.name)} is a Software Developer and AI Engineer at Aorzon Technologies in Hyderabad, India, building AI automation, LLM workflows (RAG, ReAct, multi-agent systems), web scraping pipelines and full-stack web apps.</p>
        <nav><a href="#about">About</a> · <a href="#skills">Skills</a> · <a href="#experience">Experience</a> · <a href="#projects">Projects</a> · <a href="#freelance">Freelance</a> · <a href="#faq">FAQ</a> · <a href="#contact">Contact</a></nav>
      </header>
      <section id="about-static"><h2>About</h2>${about.paragraphs.map((p) => `<p>${esc(clean(p))}</p>`).join('')}</section>
      <section id="skills-static"><h2>Skills</h2><ul>${groupSkills().map(([cat, names]) => `<li><strong>${esc(cat)}:</strong> ${esc(names.join(', '))}</li>`).join('')}</ul></section>
      <section id="experience-static"><h2>Experience</h2>${exp}
        <h3>Certifications</h3><ul>${certifications.map((c) => `<li>${esc(c.name)} — ${esc(c.issuer)}, ${esc(c.year)}</li>`).join('')}</ul>
      </section>
      <section id="projects-static"><h2>Projects</h2>${proj}</section>
      <section id="freelance-static"><h2>Freelance services</h2><ul>${svc}</ul></section>
      <section id="faq-static"><h2>Frequently asked questions</h2><dl>${faq}</dl></section>
      <section id="contact-static"><h2>Contact</h2>
        <p>Email: <a href="mailto:${esc(personal.email)}">${esc(personal.email)}</a> ·
        <a href="${esc(personal.linkedin)}">LinkedIn</a> ·
        <a href="${esc(personal.github)}">GitHub</a></p>
      </section>
      ${jsonLd(faqSchema)}
      ${jsonLd(serviceSchema)}
    </div>`;
}

export default function seoStatic() {
  return {
    name: 'seo-static',
    transformIndexHtml(html) {
      return html.replace('<div id="root"></div>', `<div id="root">${renderStaticContent()}</div>`);
    },
  };
}
