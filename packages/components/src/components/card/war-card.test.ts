import type { CSSResult } from 'lit';
import { afterEach, expect, test } from 'vitest';
import { WarCard } from './war-card.js';

afterEach(() => {
  document.body.innerHTML = '';
});

async function add(
  attrs: Record<string, string> = {},
  inner = '',
): Promise<WarCard> {
  const el = new WarCard();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.innerHTML = inner;
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const part = (el: WarCard, name: string): HTMLElement | null =>
  el.shadowRoot!.querySelector(`[part~="${name}"]`);
const cssText = (): string =>
  (WarCard.styles as CSSResult[]).map((style) => style.cssText).join('\n');
const settle = async (el: WarCard): Promise<void> => {
  await Promise.resolve();
  await el.updateComplete;
};
async function change(el: WarCard, fn: () => void): Promise<void> {
  fn();
  await new Promise((resolve) => setTimeout(resolve));
  await el.updateComplete;
}

// F01
test('CARD-A01-F01: header, body and footer render in that vertical order', async () => {
  const el = await add(
    {},
    '<b slot="footer">f</b><p slot="body">b</p><h2 slot="header">h</h2>',
  );
  const names = [...el.shadowRoot!.querySelectorAll('.content > [part]')].map(
    (node) => node.getAttribute('part'),
  );
  expect(names).toEqual(['header', 'body', 'footer']);
});

test('CARD-A01-F01: any region can be omitted without leaving an empty region', async () => {
  const el = await add({}, '<b slot="footer">f</b>');
  expect(part(el, 'header')).toBeNull();
  expect(part(el, 'body')).toBeNull();
  expect(part(el, 'actions')).toBeNull();
  expect(part(el, 'footer')).not.toBeNull();
});

test('CARD-A01-F01: slot content takes precedence over property content', async () => {
  const el = await add(
    { body: 'prop body', footer: 'prop footer' },
    '<p slot="body">slot body</p><b slot="footer">slot footer</b>',
  );
  expect(part(el, 'body')!.textContent).not.toContain('prop body');
  expect(part(el, 'footer')!.textContent).not.toContain('prop footer');
  const props = await add({ body: 'prop body', footer: 'prop footer' });
  expect(part(props, 'body')!.textContent).toContain('prop body');
  expect(part(props, 'footer')!.textContent).toContain('prop footer');
});

test('CARD-A01-F01: the card is an article labelled by its title and regions are grouped', async () => {
  const el = await add({ heading: 'Shoe' }, '<p>x</p>');
  const base = part(el, 'base')!;
  expect(base.tagName).toBe('ARTICLE');
  const titleId = part(el, 'title')!.id;
  expect(base.getAttribute('aria-labelledby')).toBe(titleId);
  expect(base.getAttribute('aria-describedby')).toBe(part(el, 'body')!.id);
});

// F02
test('CARD-A01-F02: media can be positioned top, start, end or bottom', async () => {
  const el = await add({}, '<img slot="media" alt="" /><p>x</p>');
  const order = (): string[] =>
    [...part(el, 'base')!.children].map((node) =>
      node.classList.contains('content') ? 'content' : 'media',
    );
  expect(order()).toEqual(['media', 'content']);
  for (const [position, expected] of [
    ['top', ['media', 'content']],
    ['start', ['media', 'content']],
    ['end', ['content', 'media']],
    ['bottom', ['content', 'media']],
  ] as const) {
    el.mediaPosition = position;
    await el.updateComplete;
    expect(part(el, 'base')!.dataset.media).toBe(position);
    expect(order()).toEqual(expected);
  }
  el.mediaPosition = 'sideways' as 'top';
  await el.updateComplete;
  expect(part(el, 'base')!.dataset.media).toBe('top');
});

test('CARD-A01-F02: missing media renders no media region', async () => {
  const el = await add({ heading: 'T' }, '<p>x</p>');
  expect(part(el, 'media')).toBeNull();
  el.append(Object.assign(document.createElement('img'), { slot: 'media' }));
  await change(el, () => undefined);
  expect(part(el, 'media')).not.toBeNull();
  el.querySelector('img')!.remove();
  await change(el, () => undefined);
  expect(part(el, 'media')).toBeNull();
});

test('CARD-A01-F02: media uses a configured aspect ratio and ignores invalid ones', async () => {
  const el = await add(
    { 'media-ratio': '16/9' },
    '<img slot="media" alt="" />',
  );
  expect(part(el, 'media')!.getAttribute('style')).toContain('16 / 9');
  el.mediaRatio = 'wide';
  await el.updateComplete;
  expect(part(el, 'media')!.hasAttribute('style')).toBe(false);
});

test('CARD-A01-F02: decorative media is hidden and informative media is named', async () => {
  const el = await add(
    { 'media-decorative': '' },
    '<img slot="media" alt="" />',
  );
  expect(part(el, 'media')!.getAttribute('aria-hidden')).toBe('true');
  const named = await add(
    { 'media-label': 'Product photo' },
    '<img slot="media" />',
  );
  expect(part(named, 'media')!.getAttribute('aria-hidden')).toBeNull();
  expect(part(named, 'media')!.getAttribute('aria-label')).toBe(
    'Product photo',
  );
});

// F03
test('CARD-A01-F03: title is rendered with stronger emphasis than subtitle', async () => {
  const el = await add({ heading: 'Settings', subtitle: 'Account' });
  const title = part(el, 'title')!;
  expect(title.textContent).toContain('Settings');
  expect(title.getAttribute('role')).toBe('heading');
  expect(title.getAttribute('aria-level')).toBe('3');
  expect(part(el, 'subtitle')!.textContent).toContain('Account');
  expect(cssText()).toContain('font-weight');
});

test('CARD-A01-F03: either property can be omitted and the heading level is configurable', async () => {
  const onlySubtitle = await add({ subtitle: 'Only sub' });
  expect(part(onlySubtitle, 'title')).toBeNull();
  expect(part(onlySubtitle, 'subtitle')).not.toBeNull();
  const onlyTitle = await add({ heading: 'Only', 'heading-level': '2' });
  expect(part(onlyTitle, 'subtitle')).toBeNull();
  expect(part(onlyTitle, 'title')!.getAttribute('aria-level')).toBe('2');
  onlyTitle.headingLevel = 9;
  await onlyTitle.updateComplete;
  expect(part(onlyTitle, 'title')!.getAttribute('aria-level')).toBe('6');
});

test('CARD-A01-F03: properties are ignored when a custom header slot is supplied', async () => {
  const el = await add(
    { heading: 'Ignored', subtitle: 'Ignored too', meta: 'm' },
    '<h2 slot="header">Custom</h2>',
  );
  expect(part(el, 'title')).toBeNull();
  expect(part(el, 'subtitle')).toBeNull();
  expect(part(el, 'meta')).toBeNull();
  expect(
    part(el, 'header')!.querySelector('slot[name="header"]'),
  ).not.toBeNull();
});

test('CARD-A01-F03: title is the accessible name unless label is set and entities stay text', async () => {
  const el = await add({ heading: 'Fish &amp; <b>chips</b>' });
  expect(part(el, 'title')!.textContent).toContain('Fish &amp; <b>chips</b>');
  expect(part(el, 'title')!.querySelector('b')).toBeNull();
  el.label = 'Menu card';
  await el.updateComplete;
  const base = part(el, 'base')!;
  expect(base.getAttribute('aria-label')).toBe('Menu card');
  expect(base.hasAttribute('aria-labelledby')).toBe(false);
});

// F04
test('CARD-A01-F04: meta is visually distinct from the body text', async () => {
  const el = await add({ heading: 'T', meta: '3 Dec - 5 min' });
  expect(part(el, 'meta')!.textContent).toContain('3 Dec');
  expect(cssText()).toContain('--war-color-on-surface-subtle');
});

test('CARD-A01-F04: meta can be placed in the header or the footer', async () => {
  const el = await add({ heading: 'T', meta: 'M' });
  expect(part(el, 'header')!.querySelector('[part~="meta"]')).not.toBeNull();
  expect(part(el, 'footer')).toBeNull();
  el.metaPosition = 'footer';
  await el.updateComplete;
  expect(part(el, 'header')!.querySelector('[part~="meta"]')).toBeNull();
  expect(part(el, 'footer')!.querySelector('[part~="meta"]')).not.toBeNull();
});

test('CARD-A01-F04: empty meta does not affect layout', async () => {
  const el = await add({ heading: 'T', meta: '' }, '<p>x</p>');
  expect(part(el, 'meta')).toBeNull();
  expect(part(el, 'footer')).toBeNull();
  el.metaPosition = 'footer';
  await el.updateComplete;
  expect(part(el, 'footer')).toBeNull();
});

test('CARD-A01-F04: meta follows the main content in reading order', async () => {
  const el = await add(
    { heading: 'T', meta: 'M', 'meta-position': 'footer' },
    '<p>x</p>',
  );
  const parts = [...el.shadowRoot!.querySelectorAll('.content > [part]')].map(
    (node) => node.getAttribute('part'),
  );
  expect(parts).toEqual(['header', 'body', 'footer']);
});

// F05
test('CARD-A01-F05: actions are grouped in their own region after the body', async () => {
  const el = await add({}, '<p>x</p><button slot="actions">Buy</button>');
  const names = [...el.shadowRoot!.querySelectorAll('.content > [part]')].map(
    (node) => node.getAttribute('part'),
  );
  expect(names).toEqual(['body', 'actions']);
  expect(el.shadowRoot!.querySelector('slot[name="actions"]')).not.toBeNull();
});

test('CARD-A01-F05: multiple actions wrap and stay operable on narrow cards', async () => {
  const el = await add(
    {},
    '<button slot="actions">A</button><button slot="actions">B</button>',
  );
  const css = cssText();
  expect(css).toContain('flex-wrap: wrap');
  const slot = el.shadowRoot!.querySelector<HTMLSlotElement>(
    'slot[name="actions"]',
  )!;
  expect(slot.assignedElements().length).toBe(2);
});

test('CARD-A01-F05: zero actions render no actions region and actions come last in tab order', async () => {
  const el = await add({}, '<a slot="footer" href="#a">f</a><p>x</p>');
  expect(part(el, 'actions')).toBeNull();
  el.append(
    Object.assign(document.createElement('button'), { slot: 'actions' }),
  );
  await change(el, () => undefined);
  const last = [...el.shadowRoot!.querySelectorAll('.content > [part]')].pop()!;
  expect(last.getAttribute('part')).toBe('actions');
});

// F06
test('CARD-A01-F06: overlay is positioned relative to the media', async () => {
  const el = await add({ badge: 'Sale' }, '<img slot="media" alt="" />');
  expect(part(el, 'media')!.querySelector('[part~="overlay"]')).not.toBeNull();
  expect(part(el, 'overlay')!.textContent).toContain('Sale');
  expect(
    part(el, 'overlay')!.querySelector('.top-end .badge-text'),
  ).not.toBeNull();
  el.overlayPosition = 'bottom-start';
  await el.updateComplete;
  expect(
    part(el, 'overlay')!.querySelector('.bottom-start .badge-text'),
  ).not.toBeNull();
});

test('CARD-A01-F06: overlay is absolutely positioned and does not affect flow size', async () => {
  const el = await add({ badge: 'Sale' });
  const css = cssText();
  expect(css).toMatch(/\[part~='overlay'\][^}]*position: absolute/);
  expect(part(el, 'base')!.contains(part(el, 'overlay'))).toBe(true);
  expect(part(el, 'media')).toBeNull();
});

test('CARD-A01-F06: several overlays can sit in different corners', async () => {
  const el = await add(
    {},
    '<img slot="media" alt="" /><i slot="overlay-top-start">a</i><i slot="overlay-bottom-end">b</i><i slot="badge">c</i>',
  );
  for (const corner of ['top-start', 'top-end', 'bottom-start', 'bottom-end'])
    expect(part(el, 'overlay')!.querySelector(`.${corner}`)).not.toBeNull();
  expect(
    el
      .shadowRoot!.querySelector<HTMLSlotElement>(
        'slot[name="overlay-top-start"]',
      )!
      .assignedElements().length,
  ).toBe(1);
});

test('CARD-A01-F06: informative overlays are named and decorative overlays are hidden', async () => {
  const el = await add({ badge: 'Sale', 'badge-label': 'On sale' });
  expect(
    part(el, 'overlay')!
      .querySelector('[role="group"]')!
      .getAttribute('aria-label'),
  ).toBe('On sale');
  expect(part(el, 'overlay')!.hasAttribute('aria-hidden')).toBe(false);
  el.overlayDecorative = true;
  await el.updateComplete;
  expect(part(el, 'overlay')!.getAttribute('aria-hidden')).toBe('true');
});

// F07
test('CARD-A01-F07: dividers appear only between consecutive present regions', async () => {
  const el = await add(
    { divided: '', heading: 'T' },
    '<p>b</p><button slot="actions">a</button>',
  );
  const marked = [...el.shadowRoot!.querySelectorAll('[data-divider]')].map(
    (n) => n.getAttribute('part'),
  );
  expect(marked).toEqual(['body', 'actions']);
  expect(part(el, 'header')!.hasAttribute('data-divider')).toBe(false);
  const single = await add({ divided: '' }, '<p>b</p>');
  expect(single.shadowRoot!.querySelector('[data-divider]')).toBeNull();
});

test('CARD-A01-F07: divider style is controlled by design tokens', () => {
  const css = cssText();
  expect(css).toContain('--war-card-divider-width');
  expect(css).toContain('--war-card-divider-color');
  expect(css).toContain('forced-colors');
});

test('CARD-A01-F07: dividers are off by default and can be turned off per card', async () => {
  const el = await add({ heading: 'T' }, '<p>b</p>');
  expect(el.shadowRoot!.querySelector('[data-divider]')).toBeNull();
  el.divided = true;
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('[data-divider]')).not.toBeNull();
  el.setAttribute('show-divider', 'false');
  await el.updateComplete;
  expect(el.showDivider).toBe(false);
  expect(el.shadowRoot!.querySelector('[data-divider]')).toBeNull();
});

test('CARD-A01-F07: dividers are decorative borders with no semantic element', async () => {
  const el = await add({ divided: '', heading: 'T' }, '<p>b</p>');
  expect(el.shadowRoot!.querySelector('hr,[role="separator"]')).toBeNull();
});

// F08
test('CARD-A01-F08: default slot content is rendered in the body when no body slot is provided', async () => {
  const el = await add({}, 'Just a paragraph');
  const body = part(el, 'body')!;
  expect(body.querySelector('slot:not([name])')).not.toBeNull();
});

test('CARD-A01-F08: structured body slot takes precedence over the default slot', async () => {
  const el = await add({}, 'loose text<p slot="body">structured</p>');
  const body = part(el, 'body')!;
  expect(body.querySelector('slot[name="body"]')).not.toBeNull();
  expect(body.querySelector('slot:not([name])')).toBeNull();
});

test('CARD-A01-F08: empty or whitespace-only default slot produces no extra space', async () => {
  const el = await add({}, '   \n  ');
  expect(part(el, 'body')).toBeNull();
  const none = await add();
  expect(part(none, 'body')).toBeNull();
});

test('CARD-A01-F08: default content is part of the accessible description', async () => {
  const el = await add({}, '<p>Details</p>');
  const id = part(el, 'base')!.getAttribute('aria-describedby');
  expect(id).toBe(part(el, 'body')!.id);
});

// F09
test('CARD-A01-F09: collapsible cards show a toggle control and plain cards do not', async () => {
  const plain = await add({ heading: 'Q' }, '<p>a</p>');
  expect(part(plain, 'toggle')).toBeNull();
  const el = await add({ heading: 'Q', collapsible: '' }, '<p>a</p>');
  const toggle = part(el, 'toggle')!;
  expect(toggle.tagName).toBe('BUTTON');
  expect(toggle.getAttribute('aria-controls')).toBe(part(el, 'body')!.id);
});

test('CARD-A01-F09: expanded controls the open state and header and footer stay visible', async () => {
  const el = await add(
    { heading: 'Q', collapsible: '' },
    '<p>a</p><b slot="footer">f</b>',
  );
  expect(part(el, 'body')!.hidden).toBe(true);
  expect(part(el, 'toggle')!.getAttribute('aria-expanded')).toBe('false');
  expect(part(el, 'footer')!.hidden).toBe(false);
  el.expanded = true;
  await el.updateComplete;
  expect(part(el, 'body')!.hidden).toBe(false);
  expect(part(el, 'toggle')!.getAttribute('aria-expanded')).toBe('true');
  expect(part(el, 'header')).not.toBeNull();
});

test('CARD-A01-F09: user toggling fires war-expand-change with the new state', async () => {
  const el = await add({ heading: 'Q', collapsible: '' }, '<p>a</p>');
  const seen: boolean[] = [];
  el.addEventListener('war-expand-change', (event) =>
    seen.push((event as CustomEvent<{ expanded: boolean }>).detail.expanded),
  );
  part(el, 'toggle')!.click();
  await el.updateComplete;
  part(el, 'toggle')!.click();
  await el.updateComplete;
  expect(seen).toEqual([true, false]);
  el.expanded = true;
  await el.updateComplete;
  expect(seen).toEqual([true, false]);
});

test('CARD-A01-F09: the control is a named keyboard operable button and absent without body', async () => {
  const el = await add({ heading: 'Q', collapsible: '' }, '<p>a</p>');
  expect(part(el, 'toggle')!.getAttribute('aria-label')).toBe('Toggle Q');
  expect(part(el, 'toggle')!.getAttribute('type')).toBe('button');
  const empty = await add({ heading: 'Q', collapsible: '' });
  expect(part(empty, 'toggle')).toBeNull();
});

// F10
test('CARD-A01-F10: loading shows skeleton placeholders for media, title and body', async () => {
  const el = await add(
    { loading: '', 'media-ratio': '4/3', 'skeleton-lines': '4' },
    '<img slot="media" alt="" /><p>real</p>',
  );
  expect(part(el, 'media')!.querySelector('.bar.block')).not.toBeNull();
  const body = part(el, 'body')!;
  expect(body.querySelectorAll('.bar').length).toBe(4);
  expect(body.querySelector('slot')).toBeNull();
});

test('CARD-A01-F10: skeleton keeps the media ratio and supports a custom skeleton slot', async () => {
  const el = await add(
    { loading: '', 'media-ratio': '4/3' },
    '<img slot="media" alt="" />',
  );
  expect(part(el, 'media')!.getAttribute('style')).toContain('4 / 3');
  const custom = await add({ loading: '' }, '<div slot="skeleton">wait</div>');
  expect(
    custom.shadowRoot!.querySelector('slot[name="skeleton"]'),
  ).not.toBeNull();
});

test('CARD-A01-F10: switching from loading to content restores the real regions', async () => {
  const el = await add({ loading: '' }, '<p>real</p>');
  expect(part(el, 'body')!.querySelector('slot')).toBeNull();
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'body')!.querySelector('slot')).not.toBeNull();
  expect(el.shadowRoot!.querySelector('.bar')).toBeNull();
});

test('CARD-A01-F10: loading is announced and the skeleton is hidden from assistive technology', async () => {
  const el = await add({ loading: '' }, '<p>real</p>');
  expect(part(el, 'base')!.getAttribute('aria-busy')).toBe('true');
  expect(part(el, 'skeleton')!.getAttribute('aria-hidden')).toBe('true');
  expect(el.shadowRoot!.querySelector('.sr-only')!.textContent).toBe('Loading');
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'base')!.getAttribute('aria-busy')).toBe('false');
  expect(el.shadowRoot!.querySelector('.sr-only')!.textContent).toBe('');
});

test('CARD-A01-F10: loading without a media region renders no media skeleton', async () => {
  const el = await add({ loading: '' }, '<p>real</p>');
  expect(part(el, 'media')).toBeNull();
});

// F11
test('CARD-A01-F11: nested cards compute their own layout inside the parent body', async () => {
  const outer = await add(
    { heading: 'Outer' },
    '<war-card heading="Inner"><p>in</p></war-card>',
  );
  const inner = outer.querySelector<WarCard>('war-card')!;
  await settle(inner);
  expect(part(inner, 'title')!.textContent).toContain('Inner');
  expect(part(outer, 'body')!.querySelector('slot')).not.toBeNull();
  expect(part(inner, 'base')).not.toBe(part(outer, 'base'));
});

test('CARD-A01-F11: nested cards are marked and surface tokens can be inherited or overridden', async () => {
  const outer = await add({}, '<war-card><p>in</p></war-card>');
  const inner = outer.querySelector<WarCard>('war-card')!;
  await settle(inner);
  expect(part(inner, 'base')!.hasAttribute('data-nested')).toBe(true);
  expect(part(outer, 'base')!.hasAttribute('data-nested')).toBe(false);
  const css = cssText();
  expect(css).toContain('--war-card-nested-background');
  expect(css).toContain('var(--war-card-background');
});

test('CARD-A01-F11: deeply nested cards render without looping and keep the heading level', async () => {
  const outer = await add(
    { heading: 'A' },
    '<war-card heading="B" heading-level="4"><war-card heading="C" heading-level="5"><p>x</p></war-card></war-card>',
  );
  const levels = [...outer.querySelectorAll<WarCard>('war-card')];
  for (const card of levels) await settle(card);
  expect(
    levels.map((card) => part(card, 'title')!.getAttribute('aria-level')),
  ).toEqual(['4', '5']);
  expect(part(levels[1]!, 'base')!.tagName).toBe('ARTICLE');
});

// F12
test('CARD-A01-F12: empty state is visible only when the card has no meaningful content', async () => {
  const el = await add({
    heading: 'Recent activity',
    empty: 'No activity yet',
  });
  expect(part(el, 'empty')!.textContent).toContain('No activity yet');
  const filled = await add({ empty: 'No activity yet' }, '<p>row</p>');
  expect(part(filled, 'empty')).toBeNull();
  const none = await add();
  expect(part(none, 'empty')).toBeNull();
});

test('CARD-A01-F12: empty state is customisable via slot or property', async () => {
  const el = await add({}, '<p slot="empty">Nothing here</p>');
  expect(part(el, 'empty')!.querySelector('slot[name="empty"]')).not.toBeNull();
  const prop = await add({ empty: 'Prop text' });
  expect(part(prop, 'empty')!.textContent).toContain('Prop text');
  prop.emptyAlign = 'stretch';
  await prop.updateComplete;
  expect(prop.getAttribute('empty-align')).toBe('stretch');
});

test('CARD-A01-F12: empty state does not appear while loading', async () => {
  const el = await add({ empty: 'None', loading: '' });
  expect(part(el, 'empty')).toBeNull();
  el.loading = false;
  await el.updateComplete;
  expect(part(el, 'empty')).not.toBeNull();
});

test('CARD-A01-F12: empty state appears and disappears in a live region without moving focus', async () => {
  const el = await add({ empty: 'None' }, '<button slot="actions">Go</button>');
  const button = el.querySelector('button')!;
  button.focus();
  expect(part(el, 'empty')).toBeNull();
  button.remove();
  await change(el, () => undefined);
  expect(part(el, 'empty')!.closest('[role="status"]')).not.toBeNull();
  el.append(document.createElement('p'));
  el.lastElementChild!.textContent = 'row';
  await change(el, () => undefined);
  expect(part(el, 'empty')).toBeNull();
});
