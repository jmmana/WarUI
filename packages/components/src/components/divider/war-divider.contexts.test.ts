import { afterEach, expect, test, vi } from 'vitest';
import { WarDivider } from './war-divider.js';
import {
  keyboardValue,
  parseResponsive,
  resizeLimits,
  resolveResponsive,
} from './divider-contexts.js';

async function add(
  attributes: Record<string, string> = {},
  parent: HTMLElement = document.body,
): Promise<WarDivider> {
  const divider = new WarDivider();
  for (const [name, value] of Object.entries(attributes))
    divider.setAttribute(name, value);
  parent.append(divider);
  await divider.updateComplete;
  return divider;
}

const css = (WarDivider.styles as unknown as { cssText?: string }[])
  .map((s) => s.cssText ?? '')
  .join('\n');

/** Stubs matchMedia with a mutable viewport width. */
function viewport(initial: number) {
  const state = { width: initial };
  const listeners = new Set<() => void>();
  vi.stubGlobal('matchMedia', (query: string) => {
    const min = Number(/min-width:\s*(\d+)px/.exec(query)?.[1] ?? 0);
    return {
      get matches() {
        return state.width >= min;
      },
      addEventListener: (_: string, fn: () => void) => listeners.add(fn),
      removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
    };
  });
  return {
    resize(width: number) {
      state.width = width;
      for (const fn of [...listeners]) fn();
    },
    listeners,
  };
}

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

test('A03-F01 list divider is a separator, hides after the last item and ignores invalid contexts', async () => {
  const list = document.createElement('ul');
  document.body.append(list);
  const d = await add({ for: 'list', inset: 'start' }, list);
  expect(d.getAttribute('role')).toBe('separator');
  expect(d.resolvedContext).toBe('list');
  expect(d.style.getPropertyValue('--war-divider-inset-start')).toContain('space-xl');
  expect(css).toContain(":host([for='list']:last-child)");
  d.setAttribute('for', 'nonsense');
  await d.updateComplete;
  expect(d.resolvedContext).toBeUndefined();
});

test('A03-F02 menu dividers keep the separator role, take the menu spacing and hide when empty', async () => {
  const menu = document.createElement('div');
  menu.setAttribute('role', 'menu');
  document.body.append(menu);
  const first = await add({ for: 'menu' }, menu);
  const second = await add({ for: 'menu' }, menu);
  expect(first.getAttribute('role')).toBe('separator');
  expect(first.style.getPropertyValue('--war-divider-gap')).toBe('var(--war-space-xs)');
  expect(second.hasAttribute('data-redundant')).toBe(true);
  expect(first.hasAttribute('data-redundant')).toBe(false);
  const heading = await add({ for: 'menu', label: 'Group' }, menu);
  expect(heading.hasAttribute('data-redundant')).toBe(false);
  expect(css).toContain(":host([for='menu']:first-child)");
});

test('A03-F03 toolbar divider is vertical and switches back when the context changes', async () => {
  const d = await add({ for: 'toolbar' });
  expect(d.orientation).toBe('vertical');
  expect(d.getAttribute('aria-orientation')).toBe('vertical');
  d.setAttribute('for', 'list');
  await d.updateComplete;
  expect(d.orientation).toBe('horizontal');
  expect(d.getAttribute('aria-orientation')).toBe('horizontal');
});

test('A03-F04 section divider uses section spacing, explicit spacing wins, and avoids print breaks', async () => {
  const d = await add({ for: 'section' });
  expect(d.style.getPropertyValue('--war-divider-gap')).toBe('var(--war-space-md)');
  d.setAttribute('spacing', 'xl');
  await d.updateComplete;
  expect(d.style.getPropertyValue('--war-divider-gap')).toBe('var(--war-space-xl)');
  expect(css).toContain('break-inside: avoid');
});

test('A03-F05 form divider keeps its label and the form spacing', async () => {
  const d = await add({ for: 'form', label: 'Billing address' });
  expect(d.style.getPropertyValue('--war-divider-gap')).toBe('var(--war-space-lg)');
  expect(d.getAttribute('data-state')).toBe('labelled');
  expect(d.getAttribute('role')).toBe('separator');
});

test('A03-F07 responsive orientation follows the breakpoint and restores the base', async () => {
  const view = viewport(500);
  const d = await add({ responsive: 'vertical md:horizontal', orientation: 'horizontal' });
  expect(d.orientation).toBe('vertical');
  view.resize(900);
  await d.updateComplete;
  expect(d.orientation).toBe('horizontal');
  expect(d.getAttribute('aria-orientation')).toBe('horizontal');
  view.resize(300);
  await d.updateComplete;
  expect(d.orientation).toBe('vertical');
  d.removeAttribute('responsive');
  await d.updateComplete;
  expect(d.orientation).toBe('horizontal');
  expect(view.listeners.size).toBe(0);
  expect(parseResponsive('vertical bogus xx:vertical md:nope')).toEqual([
    { min: 0, orientation: 'vertical' },
  ]);
  expect(resolveResponsive([], () => true)).toBeUndefined();
});

test('A03-F07 responsive listener is removed on disconnect', async () => {
  const view = viewport(500);
  const d = await add({ responsive: 'vertical md:horizontal' });
  expect(view.listeners.size).toBe(1);
  d.remove();
  expect(view.listeners.size).toBe(0);
});

test('A03-F08 resizable exposes a focusable separator with value limits', async () => {
  const d = await add({ resizable: '', min: '10', max: '50' });
  expect(d.getAttribute('role')).toBe('separator');
  expect(d.getAttribute('tabindex')).toBe('0');
  expect(d.getAttribute('aria-valuemin')).toBe('10');
  expect(d.getAttribute('aria-valuemax')).toBe('50');
  expect(d.getAttribute('aria-valuenow')).toBe('30');
  d.removeAttribute('resizable');
  await d.updateComplete;
  expect(d.hasAttribute('tabindex')).toBe(false);
  expect(d.hasAttribute('aria-valuenow')).toBe(false);
});

test('A03-F08 keyboard changes the value, clamps at the limits and fires events', async () => {
  const d = await add({
    resizable: '',
    value: '49',
    min: '0',
    max: '50',
    step: '5',
    orientation: 'vertical',
  });
  const spy = vi.fn();
  d.addEventListener('war-resize', spy);
  d.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
  await d.updateComplete;
  expect(d.getAttribute('aria-valuenow')).toBe('50');
  expect((spy.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({ value: 50 });
  d.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
  expect(spy).toHaveBeenCalledTimes(1);
  d.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
  await d.updateComplete;
  expect(d.getAttribute('aria-valuenow')).toBe('0');
  d.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
  expect(spy).toHaveBeenCalledTimes(2);
});

test('A03-F08 keyboard arrows flip in RTL and invalid limits are repaired', () => {
  const limits = resizeLimits('0', '100', '1');
  expect(keyboardValue('ArrowRight', 50, limits, true, true)).toBe(49);
  expect(keyboardValue('ArrowLeft', 50, limits, true, true)).toBe(51);
  expect(keyboardValue('ArrowRight', 50, limits, false, false)).toBeUndefined();
  expect(keyboardValue('End', 50, limits, true, false)).toBe(100);
  expect(resizeLimits('90', '10', '-3')).toEqual({ min: 10, max: 90, step: 1 });
  expect(resizeLimits('x', undefined, 'y')).toEqual({ min: 0, max: 100, step: 1 });
});

test('A03-F08 dragging reports start, move and end', async () => {
  const parent = document.createElement('div');
  parent.getBoundingClientRect = () => ({ width: 200, height: 100 }) as DOMRect;
  document.body.append(parent);
  const d = await add({ resizable: '', orientation: 'vertical', value: '50' }, parent);
  const events: string[] = [];
  for (const name of ['war-resize-start', 'war-resize', 'war-resize-end'])
    d.addEventListener(name, () => events.push(name));
  const pointer = (type: string, clientX: number) =>
    Object.assign(new Event(type, { bubbles: true, cancelable: true }), {
      pointerId: 1,
      button: 0,
      clientX,
      clientY: 0,
    });
  d.dispatchEvent(pointer('pointerdown', 100));
  d.dispatchEvent(pointer('pointermove', 140));
  await d.updateComplete;
  expect(d.getAttribute('aria-valuenow')).toBe('70');
  d.dispatchEvent(pointer('pointerup', 140));
  expect(events).toEqual(['war-resize-start', 'war-resize', 'war-resize-end']);
});

test('A03-F09 table divider is decorative', async () => {
  const d = await add({ for: 'table' });
  expect(d.getAttribute('role')).toBe('none');
  expect(d.hasAttribute('aria-orientation')).toBe(false);
  const own = await add({ for: 'table', role: 'presentation' });
  expect(own.getAttribute('role')).toBe('presentation');
});

test('A03-F10 text variant is validated and uses the text token', async () => {
  const d = await add({ variant: 'text' });
  expect(d.resolvedVariant).toBe('text');
  d.setAttribute('variant', 'sparkle');
  await d.updateComplete;
  expect(d.resolvedVariant).toBe('line');
  expect(css).toContain('--war-divider-text');
});

test('A03-F11 hide-below hides under the breakpoint and ignores invalid values', async () => {
  const view = viewport(700);
  const d = await add({ 'hide-below': 'md' });
  expect(d.hasAttribute('data-hidden')).toBe(true);
  view.resize(800);
  await d.updateComplete;
  expect(d.hasAttribute('data-hidden')).toBe(false);
  d.setAttribute('hide-below', 'huge');
  view.resize(100);
  await d.updateComplete;
  expect(d.resolvedHideBelow).toBeUndefined();
  expect(d.hasAttribute('data-hidden')).toBe(false);
});

test('A03-F12 self-align maps to flex and grid self alignment and ignores invalid values', async () => {
  const d = await add({ 'self-align': 'center' });
  expect(d.resolvedSelfAlign).toBe('center');
  expect(css).toContain("[self-align='center']");
  d.setAttribute('self-align', 'baseline-ish');
  await d.updateComplete;
  expect(d.resolvedSelfAlign).toBeUndefined();
});

async function stack(
  attributes: Record<string, string>,
  count: number,
): Promise<HTMLElement> {
  const el = document.createElement('war-stack');
  for (const [name, value] of Object.entries(attributes))
    el.setAttribute(name, value);
  for (let i = 0; i < count; i++) {
    const item = document.createElement('div');
    item.textContent = `Item ${i}`;
    el.append(item);
  }
  document.body.append(el);
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  return el;
}
const divided = (el: HTMLElement) =>
  [...el.children].map((c) => c.hasAttribute('data-war-divided'));

test('A03-F06 stack divider draws a line between visible children only', async () => {
  await import('../stack/war-stack.js');
  const el = await stack({ divider: '' }, 3);
  expect(divided(el)).toEqual([false, true, true]);
  (el.children[0] as HTMLElement).hidden = true;
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
  expect(divided(el)).toEqual([false, false, true]);
});

test('A03-F06 a single child gets no divider and turning it off clears them', async () => {
  await import('../stack/war-stack.js');
  const one = await stack({ divider: '' }, 1);
  expect(divided(one)).toEqual([false]);
  const el = await stack({ divider: '' }, 2);
  el.removeAttribute('divider');
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  expect(divided(el)).toEqual([false, false]);
});

test('A03-F06 stackDividerFlags skips hidden items, wrapped line starts and invalid input', async () => {
  const { stackDividerFlags } = await import('./divider-contexts.js');
  expect(
    stackDividerFlags([
      { visible: false },
      { visible: true },
      { visible: true },
      { visible: true, line: 1 },
    ]),
  ).toEqual([false, false, true, false]);
  expect(stackDividerFlags([])).toEqual([]);
});
