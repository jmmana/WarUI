import type { CSSResult } from 'lit';
import { afterEach, expect, it, vi } from 'vitest';
import { WarUITestMode, setDevMode } from '../../base/dev-warn.js';
import { WarRating } from './war-rating.js';

async function mount(
  props: Partial<WarRating> = {},
  attrs: Record<string, string> = {},
) {
  const el = new WarRating();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  const base = () => el.shadowRoot!.querySelector<HTMLElement>('.base')!;
  const items = () => [
    ...el.shadowRoot!.querySelectorAll<HTMLElement>('.item'),
  ];
  const changes: number[] = [];
  el.addEventListener('war-change', (e) =>
    changes.push((e as CustomEvent<{ value: number }>).detail.value),
  );
  const key = async (k: string) => {
    const event = new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true,
    });
    base().dispatchEvent(event);
    await el.updateComplete;
    return event;
  };
  const click = async (n: number) => {
    items()[n - 1]!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await el.updateComplete;
  };
  const hover = async (n: number) => {
    items()[n - 1]!.dispatchEvent(
      new MouseEvent('pointermove', { bubbles: true }),
    );
    await el.updateComplete;
  };
  return { el, base, items, changes, key, click, hover };
}

const css = () =>
  (WarRating.styles as CSSResult[]).map((style) => style.cssText).join('');

const after = (source: string, marker: string) =>
  source.slice(source.indexOf(marker));

const region = () =>
  document.querySelector('[data-war-live-region="polite"]');

const settle = () => new Promise((resolve) => setTimeout(resolve, 5));

function stubMotion(matches: boolean) {
  const listeners = new Set<(event: { matches: boolean }) => void>();
  const query = {
    matches,
    addEventListener: (_: string, fn: (event: { matches: boolean }) => void) =>
      listeners.add(fn),
    removeEventListener: (
      _: string,
      fn: (event: { matches: boolean }) => void,
    ) => listeners.delete(fn),
  };
  Object.defineProperty(window, 'matchMedia', {
    value: () => query,
    configurable: true,
    writable: true,
  });
  return (next: boolean) => listeners.forEach((fn) => fn({ matches: next }));
}

afterEach(() => {
  document.body.replaceChildren();
  setDevMode(false);
  WarUITestMode.silentWarnings = false;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(window, 'matchMedia');
});

// F01
it('RATI-A05-F01: ArrowRight/ArrowLeft/ArrowUp/ArrowDown/Home/End move the value and emit war-change', async () => {
  const { el, key, changes } = await mount();
  await key('ArrowRight');
  await key('ArrowRight');
  await key('ArrowUp');
  expect(el.getValue()).toBe(3);
  await key('End');
  expect(el.getValue()).toBe(5);
  await key('ArrowDown');
  await key('ArrowLeft');
  expect(el.getValue()).toBe(3);
  await key('Home');
  expect(el.getValue()).toBe(0);
  expect(changes).toEqual([1, 2, 3, 5, 4, 3, 0]);
});

it('RATI-A05-F01: exactly one element of the group is tabbable (roving tabindex)', async () => {
  const { el, base, items } = await mount({ value: 2 });
  expect(base().getAttribute('role')).toBe('slider');
  expect(el.shadowRoot!.querySelectorAll('[tabindex]').length).toBe(1);
  expect(base().getAttribute('tabindex')).toBe('0');
  expect(items().every((item) => !item.hasAttribute('tabindex'))).toBe(true);
});

it('RATI-A05-F01: respects half steps and clamps at the edges without events', async () => {
  const { el, key, changes } = await mount({ allowHalf: true });
  await key('ArrowLeft');
  expect(el.getValue()).toBe(0);
  await key('ArrowRight');
  expect(el.getValue()).toBe(0.5);
  await key('End');
  await key('ArrowRight');
  expect(el.getValue()).toBe(5);
  expect(changes).toEqual([0.5, 5]);
});

it('RATI-A05-F01: Home goes to the first step when allow-clear is false', async () => {
  const { el, key } = await mount({ allowClear: false, value: 3 });
  await key('Home');
  expect(el.getValue()).toBe(1);
});

// F02
it('RATI-A05-F02: applies ariaLabel and aria-label to the group', async () => {
  const { el, base } = await mount({}, { 'aria-label': 'Product quality' });
  expect(el.ariaLabel).toBe('Product quality');
  expect(base().getAttribute('aria-label')).toBe('Product quality');
  el.ariaLabel = 'Service';
  await el.updateComplete;
  expect(base().getAttribute('aria-label')).toBe('Service');
});

it('RATI-A05-F02: aria-labelledby names the group and wins over an empty ariaLabel', async () => {
  const heading = document.createElement('h2');
  heading.id = 'rating-heading';
  heading.textContent = 'Delivery speed';
  document.body.append(heading);
  const { base } = await mount(
    { ariaLabel: '' },
    { 'aria-labelledby': 'rating-heading' },
  );
  expect(base().getAttribute('aria-label')).toBe('Delivery speed');
});

it('RATI-A05-F02: item labels include the step and max, honouring getItemLabel', async () => {
  const { el, items } = await mount();
  expect(items()[3]!.dataset['label']).toBe('4 out of 5');
  el.getItemLabel = (step, max) => `${step}/${max} stars`;
  await el.updateComplete;
  expect(items()[1]!.dataset['label']).toBe('2/5 stars');
});

it('RATI-A05-F02: value state is exposed on the slider and follows value changes', async () => {
  const { el, base } = await mount({ allowHalf: true, value: 2.5 });
  expect(base().getAttribute('aria-valuenow')).toBe('2.5');
  expect(base().getAttribute('aria-valuetext')).toBe('2.5 out of 5');
  el.value = 4;
  await el.updateComplete;
  expect(base().getAttribute('aria-valuenow')).toBe('4');
});

// F03
it('RATI-A05-F03: draws a token-based :focus-visible ring and no ring for pointer focus', async () => {
  await mount();
  const source = css();
  expect(source).toContain('.base:focus-visible');
  expect(source).toContain('--war-rati-focus-ring');
  expect(source).toContain('.base:focus:not(:focus-visible)');
});

it('RATI-A05-F03: readonly stays focusable and disabled leaves the tab order', async () => {
  const readonly = await mount({ readonly: true });
  expect(readonly.base().getAttribute('tabindex')).toBe('0');
  document.body.replaceChildren();
  const disabled = await mount({ disabled: true });
  expect(disabled.base().getAttribute('tabindex')).toBe('-1');
});

// F04
it('RATI-A05-F04: announceChange defaults to false and stays quiet', async () => {
  const { el, click } = await mount();
  expect(el.announceChange).toBe(false);
  await click(4);
  await settle();
  expect(region()?.textContent ?? '').toBe('');
});

it('RATI-A05-F04: announces the value and the cleared state politely when enabled', async () => {
  const { el, click } = await mount({ announceChange: true });
  await click(4);
  await settle();
  expect(region()?.getAttribute('aria-live')).toBe('polite');
  expect(region()?.textContent).toBe('4 out of 5');
  el.clear();
  await settle();
  expect(region()?.textContent).toBe('Rating cleared');
});

it('RATI-A05-F04: repeated clicks of the same value do not re-announce when it cannot change', async () => {
  const { click } = await mount({ announceChange: true, allowClear: false });
  await click(3);
  await settle();
  region()!.textContent = 'sentinel';
  await click(3);
  await settle();
  expect(region()?.textContent).toBe('sentinel');
});

// F05
it('RATI-A05-F05: reduced motion sets instant transitions and follows live changes', async () => {
  const fire = stubMotion(true);
  const { el, base } = await mount();
  expect(el.motionReduced).toBe(true);
  expect(base().dataset['motion']).toBe('reduce');
  expect(css()).toContain("[data-motion='reduce'] .item");
  expect(after(css(), "[data-motion='reduce'] .item")).toContain(
    'transition-duration: 0ms',
  );
  fire(false);
  await el.updateComplete;
  expect(base().dataset['motion']).toBe('full');
});

it('RATI-A05-F05: animated=false is instant and respectReducedMotion=false ignores the media query', async () => {
  stubMotion(true);
  const off = await mount({ respectReducedMotion: false });
  expect(off.base().dataset['motion']).toBe('full');
  document.body.replaceChildren();
  const instant = await mount({ animated: false });
  expect(instant.base().dataset['motion']).toBe('reduce');
});

it('RATI-A05-F05: hover preview, selection and events still work without motion', async () => {
  stubMotion(true);
  const { el, hover, click, changes } = await mount();
  await hover(3);
  expect(
    el.shadowRoot!.querySelectorAll('.item[data-fill="full"]').length,
  ).toBe(3);
  await click(3);
  expect(changes).toEqual([3]);
});

it('RATI-A05-F05: works without matchMedia (SSR / non-browser)', async () => {
  const { el } = await mount();
  expect(el.motionReduced).toBe(false);
});

// F06
it('RATI-A05-F06: adapts to system colours under forced-colors', () => {
  const forced = after(css(), '@media (forced-colors: active)');
  for (const name of ['Canvas', 'CanvasText', 'GrayText', 'Highlight'])
    expect(forced).toContain(name);
  expect(forced).not.toMatch(new RegExp('#[0-9a-f]{3,8}\\b', 'i'));
});

it('RATI-A05-F06: filled and empty items differ by fill and outline, not colour alone', () => {
  const forced = after(css(), '@media (forced-colors: active)');
  expect(forced).toMatch(/\.off\s*\{[^}]*fill: Canvas/);
  expect(forced).toMatch(/\.on\s*\{[^}]*fill: Highlight/);
});

it('RATI-A05-F06: disabled and readonly are distinguishable', async () => {
  const forced = after(css(), '@media (forced-colors: active)');
  expect(forced).toContain("[data-disabled] .item");
  expect(forced).toContain("[aria-readonly='true']");
  expect(forced).toContain('GrayText');
  const { base } = await mount({ disabled: true });
  expect(base().getAttribute('aria-disabled')).toBe('true');
});

// F07
it('RATI-A05-F07: colours come from --war-* tokens with no literal colours', () => {
  const source = css();
  expect(source).not.toMatch(new RegExp('#[0-9a-f]{3,8}\\b', 'i'));
  expect(source).not.toMatch(/rgba?\(|hsla?\(/);
  expect(source).toContain('--war-rating-label-color');
  expect(source).toContain('--war-rating-active-color');
});

it('RATI-A05-F07: active items and the empty state are not dimmed', async () => {
  const source = css();
  expect(source).not.toMatch(/\.on\s*\{[^}]*opacity/);
  const { base, el } = await mount({ value: 0, showLabel: true });
  expect(el.shadowRoot!.querySelectorAll('.item[data-fill="none"]').length).toBe(
    5,
  );
  expect(base().querySelector('.label')).not.toBeNull();
});

// F08
it('RATI-A05-F08: coarse pointers get larger targets for every size', () => {
  const coarse = after(css(), '@media (pointer: coarse)');
  for (const size of ['xs', 'sm', 'lg', 'xl'])
    expect(coarse).toContain(`data-size='${size}'`);
  expect(coarse).toMatch(/\.base\s*\{\s*--war-rating-size: 32px/);
});

it('RATI-A05-F08: items do not overlap and may shrink to fit narrow screens', async () => {
  const source = css();
  expect(source).toMatch(/\.item\s*\{[^}]*flex: 0 1 var\(--war-rating-size\)/);
  expect(source).toMatch(/\.item\s*\{[^}]*max-inline-size/);
  const { items } = await mount({ max: 10, size: 'lg' });
  expect(items().length).toBe(10);
});

// F09
it('RATI-A05-F09: readonly blocks pointer and keyboard changes with zero events', async () => {
  const { el, base, key, click, changes } = await mount({
    readonly: true,
    value: 4,
  });
  await click(2);
  await key('ArrowRight');
  await key('Enter');
  expect(el.getValue()).toBe(4);
  expect(changes).toEqual([]);
  expect(base().getAttribute('aria-readonly')).toBe('true');
  expect(base().getAttribute('aria-valuenow')).toBe('4');
});

it('RATI-A05-F09: setValue still works programmatically while readonly', async () => {
  const { el, changes } = await mount({ readonly: true, value: 4 });
  el.setValue(2);
  expect(el.getValue()).toBe(2);
  expect(changes).toEqual([2]);
});

it('RATI-A05-F09: toggling readonly off allows changes', async () => {
  const { el, click } = await mount({ readonly: true, value: 4 });
  el.readonly = false;
  await el.updateComplete;
  await click(2);
  expect(el.getValue()).toBe(2);
});

// F10
it('RATI-A05-F10: disabled sets aria-disabled and blocks selection and events', async () => {
  const { el, base, key, click, changes } = await mount({
    disabled: true,
    value: 1,
  });
  expect(base().getAttribute('aria-disabled')).toBe('true');
  await click(3);
  await key('End');
  expect(el.getValue()).toBe(1);
  expect(changes).toEqual([]);
});

it('RATI-A05-F10: restores interaction when disabled becomes false', async () => {
  const { el, base, click, changes } = await mount({ disabled: true });
  el.disabled = false;
  await el.updateComplete;
  expect(base().hasAttribute('aria-disabled')).toBe(false);
  expect(base().getAttribute('tabindex')).toBe('0');
  await click(2);
  expect(changes).toEqual([2]);
});

it('RATI-A05-F10: disabling while hovering drops the preview', async () => {
  const { el, hover, base } = await mount({ value: 1 });
  await hover(4);
  expect(base().hasAttribute('data-hovering')).toBe(true);
  el.disabled = true;
  await el.updateComplete;
  expect(base().hasAttribute('data-hovering')).toBe(false);
});

// F11
it('RATI-A05-F11: Enter and Space commit the hovered step and emit war-change', async () => {
  const { el, hover, key, changes } = await mount();
  await hover(3);
  const event = await key('Enter');
  expect(event.defaultPrevented).toBe(true);
  expect(el.getValue()).toBe(3);
  await hover(4);
  const space = await key(' ');
  expect(space.defaultPrevented).toBe(true);
  expect(el.getValue()).toBe(4);
  expect(changes).toEqual([3, 4]);
});

it('RATI-A05-F11: Enter/Space on the selected step clears only with allow-clear', async () => {
  const clearable = await mount({ value: 3 });
  await clearable.key(' ');
  expect(clearable.el.getValue()).toBe(0);
  document.body.replaceChildren();
  const fixed = await mount({ value: 3, allowClear: false });
  await fixed.key('Enter');
  expect(fixed.el.getValue()).toBe(3);
  expect(fixed.changes).toEqual([]);
});

it('RATI-A05-F11: Space does not submit or scroll and Enter does not submit the outer form', async () => {
  const form = document.createElement('form');
  const submit = vi.fn((event: Event) => event.preventDefault());
  form.addEventListener('submit', submit);
  document.body.append(form);
  const el = new WarRating();
  form.append(el);
  await el.updateComplete;
  const base = el.shadowRoot!.querySelector<HTMLElement>('.base')!;
  for (const k of ['Enter', ' ']) {
    const event = new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true,
    });
    base.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  }
  expect(submit).not.toHaveBeenCalled();
});

it('RATI-A05-F11: Enter and Space do nothing when disabled', async () => {
  const { key, changes } = await mount({ disabled: true, value: 2 });
  await key('Enter');
  await key(' ');
  expect(changes).toEqual([]);
});

// F12
it('RATI-A05-F12: warns in development when an interactive rating has no name', async () => {
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  await mount();
  expect(warn).toHaveBeenCalledTimes(1);
  expect(String(warn.mock.calls[0]![0])).toContain('[war-rating]');
});

it('RATI-A05-F12: stays quiet with a label, aria-labelledby, readonly or silentWarnings', async () => {
  setDevMode(true);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const heading = document.createElement('span');
  heading.id = 'quiet-heading';
  heading.textContent = 'Quality';
  document.body.append(heading);
  await mount({ ariaLabel: 'Quality' });
  await mount({}, { 'aria-labelledby': 'quiet-heading' });
  await mount({ readonly: true });
  WarUITestMode.silentWarnings = true;
  await mount();
  expect(warn).not.toHaveBeenCalled();
});

it('RATI-A05-F12: is not reported in production', async () => {
  setDevMode(true);
  vi.stubEnv('NODE_ENV', 'production');
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  await mount();
  expect(warn).not.toHaveBeenCalled();
});
