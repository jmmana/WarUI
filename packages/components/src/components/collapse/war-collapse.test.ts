import { afterEach, expect, test, vi } from 'vitest';
import { WarCollapse } from './war-collapse.js';

async function mount(init: Partial<WarCollapse> = {}) {
  const element = Object.assign(new WarCollapse(), { duration: 0 }, init);
  element.textContent = 'Panel content';
  document.body.append(element);
  await element.updateComplete;
  return {
    element,
    panel: element.shadowRoot?.querySelector<HTMLElement>('[part=panel]'),
    button: element.triggerButton,
  };
}

afterEach(() => {
  document.body.replaceChildren();
  history.replaceState(null, '', '/');
  vi.useRealTimers();
  vi.restoreAllMocks();
});

test('COLL-A01-F01 toggles through native activation and ignores invalid requests', async () => {
  const { element, panel, button } = await mount();
  expect(button?.getAttribute('aria-expanded')).toBe('false');
  expect(button?.getAttribute('aria-controls')).toBe(panel?.id);
  button?.click();
  await element.updateComplete;
  expect(button?.getAttribute('aria-expanded')).toBe('true');
  expect(panel?.hidden).toBe(false);
  expect(await element.toggle('invalid' as unknown as boolean)).toBe(false);
  element.disabled = true;
  await element.updateComplete;
  expect(button?.disabled).toBe(true);
  expect(await element.toggle(false)).toBe(false);
});

test('COLL-A01-F02 requests controlled changes without silently accepting them', async () => {
  const { element } = await mount({ controlled: true });
  const requested = vi.fn();
  element.addEventListener('war-toggle-request', requested);
  expect(await element.toggle(true)).toBe(false);
  expect(element.open).toBe(false);
  expect(requested).toHaveBeenCalledTimes(1);
  element.addEventListener('war-toggle-request', (event) => {
    element.open = event.detail.open;
  });
  expect(await element.toggle(true)).toBe(true);
  expect(element.open).toBe(true);
  expect(requested).toHaveBeenCalledTimes(2);
});

test('COLL-A01-F03 respects reduced motion and safely completes the change', async () => {
  const { element, panel } = await mount({ duration: 200, easing: 'invalid' });
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  Object.defineProperty(media, 'matches', { value: true });
  const match = vi.spyOn(window, 'matchMedia').mockReturnValue(media);
  const animate = vi.fn<Element['animate']>();
  if (!panel) throw new Error('Missing panel');
  panel.animate = animate;
  expect(await element.toggle(true)).toBe(true);
  expect(match).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
  expect(animate).not.toHaveBeenCalled();
});

test.each(['fade', 'slide', 'scale', 'none'] as const)(
  'COLL-A01-F04 accepts %s and falls back on an invalid preset',
  async (animation) => {
    const { element } = await mount({ animation });
    expect(element.animation).toBe(animation);
    element.setAttribute('animation', 'invalid');
    await element.updateComplete;
    expect(element.animation).toBe('height');
  },
);

test('COLL-A01-F05 composes lazy content only when open and supports loading', async () => {
  const { element, panel } = await mount({
    lazy: true,
    keepMounted: false,
    loading: true,
  });
  expect(panel?.querySelector('slot')).toBeNull();
  expect(await element.toggle(true)).toBe(true);
  expect(panel?.querySelector('[role=status]')?.textContent).toContain(
    'Loading',
  );
  element.loading = false;
  await element.updateComplete;
  expect(panel?.querySelector('slot')).not.toBeNull();
  expect(await element.toggle(false)).toBe(true);
  expect(panel?.querySelector('slot')).toBeNull();
  expect(element.textContent).toBe('Panel content');
});

test('COLL-A01-F06 uses the default, honors explicit state and resets', async () => {
  const { element } = await mount({ defaultOpen: true, open: false });
  expect(element.open).toBe(false);
  expect(await element.reset()).toBe(true);
  expect(element.open).toBe(true);
  Object.assign(element, { open: 'invalid' });
  await element.updateComplete;
  expect(element.open).toBe(true);
});

test('COLL-A01-F07 cancels before mutation and reports an ordered completed change', async () => {
  const { element, panel } = await mount();
  const order: string[] = [];
  const cancel = (event: Event) => {
    order.push('before');
    event.preventDefault();
  };
  element.addEventListener('war-before-toggle', cancel, { once: true });
  expect(await element.toggle(true)).toBe(false);
  expect(panel?.hidden).toBe(true);
  element.addEventListener('war-before-toggle', () => order.push('before'));
  element.addEventListener('war-toggle', (event) => {
    expect(event.detail).toEqual({
      previous: false,
      open: true,
      source: 'method',
    });
    order.push('after');
  });
  expect(await element.toggle(true)).toBe(true);
  expect(order).toEqual(['before', 'before', 'after']);
});

test('COLL-A01-F09 uses pointer delays for mouse and retains touch activation', async () => {
  vi.useFakeTimers();
  const { element, button } = await mount({
    trigger: 'hover',
    enterDelay: 10,
    leaveDelay: 10,
  });
  element.dispatchEvent(
    new PointerEvent('pointerenter', { pointerType: 'touch' }),
  );
  await vi.advanceTimersByTimeAsync(10);
  expect(element.open).toBe(false);
  element.dispatchEvent(
    new PointerEvent('pointerenter', { pointerType: 'mouse' }),
  );
  await vi.advanceTimersByTimeAsync(10);
  expect(element.open).toBe(true);
  element.dispatchEvent(
    new PointerEvent('pointerleave', { pointerType: 'mouse' }),
  );
  await vi.advanceTimersByTimeAsync(10);
  expect(element.open).toBe(false);
  button?.click();
  await element.updateComplete;
  expect(element.open).toBe(true);
});

test('COLL-A01-F10 opens on focus or matching hash only when enabled', async () => {
  const { element, button } = await mount({
    openOnHash: true,
    openOnFocus: true,
  });
  element.id = 'details';
  history.replaceState(null, '', '#unknown');
  window.dispatchEvent(new HashChangeEvent('hashchange'));
  expect(element.open).toBe(false);
  history.replaceState(null, '', '#details');
  window.dispatchEvent(new HashChangeEvent('hashchange'));
  await element.updateComplete;
  expect(element.open).toBe(true);
  expect(await element.toggle(false)).toBe(true);
  button?.dispatchEvent(
    new FocusEvent('focusin', { bubbles: true, composed: true }),
  );
  await element.updateComplete;
  expect(element.open).toBe(true);
});

test('COLL-A01-F11 closes on outside pointer activation and ignores a drag out', async () => {
  const { element } = await mount({ closeOnOutside: true, defaultOpen: true });
  const pointer = (name: string) =>
    new PointerEvent(name, { pointerId: 1, bubbles: true, composed: true });
  element.dispatchEvent(pointer('pointerdown'));
  document.body.dispatchEvent(pointer('pointerup'));
  expect(element.open).toBe(true);
  document.body.dispatchEvent(pointer('pointerdown'));
  document.body.dispatchEvent(pointer('pointerup'));
  await element.updateComplete;
  expect(element.open).toBe(false);
});

test('COLL-A01-F12 leaves open content in natural flow for dynamic updates', async () => {
  const { element, panel } = await mount({
    autoHeight: true,
    defaultOpen: true,
  });
  const slot = panel?.querySelector('slot');
  const extra = document.createElement('p');
  extra.textContent = 'More content';
  element.append(extra);
  expect(slot?.assignedElements()).toContain(extra);
  expect(panel?.style.height).toBe('');
  expect(panel?.hidden).toBe(false);
});
