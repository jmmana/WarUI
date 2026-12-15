import type { CSSResult } from 'lit';
import { afterEach, expect, test, vi } from 'vitest';
import { WarCard } from './war-card.js';
import { WarCardGroup } from './war-card-group.js';
import { dragging } from './card-group.js';
import { firstStrong, isolate } from './card-i18n.js';
// Spanish is an explicit import: the card texts in `es`.
import './locales/es.js';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.documentElement.removeAttribute('dir');
  document.documentElement.removeAttribute('lang');
  document.body.innerHTML = '';
  dragging.card = undefined;
  dragging.origin = undefined;
});

async function add(
  attrs: Record<string, string> = {},
  parent: HTMLElement = document.body,
): Promise<WarCard> {
  const el = new WarCard();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.innerHTML = '<p>Body text</p>';
  parent.append(el);
  await el.updateComplete;
  return el;
}
async function row(
  count: number,
  attrs: Record<string, string> = {},
): Promise<WarCard[]> {
  const host = document.createElement('div');
  document.body.append(host);
  const cards: WarCard[] = [];
  for (let i = 0; i < count; i++)
    cards.push(await add({ heading: `Card ${i}`, ...attrs }, host));
  return cards;
}
const wait = (ms = 5): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));
const settle = async (...els: Array<WarCard | WarCardGroup>): Promise<void> => {
  await wait();
  for (const el of els) await el.updateComplete;
  for (const el of els) await el.updateComplete;
};
const part = (el: Element, name: string): HTMLElement | null =>
  el.shadowRoot!.querySelector(`[part~="${name}"]`);
const css = (): string =>
  [...(WarCard.styles as CSSResult[]), ...(WarCardGroup.styles as CSSResult[])]
    .map((style) => style.cssText)
    .join('\n');
const key = (el: Element, k: string, init: KeyboardEventInit = {}): void => {
  el.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true,
      composed: true,
      ...init,
    }),
  );
};
const live = (el: WarCard | WarCardGroup): string =>
  (el.shadowRoot!.querySelector('.sr-only')!.textContent ?? '')
    .replace(/​/g, '')
    .trim();
/** The es catalog loads through a dynamic import: wait until a card renders it. */
const spanishReady = async (): Promise<void> => {
  const probe = await add({ lang: 'es', collapsible: '', heading: 'Probe' });
  await vi.waitFor(() =>
    expect(part(probe, 'toggle')!.getAttribute('aria-label')).toContain(
      'Alternar',
    ),
  );
};
const rect = (el: Element): void => {
  (el as HTMLElement).getBoundingClientRect = () =>
    ({
      left: 0,
      top: 0,
      right: 100,
      bottom: 100,
      width: 100,
      height: 100,
    }) as DOMRect;
};
const drag = (el: Element, type: string, init: MouseEventInit = {}): void => {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    composed: true,
    ...init,
  });
  Object.defineProperty(event, 'dataTransfer', {
    value: { setData() {}, effectAllowed: '', dropEffect: '' },
  });
  el.dispatchEvent(event);
};
const NF = (locale: string) => new Intl.NumberFormat(locale);

// F01
test('CARD-A09-F01: dir="rtl" mirrors the arrow keys of the roving focus', async () => {
  const [a, b, c] = await row(3, {
    interactive: '',
    'roving-tabindex': '',
    dir: 'rtl',
  });
  a!.focus();
  key(a!, 'ArrowLeft');
  expect(document.activeElement).toBe(b);
  key(b!, 'ArrowLeft');
  expect(document.activeElement).toBe(c);
  key(c!, 'ArrowRight');
  expect(document.activeElement).toBe(b);
});
test('CARD-A09-F01: LTR keeps ArrowRight as next and a lang with an RTL script implies RTL', async () => {
  const [a, b] = await row(2, { interactive: '', 'roving-tabindex': '' });
  a!.focus();
  key(a!, 'ArrowRight');
  expect(document.activeElement).toBe(b);
  const [x, y] = await row(2, {
    interactive: '',
    'roving-tabindex': '',
    lang: 'ar',
  });
  x!.focus();
  key(x!, 'ArrowLeft');
  expect(document.activeElement).toBe(y);
});
test('CARD-A09-F01: Alt+Arrow reorder follows the visual direction in RTL', async () => {
  const [a, b, c] = await row(3, { reorderable: '', dir: 'rtl' });
  key(a!, 'ArrowLeft', { altKey: true });
  expect([...a!.parentElement!.children]).toEqual([b, a, c]);
  key(a!, 'ArrowRight', { altKey: true });
  expect([...a!.parentElement!.children]).toEqual([a, b, c]);
});
test('CARD-A09-F01: the drop edge of a horizontal row mirrors in RTL', async () => {
  const [a, b] = await row(2, {
    reorderable: '',
    orientation: 'horizontal',
    dir: 'rtl',
  });
  rect(b!);
  drag(a!, 'dragstart');
  drag(b!, 'dragover', { clientX: 90 });
  await b!.updateComplete;
  expect(part(b!, 'drop-indicator')!.getAttribute('data-edge')).toBe('before');
  drag(b!, 'dragover', { clientX: 10 });
  await b!.updateComplete;
  expect(part(b!, 'drop-indicator')!.getAttribute('data-edge')).toBe('after');
  drag(a!, 'dragend');
});
test('CARD-A09-F01: Alt+Shift+Arrow between groups mirrors in RTL', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const groups = ['todo', 'done'].map((id) => {
    const group = new WarCardGroup();
    group.setAttribute('drag-group', 'board');
    group.setAttribute('label', id);
    group.setAttribute('dir', 'rtl');
    host.append(group);
    return group;
  });
  const card = new WarCard();
  card.setAttribute('heading', 'A');
  groups[0]!.append(card);
  await settle(...groups, card);
  card.focus();
  key(card, 'ArrowRight', { altKey: true, shiftKey: true });
  await settle(...groups, card);
  expect(card.parentElement).toBe(groups[0]);
  key(card, 'ArrowLeft', { altKey: true, shiftKey: true });
  await settle(...groups, card);
  expect(card.parentElement).toBe(groups[1]);
});

// F02
test('CARD-A09-F02: the stylesheets use no physical left/right properties', () => {
  const sheet = css();
  expect(sheet).not.toMatch(
    /(^|[\s;{])(left|right)\s*:|(margin|padding)-(left|right)|border-(left|right)|text-align:\s*(left|right)|float:\s*(left|right)/,
  );
  expect(sheet).toContain(':host(:dir(rtl))');
});
test('CARD-A09-F02: the accent strip follows the logical start and end edges', () => {
  const sheet = css();
  expect(sheet).toMatch(
    /article\[data-accent\]::before\s*{[^}]*inset-inline-start:\s*0/,
  );
  expect(sheet).toMatch(
    /data-accent-position='end'\]::before\s*{[^}]*inset-inline:\s*auto 0/,
  );
});
test('CARD-A09-F02: accent-position start and end are reflected on the base element for both directions', async () => {
  for (const dir of ['ltr', 'rtl']) {
    for (const position of ['start', 'end']) {
      const el = await add({
        accent: 'primary',
        'accent-position': position,
        dir,
      });
      expect(part(el, 'base')!.getAttribute('data-accent-position')).toBe(
        position,
      );
    }
  }
});
test('CARD-A09-F02: the context menu is positioned from the inline start edge', async () => {
  const ltr = await add({ heading: 'A' });
  rect(ltr);
  (ltr as unknown as { openMenu(x: number, y: number): void }).openMenu(30, 20);
  await ltr.updateComplete;
  expect(part(ltr, 'context-menu')!.getAttribute('style')).toBe(
    'inset-inline-start:30px;inset-block-start:20px',
  );
  const rtl = await add({ heading: 'B', dir: 'rtl' });
  rect(rtl);
  (rtl as unknown as { openMenu(x: number, y: number): void }).openMenu(30, 20);
  await rtl.updateComplete;
  expect(part(rtl, 'context-menu')!.getAttribute('style')).toBe(
    'inset-inline-start:70px;inset-block-start:20px',
  );
});
test('CARD-A09-F02: the tooltip offset mirrors in RTL', () => {
  expect(css()).toMatch(
    /:host\(:dir\(rtl\)\) \[part~='tooltip'\]\s*{[^}]*translateX\(50%\)/,
  );
});

// F03
test('CARD-A09-F03: built-in strings are translated and fall back to English', async () => {
  await spanishReady();
  const es = await add({ lang: 'es', collapsible: '', heading: 'Plan' });
  expect(part(es, 'toggle')!.getAttribute('aria-label')).toBe('Alternar Plan');
  const fr = await add({ lang: 'fr', collapsible: '', heading: 'Plan' });
  expect(part(fr, 'toggle')!.getAttribute('aria-label')).toBe('Toggle Plan');
});
test('CARD-A09-F03: the language can change at runtime', async () => {
  await spanishReady();
  const el = await add({ collapsible: '', heading: 'Plan' });
  expect(part(el, 'toggle')!.getAttribute('aria-label')).toBe('Toggle Plan');
  el.setAttribute('lang', 'es');
  await vi.waitFor(() =>
    expect(part(el, 'toggle')!.getAttribute('aria-label')).toBe(
      'Alternar Plan',
    ),
  );
  el.setAttribute('lang', 'en');
  await vi.waitFor(() =>
    expect(part(el, 'toggle')!.getAttribute('aria-label')).toBe('Toggle Plan'),
  );
});
test('CARD-A09-F03: the document language applies when the card has none', async () => {
  await spanishReady();
  document.documentElement.lang = 'es';
  const el = await add({ collapsible: '', heading: 'Plan' });
  await vi.waitFor(() =>
    expect(part(el, 'toggle')!.getAttribute('aria-label')).toBe(
      'Alternar Plan',
    ),
  );
});

// F04
test('CARD-A09-F04: title and subtitle take their own direction from the text', async () => {
  const el = await add({ heading: 'مرحبا', subtitle: 'Hello', dir: 'ltr' });
  expect(part(el, 'title')!.getAttribute('dir')).toBe('auto');
  expect(part(el, 'subtitle')!.getAttribute('dir')).toBe('auto');
});
test('CARD-A09-F04: text parts are isolated from the surrounding direction', () => {
  expect(css()).toMatch(
    /\[part~='title'\],[^{]*\[part~='body'\][^{]*{[^}]*unicode-bidi:\s*isolate/,
  );
});
test('CARD-A09-F04: announcements isolate user text whose direction differs from the locale', async () => {
  const el = await add({
    heading: 'مرحبا',
    collapsible: '',
    'announce-changes': '',
    'announce-delay': '0',
  });
  part(el, 'toggle')!.click();
  await settle(el);
  expect(live(el)).toBe('⁨مرحبا⁩ expanded');
  const same = await add({
    heading: 'Plan',
    collapsible: '',
    'announce-changes': '',
    'announce-delay': '0',
  });
  part(same, 'toggle')!.click();
  await settle(same);
  expect(live(same)).toBe('Plan expanded');
});
test('CARD-A09-F04: first-strong detection ignores digits and punctuation', () => {
  expect(firstStrong('123 - مرحبا')).toBe('rtl');
  expect(firstStrong('(42) Hello')).toBe('ltr');
  expect(firstStrong('12 + 3')).toBeUndefined();
  expect(isolate('12 + 3', 'rtl')).toBe('12 + 3');
  expect(isolate('Hello', 'rtl')).toBe('⁨Hello⁩');
});

// F06
test('CARD-A09-F06: counts in announcements use the digits of the locale', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const group = new WarCardGroup();
  group.setAttribute('lang', 'fa');
  group.setAttribute('announce-results', '');
  const cards = ['a', 'b', 'c'].map((id) => {
    const card = new WarCard();
    card.id = id;
    card.setAttribute('heading', `Card-${id}`);
    return card;
  });
  group.append(...cards);
  host.append(group);
  await settle(group, ...cards);
  group.filter = 'card-a';
  await settle(group, ...cards);
  expect(live(group)).toBe(
    `${NF('fa').format(1)} of ${NF('fa').format(3)} shown`,
  );
  expect(NF('fa').format(3)).not.toBe('3');
});
test('CARD-A09-F06: selection counts pick the plural form of the locale', async () => {
  await spanishReady();
  const [a, b] = await row(2, { selectable: '', lang: 'es' });
  a!.click();
  await settle(a!, b!);
  expect(live(a!)).toBe('1 de 2 seleccionada');
  b!.click();
  await settle(a!, b!);
  expect(live(b!)).toBe('2 de 2 seleccionadas');
});
test('CARD-A09-F06: group result counts use the singular and plural forms', async () => {
  await spanishReady();
  const host = document.createElement('div');
  document.body.append(host);
  const group = new WarCardGroup();
  group.setAttribute('lang', 'es');
  group.setAttribute('announce-results', '');
  const cards = ['a', 'b'].map((id) => {
    const card = new WarCard();
    card.id = id;
    card.setAttribute('heading', `Card-${id}`);
    return card;
  });
  group.append(...cards);
  host.append(group);
  await settle(group, ...cards);
  group.filter = 'card-a';
  await settle(group, ...cards);
  expect(live(group)).toBe('1 de 2 mostrada');
  group.filter = 'card';
  await settle(group, ...cards);
  expect(live(group)).toBe('2 de 2 mostradas');
});

// F07
test('CARD-A09-F07: the expand chevron keeps its accessible name in RTL and rotates by state', async () => {
  const el = await add({ collapsible: '', heading: 'Plan', dir: 'rtl' });
  const toggle = part(el, 'toggle')!;
  expect(toggle.getAttribute('aria-label')).toBe('Toggle \u2068Plan\u2069');
  expect(toggle.querySelector('span')!.getAttribute('aria-hidden')).toBe(
    'true',
  );
  expect(css()).toMatch(/aria-expanded='true'\] span\s*{[^}]*rotate\(180deg\)/);
});

// F09
test('CARD-A09-F09: an explicit dir on a card beats the page direction', async () => {
  document.documentElement.dir = 'rtl';
  const [a, b] = await row(2, {
    interactive: '',
    'roving-tabindex': '',
    dir: 'ltr',
  });
  a!.focus();
  key(a!, 'ArrowRight');
  expect(document.activeElement).toBe(b);
});
test('CARD-A09-F09: the page direction applies to cards without their own dir', async () => {
  document.documentElement.dir = 'rtl';
  const [a, b] = await row(2, { interactive: '', 'roving-tabindex': '' });
  a!.focus();
  key(a!, 'ArrowLeft');
  expect(document.activeElement).toBe(b);
});
test('CARD-A09-F09: two cards with opposite directions do not affect each other', async () => {
  const [ltr1, ltr2] = await row(2, {
    interactive: '',
    'roving-tabindex': '',
    dir: 'ltr',
  });
  const [rtl1, rtl2] = await row(2, {
    interactive: '',
    'roving-tabindex': '',
    dir: 'rtl',
  });
  ltr1!.focus();
  key(ltr1!, 'ArrowRight');
  expect(document.activeElement).toBe(ltr2);
  rtl1!.focus();
  key(rtl1!, 'ArrowLeft');
  expect(document.activeElement).toBe(rtl2);
});

// F05
test('CARD-A09-F05: nothing is formatted unless amount or published is set', async () => {
  const el = await add({ heading: 'Plain' });
  expect(part(el, 'formatted')).toBeNull();
  expect(part(el, 'amount')).toBeNull();
});
test('CARD-A09-F05: amount and currency use Intl.NumberFormat for the locale', async () => {
  const de = await add({ amount: '1234.5', currency: 'eur', lang: 'de' });
  expect(part(de, 'amount')!.textContent).toBe(
    new Intl.NumberFormat('de', { style: 'currency', currency: 'EUR' }).format(
      1234.5,
    ),
  );
  expect(part(de, 'amount')!.getAttribute('value')).toBe('1234.5');
  const big = await add({ amount: '123456789012', lang: 'en' });
  expect(part(big, 'amount')!.textContent).toBe('123,456,789,012');
  expect(de.formatNumber(0.5, { style: 'percent' })).toBe(
    new Intl.NumberFormat('de', { style: 'percent' }).format(0.5),
  );
});
test('CARD-A09-F05: published uses Intl.DateTimeFormat and a machine-readable time element', async () => {
  const el = await add({
    published: '2026-03-04T12:00:00Z',
    'time-zone': 'UTC',
    lang: 'de',
    'date-style': 'long',
  });
  const expected = new Intl.DateTimeFormat('de', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date('2026-03-04T12:00:00Z'));
  expect(part(el, 'date')!.textContent).toBe(expected);
  expect(part(el, 'date')!.getAttribute('datetime')).toBe(
    '2026-03-04T12:00:00.000Z',
  );
});
test('CARD-A09-F05: changing the locale reformats the rendered values', async () => {
  const el = await add({ amount: '1234.5', lang: 'en' });
  expect(part(el, 'amount')!.textContent).toBe('1,234.5');
  el.setAttribute('lang', 'de');
  await vi.waitFor(() =>
    expect(part(el, 'amount')!.textContent).toBe('1.234,5'),
  );
});
test('CARD-A09-F05: invalid numbers, dates and currencies never throw', async () => {
  const el = await add({
    amount: 'abc',
    published: 'not a date',
    currency: 'XXXX',
  });
  expect(part(el, 'formatted')).toBeNull();
  const ok = await add({ amount: '5', currency: 'bad!' });
  expect(part(ok, 'amount')!.textContent).toBe('5');
  expect(el.formatDate('nope')).toBe('');
});

// F08
test('CARD-A09-F08: the lang of the host is exposed on the rendered card', async () => {
  const el = await add({ lang: 'ja', heading: 'こんにちは' });
  expect(part(el, 'base')!.getAttribute('lang')).toBe('ja');
});
test('CARD-A09-F08: lang on slotted content overrides the host for that fragment', async () => {
  const el = new WarCard();
  el.setAttribute('lang', 'ja');
  el.innerHTML = '<p slot="body">Hello</p><p lang="fr" slot="body">Bonjour</p>';
  document.body.append(el);
  await el.updateComplete;
  expect(el.querySelector('[lang="fr"]')!.getAttribute('lang')).toBe('fr');
  expect(part(el, 'base')!.getAttribute('lang')).toBe('ja');
});
test('CARD-A09-F08: without lang the document language applies and changes at runtime', async () => {
  document.documentElement.lang = 'es';
  const el = await add({ heading: 'Hola' });
  await vi.waitFor(() =>
    expect(part(el, 'base')!.getAttribute('lang')).toBe('es'),
  );
  el.setAttribute('lang', 'en');
  await vi.waitFor(() =>
    expect(part(el, 'base')!.getAttribute('lang')).toBe('en'),
  );
});

// F10
test('CARD-A09-F10: the time zone changes the displayed instant', async () => {
  const base = {
    published: '2026-03-04T23:30:00Z',
    'time-style': 'short',
    'date-style': 'short',
    lang: 'en',
  };
  const utc = await add({ ...base, 'time-zone': 'UTC' });
  const tokyo = await add({ ...base, 'time-zone': 'Asia/Tokyo' });
  const text = (tz: string): string =>
    new Intl.DateTimeFormat('en', {
      dateStyle: 'short',
      timeStyle: 'short',
      timeZone: tz,
    }).format(new Date('2026-03-04T23:30:00Z'));
  expect(part(utc, 'date')!.textContent).toBe(text('UTC'));
  expect(part(tokyo, 'date')!.textContent).toBe(text('Asia/Tokyo'));
  expect(text('UTC')).not.toBe(text('Asia/Tokyo'));
});
test('CARD-A09-F10: the calendar is applied', async () => {
  const el = await add({
    published: '2026-03-04T12:00:00Z',
    'time-zone': 'UTC',
    calendar: 'buddhist',
    lang: 'en',
  });
  expect(part(el, 'date')!.textContent).toBe(
    new Intl.DateTimeFormat('en', {
      dateStyle: 'medium',
      timeZone: 'UTC',
      calendar: 'buddhist',
    }).format(new Date('2026-03-04T12:00:00Z')),
  );
  expect(part(el, 'date')!.textContent).toContain('2569');
});
test('CARD-A09-F10: invalid identifiers fall back and unset values use the runtime defaults', async () => {
  const bad = await add({
    published: '2026-03-04T12:00:00Z',
    'time-zone': 'Mars/Base',
    calendar: 'nope',
    lang: 'en',
  });
  const plain = await add({ published: '2026-03-04T12:00:00Z', lang: 'en' });
  expect(part(bad, 'date')!.textContent).toBe(part(plain, 'date')!.textContent);
  expect(part(plain, 'date')!.textContent).toBe(
    new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(
      new Date('2026-03-04T12:00:00Z'),
    ),
  );
});

// F11
const compose = (type: 'compositionstart' | 'compositionend'): void => {
  document.body.dispatchEvent(
    new Event(type, { bubbles: true, composed: true }),
  );
};
test('CARD-A09-F11: a filter change waits for the composition to end', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const group = new WarCardGroup();
  const cards = ['a', 'b'].map((id) => {
    const card = new WarCard();
    card.id = id;
    card.setAttribute('heading', `Card-${id}`);
    return card;
  });
  group.append(...cards);
  host.append(group);
  await settle(group, ...cards);
  compose('compositionstart');
  group.filter = 'card-a';
  await settle(group, ...cards);
  expect(cards[1]!.hasAttribute('hidden')).toBe(false);
  compose('compositionend');
  await settle(group, ...cards);
  expect(cards[1]!.hasAttribute('hidden')).toBe(true);
});
test('CARD-A09-F11: focus moves requested during composition run at compositionend', async () => {
  const [a, b] = await row(2, { interactive: '', 'roving-tabindex': '' });
  a!.focus();
  compose('compositionstart');
  key(a!, 'ArrowRight');
  expect(document.activeElement).toBe(a);
  compose('compositionend');
  expect(document.activeElement).toBe(b);
});
test('CARD-A09-F11: without composition nothing is deferred', async () => {
  const [a, b] = await row(2, { interactive: '', 'roving-tabindex': '' });
  a!.focus();
  compose('compositionstart');
  compose('compositionend');
  key(a!, 'ArrowRight');
  expect(document.activeElement).toBe(b);
});
test('CARD-A09-F11: a cancelled composition (ending without text) still flushes the pending work', async () => {
  const [a, b] = await row(2, { interactive: '', 'roving-tabindex': '' });
  a!.focus();
  compose('compositionstart');
  key(a!, 'ArrowRight');
  key(a!, 'ArrowRight');
  compose('compositionend');
  expect(document.activeElement).toBe(b);
  compose('compositionend');
  expect(document.activeElement).toBe(b);
});

// F12
const withActions = async (
  attrs: Record<string, string> = {},
): Promise<WarCard> => {
  const el = new WarCard();
  el.setAttribute('heading', 'Order');
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.primaryAction = { id: 'buy', label: 'Buy' };
  el.secondaryActions = [{ id: 'save', label: 'Save' }];
  document.body.append(el);
  await el.updateComplete;
  return el;
};
const ids = (el: WarCard): Array<string | null> =>
  [...el.shadowRoot!.querySelectorAll('[data-action]')].map((node) =>
    node.getAttribute('data-action'),
  );
test('CARD-A09-F12: the default and the Japanese convention put the primary action first', async () => {
  expect(ids(await withActions())).toEqual(['buy', 'save']);
  const ja = await withActions({ lang: 'ja' });
  expect(ids(ja)).toEqual(['buy', 'save']);
  expect(part(ja, 'base')!.getAttribute('data-action-order')).toBe(
    'primary-first',
  );
});
test('CARD-A09-F12: an explicit action-order overrides the convention', async () => {
  const el = await withActions({ lang: 'ja', 'action-order': 'primary-last' });
  expect(ids(el)).toEqual(['save', 'buy']);
  el.actionOrder = 'primary-first';
  await el.updateComplete;
  expect(ids(el)).toEqual(['buy', 'save']);
});
test('CARD-A09-F12: keyboard (DOM) order matches the visual order after the change', async () => {
  const el = await withActions({ 'action-order': 'primary-last' });
  const buttons = [
    ...el.shadowRoot!.querySelectorAll<HTMLElement>('[data-action]'),
  ];
  expect(buttons.map((node) => node.textContent.trim())).toEqual([
    'Save',
    'Buy',
  ]);
  expect(css()).not.toMatch(/\border:\s*-?\d/);
});
test('CARD-A09-F12: an unknown order value falls back to the convention', async () => {
  const el = await withActions({ 'action-order': 'sideways', lang: 'de' });
  expect(ids(el)).toEqual(['buy', 'save']);
});
