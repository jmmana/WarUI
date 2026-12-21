import { afterEach, expect, test, vi } from 'vitest';
import { WarFab } from './war-fab.js';
import {
  computeAvoidInset,
  isShownIn,
  isEmbedded,
  computeKeyboardInset,
  isRouteMatch,
  parseOffset,
  parsePrintHidden,
  parseResponsive,
  parseShowIn,
  parseStoredPoint,
  parseZIndex,
  resolveResponsive,
  computeScrollStep,
  computeSnapPoint,
  computeStackOffsets,
} from './fab-placement.js';

async function add(
  attributes: Record<string, string> = {},
  parent: HTMLElement = document.body,
): Promise<WarFab> {
  const fab = new WarFab();
  fab.setAttribute('icon', '+');
  fab.setAttribute('label', 'Create');
  for (const [name, value] of Object.entries(attributes))
    fab.setAttribute(name, value);
  parent.append(fab);
  await fab.updateComplete;
  return fab;
}

function css(): string {
  const flat = (value: unknown): string =>
    Array.isArray(value) ? value.map(flat).join('\n') : String(value);
  return flat(WarFab.styles).replace(/\s+/g, ' ');
}

const defined: [object, string, PropertyDescriptor | undefined][] = [];
function define(target: object, name: string, value: unknown): void {
  defined.push([target, name, Object.getOwnPropertyDescriptor(target, name)]);
  Object.defineProperty(target, name, {
    value,
    configurable: true,
    writable: true,
  });
}

function scroll(y: number, target: EventTarget = window): void {
  if (target === window) define(window, 'scrollY', y);
  else define(target, 'scrollTop', y);
  target.dispatchEvent(new Event('scroll'));
}

function rect(box: Partial<DOMRect>): () => DOMRect {
  const full = { left: 0, top: 0, right: 0, bottom: 0, ...box };
  const width = full.right - full.left;
  const height = full.bottom - full.top;
  return () =>
    ({ ...full, width, height, x: full.left, y: full.top }) as DOMRect;
}

function pointer(
  type: string,
  init: { x: number; y: number },
  target: EventTarget,
): void {
  const event = new MouseEvent(type, {
    bubbles: true,
    clientX: init.x,
    clientY: init.y,
  });
  Object.defineProperty(event, 'pointerId', { value: 1 });
  target.dispatchEvent(event);
}

afterEach(() => {
  vi.useRealTimers();
  for (const [target, name, descriptor] of defined.splice(0).reverse()) {
    if (descriptor) Object.defineProperty(target, name, descriptor);
    else Reflect.deleteProperty(target, name);
  }
  document.body.replaceChildren();
  localStorage.clear();
});

// FAB-A03-F01
test('FAB-A03-F01 parses every position and exposes it as data-position', async () => {
  for (const position of [
    'top-start',
    'top',
    'top-end',
    'start',
    'end',
    'bottom-start',
    'bottom',
    'bottom-end',
  ]) {
    const fab = await add({ position });
    expect(fab.getAttribute('data-position')).toBe(position);
  }
});

test('FAB-A03-F01 offset takes one or two numbers and falls back safely', async () => {
  const fab = await add({ position: 'bottom-end', offset: '8 24' });
  expect(fab.style.getPropertyValue('--war-fab-place-x')).toBe('8px');
  expect(fab.style.getPropertyValue('--war-fab-place-y')).toBe('24px');
  expect(parseOffset('12')).toEqual({ x: 12, y: 12 });
  expect(parseOffset('abc')).toEqual({ x: 16, y: 16 });
  expect(parseOffset('1 2 3')).toEqual({ x: 16, y: 16 });
  expect(parseOffset(-5)).toEqual({ x: 0, y: 0 });
  expect(parseOffset(99999)).toEqual({ x: 512, y: 512 });
});

test('FAB-A03-F01 an invalid position leaves the FAB in the page flow and updates dynamically', async () => {
  const fab = await add({ position: 'middle' });
  expect(fab.position).toBeUndefined();
  expect(fab.hasAttribute('data-position')).toBe(false);
  fab.position = 'top';
  await fab.updateComplete;
  expect(fab.getAttribute('data-position')).toBe('top');
  fab.removeAttribute('position');
  await fab.updateComplete;
  expect(fab.hasAttribute('data-position')).toBe(false);
  expect(fab.style.getPropertyValue('--war-fab-place-x')).toBe('');
});

// FAB-A03-F02
test('FAB-A03-F02 mode switches between fixed and anchored', async () => {
  const fab = await add({ position: 'bottom-end' });
  expect(fab.mode).toBe('fixed');
  expect(fab.hasAttribute('data-anchored')).toBe(false);
  fab.mode = 'anchored';
  await fab.updateComplete;
  expect(fab.hasAttribute('data-anchored')).toBe(true);
  fab.mode = 'fixed';
  await fab.updateComplete;
  expect(fab.hasAttribute('data-anchored')).toBe(false);
});

test('FAB-A03-F02 an invalid mode falls back to fixed', async () => {
  const fab = await add({ position: 'bottom-end', mode: 'sticky' });
  expect(fab.mode).toBe('fixed');
  expect(fab.hasAttribute('data-anchored')).toBe(false);
});

test('FAB-A03-F02 anchored mode measures the container instead of the viewport', async () => {
  const box = document.createElement('div');
  document.body.append(box);
  box.getBoundingClientRect = rect({
    left: 0,
    top: 0,
    right: 300,
    bottom: 400,
  });
  const footer = document.createElement('footer');
  footer.getBoundingClientRect = rect({
    left: 0,
    top: 350,
    right: 300,
    bottom: 400,
  });
  box.append(footer);
  const fab = new WarFab();
  fab.setAttribute('label', 'Create');
  fab.setAttribute('position', 'bottom-end');
  fab.setAttribute('mode', 'anchored');
  fab.setAttribute('avoid', 'auto');
  define(fab, 'offsetParent', box);
  fab.getBoundingClientRect = rect({
    left: 240,
    top: 330,
    right: 296,
    bottom: 386,
  });
  box.append(fab);
  await fab.updateComplete;
  expect(fab.style.getPropertyValue('--war-fab-avoid')).toBe('42px');
});

// FAB-A03-F03
test('FAB-A03-F03 computeScrollStep ignores jitter below the threshold and settles on a direction', () => {
  const track = { last: 0, travel: 0 };
  expect(computeScrollStep(track, 4, 10)).toBeUndefined();
  expect(computeScrollStep(track, 2, 10)).toBeUndefined();
  expect(computeScrollStep(track, 14, 10)).toBe('down');
  expect(computeScrollStep(track, 0, 10)).toBe('up');
  expect(computeScrollStep(track, 0, 10)).toBeUndefined();
});

test('FAB-A03-F03 hides when scrolling down and shows again on scroll up, with events', async () => {
  define(document.documentElement, 'scrollHeight', 3000);
  const fab = await add({ position: 'bottom-end', 'hide-on-scroll': '' });
  const events: unknown[] = [];
  fab.addEventListener('war-visibility-change', (e) =>
    events.push((e as CustomEvent).detail),
  );
  scroll(100);
  expect(fab.hasAttribute('data-scroll-hidden')).toBe(true);
  expect(fab.shown).toBe(false);
  scroll(60);
  expect(fab.hasAttribute('data-scroll-hidden')).toBe(false);
  expect(fab.shown).toBe(true);
  expect(events).toEqual([
    { visible: false, reason: 'scroll' },
    { visible: true, reason: 'scroll' },
  ]);
});

test('FAB-A03-F03 the threshold is configurable and short pages never hide', async () => {
  define(document.documentElement, 'scrollHeight', 3000);
  const fab = await add({
    position: 'bottom-end',
    'hide-on-scroll': '',
    'scroll-threshold': '50',
  });
  scroll(30);
  expect(fab.shown).toBe(true);
  scroll(100);
  expect(fab.shown).toBe(false);
  document.body.replaceChildren();
  define(document.documentElement, 'scrollHeight', 770);
  const short = await add({ position: 'bottom-end', 'hide-on-scroll': '' });
  scroll(0);
  scroll(40);
  expect(short.shown).toBe(true);
});

test('FAB-A03-F03 stays visible while focused, shows at the top and watches a scroll-target', async () => {
  define(document.documentElement, 'scrollHeight', 3000);
  const fab = await add({ position: 'bottom-end', 'hide-on-scroll': '' });
  fab.shadowRoot?.querySelector<HTMLElement>('[part="base"]')?.focus();
  scroll(200);
  expect(fab.shown).toBe(true);
  (document.activeElement as HTMLElement | null)?.blur();
  fab.shadowRoot?.querySelector<HTMLElement>('[part="base"]')?.blur();
  document.body.replaceChildren();
  const panel = document.createElement('div');
  panel.id = 'panel';
  define(panel, 'scrollHeight', 2000);
  define(panel, 'clientHeight', 300);
  document.body.append(panel);
  const nested = await add({
    position: 'bottom-end',
    'hide-on-scroll': '',
    'scroll-target': '#panel',
  });
  scroll(500);
  expect(nested.shown).toBe(true);
  scroll(100, panel);
  expect(nested.shown).toBe(false);
  scroll(0, panel);
  expect(nested.shown).toBe(true);
});

// FAB-A03-F04
test('FAB-A03-F04 collapses an extended label while scrolling and expands when idle', async () => {
  vi.useFakeTimers();
  const fab = await add({
    extended: '',
    'collapse-on-scroll': '',
    'collapse-delay': '200',
  });
  const label = () => fab.shadowRoot?.querySelector('[part="label"]');
  const events: unknown[] = [];
  fab.addEventListener('war-collapse-change', (e) =>
    events.push((e as CustomEvent).detail),
  );
  expect(label()?.hasAttribute('data-collapsed')).toBe(false);
  scroll(20);
  await fab.updateComplete;
  expect(fab.collapsed).toBe(true);
  expect(label()?.hasAttribute('data-collapsed')).toBe(true);
  vi.advanceTimersByTime(199);
  expect(fab.collapsed).toBe(true);
  vi.advanceTimersByTime(1);
  await fab.updateComplete;
  expect(fab.collapsed).toBe(false);
  expect(label()?.hasAttribute('data-collapsed')).toBe(false);
  expect(events).toEqual([{ collapsed: true }, { collapsed: false }]);
});

test('FAB-A03-F04 keeps the accessible name and ignores nested scrolling and resize clears it', async () => {
  vi.useFakeTimers();
  const fab = await add({ extended: '', 'collapse-on-scroll': '' });
  const base = fab.shadowRoot?.querySelector('[part="base"]');
  const nested = document.createElement('div');
  document.body.append(nested);
  nested.dispatchEvent(new Event('scroll'));
  expect(fab.collapsed).toBe(false);
  scroll(30);
  await fab.updateComplete;
  expect(base?.getAttribute('aria-label')).toBe('Create');
  window.dispatchEvent(new Event('resize'));
  expect(fab.collapsed).toBe(false);
});

test('FAB-A03-F04 does nothing for a non-extended FAB and invalid delays use the default', async () => {
  vi.useFakeTimers();
  const fab = await add({ 'collapse-on-scroll': '', 'collapse-delay': 'x' });
  scroll(40);
  await fab.updateComplete;
  expect(
    fab.shadowRoot
      ?.querySelector('[part="label"]')
      ?.hasAttribute('data-collapsed'),
  ).toBe(true);
  vi.advanceTimersByTime(300);
  expect(fab.collapsed).toBe(false);
});

// FAB-A03-F05
test('FAB-A03-F05 computeAvoidInset lifts only above overlapping obstacles', () => {
  const fab = { left: 300, right: 356, top: 700, bottom: 756 };
  const edge = 800;
  expect(
    computeAvoidInset(
      fab,
      [{ left: 0, right: 800, top: 740, bottom: 800 }],
      edge,
      16,
      8,
    ),
  ).toBe(52);
  expect(
    computeAvoidInset(
      fab,
      [{ left: 0, right: 100, top: 740, bottom: 800 }],
      edge,
      16,
      8,
    ),
  ).toBe(0);
  expect(
    computeAvoidInset(
      fab,
      [{ left: 0, right: 800, top: 100, bottom: 200 }],
      edge,
      16,
      8,
    ),
  ).toBe(0);
  expect(
    computeAvoidInset(fab, [{ left: 0, right: 0, top: 0, bottom: 0 }], edge, 16, 8),
  ).toBe(0);
});

test('FAB-A03-F05 moves above a footer in auto mode and updates when it appears or goes away', async () => {
  const fab = await add({ position: 'bottom-end', avoid: 'auto' });
  fab.getBoundingClientRect = rect({
    left: 900,
    top: 700,
    right: 956,
    bottom: 756,
  });
  const events: unknown[] = [];
  fab.addEventListener('war-avoid-change', (e) =>
    events.push((e as CustomEvent).detail),
  );
  expect(fab.style.getPropertyValue('--war-fab-avoid')).toBe('');
  const footer = document.createElement('footer');
  footer.getBoundingClientRect = rect({
    left: 0,
    top: 720,
    right: 1024,
    bottom: 768,
  });
  document.body.append(footer);
  fab.refreshPlacement();
  expect(fab.style.getPropertyValue('--war-fab-avoid')).toBe('40px');
  footer.remove();
  fab.refreshPlacement();
  expect(fab.style.getPropertyValue('--war-fab-avoid')).toBe('');
  expect(events).toEqual([{ inset: 40 }, { inset: 0 }]);
});

test('FAB-A03-F05 accepts selectors, ignores invalid ones and top positions', async () => {
  const bar = document.createElement('div');
  bar.className = 'snack';
  bar.getBoundingClientRect = rect({
    left: 0,
    top: 700,
    right: 1024,
    bottom: 768,
  });
  document.body.append(bar);
  const fab = await add({ position: 'bottom-end', avoid: '.snack, [[bad' });
  fab.getBoundingClientRect = rect({
    left: 900,
    top: 700,
    right: 956,
    bottom: 756,
  });
  fab.refreshPlacement();
  expect(fab.style.getPropertyValue('--war-fab-avoid')).toBe('60px');
  const broken = await add({ position: 'bottom-end', avoid: '[[bad' });
  expect(broken.style.getPropertyValue('--war-fab-avoid')).toBe('');
  const top = await add({ position: 'top-end', avoid: '.snack' });
  top.getBoundingClientRect = rect({
    left: 900,
    top: 700,
    right: 956,
    bottom: 756,
  });
  top.refreshPlacement();
  expect(top.style.getPropertyValue('--war-fab-avoid')).toBe('');
});

// FAB-A03-F06
test('FAB-A03-F06 computeStackOffsets accumulates heights and gaps', () => {
  expect(
    computeStackOffsets(
      [
        { priority: 1, height: 56 },
        { priority: 0, height: 40 },
        { priority: 0, height: 40 },
      ],
      12,
    ),
  ).toEqual([0, 68, 120]);
});

test('FAB-A03-F06 stacks FABs of a group by priority and then DOM order', async () => {
  const a = await add({ position: 'bottom-end', group: 'g' });
  const b = await add({ position: 'bottom-end', group: 'g', priority: '5' });
  const c = await add({ position: 'bottom-end', group: 'g' });
  for (const fab of [a, b, c])
    fab.getBoundingClientRect = rect({ top: 0, bottom: 56, right: 56 });
  a.refreshPlacement();
  const stack = (fab: WarFab) => fab.style.getPropertyValue('--war-fab-stack');
  expect(stack(b)).toBe('');
  expect(stack(a)).toBe('68px');
  expect(stack(c)).toBe('136px');
});

test('FAB-A03-F06 leaving a group or changing group-gap restacks the others; other positions are separate', async () => {
  const a = await add({ position: 'bottom-end', group: 'h', 'group-gap': '4' });
  const b = await add({ position: 'bottom-end', group: 'h', 'group-gap': '4' });
  const c = await add({ position: 'bottom-start', group: 'h' });
  for (const fab of [a, b, c])
    fab.getBoundingClientRect = rect({ top: 0, bottom: 40, right: 40 });
  a.refreshPlacement();
  b.refreshPlacement();
  expect(b.style.getPropertyValue('--war-fab-stack')).toBe('44px');
  expect(a.style.getPropertyValue('--war-fab-stack')).toBe('');
  expect(c.style.getPropertyValue('--war-fab-stack')).toBe('');
  a.remove();
  b.refreshPlacement();
  expect(b.style.getPropertyValue('--war-fab-stack')).toBe('');
});

test('FAB-A03-F06 hidden members free their slot', async () => {
  const a = await add({
    position: 'bottom-end',
    group: 'k',
    priority: '1',
    'show-in': '/nowhere',
    route: '/x',
  });
  const b = await add({ position: 'bottom-end', group: 'k' });
  for (const fab of [a, b])
    fab.getBoundingClientRect = rect({ top: 0, bottom: 56, right: 56 });
  b.refreshPlacement();
  expect(a.shown).toBe(false);
  expect(b.style.getPropertyValue('--war-fab-stack')).toBe('');
});

// FAB-A03-F07
test('FAB-A03-F07 isRouteMatch handles segments, wildcards and parameters safely', () => {
  expect(isRouteMatch('/docs/**', '/docs/a/b')).toBe(true);
  expect(isRouteMatch('/docs/**', '/docs')).toBe(true);
  expect(isRouteMatch('/docs/*', '/docs/a/b')).toBe(false);
  expect(isRouteMatch('/users/:id/edit', '/users/7/edit')).toBe(true);
  expect(isRouteMatch('/', '/')).toBe(true);
  expect(isRouteMatch('/a', '/a/?x=1#y')).toBe(true);
  expect(isRouteMatch('/**/**/**/**/**/x', `/${'a/'.repeat(500)}y`)).toBe(false);
  expect(isRouteMatch('/a'.repeat(200), '/a')).toBe(false);
});

test('FAB-A03-F07 isShownIn supports includes, exclusions and empty rules', () => {
  const context = { path: '/docs/x', section: (s: string) => s === '#hero' };
  expect(isShownIn([], context)).toBe(true);
  expect(isShownIn(['/docs/**'], context)).toBe(true);
  expect(isShownIn(['/blog'], context)).toBe(false);
  expect(isShownIn(['/docs/**', '!/docs/x'], context)).toBe(false);
  expect(isShownIn(['#hero'], context)).toBe(true);
  expect(isShownIn(['!#hero'], context)).toBe(false);
  expect(parseShowIn('/a, /b  #c')).toEqual(['/a', '/b', '#c']);
  expect(parseShowIn(['/a', 3, ''])).toEqual(['/a']);
});

test('FAB-A03-F07 shows only on matching routes and follows router changes', async () => {
  const fab = await add({
    position: 'bottom-end',
    'show-in': '/docs/**',
    route: '/blog',
  });
  const events: unknown[] = [];
  fab.addEventListener('war-visibility-change', (e) =>
    events.push((e as CustomEvent).detail),
  );
  expect(fab.shown).toBe(false);
  expect(fab.hasAttribute('data-hidden')).toBe(true);
  fab.route = '/docs/intro';
  await fab.updateComplete;
  expect(fab.shown).toBe(true);
  expect(events).toEqual([{ visible: true, reason: 'route' }]);
});

test('FAB-A03-F07 section rules follow what is in the viewport and a missing section hides the FAB', async () => {
  const section = document.createElement('section');
  section.id = 'pricing';
  section.getBoundingClientRect = rect({ top: 900, bottom: 1200 });
  document.body.append(section);
  const fab = await add({ position: 'bottom-end', 'show-in': '#pricing' });
  expect(fab.shown).toBe(false);
  section.getBoundingClientRect = rect({ top: 100, bottom: 400 });
  scroll(10);
  expect(fab.shown).toBe(true);
  const missing = await add({ position: 'bottom-end', 'show-in': '#nope' });
  expect(missing.shown).toBe(false);
});

// FAB-A03-F08
test('FAB-A03-F08 resolveResponsive applies matching rules in order', () => {
  const rules = parseResponsive(
    '[{"maxWidth":600,"position":"bottom","size":"sm"},{"maxWidth":400,"offset":"4"},{"minWidth":601,"extended":true}]',
  );
  const base = { position: 'bottom-end' as const, offset: undefined };
  expect(resolveResponsive(base, rules, 1000)).toMatchObject({
    position: 'bottom-end',
    extended: true,
    size: undefined,
  });
  expect(resolveResponsive(base, rules, 500)).toMatchObject({
    position: 'bottom',
    size: 'sm',
    offset: { x: 16, y: 16 },
  });
  expect(resolveResponsive(base, rules, 300).offset).toEqual({ x: 4, y: 4 });
});

test('FAB-A03-F08 changes position and size with the viewport width', async () => {
  define(window, 'innerWidth', 1000);
  const responsive = JSON.stringify([
    { maxWidth: 600, position: 'bottom', size: 'sm' },
  ]);
  const fab = await add({ position: 'bottom-end', responsive });
  expect(fab.getAttribute('data-position')).toBe('bottom-end');
  define(window, 'innerWidth', 500);
  window.dispatchEvent(new Event('resize'));
  await fab.updateComplete;
  expect(fab.getAttribute('data-position')).toBe('bottom');
  expect(
    fab.shadowRoot?.querySelector('[part="base"]')?.getAttribute('style'),
  ).toContain('--war-fab-size: 40px');
  define(window, 'innerWidth', 1000);
  window.dispatchEvent(new Event('resize'));
  await fab.updateComplete;
  expect(fab.getAttribute('data-position')).toBe('bottom-end');
});

test('FAB-A03-F08 invalid JSON and bad fields are ignored, and rules can hide or inline the FAB', async () => {
  expect(parseResponsive('{oops')).toEqual([]);
  expect(parseResponsive('{"a":1}')).toEqual([]);
  expect(parseResponsive(7)).toEqual([]);
  define(window, 'innerWidth', 300);
  const fab = await add({
    position: 'bottom-end',
    responsive:
      '[{"maxWidth":400,"position":"nope","size":"xl"},{"maxWidth":400,"hidden":true}]',
  });
  expect(fab.getAttribute('data-position')).toBe('bottom-end');
  expect(fab.shown).toBe(false);
  fab.responsive = [{ maxWidth: 400, position: 'inline' }];
  await fab.updateComplete;
  expect(fab.hasAttribute('data-position')).toBe(false);
  expect(fab.shown).toBe(true);
});

// FAB-A03-F09
function movable(attributes: Record<string, string> = {}): Promise<WarFab> {
  return add({ position: 'bottom-end', movable: '', ...attributes }).then(
    (fab) => {
      fab.getBoundingClientRect = rect({
        left: 900,
        top: 700,
        right: 956,
        bottom: 756,
      });
      return fab;
    },
  );
}

test('FAB-A03-F09 dragging moves the FAB, snaps to the nearest edge and fires war-move', async () => {
  const fab = await movable();
  const moves: unknown[] = [];
  fab.addEventListener('war-move', (e) =>
    moves.push((e as CustomEvent).detail),
  );
  pointer('pointerdown', { x: 920, y: 720 }, fab);
  pointer('pointermove', { x: 420, y: 520 }, window);
  expect(fab.hasAttribute('data-dragged')).toBe(true);
  pointer('pointerup', { x: 420, y: 520 }, window);
  expect(moves).toEqual([{ x: 16, y: 500, reason: 'drag' }]);
  expect(fab.style.getPropertyValue('--war-fab-drag-x')).toBe('16px');
  expect(fab.style.getPropertyValue('--war-fab-drag-y')).toBe('500px');
});

test('FAB-A03-F09 a drag does not click, a plain click does, and limits are respected', async () => {
  const fab = await movable({ snap: 'corner' });
  const clicks: number[] = [];
  fab.addEventListener('war-click', () => clicks.push(1));
  const base = fab.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
  pointer('pointerdown', { x: 920, y: 720 }, fab);
  pointer('pointermove', { x: -900, y: -900 }, window);
  pointer('pointerup', { x: -900, y: -900 }, window);
  base?.click();
  expect(clicks).toEqual([]);
  expect(fab.style.getPropertyValue('--war-fab-drag-x')).toBe('16px');
  expect(fab.style.getPropertyValue('--war-fab-drag-y')).toBe('16px');
  await new Promise((resolve) => setTimeout(resolve, 5));
  base?.click();
  expect(clicks).toEqual([1]);
});

test('FAB-A03-F09 small movements are clicks, and non-movable or disabled FABs never drag', async () => {
  const fab = await movable();
  pointer('pointerdown', { x: 920, y: 720 }, fab);
  pointer('pointermove', { x: 922, y: 721 }, window);
  pointer('pointerup', { x: 922, y: 721 }, window);
  expect(fab.hasAttribute('data-dragged')).toBe(false);
  const plain = await add({ position: 'bottom-end' });
  pointer('pointerdown', { x: 1, y: 1 }, plain);
  pointer('pointermove', { x: 300, y: 300 }, window);
  expect(plain.hasAttribute('data-dragged')).toBe(false);
  const off = await movable({ disabled: '' });
  pointer('pointerdown', { x: 920, y: 720 }, off);
  pointer('pointermove', { x: 300, y: 300 }, window);
  expect(off.hasAttribute('data-dragged')).toBe(false);
});

test('FAB-A03-F09 Alt+arrows move the FAB from the keyboard and announce it', async () => {
  vi.useFakeTimers();
  const fab = await movable();
  const base = fab.shadowRoot?.querySelector<HTMLElement>('[part="base"]');
  expect(base?.getAttribute('aria-keyshortcuts')).toContain('Alt+ArrowLeft');
  const key = (init: KeyboardEventInit) =>
    base?.dispatchEvent(
      new KeyboardEvent('keydown', {
        bubbles: true,
        composed: true,
        cancelable: true,
        ...init,
      }),
    );
  key({ key: 'ArrowLeft', altKey: true });
  await fab.updateComplete;
  expect(fab.style.getPropertyValue('--war-fab-drag-x')).toBe('884px');
  key({ key: 'ArrowUp', altKey: true, shiftKey: true });
  expect(fab.style.getPropertyValue('--war-fab-drag-y')).toBe('632px');
  await fab.updateComplete;
  expect(fab.shadowRoot?.querySelector('[role="status"]')?.textContent).toBe(
    'Moved',
  );
  key({ key: 'ArrowLeft' });
  expect(fab.style.getPropertyValue('--war-fab-drag-x')).toBe('884px');
});

test('FAB-A03-F09 remembers the position with persist-key and resetPosition forgets it', async () => {
  const fab = await movable({ 'persist-key': 'main' });
  pointer('pointerdown', { x: 920, y: 720 }, fab);
  pointer('pointermove', { x: 420, y: 520 }, window);
  pointer('pointerup', { x: 420, y: 520 }, window);
  expect(
    parseStoredPoint(localStorage.getItem('warui:fab:main')),
  ).toBeDefined();
  fab.remove();
  const again = await movable({ 'persist-key': 'main' });
  again.refreshPlacement();
  await again.updateComplete;
  expect(again.hasAttribute('data-dragged')).toBe(true);
  again.resetPosition();
  expect(again.hasAttribute('data-dragged')).toBe(false);
  expect(localStorage.getItem('warui:fab:main')).toBeNull();
  expect(parseStoredPoint('{"x":4,"y":0}')).toBeUndefined();
  expect(parseStoredPoint('nope')).toBeUndefined();
});

test('FAB-A03-F09 computeSnapPoint covers edge, corner and none', () => {
  const area = { width: 400, height: 800, margin: { x: 16, y: 16 } };
  expect(computeSnapPoint({ x: 100, y: 300 }, area, 'edge')).toEqual({
    x: 16,
    y: 300,
  });
  expect(computeSnapPoint({ x: 300, y: 700 }, area, 'corner')).toEqual({
    x: 384,
    y: 784,
  });
  expect(computeSnapPoint({ x: -50, y: 9000 }, area, 'none')).toEqual({
    x: 16,
    y: 784,
  });
});

// FAB-A03-F10
test('FAB-A03-F10 z-index is applied as a layer token and invalid values are ignored', async () => {
  const fab = await add({ position: 'bottom-end', 'z-index': '1200' });
  expect(fab.style.getPropertyValue('--war-fab-layer')).toBe('1200');
  expect(fab.hasAttribute('data-layer')).toBe(true);
  fab.removeAttribute('z-index');
  await fab.updateComplete;
  expect(fab.style.getPropertyValue('--war-fab-layer')).toBe('');
  fab.setAttribute('z-index', 'high');
  await fab.updateComplete;
  expect(fab.hasAttribute('data-layer')).toBe(false);
  expect(parseZIndex(-5)).toBe(0);
  expect(parseZIndex(1e12)).toBe(2147483647);
  expect(parseZIndex('x')).toBeUndefined();
});

test('FAB-A03-F10 the default layer is a token below modal layers', () => {
  expect(css()).toContain('var(--war-fab-layer, var(--war-z-fab, 900))');
});

// FAB-A03-F11
test('FAB-A03-F11 computeKeyboardInset ignores zoom and browser chrome', () => {
  const view = { innerHeight: 800 };
  expect(computeKeyboardInset(view, { height: 500, offsetTop: 0, scale: 1 })).toBe(
    300,
  );
  expect(computeKeyboardInset(view, { height: 500, offsetTop: 0, scale: 2 })).toBe(0);
  expect(computeKeyboardInset(view, { height: 740, offsetTop: 0, scale: 1 })).toBe(0);
  expect(computeKeyboardInset(view, undefined)).toBe(0);
});

test('FAB-A03-F11 lifts above the on-screen keyboard and follows it closing', async () => {
  const viewport = Object.assign(new EventTarget(), {
    height: 800,
    offsetTop: 0,
    scale: 1,
  });
  define(window, 'visualViewport', viewport);
  const fab = await add({ position: 'bottom-end' });
  expect(fab.style.getPropertyValue('--war-fab-keyboard')).toBe('');
  viewport.height = 450;
  viewport.dispatchEvent(new Event('resize'));
  expect(fab.style.getPropertyValue('--war-fab-keyboard')).toBe(
    `${window.innerHeight - 450}px`,
  );
  viewport.height = window.innerHeight;
  viewport.dispatchEvent(new Event('resize'));
  expect(fab.style.getPropertyValue('--war-fab-keyboard')).toBe('');
});

test('FAB-A03-F11 safe-area can be turned off and safe-area insets are tokens', async () => {
  const fab = await add({ position: 'bottom-end' });
  expect(fab.safeArea).toBe(true);
  expect(fab.hasAttribute('data-no-safe-area')).toBe(false);
  const off = await add({ position: 'bottom-end', 'safe-area': 'false' });
  expect(off.safeArea).toBe(false);
  expect(off.hasAttribute('data-no-safe-area')).toBe(true);
  const styles = css();
  expect(styles).toContain(
    '--war-safe-area-inset-bottom, env(safe-area-inset-bottom, 0px)',
  );
  const viewport = Object.assign(new EventTarget(), {
    height: 400,
    offsetTop: 0,
    scale: 1,
  });
  define(window, 'visualViewport', viewport);
  const anchored = await add({ position: 'bottom-end', mode: 'anchored' });
  expect(anchored.style.getPropertyValue('--war-fab-keyboard')).toBe('');
});

// FAB-A03-F12
test('FAB-A03-F12 hides when printing by default and print-hidden=false opts out', async () => {
  const fab = await add({ position: 'bottom-end' });
  expect(fab.hasAttribute('data-print-hidden')).toBe(true);
  expect(css()).toMatch(
    /@media print \{ :host\(\[data-print-hidden\]\) \{ display: none !important/,
  );
  const off = await add({ position: 'bottom-end', 'print-hidden': 'false' });
  expect(off.hasAttribute('data-print-hidden')).toBe(false);
  expect(parsePrintHidden('print')).toBe('print');
  expect(parsePrintHidden('none')).toBe('none');
  expect(parsePrintHidden(undefined)).toBe('all');
});

test('FAB-A03-F12 isEmbedded detects frames and cross-origin parents', () => {
  const win = {};
  expect(isEmbedded({ self: win, top: win })).toBe(false);
  expect(isEmbedded({ self: win, top: {} })).toBe(true);
  const hostile = {
    self: win,
    get top(): unknown {
      throw new Error('blocked');
    },
  };
  expect(isEmbedded(hostile)).toBe(true);
});

test('FAB-A03-F12 is hidden when embedded in a frame unless print-hidden narrows the rule', async () => {
  define(window, 'top', {});
  const fab = await add({ position: 'bottom-end' });
  expect(fab.hasAttribute('data-embedded')).toBe(true);
  expect(fab.shown).toBe(false);
  const printOnly = await add({
    position: 'bottom-end',
    'print-hidden': 'print',
  });
  expect(printOnly.hasAttribute('data-embedded')).toBe(false);
  expect(printOnly.shown).toBe(true);
});
