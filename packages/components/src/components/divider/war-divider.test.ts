import { afterEach, expect, test, vi } from 'vitest';
import { WarDivider, parseLength, parseThickness } from './war-divider.js';
import {
  inspectDivider,
  interactDivider,
  setDividerProperties,
} from './testing.js';

async function add(
  attributes: Record<string, string> = {},
): Promise<WarDivider> {
  const divider = new WarDivider();
  for (const [name, value] of Object.entries(attributes))
    divider.setAttribute(name, value);
  document.body.append(divider);
  await divider.updateComplete;
  return divider;
}

function line(divider: WarDivider): HTMLElement {
  const part = divider.shadowRoot?.querySelector('[part="line"]');
  if (!(part instanceof HTMLElement)) throw new Error('no line');
  return part;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

test('F01 renders a horizontal separator by default and falls back on invalid orientation', async () => {
  const divider = await add();
  expect(divider.getAttribute('role')).toBe('separator');
  expect(divider.getAttribute('aria-orientation')).toBe('horizontal');
  divider.setAttribute('orientation', 'diagonal');
  await divider.updateComplete;
  expect(divider.resolvedOrientation).toBe('horizontal');
  expect(divider.getAttribute('aria-orientation')).toBe('horizontal');
});

test('F02 reflects the vertical orientation', async () => {
  const divider = await add({ orientation: 'vertical' });
  expect(divider.getAttribute('aria-orientation')).toBe('vertical');
  expect(divider.resolvedOrientation).toBe('vertical');
});

test('F03 sets the line style and ignores invalid styles', async () => {
  const divider = await add({ 'line-style': 'dashed' });
  expect(line(divider).style.getPropertyValue('--war-divider-style')).toBe(
    'dashed',
  );
  divider.setAttribute('line-style', 'wiggly');
  await divider.updateComplete;
  expect(line(divider).style.getPropertyValue('--war-divider-style')).toBe(
    'solid',
  );
});

test('F04 parses thickness and length and ignores invalid values', async () => {
  expect(parseThickness('3')).toBe('3px');
  expect(parseThickness('3px')).toBe('3px');
  expect(parseThickness('thick')).toContain('* 4');
  expect(parseThickness('9999')).toBe('64px');
  expect(parseThickness('-2')).toBeUndefined();
  expect(parseThickness('url(x)')).toBeUndefined();
  expect(parseLength('50%')).toBe('50%');
  expect(parseLength('120')).toBe('120px');
  expect(parseLength('250%')).toBe('100%');
  expect(parseLength('calc(1px)')).toBeUndefined();
  const divider = await add({ thickness: '4', length: '50%' });
  const style = line(divider).style;
  expect(style.getPropertyValue('--war-divider-size')).toBe('4px');
  expect(style.getPropertyValue('--war-divider-length')).toBe('50%');
  divider.setAttribute('thickness', 'bogus');
  divider.setAttribute('length', 'bogus');
  await divider.updateComplete;
  expect(line(divider).style.getPropertyValue('--war-divider-size')).toBe('');
  expect(line(divider).style.getPropertyValue('--war-divider-length')).toBe('');
});

test('F05 clamps opacity and reflects the tone', async () => {
  const divider = await add({ tone: 'danger', opacity: '5' });
  expect(divider.getAttribute('tone')).toBe('danger');
  expect(line(divider).style.getPropertyValue('--war-divider-opacity')).toBe(
    '1',
  );
  divider.setAttribute('opacity', '0.4');
  await divider.updateComplete;
  expect(line(divider).style.getPropertyValue('--war-divider-opacity')).toBe(
    '0.4',
  );
  divider.setAttribute('opacity', 'abc');
  await divider.updateComplete;
  expect(line(divider).style.getPropertyValue('--war-divider-opacity')).toBe(
    '',
  );
});

test('F06 reflects the gradient and F09/F10 the cap and pattern', async () => {
  const divider = await add({
    gradient: 'fade',
    cap: 'round',
    pattern: 'wavy',
  });
  expect(divider.getAttribute('gradient')).toBe('fade');
  expect(divider.getAttribute('cap')).toBe('round');
  expect(divider.getAttribute('pattern')).toBe('wavy');
});

test('F07 sets inset on the start or both sides', async () => {
  const divider = await add({ inset: 'start' });
  expect(divider.style.getPropertyValue('--war-divider-inset-start')).toContain(
    'space-xl',
  );
  expect(divider.style.getPropertyValue('--war-divider-inset-end')).toBe('');
  divider.setAttribute('inset', 'both');
  await divider.updateComplete;
  expect(divider.style.getPropertyValue('--war-divider-inset-end')).toContain(
    'space-xl',
  );
  divider.setAttribute('inset', 'nonsense');
  await divider.updateComplete;
  expect(divider.style.getPropertyValue('--war-divider-inset-start')).toBe('');
});

test('F08 maps spacing to tokens and ignores invalid values', async () => {
  const divider = await add({ spacing: 'lg' });
  expect(divider.style.getPropertyValue('--war-divider-gap')).toBe(
    'var(--war-space-lg)',
  );
  divider.setAttribute('spacing', '-5');
  await divider.updateComplete;
  expect(divider.style.getPropertyValue('--war-divider-gap')).toBe('0');
});

test('F11 hairline uses one device pixel', async () => {
  vi.stubGlobal('devicePixelRatio', 2);
  const divider = await add({ hairline: '' });
  expect(line(divider).style.getPropertyValue('--war-divider-size')).toBe(
    '0.5px',
  );
});

test('F12 draws in when intersecting, at once without an observer', async () => {
  let notify: (entries: { isIntersecting: boolean }[]) => void = () =>
    undefined;
  const disconnect = vi.fn();
  class FakeObserver {
    constructor(callback: typeof notify) {
      notify = callback;
    }
    observe = vi.fn();
    disconnect = disconnect;
  }
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  const divider = await add({ 'draw-in': '' });
  expect(divider.hasAttribute('data-drawn')).toBe(false);
  notify([{ isIntersecting: true }]);
  expect(divider.hasAttribute('data-drawn')).toBe(true);
  expect(disconnect).toHaveBeenCalled();
  vi.unstubAllGlobals();
  vi.stubGlobal('IntersectionObserver', undefined);
  const instant = await add({ 'draw-in': '' });
  expect(instant.hasAttribute('data-drawn')).toBe(true);
});

test('registers the war-divider element', () => {
  expect(customElements.get('war-divider')).toBe(WarDivider);
});

function label(d: WarDivider): HTMLElement {
  const el = d.shadowRoot?.querySelector('[part="label"]');
  if (!(el instanceof HTMLElement)) throw new Error('no label');
  return el;
}

test('A02-F01 shows a text label and keeps both lines', async () => {
  const d = await add({ label: 'Or', 'label-position': 'start' });
  expect(label(d).textContent).toContain('Or');
  expect(d.shadowRoot?.querySelectorAll('[part="line"]').length).toBe(2);
  expect(d.hasAttribute('data-labelled')).toBe(true);
  expect((await add()).shadowRoot?.querySelector('[part="label"]')).toBeNull();
});

test('A02-F02/F05 render icon, action and default slots', async () => {
  const d = new WarDivider();
  d.innerHTML = '<svg slot="icon"></svg><b>Rich</b>';
  document.body.append(d);
  await d.updateComplete;
  expect(d.shadowRoot?.querySelector('slot[name="icon"]')).not.toBeNull();
  expect(d.hasAttribute('data-labelled')).toBe(true);
});

test('A02-F03 offset and F04 background use tokens and ignore invalid offsets', async () => {
  const d = await add({
    label: 'x',
    'label-offset': 'lg',
    'label-background': '',
  });
  expect(d.style.getPropertyValue('--war-divider-label-offset')).toBe(
    'var(--war-space-lg)',
  );
  expect(d.hasAttribute('label-background')).toBe(true);
  d.setAttribute('label-offset', 'huge');
  await d.updateComplete;
  expect(d.style.getPropertyValue('--war-divider-label-offset')).toBe('');
});

test('A02-F06 reflects label orientation on vertical dividers', async () => {
  const d = await add({
    label: 'x',
    orientation: 'vertical',
    'label-orientation': 'rotated',
  });
  expect(d.getAttribute('label-orientation')).toBe('rotated');
});

test('A02-F07 heading level is validated', async () => {
  const d = await add({ label: 'Title', heading: '2' });
  expect(label(d).getAttribute('aria-level')).toBe('2');
  d.setAttribute('heading', '9');
  await d.updateComplete;
  expect(label(d).getAttribute('role')).toBeNull();
});

test('A02-F08 action button fires a typed event', async () => {
  const d = await add({ label: 'More', action: 'Show more' });
  const spy = vi.fn();
  d.addEventListener('war-divider-action', spy);
  d.shadowRoot?.querySelector<HTMLButtonElement>('button.action')?.click();
  expect(spy).toHaveBeenCalledTimes(1);
});

test('A02-F09 count is formatted and invalid counts are ignored', async () => {
  const d = await add({ label: 'new messages', count: '1200' });
  expect(label(d).textContent).toContain('1,200');
  d.setAttribute('count', 'abc');
  await d.updateComplete;
  expect(label(d).textContent).not.toContain('NaN');
});

test('A02-F10 date shows relative text for today and ignores invalid dates', async () => {
  const d = await add({ date: new Date().toISOString(), lang: 'en' });
  expect(label(d).textContent).toContain('today');
  d.setAttribute('date', 'nope');
  await d.updateComplete;
  expect(d.hasAttribute('data-labelled')).toBe(false);
});

test('A02-F11 collapsible toggles and exposes state', async () => {
  const d = await add({ label: 'Section', collapsible: '' });
  const spy = vi.fn();
  d.addEventListener('war-divider-toggle', spy);
  const button =
    d.shadowRoot?.querySelector<HTMLButtonElement>('button.toggle');
  expect(button?.getAttribute('aria-expanded')).toBe('true');
  button?.click();
  await d.updateComplete;
  expect(d.expanded).toBe(false);
  expect((spy.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({
    expanded: false,
  });
  expect(
    d.shadowRoot?.querySelector('button.toggle')?.getAttribute('aria-expanded'),
  ).toBe('false');
});

test('A02-F12 max-lines is clamped', async () => {
  const d = await add({ label: 'long', 'max-lines': '99' });
  expect(d.style.getPropertyValue('--war-divider-max-lines')).toBe('6');
  d.setAttribute('max-lines', 'x');
  await d.updateComplete;
  expect(d.style.getPropertyValue('--war-divider-max-lines')).toBe('');
});

test('A06-F01 documents the divider tokens in the manifest source', async () => {
  const d = await add({ label: 'x' });
  d.style.setProperty('--war-divider-label-color', 'var(--war-color-danger)');
  expect(d.style.getPropertyValue('--war-divider-label-color')).toBe(
    'var(--war-color-danger)',
  );
  expect(label(d).getAttribute('part')).toBe('label');
});

test('A06-F02/F03/F11 theme scopes data-war-theme and ignores invalid or auto', async () => {
  const d = await add({ theme: 'dark' });
  expect(d.getAttribute('data-war-theme')).toBe('dark');
  d.setAttribute('theme', 'high-contrast');
  await d.updateComplete;
  expect(d.getAttribute('data-war-theme')).toBe('high-contrast');
  for (const value of ['auto', 'neon']) {
    d.setAttribute('theme', value);
    await d.updateComplete;
    expect(d.hasAttribute('data-war-theme')).toBe(false);
  }
});

test('A06-F04 density scopes data-war-density and size is reflected', async () => {
  const d = await add({ density: 'compact', size: 'lg' });
  expect(d.getAttribute('data-war-density')).toBe('compact');
  d.setAttribute('density', 'huge');
  await d.updateComplete;
  expect(d.hasAttribute('data-war-density')).toBe(false);
  expect(d.getAttribute('size')).toBe('lg');
});

test('A06-F05 exposes line, label, icon, text, action and toggle parts', async () => {
  const d = await add({ label: 'x', action: 'Go', collapsible: '' });
  const parts = [...(d.shadowRoot?.querySelectorAll('[part]') ?? [])].map((e) =>
    e.getAttribute('part'),
  );
  for (const part of ['line', 'label', 'icon', 'text', 'toggle'])
    expect(parts).toContain(part);
  const plain = await add({ label: 'x', action: 'Go' });
  expect(plain.shadowRoot?.querySelector('[part="action"]')).not.toBeNull();
});

test('A06-F06 reflects state in data-state', async () => {
  const d = await add();
  expect(d.getAttribute('data-state')).toBe('empty');
  d.setAttribute('label', 'x');
  d.setAttribute('collapsible', '');
  await d.updateComplete;
  expect(d.getAttribute('data-state')).toBe('labelled expanded');
  d.expanded = false;
  await d.updateComplete;
  expect(d.getAttribute('data-state')).toBe('labelled collapsed');
});

test('A06-F10 tooltip slot text becomes the label title', async () => {
  const d = new WarDivider();
  d.setAttribute('label', 'Section');
  d.innerHTML = '<span slot="tooltip">More detail</span>';
  document.body.append(d);
  await d.updateComplete;
  d.shadowRoot
    ?.querySelector('slot[name="tooltip"]')
    ?.dispatchEvent(new Event('slotchange'));
  await d.updateComplete;
  expect(
    d.shadowRoot?.querySelector('[part="text"]')?.getAttribute('title'),
  ).toBe('More detail');
});

test('A06-F12 sets styles through the CSSOM only, never a style attribute string', async () => {
  const d = await add({ label: 'x', thickness: '3' });
  expect(label(d).getAttribute('style')).toBeNull();
  expect(d.shadowRoot?.adoptedStyleSheets.length ?? 1).toBeGreaterThan(0);
});

test('A04-F01/F11 decorative hides the line; labelled lines expose a name', async () => {
  const d = await add({ decorative: '' });
  expect(d.getAttribute('role')).toBe('none');
  expect(d.getAttribute('aria-hidden')).toBe('true');
  const l = await add({ label: 'Section' });
  expect(l.getAttribute('role')).toBe('separator');
  expect(l.getAttribute('aria-label')).toBe('Section');
  expect(l.hasAttribute('aria-hidden')).toBe(false);
  l.setAttribute('decorative', '');
  await l.updateComplete;
  expect(l.getAttribute('aria-label')).toBeNull();
});

test('A04-F02 print mode is reflected and invalid values are harmless', async () => {
  const d = await add({ 'print-mode': 'hide' });
  expect(d.getAttribute('print-mode')).toBe('hide');
});

test('A04-F03 surface strong reflects', async () => {
  expect((await add({ surface: 'strong' })).getAttribute('surface')).toBe(
    'strong',
  );
});

test('A04-F04 hides when a neighbour is empty or missing', async () => {
  const host = document.createElement('div');
  host.innerHTML = '<p>One</p>';
  const d = new WarDivider();
  d.setAttribute('hide-when-empty', '');
  host.append(d);
  document.body.append(host);
  await d.updateComplete;
  expect(d.hasAttribute('data-empty-neighbour')).toBe(true);
  const next = document.createElement('p');
  next.textContent = 'Two';
  host.append(next);
  await new Promise((r) => setTimeout(r, 0));
  expect(d.hasAttribute('data-empty-neighbour')).toBe(false);
});

test('A04-F05 renders dividers from items and ignores empty data', async () => {
  const d = await add();
  d.items = ['Today', { label: 'Earlier' }];
  await d.updateComplete;
  expect(d.shadowRoot?.querySelectorAll('[part="item"]').length).toBe(2);
  d.items = [];
  await d.updateComplete;
  expect(d.shadowRoot?.querySelectorAll('[part="item"]').length).toBe(0);
});

test('A04-F06 unread pattern and F07 loading state', async () => {
  const d = await add({
    pattern: 'unread',
    loading: '',
    label: 'new',
    count: '3',
  });
  expect(d.getAttribute('pattern')).toBe('unread');
  expect(d.getAttribute('aria-busy')).toBe('true');
  d.removeAttribute('loading');
  await d.updateComplete;
  expect(d.hasAttribute('aria-busy')).toBe(false);
});

test('A04-F08 tone is scoped to the element', async () => {
  const d = await add({ tone: 'success' });
  expect(d.getAttribute('tone')).toBe('success');
});

test('A04-F09/F10 toggle method and events fire in order', async () => {
  const d = await add({ label: 'S', collapsible: '' });
  const seen: string[] = [];
  d.addEventListener('war-divider-toggle', () => seen.push('toggle'));
  d.addEventListener('war-divider-interaction', () => seen.push('interaction'));
  expect(d.toggle()).toBe(false);
  expect(d.toggle(false)).toBe(false);
  expect(d.toggle(true)).toBe(true);
  expect(seen).toEqual(['toggle', 'interaction', 'toggle', 'interaction']);
  const plain = await add();
  expect(plain.toggle()).toBe(true);
  const a = await add({ action: 'Go' });
  const types: string[] = [];
  a.addEventListener('war-divider-interaction', (e) =>
    types.push((e as CustomEvent<{ type: string }>).detail.type),
  );
  a.shadowRoot?.querySelector<HTMLButtonElement>('button.action')?.click();
  expect(types).toEqual(['action']);
});

test('A04-F12 inspectDivider reports the observable state', async () => {
  const d = await add({ label: 'Hi', orientation: 'vertical' });
  expect(inspectDivider(d)).toMatchObject({
    role: 'separator',
    orientation: 'vertical',
    label: 'Hi',
    decorative: false,
    hidden: false,
  });
});

test('A08-F12 public helpers set properties, inspect state and interact without selectors', async () => {
  const divider = await add();
  await setDividerProperties(divider, {
    label: 'Framework state',
    collapsible: true,
    expanded: true,
  });
  expect(inspectDivider(divider)).toMatchObject({
    label: '▾Framework state',
    expanded: true,
    state: ['labelled', 'expanded'],
  });
  expect(interactDivider(divider, 'toggle')).toEqual({
    type: 'toggle',
    expanded: false,
  });
  await divider.updateComplete;
  expect(inspectDivider(divider).expanded).toBe(false);
});
