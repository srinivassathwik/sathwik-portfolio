import { describe, it, expect } from 'vitest';
import { render, fireEvent } from '@testing-library/react';
import EditablePhoto from '../components/AdminBar/EditablePhoto';
import { renderStaticContent } from '../../seo-static.js';

describe('EditablePhoto — resilient loading', () => {
  const placeholder = <div data-testid="ph">placeholder</div>;

  it('retries a failed image once with a cache-buster, then uses the local fallback, then the placeholder', () => {
    const { container, getByTestId } = render(
      <EditablePhoto src="https://cdn.example/p.jpg" fallbackSrc="/profile.jpg" placeholder={placeholder} />
    );
    let img = container.querySelector('img');
    expect(img.getAttribute('src')).toBe('https://cdn.example/p.jpg');

    fireEvent.error(img);
    img = container.querySelector('img');
    expect(img.getAttribute('src')).toMatch(/^https:\/\/cdn\.example\/p\.jpg\?r=\d+$/);

    fireEvent.error(img);
    img = container.querySelector('img');
    expect(img.getAttribute('src')).toBe('/profile.jpg');

    fireEvent.error(img);
    expect(container.querySelector('img')).toBeNull();
    expect(getByTestId('ph')).toBeInTheDocument();
  });

  it('shows the local fallback straight away when there is no remote URL', () => {
    const { container } = render(
      <EditablePhoto src={null} fallbackSrc="/profile.jpg" placeholder={placeholder} />
    );
    expect(container.querySelector('img').getAttribute('src')).toBe('/profile.jpg');
  });

  it('starts over when a new URL arrives (e.g. after an upload)', () => {
    const { container, rerender } = render(
      <EditablePhoto src="https://a/1.jpg" placeholder={placeholder} />
    );
    fireEvent.error(container.querySelector('img'));
    fireEvent.error(container.querySelector('img'));
    expect(container.querySelector('img')).toBeNull();
    rerender(<EditablePhoto src="https://a/2.jpg" placeholder={placeholder} />);
    expect(container.querySelector('img').getAttribute('src')).toBe('https://a/2.jpg');
  });
});

describe('seo-static — HTML for crawlers that do not run JavaScript', () => {
  const html = renderStaticContent();

  it('has exactly one h1 with the full name', () => {
    const h1s = html.match(/<h1>[\s\S]*?<\/h1>/g) || [];
    expect(h1s).toHaveLength(1);
    expect(h1s[0]).toContain('Srinivas Sathwik Maddali');
  });

  it('includes skills, projects and FAQ answers from the shared data files', () => {
    expect(html).toContain('Generative AI');
    expect(html).toContain('Bihar Welfare Schemes Scraper');
    expect(html).toMatch(/<dt>Who is Srinivas Sathwik Maddali\?<\/dt>/);
  });

  it('embeds parseable FAQPage and Service JSON-LD', () => {
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map((m) => JSON.parse(m[1])['@type']);
    expect(blocks).toEqual(expect.arrayContaining(['FAQPage', 'Service']));
  });

  it('escapes HTML in content', () => {
    expect(html).not.toMatch(/<script>(?!.*ld\+json)/);
    expect(html).toContain('&amp;');
  });
});
