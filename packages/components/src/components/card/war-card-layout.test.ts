import type { CSSResult } from 'lit';
import { afterEach, expect, test, vi } from 'vitest';
import { WarCard } from './war-card.js';
import {
  cssLength,
  initialsOf,
  linesOf,
  objectPositionOf,
  safeMediaUrl,
  safeSrcset,
} from './card-layout.js';

const PIC =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='4' height='3'/>";

afterEach(() => {
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
});

async function add(
  attrs: Record<string, string> = {},
  inner = '<p>Body text</p>',
  props: Partial<WarCard> = {},
): Promise<WarCard> {
  const el = new WarCard();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  Object.assign(el, props);
  el.innerHTML = inner;
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const q = (el: WarCard, selector: string): HTMLElement | null =>
  el.shadowRoot!.querySelector<HTMLElement>(selector);
const part = (el: WarCard, name: string): HTMLElement | null =>
  q(el, `[part~="${name}"]`);
const css = (): string =>
  (WarCard.styles as CSSResult[]).map((style) => style.cssText).join('\n');
const rule = (selector: string): string => {
  const all = css();
  const bodies: string[] = [];
  let from = all.indexOf(selector);
  while (from > -1) {
    bodies.push(all.slice(from, all.indexOf('}', from)));
    from = all.indexOf(selector, from + 1);
  }
  expect(bodies.length, selector).toBeGreaterThan(0);
  return bodies.join('\n');
};
const settle = async (el: WarCard): Promise<void> => {
  await el.updateComplete;
  await Promise.resolve();
  await el.updateComplete;
};

class FakeResizeObserver {
  static all: FakeResizeObserver[] = [];
  constructor(readonly callback: (entries: unknown[]) => void) {
    FakeResizeObserver.all.push(this);
  }
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
function stubResize(): (width: number) => void {
  FakeResizeObserver.all = [];
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  return (width) => {
    for (const observer of FakeResizeObserver.all)
      observer.callback([{ contentRect: { width } }]);
  };
}
class FakeIntersectionObserver {
  static all: FakeIntersectionObserver[] = [];
  constructor(readonly callback: (entries: unknown[]) => void) {
    FakeIntersectionObserver.all.push(this);
  }
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
function stubIntersection(): () => void {
  FakeIntersectionObserver.all = [];
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
  return () => {
    for (const observer of FakeIntersectionObserver.all)
      observer.callback([{ isIntersecting: true }]);
  };
}

// ---- security of media URLs ----
test('CARD-A04-F07: media URLs allow http(s), relative and data:image only', () => {
  for (const ok of [
    'https://cdn.example/a.png',
    'http://cdn.example/a.png',
    '/img/a.png',
    'a.png',
    '../a.png',
    '//cdn.example/a.png',
    'data:image/png;base64,AAAA',
    PIC,
  ])
    expect(safeMediaUrl(ok), ok).toBe(ok);
  for (const bad of [
    'javascript:alert(1)',
    ' JavaScript:alert(1)',
    'java\tscript:alert(1)',
    'java\nscript:alert(1)',
    '\u0001javascript:alert(1)',
    'data:text/html,<script>alert(1)</script>',
    'data:application/javascript,alert(1)',
    'vbscript:msgbox(1)',
    'blob:https://x/1',
    'file:///etc/passwd',
    'ftp://x/a.png',
    '',
    '   ',
  ])
    expect(safeMediaUrl(bad), bad).toBeUndefined();
  expect(safeMediaUrl(42)).toBeUndefined();
  expect(
    safeMediaUrl('data:image/png;base64,AA', { images: false }),
  ).toBeUndefined();
});
test('CARD-A04-F07: srcset keeps only safe candidates', () => {
  expect(safeSrcset('a.png 1x, javascript:alert(1) 2x, b.png 3x')).toBe(
    'a.png 1x, b.png 3x',
  );
  expect(safeSrcset('javascript:alert(1) 1x')).toBeUndefined();
  expect(safeSrcset('data:image/png;base64,AA 1x, c.png 480w')).toBe(
    'data:image/png;base64,AA 1x, c.png 480w',
  );
  expect(safeSrcset('a.png bogus')).toBeUndefined();
});
test('CARD-A04-F07: an unsafe media-src renders no media at all', async () => {
  const el = await add({ 'media-src': 'javascript:alert(1)' }, '');
  expect(part(el, 'media')).toBeNull();
  expect(el.shadowRoot!.querySelector('img,video')).toBeNull();
});

// ---- F01 ----
test('CARD-A04-F01: media region respects the declared aspect ratio', async () => {
  const el = await add({ 'media-ratio': '16/9' }, '<img slot="media" alt="x">');
  expect(part(el, 'media')!.getAttribute('style')).toContain(
    '--war-card-media-ratio:16 / 9',
  );
  expect(rule("[part~='media'] {")).toContain(
    'aspect-ratio: var(--war-card-media-ratio, auto)',
  );
  el.mediaRatio = '4:3';
  await el.updateComplete;
  expect(part(el, 'media')!.getAttribute('style')).toContain('4 / 3');
});
test('CARD-A04-F01: content inside the region is fitted with object-fit', async () => {
  const el = await add({ 'media-ratio': '1/1' }, '<img slot="media" alt="x">');
  expect(css()).toContain(
    'object-fit: var(--_fit, var(--war-card-media-fit, cover))',
  );
  expect(css()).toContain("::slotted([slot='media'])");
  el.objectFit = 'contain';
  await el.updateComplete;
  expect(part(el, 'media')!.getAttribute('style')).toContain('--_fit:contain');
});
test('CARD-A04-F01: a missing aspect ratio falls back to the intrinsic size', async () => {
  const el = await add({}, '<img slot="media" alt="x">');
  expect(part(el, 'media')!.hasAttribute('style')).toBe(false);
  expect(css()).toContain('aspect-ratio: var(--war-card-media-ratio, auto)');
});
test('CARD-A04-F01: extreme and invalid ratios, and a card without media', async () => {
  const el = await add(
    { 'media-ratio': '1/100' },
    '<img slot="media" alt="x">',
  );
  expect(part(el, 'media')!.getAttribute('style')).toContain('1 / 100');
  el.mediaRatio = '0/5';
  await el.updateComplete;
  expect(part(el, 'media')!.hasAttribute('style')).toBe(false);
  const bare = await add({ 'media-ratio': '16/9' });
  expect(part(bare, 'media')).toBeNull();
});
test('CARD-A04-F01: a ratio box keeps the accessible name of the media', async () => {
  const el = await add(
    { 'media-ratio': '16/9', 'media-label': 'Trailer' },
    '<img slot="media" alt="Poster">',
  );
  expect(part(el, 'media')!.getAttribute('role')).toBe('group');
  expect(part(el, 'media')!.getAttribute('aria-label')).toBe('Trailer');
  const generated = await add({
    'media-src': PIC,
    'media-alt': 'A shoe',
    'media-ratio': '16/9',
  });
  expect(q(generated, 'img')!.getAttribute('alt')).toBe('A shoe');
});

// ---- F02 ----
test('CARD-A04-F02: object-fit values map to the CSS custom property', async () => {
  for (const fit of ['cover', 'contain', 'fill', 'none', 'scale-down']) {
    const el = await add({ 'object-fit': fit }, '<img slot="media" alt="x">');
    expect(part(el, 'media')!.getAttribute('style')).toBe(`--_fit:${fit}`);
  }
  const bad = await add(
    { 'object-fit': 'stretch' },
    '<img slot="media" alt="x">',
  );
  expect(part(bad, 'media')!.hasAttribute('style')).toBe(false);
});
test('CARD-A04-F02: object-position accepts keywords, percentages and out-of-range values', async () => {
  for (const value of [
    'top',
    'left bottom',
    '20% 80%',
    '150% -20%',
    '10px 2rem',
  ])
    expect(objectPositionOf(value), value).toBe(value);
  expect(objectPositionOf('calc(1px + 2px)')).toBeUndefined();
  expect(objectPositionOf('url(x)')).toBeUndefined();
  expect(objectPositionOf('1 2 3 4 5')).toBeUndefined();
  const el = await add(
    { 'object-position': '30% 20%' },
    '<img slot="media" alt="x">',
  );
  expect(part(el, 'media')!.getAttribute('style')).toBe('--_position:30% 20%');
});
test('CARD-A04-F02: changes only touch the media box', async () => {
  const el = await add({}, '<img slot="media" alt="x">');
  const card = part(el, 'base')!;
  const before = card.getAttribute('style');
  el.objectFit = 'contain';
  el.objectPosition = 'top';
  await el.updateComplete;
  expect(card.getAttribute('style')).toBe(before);
  expect(part(el, 'media')!.getAttribute('style')).toBe(
    '--_fit:contain;--_position:top',
  );
  expect(rule("[part~='media'] {")).toContain('overflow: hidden');
});
test('CARD-A04-F02: video elements and generated media are fitted like images', async () => {
  const el = await add(
    { 'object-fit': 'contain' },
    '<video slot="media"></video>',
  );
  expect(css()).toMatch(
    /::slotted\(\[slot='media'\]\),\s*\[part~='media-item'\]/,
  );
  const generated = await add({
    'media-src': 'a.mp4',
    'media-kind': 'video',
    'object-fit': 'contain',
  });
  expect(part(generated, 'media')!.getAttribute('style')).toContain(
    '--_fit:contain',
  );
  expect(q(generated, 'video')).not.toBeNull();
  expect(el).toBeTruthy();
});
test('CARD-A04-F02: a missing media source renders no media box', async () => {
  const el = await add({ 'object-fit': 'cover', 'object-position': 'top' });
  expect(part(el, 'media')).toBeNull();
});

// ---- F03 ----
test('CARD-A04-F03: text longer than the limit is clamped', async () => {
  const el = await add(
    {
      heading: 'Long title',
      subtitle: 'Sub',
      'title-lines': '2',
      'body-lines': '3',
    },
    '<p>Body</p>',
  );
  expect(part(el, 'title')!.classList.contains('clamp')).toBe(true);
  expect(part(el, 'title')!.getAttribute('style')).toBe('--_lines:2');
  expect(q(el, '.text')!.classList.contains('clamp')).toBe(true);
  expect(q(el, '.text')!.getAttribute('style')).toBe('--_lines:3');
  expect(part(el, 'subtitle')!.classList.contains('clamp')).toBe(false);
  expect(rule('.clamp {')).toContain('-webkit-line-clamp: var(--_lines)');
  expect(rule('.clamp {')).toContain('overflow: hidden');
});
test('CARD-A04-F03: line-clamp is the default for title, subtitle and body; specific limits win', async () => {
  const el = await add({
    heading: 'T',
    subtitle: 'S',
    'line-clamp': '2',
    'title-lines': '1',
  });
  expect(part(el, 'title')!.getAttribute('style')).toBe('--_lines:1');
  expect(part(el, 'subtitle')!.getAttribute('style')).toBe('--_lines:2');
  expect(q(el, '.text')!.getAttribute('style')).toBe('--_lines:2');
});
test('CARD-A04-F03: truncation does not break mid-word when possible', () => {
  const clamp = rule('.clamp {');
  expect(clamp).toContain('overflow-wrap: break-word');
  expect(clamp).not.toContain('anywhere');
  expect(clamp).toContain('word-break: normal');
});
test('CARD-A04-F03: the full text stays available through title and an expand control', async () => {
  const el = await add(
    { heading: 'A very long heading', 'title-lines': '1', 'clamp-title': '' },
    '<p>Full body text</p>',
    { bodyLines: 2 },
  );
  expect(part(el, 'title')!.getAttribute('title')).toBe('A very long heading');
  expect(q(el, '.text')!.getAttribute('title')).toBe('Full body text');
  expect(part(el, 'clamp-toggle')).toBeNull();
  el.clampExpandable = true;
  await settle(el);
  const toggle = part(el, 'clamp-toggle')!;
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
  expect(toggle.textContent.trim()).toBe('Show more');
  expect(toggle.getAttribute('aria-controls')).toBe(part(el, 'body')!.id);
  toggle.click();
  await settle(el);
  expect(part(el, 'clamp-toggle')!.getAttribute('aria-expanded')).toBe('true');
  expect(part(el, 'clamp-toggle')!.textContent.trim()).toBe('Show less');
  expect(part(el, 'title')!.classList.contains('clamp')).toBe(false);
  expect(part(el, 'title')!.hasAttribute('title')).toBe(false);
});
test('CARD-A04-F03: zero, negative and invalid limits turn the clamp off; one line works', async () => {
  expect(linesOf(0)).toBe(0);
  expect(linesOf(-3)).toBe(0);
  expect(linesOf('abc')).toBe(0);
  expect(linesOf(1)).toBe(1);
  expect(linesOf(2.9)).toBe(2);
  const el = await add({ heading: 'T', 'title-lines': '0', 'body-lines': '1' });
  expect(part(el, 'title')!.classList.contains('clamp')).toBe(false);
  expect(q(el, '.text')!.getAttribute('style')).toBe('--_lines:1');
});
test('CARD-A04-F03: clamping also works in right-to-left text', async () => {
  const el = await add({
    dir: 'rtl',
    heading: 'عنوان طويل',
    'title-lines': '2',
  });
  expect(part(el, 'title')!.classList.contains('clamp')).toBe(true);
  expect(rule('.clamp {')).not.toContain('left');
  expect(rule('.clamp {')).not.toContain('right');
});
test('CARD-A04-F03: clamped text stays complete in the accessibility tree', async () => {
  const el = await add(
    { heading: 'Heading that is clamped', 'body-lines': '1' },
    '<p>One two three four five six seven</p>',
  );
  expect(part(el, 'title')!.textContent).toContain('Heading that is clamped');
  expect(el.textContent).toContain('One two three four five six seven');
  expect(q(el, '.text')!.hasAttribute('aria-hidden')).toBe(false);
  expect(part(el, 'base')!.getAttribute('aria-describedby')).toBe(
    part(el, 'body')!.id,
  );
});

// ---- F04 ----
test('CARD-A04-F04: body splits into the configured number of columns', async () => {
  const el = await add({ 'body-columns': '3' });
  expect(q(el, '.text')!.hasAttribute('data-columns')).toBe(true);
  expect(q(el, '.text')!.getAttribute('style')).toBe('--_cols:3');
  expect(rule('.text[data-columns] {')).toContain('column-count: var(--_cols)');
});
test('CARD-A04-F04: the column gap is configurable', async () => {
  const el = await add({ 'body-columns': '2', 'column-gap': '24' });
  expect(q(el, '.text')!.getAttribute('style')).toBe(
    '--_cols:2;--_col-gap:24px',
  );
  el.columnGap = '2rem';
  await el.updateComplete;
  expect(q(el, '.text')!.getAttribute('style')).toContain('--_col-gap:2rem');
  el.columnGap = 'url(x)';
  await el.updateComplete;
  expect(q(el, '.text')!.getAttribute('style')).toBe('--_cols:2');
});
test('CARD-A04-F04: columns collapse to one on narrow cards and in print', async () => {
  expect(rule('.text[data-columns] {')).toContain(
    'column-width: var(--war-card-column-min-width, 14rem)',
  );
  expect(css()).toMatch(
    /@media print\s*{\s*\.text\[data-columns\]\s*{\s*column-count: 1/,
  );
  const one = await add({ 'body-columns': '1' });
  expect(q(one, '.text')!.hasAttribute('data-columns')).toBe(false);
  const junk = await add({ 'body-columns': 'many' });
  expect(q(junk, '.text')!.hasAttribute('data-columns')).toBe(false);
});
test('CARD-A04-F04: reading order follows the DOM and a clamp wins over columns', async () => {
  const el = await add({ 'body-columns': '2' }, '<p>First</p><p>Second</p>');
  const slot = q(el, '.text slot:not([name])') as HTMLSlotElement;
  expect(slot.assignedNodes().map((n) => n.textContent)).toEqual([
    'First',
    'Second',
  ]);
  el.bodyLines = 2;
  await el.updateComplete;
  expect(q(el, '.text')!.hasAttribute('data-columns')).toBe(false);
});

// ---- F05 ----
test('CARD-A04-F05: an icon sits before the title block and is hidden from assistive technology', async () => {
  const el = await add({ heading: 'Ada', icon: '★' });
  const lead = part(el, 'leading')!;
  expect(lead.textContent).toBe('★');
  expect(lead.getAttribute('aria-hidden')).toBe('true');
  expect(lead.nextElementSibling!.classList.contains('titles')).toBe(true);
  expect(q(el, '.head')!.hasAttribute('data-leading')).toBe(true);
  expect(rule('.head[data-leading] {')).toContain('align-items: center');
});
test('CARD-A04-F05: an avatar with a label is exposed as an image', async () => {
  const el = await add({
    heading: 'Ada Lovelace',
    avatar: PIC,
    'avatar-label': 'Ada Lovelace portrait',
  });
  const lead = part(el, 'leading')!;
  expect(lead.getAttribute('role')).toBe('img');
  expect(lead.getAttribute('aria-label')).toBe('Ada Lovelace portrait');
  expect(lead.querySelector('img')!.getAttribute('src')).toBe(PIC);
  expect(lead.querySelector('img')!.getAttribute('alt')).toBe('');
});
test('CARD-A04-F05: a missing or unsafe avatar image falls back to initials', async () => {
  const el = await add({ heading: 'Ada Lovelace', avatar: 'broken.png' });
  q(el, '[part~="leading"] img')!.dispatchEvent(new Event('error'));
  await el.updateComplete;
  expect(part(el, 'leading')!.textContent).toBe('AL');
  expect(initialsOf('  grace  hopper byte ')).toBe('GH');
  const unsafe = await add({
    heading: 'Grace Hopper',
    avatar: 'javascript:alert(1)',
  });
  expect(part(unsafe, 'leading')!.querySelector('img')).toBeNull();
  expect(part(unsafe, 'leading')!.textContent).toBe('GH');
});
test('CARD-A04-F05: leading content is sized by density and can be omitted', async () => {
  const none = await add({ heading: 'Ada', subtitle: 'Engineer' });
  expect(part(none, 'leading')).toBeNull();
  expect(q(none, '.head')!.hasAttribute('data-leading')).toBe(false);
  expect(part(none, 'base')!.getAttribute('style') ?? '').not.toContain(
    '--_lead',
  );
  for (const [density, size] of [
    ['compact', '2rem'],
    ['normal', '2.5rem'],
    ['comfortable', '3rem'],
  ] as const) {
    const wrap = document.createElement('div');
    wrap.setAttribute('data-war-density', density);
    document.body.append(wrap);
    const el = new WarCard();
    el.icon = '★';
    el.heading = 'x';
    wrap.append(el);
    await el.updateComplete;
    expect(part(el, 'base')!.getAttribute('style')).toContain(
      `--_lead:${size}`,
    );
  }
  expect(rule("[part~='leading'] {")).toContain('--war-card-leading-size');
});
test('CARD-A04-F05: custom leading content and a leading visual next to media', async () => {
  const el = await add(
    { heading: 'Ada' },
    '<span slot="leading">AB</span><img slot="media" alt="m">',
  );
  expect(
    part(el, 'leading')!.querySelector('slot[name="leading"]'),
  ).not.toBeNull();
  expect(part(el, 'media')).not.toBeNull();
});

// ---- F06 ----
test('CARD-A04-F06: media is hidden when the card is narrower than the threshold', async () => {
  const resize = stubResize();
  const el = await add(
    { 'media-hide-below': '300' },
    '<img slot="media" alt="x">',
  );
  resize(500);
  await el.updateComplete;
  expect(part(el, 'media')).not.toBeNull();
  resize(299);
  await el.updateComplete;
  expect(part(el, 'media')).toBeNull();
  resize(300);
  await el.updateComplete;
  expect(part(el, 'media')).not.toBeNull();
});
test('CARD-A04-F06: an optional replacement is shown instead of the media', async () => {
  const resize = stubResize();
  const el = await add(
    { 'media-replace-below': '400' },
    '<img slot="media" alt="x"><span slot="media-replacement" data-r>icon</span>',
  );
  resize(399);
  await el.updateComplete;
  expect(
    part(el, 'media')!.querySelector('slot[name="media-replacement"]'),
  ).not.toBeNull();
  expect(part(el, 'media')!.querySelector('slot[name="media"]')).toBeNull();
  resize(500);
  await el.updateComplete;
  expect(part(el, 'media')!.querySelector('slot[name="media"]')).not.toBeNull();
});
test('CARD-A04-F06: replacing without a replacement hides, and hide wins over replace', async () => {
  const resize = stubResize();
  const el = await add(
    { 'media-replace-below': '400' },
    '<img slot="media" alt="x">',
  );
  resize(100);
  await el.updateComplete;
  expect(part(el, 'media')).toBeNull();
  const both = await add(
    { 'media-replace-below': '400', 'media-hide-below': '200' },
    '<img slot="media" alt="x"><b slot="media-replacement">r</b>',
  );
  resize(150);
  await both.updateComplete;
  expect(part(both, 'media')).toBeNull();
  resize(300);
  await both.updateComplete;
  expect(
    part(both, 'media')!.querySelector('slot[name="media-replacement"]'),
  ).not.toBeNull();
});
test('CARD-A04-F06: hidden media leaves the accessibility tree and generated media is not rendered', async () => {
  const resize = stubResize();
  const el = await add(
    { 'media-hide-below': '300', 'media-src': 'a.png', 'media-label': 'Shoe' },
    '',
  );
  expect(el.shadowRoot!.querySelector('img')).not.toBeNull();
  resize(100);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('img')).toBeNull();
  expect(part(el, 'media')).toBeNull();
});
test('CARD-A04-F06: thresholds of zero and unknown widths never hide the media', async () => {
  const resize = stubResize();
  const el = await add(
    { 'media-hide-below': '0' },
    '<img slot="media" alt="x">',
  );
  resize(10);
  await el.updateComplete;
  expect(part(el, 'media')).not.toBeNull();
  const unknown = await add(
    { 'media-hide-below': '300' },
    '<img slot="media" alt="x">',
  );
  expect(part(unknown, 'media')).not.toBeNull();
  resize(0);
  await unknown.updateComplete;
  expect(part(unknown, 'media')).not.toBeNull();
});

// ---- F07 ----
test('CARD-A04-F07: lazy media starts no request until the card is near the viewport', async () => {
  const intersect = stubIntersection();
  const el = await add(
    { 'media-src': 'https://cdn.example/a.png', 'lazy-media': '' },
    '',
  );
  const img = q(el, 'img')!;
  expect(img.hasAttribute('src')).toBe(false);
  expect(img.getAttribute('loading')).toBe('lazy');
  expect(FakeIntersectionObserver.all[0]).toBeDefined();
  intersect();
  await el.updateComplete;
  expect(q(el, 'img')!.getAttribute('src')).toBe('https://cdn.example/a.png');
});
test('CARD-A04-F07: a placeholder is shown, and announced as busy, while media is pending', async () => {
  const intersect = stubIntersection();
  const el = await add({ 'media-src': 'a.png', 'lazy-media': '' }, '');
  expect(part(el, 'media-placeholder')!.textContent.trim()).toBe(
    'Loading media',
  );
  expect(part(el, 'media')!.getAttribute('aria-busy')).toBe('true');
  intersect();
  q(el, 'img')!.dispatchEvent(new Event('load'));
  await el.updateComplete;
  expect(part(el, 'media')!.hasAttribute('aria-busy')).toBe(false);
  expect(part(el, 'media')!.getAttribute('data-state')).toBe('loaded');
  expect(
    rule("[part~='media'][data-state='loaded'] [part~='media-placeholder']"),
  ).toContain('display: none');
});
test('CARD-A04-F07: eager media loads immediately and so does lazy media without observer support or in print', async () => {
  stubIntersection();
  const eager = await add({ 'media-src': 'a.png' }, '');
  expect(q(eager, 'img')!.getAttribute('src')).toBe('a.png');
  expect(q(eager, 'img')!.getAttribute('loading')).toBe('eager');
  const lazy = await add({ 'media-src': 'b.png', 'lazy-media': '' }, '');
  expect(q(lazy, 'img')!.hasAttribute('src')).toBe(false);
  window.dispatchEvent(new Event('beforeprint'));
  await lazy.updateComplete;
  expect(q(lazy, 'img')!.getAttribute('src')).toBe('b.png');
  vi.unstubAllGlobals();
  vi.stubGlobal('IntersectionObserver', undefined);
  const plain = await add({ 'media-src': 'c.png', 'lazy-media': '' }, '');
  expect(q(plain, 'img')!.getAttribute('src')).toBe('c.png');
});
test('CARD-A04-F07: media that fails to load is reported and keeps the layout', async () => {
  const el = await add({ 'media-src': 'a.png' }, '');
  const seen: unknown[] = [];
  el.addEventListener('war-media-error', (e) =>
    seen.push((e as CustomEvent).detail),
  );
  q(el, 'img')!.dispatchEvent(new Event('error'));
  await el.updateComplete;
  expect(seen).toEqual([{ src: 'a.png' }]);
  expect(part(el, 'media')!.getAttribute('data-state')).toBe('error');
  expect(part(el, 'media-placeholder')!.textContent.trim()).toBe(
    'Media failed to load',
  );
  const loads: unknown[] = [];
  el.addEventListener('war-media-load', (e) =>
    loads.push((e as CustomEvent).detail),
  );
  el.mediaSrc = 'b.png';
  await el.updateComplete;
  expect(part(el, 'media')!.getAttribute('data-state')).toBe('idle');
  q(el, 'img')!.dispatchEvent(new Event('load'));
  expect(loads).toEqual([{ src: 'b.png' }]);
});
test('CARD-A04-F07: srcset and sizes are attributes and unsafe candidates are dropped', async () => {
  const el = await add(
    {
      'media-src': 'a.png',
      'media-srcset': 'a.png 1x, javascript:alert(1) 2x',
      'media-sizes': '100vw',
      'media-alt': 'Shoe',
    },
    '',
  );
  const img = q(el, 'img')!;
  expect(img.getAttribute('srcset')).toBe('a.png 1x');
  expect(img.getAttribute('sizes')).toBe('100vw');
  expect(img.getAttribute('alt')).toBe('Shoe');
  expect(el.shadowRoot!.innerHTML).not.toContain('javascript:');
});

// ---- F08 ----
test('CARD-A04-F08: generated video is sized and fitted like an image with a poster and controls', async () => {
  const el = await add(
    {
      'media-src': 'a.mp4',
      'media-kind': 'video',
      poster: PIC,
      'media-alt': 'Tutorial',
      'object-fit': 'cover',
    },
    '',
  );
  const video = q(el, 'video')!;
  expect(video.getAttribute('src')).toBe('a.mp4');
  expect(video.getAttribute('poster')).toBe(PIC);
  expect(video.hasAttribute('controls')).toBe(true);
  expect(video.getAttribute('aria-label')).toBe('Tutorial');
  expect(video.getAttribute('part')).toBe('media-item');
  el.setAttribute('media-controls', 'false');
  await el.updateComplete;
  expect(q(el, 'video')!.hasAttribute('controls')).toBe(false);
});
test('CARD-A04-F08: autoplay is always muted and an unsafe poster is dropped', async () => {
  const el = await add(
    {
      'media-src': 'a.mp4',
      'media-kind': 'video',
      autoplay: '',
      poster: 'javascript:alert(1)',
    },
    '',
  );
  const video = q(el, 'video') as HTMLVideoElement;
  expect(video.hasAttribute('autoplay')).toBe(true);
  expect(video.muted).toBe(true);
  expect(video.hasAttribute('poster')).toBe(false);
  expect(video.hasAttribute('playsinline')).toBe(true);
  const sound = await add({ 'media-src': 'b.mp4', 'media-kind': 'video' }, '');
  expect((q(sound, 'video') as HTMLVideoElement).muted).toBe(false);
  sound.muted = true;
  await sound.updateComplete;
  expect((q(sound, 'video') as HTMLVideoElement).muted).toBe(true);
});
test('CARD-A04-F08: autoplay is skipped under reduced motion', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  const el = await add(
    { 'media-src': 'a.mp4', 'media-kind': 'video', autoplay: '' },
    '',
  );
  expect(q(el, 'video')!.hasAttribute('autoplay')).toBe(false);
});
test('CARD-A04-F08: captions are rendered as safe tracks', async () => {
  const el = await add({ 'media-src': 'a.mp4', 'media-kind': 'video' }, '', {
    mediaTracks: [
      {
        src: 'en.vtt',
        kind: 'captions',
        srclang: 'en',
        label: 'English',
        default: true,
      },
      { src: 'javascript:alert(1)', kind: 'captions' },
      { src: 'data:image/png;base64,AA' },
    ],
  });
  const tracks = el.shadowRoot!.querySelectorAll('track');
  expect(tracks).toHaveLength(1);
  expect(tracks[0]!.getAttribute('src')).toBe('en.vtt');
  expect(tracks[0]!.getAttribute('kind')).toBe('captions');
  expect(tracks[0]!.getAttribute('srclang')).toBe('en');
  expect(tracks[0]!.hasAttribute('default')).toBe(true);
});
test('CARD-A04-F08: play-on-hover plays on hover and focus and pauses afterwards', async () => {
  const el = await add({ 'play-on-hover': '' }, '<video slot="media"></video>');
  const video = el.querySelector('video')!;
  const play = vi.fn(() => Promise.resolve());
  const pause = vi.fn();
  Object.assign(video, { play, pause });
  el.dispatchEvent(new Event('pointerenter'));
  expect(play).toHaveBeenCalledTimes(1);
  expect(video.muted).toBe(true);
  el.dispatchEvent(new Event('pointerleave'));
  expect(pause).toHaveBeenCalledTimes(1);
  el.dispatchEvent(new Event('focusin', { bubbles: true }));
  expect(play).toHaveBeenCalledTimes(2);
  el.dispatchEvent(new Event('pointerenter'));
  el.dispatchEvent(new Event('pointerleave'));
  expect(pause).toHaveBeenCalledTimes(1);
  el.dispatchEvent(new Event('focusout', { bubbles: true }));
  expect(pause).toHaveBeenCalledTimes(2);
});
test('CARD-A04-F08: blocked playback is reported and only one managed card plays at a time', async () => {
  const el = await add({ 'play-on-hover': '' }, '<video slot="media"></video>');
  Object.assign(el.querySelector('video')!, {
    play: () => Promise.reject(new Error('NotAllowedError')),
  });
  const blocked: unknown[] = [];
  el.addEventListener('war-autoplay-blocked', (e) =>
    blocked.push((e as CustomEvent).detail),
  );
  el.dispatchEvent(new Event('pointerenter'));
  await Promise.resolve();
  await Promise.resolve();
  expect(blocked).toEqual([{ reason: 'blocked' }]);

  const a = await add({ 'play-on-hover': '' }, '<video slot="media"></video>');
  const b = await add({ 'play-on-hover': '' }, '<video slot="media"></video>');
  const pauseA = vi.fn();
  Object.assign(a.querySelector('video')!, { pause: pauseA });
  a.querySelector('video')!.dispatchEvent(new Event('play'));
  b.querySelector('video')!.dispatchEvent(new Event('play'));
  expect(pauseA).toHaveBeenCalledTimes(1);
});
test('CARD-A04-F08: media-loop and autoplay on slotted video', async () => {
  const el = await add(
    { 'media-src': 'a.mp4', 'media-kind': 'video', 'media-loop': '' },
    '',
  );
  expect(q(el, 'video')!.hasAttribute('loop')).toBe(true);
  const slotted = await add({ autoplay: '' }, '<video slot="media"></video>');
  const video = slotted.querySelector('video')!;
  expect(video.muted).toBe(true);
});

// ---- F09 ----
test('CARD-A04-F09: alignment supports start, centre and end for each region', async () => {
  const el = await add(
    {
      heading: 'T',
      align: 'center',
    },
    '<p>b</p><div slot="footer">f</div><button slot="actions">a</button>',
  );
  const style = part(el, 'base')!.getAttribute('style')!;
  expect(style).toContain('--_ta-header:center');
  expect(style).toContain('--_ta-body:center');
  expect(style).toContain('--_ta-footer:center');
  expect(style).toContain('--_ja-actions:center');
  for (const value of ['start', 'end'] as const) {
    el.align = value;
    await el.updateComplete;
    expect(part(el, 'base')!.getAttribute('style')).toContain(
      `--_ta-body:${value}`,
    );
  }
  el.align = 'justify' as 'start';
  await el.updateComplete;
  expect(part(el, 'base')!.getAttribute('style') ?? '').not.toContain('--_ta-');
});
test('CARD-A04-F09: alignment is logical and follows the writing direction', () => {
  expect(rule("[part~='header'] {")).toContain(
    'text-align: var(--_ta-header, start)',
  );
  expect(rule("[part~='body'] {")).toContain(
    'text-align: var(--_ta-body, start)',
  );
  expect(rule("[part~='footer'] {")).toContain(
    'text-align: var(--_ta-footer, start)',
  );
  expect(css()).toContain('justify-content: var(--_ja-actions, flex-end)');
  expect(css()).not.toMatch(/text-align:\s*(left|right)/);
});
test('CARD-A04-F09: regions can have different alignments and vertical alignment', async () => {
  const el = await add(
    {
      heading: 'T',
      align: 'start',
      'header-align': 'center',
      'content-align': 'end',
      'vertical-align': 'center',
    },
    '<p>b</p>',
  );
  const style = part(el, 'base')!.getAttribute('style')!;
  expect(style).toContain('--_ta-header:center');
  expect(style).toContain('--_ta-body:end');
  expect(style).toContain('--_ta-footer:start');
  expect(part(el, 'body')!.getAttribute('data-valign')).toBe('center');
  expect(part(el, 'body')!.getAttribute('style')).toBe('--_valign:center');
});
test('CARD-A04-F09: alignment does not change DOM, reading or focus order', async () => {
  const markup =
    '<p>b</p><button slot="actions">One</button><button slot="actions">Two</button>';
  const plain = await add({ heading: 'T' }, markup);
  const aligned = await add(
    { heading: 'T', align: 'center', 'actions-align': 'end' },
    markup,
  );
  const order = (el: WarCard): string[] =>
    [...el.shadowRoot!.querySelectorAll('[part]')].map((n) =>
      n.getAttribute('part')!,
    );
  expect(order(aligned)).toEqual(order(plain));
  expect(css()).not.toMatch(/(^|[\s;{])order:/);
  expect(css()).not.toContain('row-reverse');
});
test('CARD-A04-F09: alignment works with a leading visual and a compact single-line card', async () => {
  const el = await add({ heading: 'T', icon: '★', align: 'center' }, '');
  expect(part(el, 'leading')).not.toBeNull();
  expect(part(el, 'base')!.getAttribute('style')).toContain(
    '--_ta-header:center',
  );
  expect(part(el, 'body')).toBeNull();
});

// ---- F10 ----
test('CARD-A04-F10: width limits are applied to the card', async () => {
  const el = await add({ 'min-width': '240', 'max-width': '25rem' });
  expect(el.style.getPropertyValue('--war-card-min-width')).toBe('240px');
  expect(el.style.getPropertyValue('--war-card-max-width')).toBe('25rem');
  expect(rule(':host {')).toContain('min-width: var(--war-card-min-width, 0)');
  expect(rule(':host {')).toContain(
    'max-width: var(--war-card-max-width, none)',
  );
});
test('CARD-A04-F10: height limits are applied to the card and its surface', async () => {
  const el = await add({ 'min-height': '120px', 'max-height': '50%' });
  expect(el.style.getPropertyValue('--war-card-min-height')).toBe('120px');
  expect(el.style.getPropertyValue('--war-card-max-height')).toBe('50%');
  expect(rule(':host {')).toContain(
    'max-height: var(--war-card-max-height, none)',
  );
  expect(rule('article {')).toContain(
    'max-height: var(--war-card-max-height, none)',
  );
  el.removeAttribute('max-height');
  await el.updateComplete;
  expect(el.style.getPropertyValue('--war-card-max-height')).toBe('');
});
test('CARD-A04-F10: limits survive fixed and flexible parents because they are plain min/max rules', async () => {
  expect(cssLength('240')).toBe('240px');
  expect(cssLength('12.5rem')).toBe('12.5rem');
  expect(cssLength('40%')).toBe('40%');
  expect(cssLength('calc(1px + 2px)')).toBeUndefined();
  expect(cssLength('url(x)')).toBeUndefined();
  expect(cssLength('auto')).toBeUndefined();
  const el = await add({ 'max-width': 'calc(1px + 2px)', 'min-width': 'bad' });
  expect(el.style.getPropertyValue('--war-card-max-width')).toBe('');
  expect(el.style.getPropertyValue('--war-card-min-width')).toBe('');
  expect(rule(':host {')).toContain('display: block');
});
test('CARD-A04-F10: an inline value of the author is kept and min wins over a smaller max', async () => {
  const el = new WarCard();
  el.style.setProperty('--war-card-max-width', '10rem');
  document.body.append(el);
  await el.updateComplete;
  expect(el.style.getPropertyValue('--war-card-max-width')).toBe('10rem');
  el.minWidth = '500';
  el.maxWidth = '100';
  await el.updateComplete;
  // CSS resolves min-width over max-width, so the card is 500px wide.
  expect(el.style.getPropertyValue('--war-card-min-width')).toBe('500px');
  expect(el.style.getPropertyValue('--war-card-max-width')).toBe('100px');
});
test('CARD-A04-F10: a height limit keeps the content reachable through a scrolling body', async () => {
  const el = await add({ 'max-height': '200' }, '<p>Long</p>');
  expect(part(el, 'body')!.hasAttribute('data-scroll')).toBe(true);
  expect(part(el, 'body')!.getAttribute('tabindex')).toBe('0');
  expect(rule('.region[data-scroll] {')).toContain('overflow: auto');
  expect(rule('.content {')).toContain('min-height: 0');
});

// ---- F11 ----
test('CARD-A04-F11: start media sits beside the content', async () => {
  const el = await add(
    { 'media-position': 'start' },
    '<img slot="media" alt="x">',
  );
  expect(part(el, 'base')!.getAttribute('data-media')).toBe('start');
  expect(rule("article[data-media='start'],")).toContain('flex-direction: row');
  const kids = [...part(el, 'base')!.children].map(
    (n) => n.getAttribute('part') ?? n.className,
  );
  expect(kids.indexOf('media')).toBeLessThan(kids.indexOf('content'));
});
test('CARD-A04-F11: media width can be fixed or proportional', async () => {
  const el = await add(
    { 'media-position': 'start', 'media-width': '40%' },
    '<img slot="media" alt="x">',
  );
  expect(part(el, 'media')!.getAttribute('style')).toBe('--_media-w:40%');
  el.mediaWidth = '9rem';
  await el.updateComplete;
  expect(part(el, 'media')!.getAttribute('style')).toBe('--_media-w:9rem');
  el.mediaWidth = 'calc(1px)';
  await el.updateComplete;
  expect(part(el, 'media')!.hasAttribute('style')).toBe(false);
  expect(css()).toContain('width: var(--_media-w, 33%)');
});
test('CARD-A04-F11: the layout collapses to vertical on very narrow containers when configured', async () => {
  const resize = stubResize();
  const el = await add(
    { 'media-position': 'start', 'stack-below': '360' },
    '<img slot="media" alt="x">',
  );
  resize(500);
  await el.updateComplete;
  expect(part(el, 'base')!.getAttribute('data-media')).toBe('start');
  resize(300);
  await el.updateComplete;
  expect(part(el, 'base')!.getAttribute('data-media')).toBe('top');
  const end = await add(
    { 'media-position': 'end', 'stack-below': '360' },
    '<img slot="media" alt="x">',
  );
  resize(300);
  await end.updateComplete;
  expect(part(end, 'base')!.getAttribute('data-media')).toBe('bottom');
  const top = await add(
    { 'media-position': 'top', 'stack-below': '360' },
    '<img slot="media" alt="x">',
  );
  resize(300);
  await top.updateComplete;
  expect(part(top, 'base')!.getAttribute('data-media')).toBe('top');
});
test('CARD-A04-F11: a horizontal card without media, and RTL, keep the logical flex direction', async () => {
  const el = await add({ 'media-position': 'start', heading: 'T' });
  expect(part(el, 'media')).toBeNull();
  expect(part(el, 'title')).not.toBeNull();
  expect(css()).not.toContain('row-reverse');
  expect(css()).not.toMatch(/(margin|padding)-(left|right)/);
});
test('CARD-A04-F11: reading order is media then content, or the DOM order for end media', async () => {
  const el = await add(
    { 'media-position': 'end' },
    '<img slot="media" alt="x">',
  );
  const kids = [...part(el, 'base')!.children].map(
    (n) => n.getAttribute('part') ?? n.className,
  );
  expect(kids.indexOf('media')).toBeGreaterThan(kids.indexOf('content'));
});

// ---- F12 ----
test('CARD-A04-F12: a body above max-body-height becomes a scrollable region', async () => {
  const el = await add(
    { 'max-body-height': '8rem', heading: 'Thread' },
    '<p>Long</p>',
  );
  const body = part(el, 'body')!;
  expect(body.hasAttribute('data-scroll')).toBe(true);
  expect(body.getAttribute('style')).toBe('--_max-body:8rem');
  expect(rule('.region[data-scroll] {')).toContain(
    'max-height: var(--_max-body, none)',
  );
  expect(rule('.region[data-scroll] {')).toContain('overflow: auto');
  el.bodyScroll = true;
  el.maxBodyHeight = '';
  await el.updateComplete;
  expect(part(el, 'body')!.hasAttribute('data-scroll')).toBe(true);
  el.bodyScroll = false;
  await el.updateComplete;
  expect(part(el, 'body')!.hasAttribute('data-scroll')).toBe(false);
});
test('CARD-A04-F12: header and footer stay outside the scroll region', async () => {
  const el = await add(
    { heading: 'T', 'max-body-height': '6rem' },
    '<p>Body</p><div slot="footer">Foot</div><button slot="actions">Go</button>',
  );
  const scroller = q(el, '[data-scroll]')!;
  expect(scroller.getAttribute('part')).toBe('body');
  expect(scroller.contains(part(el, 'header'))).toBe(false);
  expect(scroller.contains(part(el, 'footer'))).toBe(false);
  expect(scroller.contains(part(el, 'actions'))).toBe(false);
  expect(el.shadowRoot!.querySelectorAll('[data-scroll]')).toHaveLength(1);
});
test('CARD-A04-F12: scroll position resets with resetBodyScroll() and when body text changes', async () => {
  const el = await add({ 'max-body-height': '2rem', body: 'one' }, '');
  const scroller = q(el, '[data-scroll]')!;
  scroller.scrollTop = 40;
  el.resetBodyScroll();
  expect(scroller.scrollTop).toBe(0);
  scroller.scrollTop = 25;
  el.body = 'two';
  await el.updateComplete;
  expect(q(el, '[data-scroll]')!.scrollTop).toBe(0);
});
test('CARD-A04-F12: a scrollable body is keyboard reachable and named', async () => {
  const el = await add(
    { 'max-body-height': '2rem', heading: 'Thread' },
    '<p>Long</p>',
  );
  const body = part(el, 'body')!;
  expect(body.getAttribute('tabindex')).toBe('0');
  expect(body.getAttribute('role')).toBe('region');
  expect(body.getAttribute('aria-labelledby')).toBe(part(el, 'title')!.id);
  const unnamed = await add({ 'max-body-height': '2rem' }, '<p>Long</p>');
  expect(part(unnamed, 'body')!.getAttribute('aria-label')).toBe(
    'Scrollable content',
  );
  const labelled = await add(
    { 'max-body-height': '2rem', label: 'Chat' },
    '<p>Long</p>',
  );
  expect(part(labelled, 'body')!.getAttribute('aria-label')).toBe('Chat');
});
test('CARD-A04-F12: a body that fits is not a tab stop, and tiny or invalid heights are tolerated', async () => {
  const el = await add({ 'max-body-height': '0.5px' }, '<p>x</p>');
  expect(part(el, 'body')!.getAttribute('style')).toBe('--_max-body:0.5px');
  const bad = await add({ 'max-body-height': 'calc(1px)' }, '<p>x</p>');
  expect(part(bad, 'body')!.hasAttribute('data-scroll')).toBe(false);
  expect(part(bad, 'body')!.hasAttribute('tabindex')).toBe(false);
  // Measurable layout that fits: no tab stop.
  const fit = await add({ 'max-body-height': '20rem' }, '<p>x</p>');
  const scroller = q(fit, '[data-scroll]')!;
  Object.defineProperty(scroller, 'clientHeight', { value: 100 });
  Object.defineProperty(scroller, 'scrollHeight', { value: 100 });
  fit.requestUpdate();
  await settle(fit);
  await settle(fit);
  expect(part(fit, 'body')!.hasAttribute('tabindex')).toBe(false);
});
test('CARD-A04-F12: scrolling combines with a collapsible body', async () => {
  const el = await add(
    { collapsible: '', heading: 'T', 'max-body-height': '4rem' },
    '<p>x</p>',
  );
  expect(part(el, 'body')!.hasAttribute('hidden')).toBe(true);
  expect(part(el, 'body')!.hasAttribute('data-scroll')).toBe(true);
  el.expanded = true;
  await el.updateComplete;
  expect(part(el, 'body')!.hasAttribute('hidden')).toBe(false);
});

const F07_PREFIXES = [' ', '﻿', '　', ' '];
const F07_PAYLOADS = [
  'javascript:alert(1)',
  'vbscript:x',
  'data:text/html,<script>alert(1)</script>',
];

test('CARD-A04-F07: safeMediaUrl rejects NBSP, BOM, U+3000 and U+2028 prefixed schemes', () => {
  for (const prefix of F07_PREFIXES)
    for (const payload of F07_PAYLOADS) {
      expect(safeMediaUrl(prefix + payload), prefix + payload).toBeUndefined();
      expect(
        safeMediaUrl(`${prefix}${payload}${prefix}`),
        payload,
      ).toBeUndefined();
    }
  expect(safeMediaUrl(' a.png　')).toBe('a.png');
  expect(safeMediaUrl('java script:alert(1)')).toBeUndefined();
});

test('CARD-A04-F07: srcset candidates reject unicode-whitespace prefixed schemes', () => {
  for (const prefix of F07_PREFIXES)
    expect(
      safeSrcset(`${prefix}javascript:alert(1) 1x`),
      JSON.stringify(prefix),
    ).toBeUndefined();
  expect(safeSrcset('a.png 1x, javascript:alert(1) 2x')).toBe('a.png 1x');
});

test('CARD-A04-F07: media src, poster, avatar, track src and srcset never render prefixed unsafe URLs', async () => {
  for (const prefix of F07_PREFIXES) {
    const bad = `${prefix}javascript:alert(1)`;
    const image = await add(
      { 'media-src': bad, 'media-srcset': `${bad} 1x`, avatar: bad },
      '',
    );
    for (const el of image.shadowRoot!.querySelectorAll('[src], [srcset]'))
      expect(el.outerHTML).not.toMatch(/javascript/i);
    const video = await add(
      { 'media-src': 'a.mp4', 'media-kind': 'video', poster: bad },
      '',
      { mediaTracks: [{ src: bad, kind: 'captions', srclang: 'en' }] } as never,
    );
    expect(video.shadowRoot!.innerHTML).not.toMatch(/javascript/i);
    expect(q(video, 'video')!.hasAttribute('poster')).toBe(false);
    expect(video.shadowRoot!.querySelectorAll('track')).toHaveLength(0);
    document.body.innerHTML = '';
  }
});

test('CARD-A04-F07: a slotted muted video stays muted', async () => {
  const el = await add({}, '<video slot="media" muted src="a.mp4"></video>');
  const slotted = el.querySelector('video')!;
  slotted.muted = true;
  el.muted = false;
  el.requestUpdate();
  await settle(el);
  expect(slotted.muted).toBe(true);
  el.autoplay = true;
  await settle(el);
  expect(slotted.muted).toBe(true);
});
