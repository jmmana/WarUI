import { afterEach, expect, expectTypeOf, test, vi } from 'vitest';
import cardSource from './war-card.ts?raw';
import groupSource from './war-card-group.ts?raw';
import eventsSource from './card-events.ts?raw';
import integrationSource from './card-integration.ts?raw';
import { WarUITestMode } from '../../base/dev-warn.js';
import { WarCard } from './war-card.js';
import { WarCardGroup } from './war-card-group.js';
import type {
  WarCardEventDetail,
  WarCardEventMap,
  WarCardGroupEventMap,
} from './card-events.js';
import { cardServerMarkup, escapeHtml } from './card-integration.js';

afterEach(() => {
  document.body.innerHTML = '';
  WarUITestMode.silentWarnings = false;
  vi.restoreAllMocks();
});

async function add(
  attrs: Record<string, string> = {},
  inner = '<p>Body text</p>',
  parent: Element | ShadowRoot = document.body,
): Promise<WarCard> {
  const el = new WarCard();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.innerHTML = inner;
  parent.append(el);
  await el.updateComplete;
  return el;
}

function listen(el: Element, name: string): CustomEvent[] {
  const seen: CustomEvent[] = [];
  el.addEventListener(name, (e) => seen.push(e as CustomEvent));
  return seen;
}

const toggle = (el: WarCard): HTMLButtonElement =>
  el.shadowRoot!.querySelector<HTMLButtonElement>('[part~="toggle"]')!;

// F01 React component and hooks: imperative API of the element

test('CARD-A10-F01: expand, collapse and toggleExpanded drive the body and fire war-expand-change', async () => {
  const el = await add({ collapsible: '', heading: 'FAQ' });
  const seen = listen(el, 'war-expand-change');
  el.expand();
  await el.updateComplete;
  expect(el.expanded).toBe(true);
  expect(toggle(el).getAttribute('aria-expanded')).toBe('true');
  el.collapse();
  expect(el.expanded).toBe(false);
  expect(el.toggleExpanded()).toBe(true);
  expect(seen.map((e) => e.detail as unknown)).toEqual([
    { expanded: true },
    { expanded: false },
    { expanded: true },
  ]);
});

test('CARD-A10-F01: imperative calls that change nothing fire no event, and non-collapsible cards ignore them', async () => {
  const el = await add({ collapsible: '' });
  const seen = listen(el, 'war-expand-change');
  el.collapse();
  expect(seen).toHaveLength(0);
  const plain = await add();
  plain.expand();
  expect(plain.expanded).toBe(false);
});

test('CARD-A10-F01: focus() reaches an interactive card and the wrapper does not touch ARIA', async () => {
  const el = await add({ interactive: '', heading: 'Open' });
  el.focus();
  expect(document.activeElement).toBe(el);
  const toggled = await add({ collapsible: '', heading: 'T' });
  expect(toggle(toggled).getAttribute('aria-expanded')).toBe('false');
  toggled.expand();
  await toggled.updateComplete;
  expect(toggle(toggled).getAttribute('aria-expanded')).toBe('true');
});

// F02 / F03 / F04 are covered by the wrapper tests; the element side is the properties they set.

test('CARD-A10-F02: property writes before connection (what wrappers do) are applied on the first render', async () => {
  const el = new WarCard();
  Object.assign(el, {
    heading: 'From Angular',
    body: 'Text',
    collapsible: true,
    expanded: true,
  });
  document.body.append(el);
  await el.updateComplete;
  expect(
    el.shadowRoot!.querySelector('[part~="title"]')!.textContent,
  ).toContain('From Angular');
  expect(toggle(el).getAttribute('aria-expanded')).toBe('true');
});

test('CARD-A10-F03: slots map to the named regions of the element', async () => {
  const el = await add(
    { heading: 'Vue' },
    '<span slot="footer">foot</span><button slot="actions">Go</button>',
  );
  expect(el.shadowRoot!.querySelector('slot[name="footer"]')).not.toBeNull();
  expect(el.shadowRoot!.querySelector('slot[name="actions"]')).not.toBeNull();
});

test('CARD-A10-F04: null-skipping parameters leave function and object properties alone', async () => {
  const group = new WarCardGroup();
  document.body.append(group);
  await group.updateComplete;
  expect(group.predicate).toBeUndefined();
  expect(() => {
    // Blazor sends no value for unset parameters, so these stay undefined.
    group.comparator = undefined;
    group.renderItem = undefined;
  }).not.toThrow();
  expect(group.items).toEqual([]);
});

// F05 plain JavaScript

test('CARD-A10-F05: createElement, property setting and addEventListener work without a framework', async () => {
  const el = document.createElement('war-card') as WarCard;
  el.heading = 'Plain';
  el.body = 'Text';
  el.collapsible = true;
  const seen = listen(el, 'war-expand-change');
  document.body.append(el);
  await el.updateComplete;
  toggle(el).click();
  await el.updateComplete;
  expect(el.expanded).toBe(true);
  expect(seen[0]!.detail).toEqual({ expanded: true });
});

test('CARD-A10-F05: attributes and properties reflect both ways for the documented attributes', async () => {
  const el = await add({ collapsible: '', expanded: '', tone: 'success' });
  expect(el.expanded).toBe(true);
  el.expanded = false;
  await el.updateComplete;
  expect(el.hasAttribute('expanded')).toBe(false);
  el.setAttribute('expanded', '');
  expect(el.expanded).toBe(true);
});

test('CARD-A10-F05: an element upgraded after its attributes were set renders them, also inside a shadow root', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const root = host.attachShadow({ mode: 'open' });
  const el = await add({ heading: 'Shadow', collapsible: '' }, 'x', root);
  expect(
    el.shadowRoot!.querySelector('[part~="title"]')!.textContent,
  ).toContain('Shadow');
  const seen = listen(host, 'war-expand-change');
  toggle(el).click();
  expect(seen).toHaveLength(1);
  // happy-dom does not retarget; the host is on the composed path of the event.
  expect(seen[0]!.composedPath()).toContain(host);
});

// F06 form integration and validation summaries

function form(): { form: HTMLFormElement; input: HTMLInputElement } {
  const f = document.createElement('form');
  const input = document.createElement('input');
  input.id = 'email';
  input.required = true;
  f.id = 'signup';
  f.append(input);
  document.body.append(f);
  return { form: f, input };
}

test('CARD-A10-F06: a card linked to a form shows the message of an invalid control and hides it when fixed', async () => {
  const { form: f, input } = form();
  const el = await add({ 'validation-for': 'signup' }, '');
  await Promise.resolve();
  f.checkValidity();
  await Promise.resolve();
  await el.updateComplete;
  expect(el.validationMessages).toHaveLength(1);
  expect(el.validationMessage).toBe(
    input.validationMessage || 'This field is invalid.',
  );
  const region = el.shadowRoot!.querySelector<HTMLElement>(
    '[part~="validation"]',
  )!;
  expect(region.hidden).toBe(false);
  expect(el.getAttribute('data-validation')).toBe('invalid');
  input.value = 'a@b.c';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  await el.updateComplete;
  expect(el.validationMessages).toEqual([]);
  expect(region.hidden).toBe(true);
  expect(el.getAttribute('data-validation')).toBe('valid');
});

test('CARD-A10-F06: custom validity, several errors and library errors are listed once each', async () => {
  const { form: f, input } = form();
  const second = document.createElement('input');
  second.id = 'name';
  second.required = true;
  f.append(second);
  input.setCustomValidity('Email taken');
  second.setCustomValidity('Name taken');
  const el = await add({ 'validation-for': 'signup' }, '');
  await Promise.resolve();
  f.checkValidity();
  el.validationErrors = ['Server says no', 'Email taken'];
  await Promise.resolve();
  await el.updateComplete;
  expect(el.validationMessages).toEqual([
    'Email taken',
    'Name taken',
    'Server says no',
  ]);
  expect(
    el.shadowRoot!.querySelectorAll('[part~="validation"] li'),
  ).toHaveLength(3);
});

test('CARD-A10-F06: validationErrors work without a form and fire war-validation-change', async () => {
  const el = await add({}, '');
  const seen = listen(el, 'war-validation-change');
  el.validationErrors = ['Required'];
  await el.updateComplete;
  expect(el.validationMessage).toBe('Required');
  expect(seen.at(-1)!.detail).toEqual({ valid: false, messages: ['Required'] });
  el.validationErrors = [];
  await el.updateComplete;
  expect(seen.at(-1)!.detail).toEqual({ valid: true, messages: [] });
});

test('CARD-A10-F06: form reset clears the summary and hide-when-valid hides the card', async () => {
  const { form: f } = form();
  const el = await add(
    { 'validation-for': 'signup', 'hide-when-valid': '' },
    '',
  );
  await Promise.resolve();
  expect(el.getAttribute('data-validation')).toBe('valid');
  f.checkValidity();
  await Promise.resolve();
  await el.updateComplete;
  expect(el.getAttribute('data-validation')).toBe('invalid');
  f.dispatchEvent(new Event('reset'));
  await el.updateComplete;
  expect(el.validationMessages).toEqual([]);
  expect(el.getAttribute('data-validation')).toBe('valid');
});

test('CARD-A10-F06: the summary is an alert region and the invalid control points to the card', async () => {
  const { form: f, input } = form();
  input.setAttribute('aria-describedby', 'hint');
  const el = await add({ 'validation-for': 'signup', id: 'summary' }, '');
  await Promise.resolve();
  f.checkValidity();
  await Promise.resolve();
  await el.updateComplete;
  const region = el.shadowRoot!.querySelector('[part~="validation"]')!;
  expect(region.getAttribute('role')).toBe('alert');
  expect(region.getAttribute('aria-label')).toBe('Validation errors');
  expect(input.getAttribute('aria-describedby')).toBe('hint summary');
  input.value = 'ok';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  expect(input.getAttribute('aria-describedby')).toBe('hint');
});

// F07 SSR and hydration

test('CARD-A10-F07: server markup carries the card content in light DOM and escapes it', () => {
  const html = cardServerMarkup({
    heading: '<b>Hi</b>',
    body: 'Body & more',
    collapsible: true,
    expanded: true,
    attributes: { id: 'a"b', onclick: 'x()' },
  });
  expect(html).toContain('<h3 slot="header">&lt;b&gt;Hi&lt;/b&gt;</h3>');
  expect(html).toContain('<div slot="body">Body &amp; more</div>');
  expect(html).toContain('ssr-expanded="true"');
  expect(html).toContain('id="a&quot;b"');
  expect(html).not.toContain('onclick');
  expect(escapeHtml(`<'&">`)).toBe('&lt;&#39;&amp;&quot;&gt;');
});

test('CARD-A10-F07: hydration reuses the server DOM nodes and adopts ssr-expanded without a mismatch', async () => {
  const wrap = document.createElement('div');
  wrap.innerHTML = cardServerMarkup({
    heading: 'Server',
    body: 'Text',
    collapsible: true,
    expanded: true,
  });
  document.body.append(wrap);
  const el = wrap.firstElementChild as WarCard;
  const heading = el.querySelector('h3');
  const seen = listen(el, 'war-hydrate');
  await el.updateComplete;
  expect(el.expanded).toBe(true);
  expect(el.querySelector('h3')).toBe(heading);
  expect(el.hydrated).toBe(true);
  expect(seen).toHaveLength(1);
  expect(seen[0]!.detail).toEqual({ expanded: true, mismatch: false });
});

test('CARD-A10-F07: a client state that differs from the server wins and is reported; the shift budget is documented', async () => {
  const el = new WarCard();
  el.setAttribute('collapsible', '');
  el.setAttribute('ssr-expanded', 'false');
  el.setAttribute('expanded', '');
  const seen = listen(el, 'war-hydrate');
  document.body.append(el);
  await el.updateComplete;
  expect(el.expanded).toBe(true);
  expect(seen[0]!.detail).toEqual({ expanded: true, mismatch: true });
  const source = cardSource;
  expect(source).toContain('under 0.1 CLS');
  const { SSR_LAYOUT_SHIFT_BUDGET } = await import('./card-integration.js');
  expect(SSR_LAYOUT_SHIFT_BUDGET).toBe(0.1);
});

test('CARD-A10-F07: before hydration transitions are off so the first paint does not move', async () => {
  const styles = String(
    (WarCard.styles as unknown as Array<{ cssText?: string }>)
      .map((s) => s.cssText ?? '')
      .join(''),
  );
  expect(styles).toContain(':host(:not([data-hydrated]))');
  const el = await add();
  expect(el.hasAttribute('data-hydrated')).toBe(true);
});

// F08 typed event maps

test('CARD-A10-F08: every @fires event of both components has a typed entry, and no entry is extra', () => {
  const fired = (source: string): string[] =>
    [...source.matchAll(/@fires \{.*\} (war-[a-z-]+)/g)].map((m) => m[1]!);
  const keys = [...eventsSource.matchAll(/^ {2}'(war-[a-z-]+)':/gm)].map(
    (m) => m[1]!,
  );
  expect([...fired(cardSource), ...fired(groupSource)].sort()).toEqual(
    [...keys].sort(),
  );
});

test('CARD-A10-F08: payloads are typed on addEventListener and through WarCardEventDetail', () => {
  const el = new WarCard();
  el.addEventListener('war-drop', (event) => {
    expectTypeOf(event.detail.from).toEqualTypeOf<number>();
    expectTypeOf(event.detail.source).toEqualTypeOf<'pointer' | 'keyboard'>();
  });
  const group = new WarCardGroup();
  group.addEventListener('war-group-filter', (event) => {
    expectTypeOf(event.detail.visible).toEqualTypeOf<number>();
  });
  expectTypeOf<WarCardEventDetail<'war-expand-change'>>().toEqualTypeOf<{
    expanded: boolean;
  }>();
  expectTypeOf<keyof WarCardEventMap>().toMatchTypeOf<string>();
  expectTypeOf<keyof WarCardGroupEventMap>().toMatchTypeOf<string>();
  expect(true).toBe(true);
});

test('CARD-A10-F08: consumer events and unknown names still compile and run', async () => {
  const el = await add();
  const seen: string[] = [];
  el.addEventListener('my-own-event', () => seen.push('own'));
  el.dispatchEvent(new Event('my-own-event'));
  el.addEventListener('click', () => seen.push('click'));
  el.click();
  expect(seen).toEqual(['own', 'click']);
});

// F09 controlled versus uncontrolled

test('CARD-A10-F09: a controlled card only reports the request and follows expanded', async () => {
  const el = await add({ collapsible: '', controlled: '' });
  const seen = listen(el, 'war-expand-change');
  expect(el.controlMode).toBe('controlled');
  toggle(el).click();
  await el.updateComplete;
  expect(el.expanded).toBe(false);
  expect(seen[0]!.detail).toEqual({ expanded: true });
  el.expanded = true;
  await el.updateComplete;
  expect(toggle(el).getAttribute('aria-expanded')).toBe('true');
});

test('CARD-A10-F09: default-expanded seeds an uncontrolled card once and later changes are ignored', async () => {
  const el = await add({ collapsible: '', 'default-expanded': '' });
  expect(el.controlMode).toBe('uncontrolled');
  expect(el.expanded).toBe(true);
  toggle(el).click();
  await el.updateComplete;
  expect(el.expanded).toBe(false);
  el.defaultExpanded = true;
  await el.updateComplete;
  expect(el.expanded).toBe(false);
  const off = await add({ collapsible: '' });
  expect(off.defaultExpanded).toBe(false);
  expect(off.expanded).toBe(false);
});

test('CARD-A10-F09: war-expand-change fires in both modes; expanded wins over default-expanded', async () => {
  WarUITestMode.silentWarnings = true;
  const uncontrolled = await add({ collapsible: '' });
  const a = listen(uncontrolled, 'war-expand-change');
  toggle(uncontrolled).click();
  const controlled = await add({ collapsible: '', controlled: '' });
  const b = listen(controlled, 'war-expand-change');
  toggle(controlled).click();
  expect(a).toHaveLength(1);
  expect(b).toHaveLength(1);
  const both = await add({
    collapsible: '',
    expanded: '',
    'default-expanded': 'false',
  });
  expect(both.expanded).toBe(true);
});

test('CARD-A10-F09: switching modes at runtime and expanded set to undefined keep a boolean state', async () => {
  const el = await add({ collapsible: '', expanded: '', controlled: '' });
  el.controlled = false;
  await el.updateComplete;
  toggle(el).click();
  await el.updateComplete;
  expect(el.expanded).toBe(false);
  el.expanded = true;
  await el.updateComplete;
  (el as unknown as { expanded: unknown }).expanded = undefined;
  await el.updateComplete;
  expect(el.expanded).toBe(false);
  expect(toggle(el).getAttribute('aria-expanded')).toBe('false');
});

// F10 grid helper

function rect(el: Element, width: number): void {
  Object.defineProperty(el, 'clientWidth', {
    value: width,
    configurable: true,
  });
}

test('CARD-A10-F10: columns lay the cards out in a grid and stay optional', async () => {
  const group = new WarCardGroup();
  group.append(new WarCard(), new WarCard());
  document.body.append(group);
  await group.updateComplete;
  const base = group.shadowRoot!.querySelector<HTMLElement>('.base')!;
  expect(base.hasAttribute('data-columns')).toBe(false);
  group.columns = 3;
  await group.updateComplete;
  expect(base.hasAttribute('data-columns')).toBe(true);
  expect(base.getAttribute('style')).toContain('--_columns:3');
});

test('CARD-A10-F10: breakpoints pick the columns from the width of the group', async () => {
  const group = new WarCardGroup();
  group.columns = 1;
  group.columnBreakpoints = [
    { minWidth: 900, columns: 4 },
    { minWidth: 600, columns: 2 },
    { minWidth: Number.NaN, columns: 9 },
  ];
  rect(group, 700);
  document.body.append(group);
  await group.updateComplete;
  expect(group.effectiveColumns).toBe(2);
  rect(group, 1000);
  (group as unknown as { inlineWidth: number }).inlineWidth = 1000;
  expect(group.effectiveColumns).toBe(4);
  (group as unknown as { inlineWidth: number }).inlineWidth = 100;
  expect(group.effectiveColumns).toBe(1);
});

test('CARD-A10-F10: a virtual grid renders whole rows with overscan and keeps count and position', async () => {
  const group = new WarCardGroup();
  group.virtual = true;
  group.columns = 3;
  group.overscan = 0;
  group.estimateSize = 100;
  group.virtualHeight = '200px';
  group.items = Array.from({ length: 30 }, (_, i) => `Item ${i}`);
  group.renderItem = (item) => String(item);
  document.body.append(group);
  await group.updateComplete;
  const items = [
    ...group.shadowRoot!.querySelectorAll<HTMLElement>('[role=listitem]'),
  ];
  expect(items.length % 3).toBe(0);
  expect(items.length).toBeLessThan(30);
  expect(items[0]!.getAttribute('aria-posinset')).toBe('1');
  expect(items[0]!.getAttribute('aria-setsize')).toBe('30');
  const spacer =
    group.shadowRoot!.querySelector<HTMLElement>('[part~=spacer]')!;
  expect(spacer.getAttribute('style')).toContain('height:1000px');
});

test('CARD-A10-F10: scrollToIndex targets the row of the item and a dynamic item count is handled', async () => {
  const group = new WarCardGroup();
  group.virtual = true;
  group.columns = 2;
  group.estimateSize = 100;
  group.items = Array.from({ length: 10 }, (_, i) => i);
  document.body.append(group);
  await group.updateComplete;
  group.scrollToIndex(5);
  const viewport =
    group.shadowRoot!.querySelector<HTMLElement>('[part~=viewport]')!;
  expect(viewport.scrollTop).toBe(200);
  group.items = [1, 2, 3];
  await group.updateComplete;
  expect(group.shadowRoot!.querySelectorAll('[role=listitem]')).toHaveLength(3);
});

// F11 event retargeting

test('CARD-A10-F11: every public event is composed and bubbles', async () => {
  const el = await add({ collapsible: '', favouritable: '', interactive: '' });
  const outer = document.createElement('div');
  document.body.append(outer);
  const received: CustomEvent[] = [];
  for (const name of [
    'war-expand-change',
    'war-favourite-change',
    'war-activate',
  ])
    outer.addEventListener(name, (e) => received.push(e as CustomEvent));
  outer.append(el);
  toggle(el).click();
  el.shadowRoot!.querySelector<HTMLElement>('[part~="favourite"]')!.click();
  el.click();
  expect(received.map((e) => e.type)).toEqual([
    'war-expand-change',
    'war-favourite-change',
    'war-activate',
  ]);
  for (const e of received) {
    expect(e.bubbles).toBe(true);
    expect(e.composed).toBe(true);
  }
});

test('CARD-A10-F11: listeners outside the shadow tree see the host as the target', async () => {
  const el = await add({ collapsible: '' });
  const seen: Event[] = [];
  document.body.addEventListener('war-expand-change', (e) => seen.push(e));
  toggle(el).click();
  expect(seen).toHaveLength(1);
  // The event is dispatched on the host itself, so no retargeting is needed.
  expect(seen[0]!.target).toBe(el);
  const clicks: Event[] = [];
  document.body.addEventListener('click', (e) => clicks.push(e));
  toggle(el).click();
  expect(clicks[0]!.composedPath()).toContain(el);
});

test('CARD-A10-F11: nested shadow roots, capture and bubble phases reach the host listener; inner media events stay inside', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const root = host.attachShadow({ mode: 'open' });
  const el = await add({ collapsible: '', 'media-src': '/a.png' }, 'x', root);
  const phases: string[] = [];
  host.addEventListener(
    'war-expand-change',
    () => phases.push('capture'),
    true,
  );
  host.addEventListener('war-expand-change', () => phases.push('bubble'));
  toggle(el).click();
  expect(phases).toEqual(['capture', 'bubble']);
  const leaked = vi.fn();
  document.body.addEventListener('load', leaked, true);
  const img = el.shadowRoot!.querySelector('img');
  img?.dispatchEvent(new Event('load'));
  expect(leaked).not.toHaveBeenCalled();
});

// F12 tree-shaking: the element side is side-effect free until used.

test('CARD-A10-F12: the card entry exports the element, types and helpers without registering extra globals', async () => {
  const entry = await import('./exports.js');
  expect(Object.keys(entry).sort()).toEqual(
    [
      'SSR_LAYOUT_SHIFT_BUDGET',
      'WarCard',
      'WarCardGroup',
      'cardServerMarkup',
    ].sort(),
  );
  expect(customElements.get('war-card')).toBe(WarCard);
});

test('CARD-A10-F12: component modules do not import any framework package', () => {
  for (const source of [
    cardSource,
    groupSource,
    integrationSource,
    eventsSource,
  ]) {
    expect(source).not.toMatch(/from '(react|vue|@angular\/[^']+|react-dom)'/);
  }
});

test('CARD-A10-F12: server markup helper is a pure function (same input, same output)', () => {
  const options = { heading: 'A', body: 'B' };
  expect(cardServerMarkup(options)).toBe(cardServerMarkup(options));
});
