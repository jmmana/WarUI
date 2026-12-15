import type { CSSResult } from 'lit';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { WarUITestMode } from '../../base/dev-warn.js';
import { WarCard } from './war-card.js';
import { WarCardGroup } from './war-card-group.js';
// Spanish is an explicit import: the card texts in `es`.
import './locales/es.js';

beforeEach(() => {
  WarUITestMode.silentWarnings = false;
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  WarCard.development = false;
  document.body.innerHTML = '';
});

async function add(
  attrs: Record<string, string> = {},
  inner = 'Body text',
  parent: HTMLElement = document.body,
): Promise<WarCard> {
  const el = new WarCard();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.innerHTML = inner;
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
    cards.push(await add({ heading: `Card ${i}`, ...attrs }, 'text', host));
  return cards;
}
const part = (el: Element, name: string): HTMLElement | null =>
  el.shadowRoot!.querySelector(`[part~="${name}"]`);
const css = (): string =>
  [...(WarCard.styles as CSSResult[]), ...(WarCardGroup.styles as CSSResult[])]
    .map((style) => style.cssText)
    .join('\n');
const key = (
  el: Element,
  k: string,
  init: KeyboardEventInit = {},
): KeyboardEvent => {
  const event = new KeyboardEvent('keydown', {
    key: k,
    bubbles: true,
    cancelable: true,
    composed: true,
    ...init,
  });
  el.dispatchEvent(event);
  return event;
};
const click = (el: Element, init: MouseEventInit = {}): void => {
  el.dispatchEvent(
    new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
      composed: true,
      ...init,
    }),
  );
};
const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));
const settle = async (el: WarCard): Promise<void> => {
  await wait(5);
  await el.updateComplete;
  await el.updateComplete;
};
const live = (el: WarCard): string =>
  el.shadowRoot!.querySelector('.sr-only')!.textContent ?? '';
const events = (
  el: Element,
  type: string,
): Array<CustomEvent<Record<string, unknown>>> => {
  const list: Array<CustomEvent<Record<string, unknown>>> = [];
  el.addEventListener(type, (event) =>
    list.push(event as CustomEvent<Record<string, unknown>>),
  );
  return list;
};

// F01
test('CARD-A07-F01: an explicit aria-label wins over label and heading', async () => {
  const el = await add({
    interactive: '',
    heading: 'Title',
    label: 'Label',
    'aria-label': 'Explicit',
  });
  expect(el.getAttribute('aria-label')).toBe('Explicit');
  el.removeAttribute('aria-label');
  await settle(el);
  expect(el.getAttribute('aria-label')).toBe('Label');
});
test('CARD-A07-F01: the heading is the accessible name when there is no label', async () => {
  const el = await add({
    interactive: '',
    heading: 'Wireless headphones, $99',
  });
  expect(el.getAttribute('role')).toBe('button');
  expect(el.getAttribute('aria-label')).toBe('Wireless headphones, $99');
  el.heading = 'Speaker';
  await el.updateComplete;
  expect(el.getAttribute('aria-label')).toBe('Speaker');
  const slotted = await add(
    { interactive: '' },
    '<h3 slot="header">Slotted name</h3>',
  );
  expect(slotted.getAttribute('aria-label')).toBe('Slotted name');
});
test('CARD-A07-F01: the role can be article, region, group or presentation and follows runtime changes', async () => {
  for (const role of ['region', 'group', 'presentation', 'article']) {
    const el = await add({ heading: 'T', role });
    expect(el.getAttribute('role')).toBe(role);
    expect(part(el, 'base')!.getAttribute('role')).toBe('none');
  }
  const el = await add({ heading: 'Named', role: 'region' });
  expect(el.getAttribute('aria-label')).toBe('Named');
  el.setAttribute('role', 'group');
  await settle(el);
  expect(el.getAttribute('role')).toBe('group');
  const plain = await add({ heading: 'Plain' });
  expect(plain.hasAttribute('role')).toBe(false);
  expect(part(plain, 'base')!.hasAttribute('role')).toBe(false);
});
test('CARD-A07-F01: an empty name warns in development and a missing aria-labelledby id falls back to the title', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  await add({ interactive: '' });
  expect(warn).not.toHaveBeenCalled();
  WarCard.development = true;
  await add({ interactive: '' });
  expect(warn).toHaveBeenCalledTimes(1);
  expect(String(warn.mock.calls[0]![0])).toContain('[war-card]');
  expect(String(warn.mock.calls[0]![0])).toContain('accessible name');
  warn.mockClear();
  const el = await add({
    interactive: '',
    heading: 'Fallback',
    'aria-labelledby': 'nope',
  });
  expect(el.getAttribute('aria-label')).toBe('Fallback');
  expect(String(warn.mock.calls[0]![0])).toContain('missing id');
  const ok = document.createElement('span');
  ok.id = 'ref';
  ok.textContent = 'By reference';
  document.body.append(ok);
  const by = await add({
    interactive: '',
    heading: 'Ignored',
    'aria-labelledby': 'ref',
  });
  expect(by.hasAttribute('aria-label')).toBe(false);
});

// F02
test('CARD-A07-F02: clickable cards are in the tab order, disabled ones are not', async () => {
  const el = await add({ interactive: '', heading: 'A' });
  expect(el.tabIndex).toBe(0);
  el.disabled = true;
  await el.updateComplete;
  expect(el.hasAttribute('tabindex')).toBe(false);
  const link = await add({ href: '/x', heading: 'L' });
  expect(link.tabIndex).toBe(0);
});
test('CARD-A07-F02: Enter and Space both activate the card', async () => {
  const el = await add({ interactive: '', heading: 'A' });
  const seen = events(el, 'war-activate');
  key(el, 'Enter');
  key(el, ' ');
  expect(seen.map((event) => event.detail.source)).toEqual([
    'keyboard',
    'keyboard',
  ]);
  el.disabled = true;
  await el.updateComplete;
  key(el, 'Enter');
  expect(seen).toHaveLength(2);
});
test('CARD-A07-F02: keyboard focus shows a visible indicator and nested buttons do not activate the card', async () => {
  expect(css()).toContain(':host(:focus-visible)');
  expect(css()).toContain('var(--war-card-focus-ring-width, 2px)');
  const el = await add({ interactive: '' }, '<button id="b">x</button>');
  const seen = events(el, 'war-activate');
  const inner = el.querySelector('#b')!;
  key(inner, 'Enter');
  click(inner);
  expect(seen).toHaveLength(0);
  const link = await add({ href: '/p', heading: 'L' });
  vi.spyOn(
    link as unknown as { navigate(): void },
    'navigate',
  ).mockImplementation(() => undefined);
  key(link, ' ');
  expect(seen).toHaveLength(0);
});

// F03
const faq = async (attrs: Record<string, string> = {}): Promise<WarCard> =>
  add(
    { collapsible: '', heading: 'FAQ', ...attrs },
    '<button id="in">Answer</button>',
  );
const toggle = (el: WarCard): HTMLElement => part(el, 'toggle')!;

test('CARD-A07-F03: focus-on-expand moves focus into the opened body', async () => {
  const el = await faq({ 'focus-on-expand': '' });
  toggle(el).focus();
  toggle(el).click();
  await el.updateComplete;
  expect(document.activeElement).toBe(el.querySelector('#in'));
  const plain = await add(
    { collapsible: '', heading: 'P', 'focus-on-expand': '' },
    'text only',
  );
  toggle(plain).click();
  await plain.updateComplete;
  expect(plain.shadowRoot!.activeElement).toBe(part(plain, 'body'));
});
test('CARD-A07-F03: without focus-on-expand, or for programmatic changes, focus stays put', async () => {
  const el = await faq();
  toggle(el).focus();
  toggle(el).click();
  await el.updateComplete;
  expect(el.shadowRoot!.activeElement).toBe(toggle(el));
  const auto = await faq({ 'focus-on-expand': '' });
  auto.expanded = true;
  await auto.updateComplete;
  expect(document.activeElement).not.toBe(auto.querySelector('#in'));
});
test('CARD-A07-F03: collapsing returns focus from the hidden body to the expand control', async () => {
  const el = await faq({ expanded: '' });
  (el.querySelector('#in') as HTMLElement).focus();
  expect(document.activeElement).toBe(el.querySelector('#in'));
  el.expanded = false;
  await el.updateComplete;
  expect(part(el, 'body')!.hidden).toBe(true);
  expect(el.shadowRoot!.activeElement).toBe(toggle(el));
});
test('CARD-A07-F03: restore-focus=false falls back to the card itself and focus elsewhere is untouched', async () => {
  const el = await faq({
    expanded: '',
    'restore-focus': 'false',
    interactive: '',
  });
  expect(el.restoreFocus).toBe(false);
  (el.querySelector('#in') as HTMLElement).focus();
  el.expanded = false;
  await el.updateComplete;
  expect(document.activeElement).toBe(el);
  const other = await faq({ expanded: '' });
  const outside = document.createElement('button');
  document.body.append(outside);
  outside.focus();
  other.expanded = false;
  await other.updateComplete;
  expect(document.activeElement).toBe(outside);
});
test('CARD-A07-F03: expandable and selectable cards and nested expandables keep focus visible', async () => {
  const both = await add(
    { collapsible: '', selectable: '', heading: 'Both', 'focus-on-expand': '' },
    '<button id="x">x</button>',
  );
  toggle(both).click();
  await both.updateComplete;
  expect(document.activeElement).toBe(both.querySelector('#x'));
  const outer = await add(
    { collapsible: '', expanded: '', heading: 'Outer' },
    '',
  );
  const inner = document.createElement('war-card') as WarCard;
  inner.setAttribute('collapsible', '');
  inner.setAttribute('expanded', '');
  inner.setAttribute('heading', 'Inner');
  inner.innerHTML = 'text';
  outer.append(inner);
  await inner.updateComplete;
  await outer.updateComplete;
  toggle(inner).focus();
  outer.expanded = false;
  await outer.updateComplete;
  expect(outer.shadowRoot!.activeElement).toBe(toggle(outer));
});

// F04
test('CARD-A07-F04: selected cards expose aria-pressed or aria-checked on the focusable host', async () => {
  const [a, b] = await row(2, { selectable: '' });
  expect(a!.getAttribute('aria-pressed')).toBe('false');
  click(a!);
  await a!.updateComplete;
  expect(a!.getAttribute('aria-pressed')).toBe('true');
  expect(b!.getAttribute('aria-pressed')).toBe('false');
  const [r1, r2] = await row(2, { selectable: '', name: 'plan' });
  click(r1!);
  await Promise.all([r1!.updateComplete, r2!.updateComplete]);
  expect(r1!.getAttribute('role')).toBe('radio');
  expect(r1!.getAttribute('aria-checked')).toBe('true');
  expect(r2!.getAttribute('aria-checked')).toBe('false');
  const box = await add({ checkable: '', heading: 'C' });
  expect(box.getAttribute('aria-checked')).toBe('false');
});
test('CARD-A07-F04: a single-selection group is a radiogroup', async () => {
  const group = new WarCardGroup();
  group.setAttribute('selection-mode', 'single');
  group.setAttribute('label', 'Plans');
  const card = new WarCard();
  card.setAttribute('heading', 'One');
  card.setAttribute('selectable', '');
  group.append(card);
  document.body.append(group);
  await group.updateComplete;
  await card.updateComplete;
  expect(group.getAttribute('role')).toBe('radiogroup');
  expect(card.getAttribute('role')).toBe('radio');
});
test('CARD-A07-F04: selection changes are announced when configured, user or programmatic', async () => {
  const cards = await row(3, {
    selectable: '',
    'announce-changes': '',
    'announce-delay': '0',
  });
  click(cards[0]!);
  click(cards[1]!);
  await settle(cards[1]!);
  expect(live(cards[1]!)).toBe('2 of 3 selected');
  cards[2]!.selected = true;
  await settle(cards[2]!);
  expect(live(cards[2]!)).toBe('3 of 3 selected');
  cards[2]!.selected = false;
  cards[1]!.selected = false;
  cards[0]!.selected = false;
  await settle(cards[0]!);
  expect(live(cards[0]!)).toBe('0 of 3 selected');
  const [radio] = await row(2, {
    selectable: '',
    name: 'p',
    'announce-changes': '',
    'announce-delay': '0',
  });
  radio!.selected = true;
  await settle(radio!);
  expect(live(radio!)).toBe('Card 0 selected');
});
test('CARD-A07-F04: a disabled card cannot be selected and the state follows property changes', async () => {
  const el = await add({ selectable: '', disabled: '', heading: 'D' });
  click(el);
  expect(el.selected).toBe(false);
  expect(el.getAttribute('aria-disabled')).toBe('true');
  el.disabled = false;
  el.selected = true;
  await el.updateComplete;
  expect(el.getAttribute('aria-pressed')).toBe('true');
  expect(el.hasAttribute('aria-disabled')).toBe(false);
});

// F05
test('CARD-A07-F05: borders and focus indicators use system colours in forced-colors mode', () => {
  const text = css();
  expect(text).toMatch(/@media \(forced-colors: active\)/);
  expect(text).toContain('border: 1px solid CanvasText');
  expect(text).toContain('outline: 2px solid Highlight');
  expect(text).toContain('border: 3px solid Highlight');
});
test('CARD-A07-F05: elevation shadows are replaced by stronger borders', () => {
  const text = css();
  expect(text).toContain('box-shadow: none');
  expect(text).toContain(
    "article:not([data-elevation='0']) { border-width: 2px; }",
  );
});
test('CARD-A07-F05: text and disabled colours use system colours and the simulation switch reflects', async () => {
  const text = css();
  expect(text).toContain('background: Canvas; color: CanvasText');
  expect(text).toContain('GrayText');
  expect(text).toContain("[forced-colors='on']");
  expect(text).toContain("[forced-colors='off']");
  const el = await add({ heading: 'F', 'forced-colors': 'on' });
  expect(el.forcedColors).toBe('on');
  expect((await add()).forcedColors).toBe('auto');
});

// F06
test('CARD-A07-F06: position and scale transitions are suppressed under reduced motion', () => {
  const text = css();
  expect(text).toMatch(
    /prefers-reduced-motion: reduce\)\s*\{[^}]*:not\(\[respect-reduced-motion='false'\]\)\) article\s*\{\s*transition: opacity/,
  );
  expect(text).toContain("[part~='toggle'] span {\n      transition: none");
});
test('CARD-A07-F06: opacity and static cues replace motion and keep state visible', () => {
  const text = css();
  expect(text).toContain('transition: opacity 0.15s linear');
  expect(text).toMatch(
    /\[data-updated\]\) \{\s*animation: none;\s*box-shadow: 0 0 0 3px/,
  );
});
test('CARD-A07-F06: respect-reduced-motion defaults to true and can force full motion', async () => {
  const el = await add();
  expect(el.respectReducedMotion).toBe(true);
  expect(el.hasAttribute('respect-reduced-motion')).toBe(false);
  el.respectReducedMotion = false;
  await el.updateComplete;
  expect(el.getAttribute('respect-reduced-motion')).toBe('false');
  const forced = await add({ 'respect-reduced-motion': 'false' });
  expect(forced.respectReducedMotion).toBe(false);
});
test('CARD-A07-F06: groups skip stagger under reduced motion unless full motion is forced', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  const make = async (full: boolean): Promise<string> => {
    const group = new WarCardGroup();
    group.setAttribute('stagger', 'both');
    if (full) group.setAttribute('respect-reduced-motion', 'false');
    group.append(new WarCard());
    document.body.append(group);
    const seen = events(group, 'war-group-stagger');
    await group.updateComplete;
    await group.enter();
    return String(seen.at(-1)?.detail.skipped);
  };
  expect(await make(false)).toBe('reduced-motion');
  expect(await make(true)).not.toBe('reduced-motion');
});

// F07
test('CARD-A07-F07: expansion changes are announced through the localized catalog', async () => {
  const el = await faq({ 'announce-changes': '', 'announce-delay': '0' });
  toggle(el).click();
  await settle(el);
  expect(live(el)).toBe('FAQ expanded');
  toggle(el).click();
  await settle(el);
  expect(live(el)).toBe('FAQ collapsed');
  const es = await faq({
    'announce-changes': '',
    'announce-delay': '0',
    lang: 'es',
  });
  // The es catalog loads through a dynamic import: wait until it is applied.
  await vi.waitFor(() =>
    expect(toggle(es).getAttribute('aria-label')).toContain('Alternar'),
  );
  await settle(es);
  toggle(es).click();
  await settle(es);
  expect(live(es)).toBe('FAQ expandida');
  const quiet = await faq();
  toggle(quiet).click();
  await settle(quiet);
  expect(live(quiet)).toBe('');
});
test('CARD-A07-F07: the politeness level is configurable', async () => {
  const el = await faq();
  const region = el.shadowRoot!.querySelector('.sr-only')!;
  expect(region.getAttribute('role')).toBe('status');
  expect(region.getAttribute('aria-live')).toBe('polite');
  el.politeness = 'assertive';
  await el.updateComplete;
  expect(region.getAttribute('role')).toBe('alert');
  expect(region.getAttribute('aria-live')).toBe('assertive');
  el.politeness = 'off';
  el.announceChanges = true;
  await el.updateComplete;
  toggle(el).click();
  await settle(el);
  expect(live(el)).toBe('');
});
test('CARD-A07-F07: a burst of announcements is debounced to the first and the last message', async () => {
  const el = await faq({ 'announce-changes': '', 'announce-delay': '30' });
  toggle(el).click();
  toggle(el).click();
  toggle(el).click();
  await settle(el);
  expect(live(el)).toBe('FAQ expanded');
  await wait(60);
  await settle(el);
  expect(live(el)).toBe('FAQ expanded');
  toggle(el).click();
  await wait(60);
  await settle(el);
  expect(live(el)).toBe('FAQ collapsed');
});
test('CARD-A07-F07: an external live region can receive the announcements', async () => {
  const target = document.createElement('div');
  target.id = 'out';
  document.body.append(target);
  const el = await faq({
    'announce-changes': '',
    'announce-delay': '0',
    'live-region': 'out',
  });
  toggle(el).click();
  await el.updateComplete;
  expect(target.textContent).toBe('FAQ expanded');
  expect(live(el)).toBe('');
});

// F08
test('CARD-A07-F08: arrow keys move focus among the cards of a group', async () => {
  const [a, b, c] = await row(3, { interactive: '', 'roving-tabindex': '' });
  a!.focus();
  key(a!, 'ArrowRight');
  expect(document.activeElement).toBe(b);
  key(b!, 'ArrowDown');
  expect(document.activeElement).toBe(c);
  key(c!, 'ArrowLeft');
  expect(document.activeElement).toBe(b);
  const [h1, h2] = await row(2, {
    interactive: '',
    'roving-tabindex': '',
    orientation: 'horizontal',
  });
  h1!.focus();
  key(h1!, 'ArrowDown');
  expect(document.activeElement).toBe(h1);
  key(h1!, 'ArrowRight');
  expect(document.activeElement).toBe(h2);
});
test('CARD-A07-F08: only one card is in the tab order and Home and End jump to the ends', async () => {
  const cards = await row(4, { interactive: '', 'roving-tabindex': '' });
  expect(cards.map((card) => card.tabIndex)).toEqual([0, -1, -1, -1]);
  cards[0]!.focus();
  key(cards[0]!, 'End');
  expect(document.activeElement).toBe(cards[3]);
  expect(cards.map((card) => card.tabIndex)).toEqual([-1, -1, -1, 0]);
  key(cards[3]!, 'Home');
  expect(document.activeElement).toBe(cards[0]);
});
test('CARD-A07-F08: a single card, disabled cards and RTL are handled', async () => {
  const [only] = await row(1, { interactive: '', 'roving-tabindex': '' });
  only!.focus();
  key(only!, 'ArrowRight');
  expect(document.activeElement).toBe(only);
  const host = document.createElement('div');
  document.body.append(host);
  const [a, b, c] = [
    await add(
      { interactive: '', 'roving-tabindex': '', heading: 'A' },
      '',
      host,
    ),
    await add(
      { interactive: '', 'roving-tabindex': '', heading: 'B', disabled: '' },
      '',
      host,
    ),
    await add(
      { interactive: '', 'roving-tabindex': '', heading: 'C' },
      '',
      host,
    ),
  ];
  a.focus();
  key(a, 'ArrowRight');
  expect(document.activeElement).toBe(c);
  const rtl = document.createElement('div');
  rtl.dir = 'rtl';
  document.body.append(rtl);
  const [r1, r2] = [
    await add(
      { interactive: '', 'roving-tabindex': '', heading: 'R1', dir: 'rtl' },
      '',
      rtl,
    ),
    await add(
      { interactive: '', 'roving-tabindex': '', heading: 'R2', dir: 'rtl' },
      '',
      rtl,
    ),
  ];
  r1.focus();
  key(r1, 'ArrowLeft');
  expect(document.activeElement).toBe(r2);
  expect(b.hasAttribute('tabindex')).toBe(false);
});

// F09
test('CARD-A07-F09: the expand control is a named button that reflects the action', async () => {
  const el = await faq();
  const button = toggle(el);
  expect(button.tagName).toBe('BUTTON');
  expect(button.getAttribute('aria-label')).toBe('Toggle FAQ');
  const es = await faq({ lang: 'es' });
  await settle(es);
  expect(toggle(es).getAttribute('aria-label')).toBe('Alternar FAQ');
  expect(button.getAttribute('aria-controls')).toBe(part(el, 'body')!.id);
});
test('CARD-A07-F09: aria-expanded mirrors the open state', async () => {
  const el = await faq();
  expect(toggle(el).getAttribute('aria-expanded')).toBe('false');
  expect(part(el, 'body')!.hidden).toBe(true);
  toggle(el).click();
  await el.updateComplete;
  expect(toggle(el).getAttribute('aria-expanded')).toBe('true');
  expect(part(el, 'body')!.hidden).toBe(false);
  el.expanded = false;
  await el.updateComplete;
  expect(toggle(el).getAttribute('aria-expanded')).toBe('false');
});
test('CARD-A07-F09: the native button toggles on click and the event reports the state', async () => {
  const el = await faq();
  const seen = events(el, 'war-expand-change');
  toggle(el).click();
  toggle(el).click();
  expect(seen.map((event) => event.detail.expanded)).toEqual([true, false]);
  expect(toggle(el).getAttribute('type')).toBe('button');
  const loading = await faq({ loading: '' });
  expect(part(loading, 'toggle')).toBeNull();
});

// F10
test('CARD-A07-F10: the card surface and controls get a 44px minimum by default', async () => {
  const el = await add({ interactive: '', favouritable: '', heading: 'T' });
  expect(part(el, 'base')!.getAttribute('style')).toContain('--_touch:44px');
  expect(css()).toContain(
    ':host(:is([interactive], [selectable], [href])) article {\n    min-block-size: var(--_touch, 0);',
  );
});
test('CARD-A07-F10: toggle, favourite and action buttons use the minimum size', () => {
  const text = css();
  expect(text).toMatch(
    /\[part~='toggle'\],\s*\[part~='favourite'\],\s*\[part~='action'\],\s*\[part~='action-menu'\] \{\s*min-inline-size: var\(--_touch, 0\);\s*min-block-size: var\(--_touch, 0\);/,
  );
});
test('CARD-A07-F10: min-touch-target is configurable, clamped and unaffected by density', async () => {
  const big = await add({ 'min-touch-target': '56' });
  expect(part(big, 'base')!.getAttribute('style')).toContain('--_touch:56px');
  const off = await add({ 'min-touch-target': '0' });
  expect(part(off, 'base')!.getAttribute('style') ?? '').not.toContain(
    '--_touch',
  );
  const huge = await add({ 'min-touch-target': '500' });
  expect(part(huge, 'base')!.getAttribute('style')).toContain('--_touch:96px');
  const scope = document.createElement('div');
  scope.setAttribute('data-war-density', 'compact');
  document.body.append(scope);
  const compact = await add({}, '', scope);
  expect(part(compact, 'base')!.getAttribute('style')).toContain(
    '--_touch:44px',
  );
});

// F11
test('CARD-A07-F11: Alt and arrow keys pick up, move and announce a card', async () => {
  const [a, b, c] = await row(3, { reorderable: '', interactive: '' });
  a!.focus();
  key(a!, 'ArrowDown', { altKey: true });
  expect([...a!.parentElement!.children]).toEqual([b, a, c]);
  await settle(a!);
  expect(live(a!)).toBe('Moved Card 0 to position 2 of 3');
  expect(document.activeElement).toBe(a);
});
test('CARD-A07-F11: the card is exposed as grabbable with its shortcuts', async () => {
  const [a] = await row(2, { reorderable: '', interactive: '' });
  const inner = part(a!, 'base')!;
  expect(inner.getAttribute('aria-grabbed')).toBe('false');
  expect(inner.getAttribute('aria-keyshortcuts')).toContain('Alt+ArrowUp');
  const none = await add({ interactive: '' });
  expect(part(none, 'base')!.hasAttribute('aria-grabbed')).toBe(false);
});
test('CARD-A07-F11: reorder instructions are available, localized and overridable', async () => {
  const [a] = await row(2, { reorderable: '', interactive: '', heading: 'A' });
  expect(a!.getAttribute('aria-description')).toBe(
    'Press Alt with an arrow key to move this card',
  );
  const [es] = await row(2, { reorderable: '', interactive: '', lang: 'es' });
  await settle(es!);
  expect(es!.getAttribute('aria-description')).toContain('Pulsa Alt');
  const [own] = await row(2, {
    reorderable: '',
    interactive: '',
    'reorder-instructions': 'Use Alt+arrows',
  });
  expect(own!.getAttribute('aria-description')).toBe('Use Alt+arrows');
  const plain = await add({ interactive: '', heading: 'P' });
  expect(plain.hasAttribute('aria-description')).toBe(false);
});

// F12
test('CARD-A07-F12: a test id on the card is propagated to its actions', async () => {
  const el = await add({ 'data-testid': 'product', heading: 'P' });
  el.primaryAction = { id: 'buy', label: 'Buy' };
  el.secondaryActions = [{ id: 'wish', label: 'Wish' }];
  await el.updateComplete;
  const ids = [...el.shadowRoot!.querySelectorAll('[data-action]')].map(
    (node) => node.getAttribute('data-testid'),
  );
  expect(ids).toEqual(['product-buy', 'product-wish']);
  el.removeAttribute('data-testid');
  el.requestUpdate();
  await el.updateComplete;
  expect(el.shadowRoot!.querySelectorAll('[data-testid]')).toHaveLength(0);
});
test('CARD-A07-F12: the snapshot reports role, name, state and focusable children', async () => {
  const el = await add(
    {
      'data-testid': 'faq',
      collapsible: '',
      selectable: '',
      expanded: '',
      heading: 'FAQ',
    },
    '<a href="#x" data-testid="link">Read</a>',
  );
  el.selected = true;
  await el.updateComplete;
  const snap = el.getAccessibilitySnapshot();
  expect(snap).toMatchObject({
    testId: 'faq',
    role: 'button',
    name: 'FAQ',
    selected: true,
    checked: null,
    expanded: true,
    disabled: false,
    focusable: true,
    tabIndex: 0,
  });
  const names = snap.focusableChildren.map((child) => [
    child.tag,
    child.name,
    child.testId,
  ]);
  expect(names).toEqual([
    ['button', 'Toggle FAQ', 'faq-toggle'],
    ['a', 'Read', 'link'],
  ]);
  el.expanded = false;
  await el.updateComplete;
  expect(
    el.getAccessibilitySnapshot().focusableChildren.map((child) => child.tag),
  ).toEqual(['button']);
});
test('CARD-A07-F12: the snapshot is serialisable and does not change the accessibility tree', async () => {
  const el = await add({ interactive: '', heading: 'S' });
  const before = [...el.attributes]
    .map((attr) => `${attr.name}=${attr.value}`)
    .join(';');
  const snap = el.getAccessibilitySnapshot();
  expect(JSON.parse(JSON.stringify(snap))).toEqual(snap);
  const after = [...el.attributes]
    .map((attr) => `${attr.name}=${attr.value}`)
    .join(';');
  expect(after).toBe(before);
  const plain = await add({ heading: 'N' });
  expect(plain.getAccessibilitySnapshot()).toMatchObject({
    role: 'article',
    focusable: false,
    tabIndex: null,
  });
});
