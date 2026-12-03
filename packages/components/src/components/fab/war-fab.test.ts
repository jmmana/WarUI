import { afterEach, expect, test, vi } from 'vitest';
import { WarFab, parseBadge } from './war-fab.js';

async function add(
  attributes: Record<string, string> = {},
  html = '',
): Promise<WarFab> {
  const fab = new WarFab();
  for (const [name, value] of Object.entries(attributes))
    fab.setAttribute(name, value);
  fab.innerHTML = html;
  document.body.append(fab);
  await fab.updateComplete;
  return fab;
}

function part<T extends HTMLElement = HTMLElement>(
  fab: WarFab,
  name: string,
): T | null {
  return fab.shadowRoot?.querySelector<T>(`[part="${name}"]`) ?? null;
}

function pointer(
  target: HTMLElement,
  type: string,
  pointerType = 'mouse',
): void {
  const event = new MouseEvent(type, { bubbles: true });
  Object.defineProperty(event, 'pointerType', { value: pointerType });
  target.dispatchEvent(event);
}

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

test('registers war-fab and renders a native button with its parts', async () => {
  const fab = await add({ icon: '+', label: 'Create' });
  expect(customElements.get('war-fab')).toBe(WarFab);
  const base = part(fab, 'base');
  expect(base?.tagName).toBe('BUTTON');
  expect(base?.getAttribute('type')).toBe('button');
  expect(base?.getAttribute('aria-label')).toBe('Create');
  expect(part(fab, 'icon')?.textContent?.trim()).toBe('+');
});

// FAB-A01-F01
test('FAB-A01-F01 defaults to a medium circular FAB with the resting shadow', async () => {
  const fab = await add({ icon: '+', label: 'Create' });
  expect(fab.size).toBe('md');
  expect(fab.shape).toBe('circle');
  expect(part(fab, 'base')?.getAttribute('style')).toContain(
    '--war-fab-rest: var(--war-fab-e2)',
  );
});

test('FAB-A01-F01 click emits a cancelable war-click and canceling it prevents the default', async () => {
  const fab = await add({ icon: '+', label: 'Create' });
  const seen: boolean[] = [];
  fab.addEventListener('war-click', (event) => {
    seen.push(event.cancelable);
    event.preventDefault();
  });
  const click = new MouseEvent('click', { bubbles: true, cancelable: true });
  part(fab, 'base')?.dispatchEvent(click);
  expect(seen).toEqual([true]);
  expect(click.defaultPrevented).toBe(true);
});

test('FAB-A01-F01 a missing icon renders an empty icon box and keeps the accessible name', async () => {
  const fab = await add({ label: 'Create' });
  expect(part(fab, 'icon')?.textContent?.trim()).toBe('');
  expect(part(fab, 'base')?.getAttribute('aria-label')).toBe('Create');
});

test('FAB-A01-F01 an icon-only FAB without a label warns in development', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  WarFab.development = true;
  try {
    await add({ icon: '+' });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]?.[0])).toContain('war-fab');
  } finally {
    WarFab.development = false;
    warn.mockRestore();
  }
});

test('FAB-A01-F01 disabled blocks activation and removes it from the tab order', async () => {
  const fab = await add({ icon: '+', label: 'Create', disabled: '' });
  const handler = vi.fn();
  fab.addEventListener('war-click', handler);
  const base = part<HTMLButtonElement>(fab, 'base');
  expect(base?.disabled).toBe(true);
  expect(base?.getAttribute('aria-disabled')).toBe('true');
  base?.click();
  expect(handler).not.toHaveBeenCalled();
});

test('FAB-A01-F01 soft-disabled stays focusable but blocks activation', async () => {
  const fab = await add({ icon: '+', label: 'Create', 'soft-disabled': '' });
  const handler = vi.fn();
  fab.addEventListener('war-click', handler);
  const base = part<HTMLButtonElement>(fab, 'base');
  expect(base?.disabled).toBe(false);
  expect(base?.getAttribute('aria-disabled')).toBe('true');
  base?.click();
  expect(handler).not.toHaveBeenCalled();
});

test('FAB-A01-F01 href renders a link and a disabled link loses its href', async () => {
  const fab = await add({
    label: 'Docs',
    icon: '?',
    href: '/docs',
    target: '_blank',
  });
  const link = part<HTMLAnchorElement>(fab, 'base');
  expect(link?.tagName).toBe('A');
  expect(link?.getAttribute('href')).toBe('/docs');
  expect(link?.getAttribute('rel')).toBe('noopener');
  fab.disabled = true;
  await fab.updateComplete;
  const disabled = part(fab, 'base');
  expect(disabled?.hasAttribute('href')).toBe(false);
  expect(disabled?.getAttribute('role')).toBe('link');
  expect(disabled?.getAttribute('tabindex')).toBe('-1');
});

test('FAB-A01-F01 click() on the host activates the control', async () => {
  const fab = await add({ icon: '+', label: 'Create' });
  const handler = vi.fn();
  fab.addEventListener('war-click', handler);
  fab.click();
  expect(handler).toHaveBeenCalledTimes(1);
});

// FAB-A01-F02
test('FAB-A01-F02 extended shows the label; collapsing hides it but keeps the accessible name', async () => {
  const fab = await add({ icon: '+', label: 'Create', extended: '' });
  expect(part(fab, 'label')?.hasAttribute('data-collapsed')).toBe(false);
  expect(part(fab, 'label')?.textContent).toBe('Create');
  fab.extended = false;
  await fab.updateComplete;
  expect(part(fab, 'label')?.hasAttribute('data-collapsed')).toBe(true);
  expect(part(fab, 'base')?.getAttribute('aria-label')).toBe('Create');
  expect(part(fab, 'label')?.getAttribute('aria-hidden')).toBe('true');
});

test('FAB-A01-F02 a blank label renders no label element', async () => {
  const fab = await add({ icon: '+', label: '   ', extended: '' });
  expect(part(fab, 'label')).toBeNull();
  expect(part(fab, 'base')?.hasAttribute('aria-label')).toBe(false);
});

test('FAB-A01-F02 a label is plain text, never markup', async () => {
  const fab = await add({
    icon: '+',
    label: '<img src=x onerror=alert(1)>',
    extended: '',
  });
  expect(part(fab, 'label')?.querySelector('img')).toBeNull();
  expect(part(fab, 'label')?.textContent).toBe('<img src=x onerror=alert(1)>');
});

// FAB-A01-F03
test('FAB-A01-F03 sm, md and lg are accepted and invalid sizes fall back to md', async () => {
  const fab = await add({ icon: '+', label: 'Create', size: 'sm' });
  expect(fab.getAttribute('size')).toBe('sm');
  fab.setAttribute('size', 'lg');
  await fab.updateComplete;
  expect(fab.size).toBe('lg');
  fab.setAttribute('size', 'huge');
  await fab.updateComplete;
  expect(fab.size).toBe('md');
  expect(fab.getAttribute('size')).toBe('md');
});

test('FAB-A01-F03 size-px sets a clamped custom diameter', async () => {
  const fab = await add({ icon: '+', label: 'Create', 'size-px': '72' });
  expect(part(fab, 'base')?.style.getPropertyValue('--war-fab-size')).toBe(
    '72px',
  );
  fab.sizePx = 4;
  await fab.updateComplete;
  expect(part(fab, 'base')?.style.getPropertyValue('--war-fab-size')).toBe(
    '24px',
  );
  fab.sizePx = 9999;
  await fab.updateComplete;
  expect(part(fab, 'base')?.style.getPropertyValue('--war-fab-size')).toBe(
    '160px',
  );
  fab.sizePx = Number.NaN;
  await fab.updateComplete;
  expect(part(fab, 'base')?.style.getPropertyValue('--war-fab-size')).toBe('');
});

// FAB-A01-F04
test('FAB-A01-F04 every shape is accepted and invalid shapes fall back to circle', async () => {
  const fab = await add({ icon: '+', label: 'Create' });
  for (const shape of ['circle', 'rounded', 'square', 'pill'] as const) {
    fab.shape = shape;
    await fab.updateComplete;
    expect(fab.getAttribute('shape')).toBe(shape);
  }
  fab.setAttribute('shape', 'hexagon');
  await fab.updateComplete;
  expect(fab.shape).toBe('circle');
  expect(fab.getAttribute('shape')).toBe('circle');
});

// FAB-A01-F05
test('FAB-A01-F05 colour variants are accepted and invalid colours fall back to primary', async () => {
  const fab = await add({ icon: '+', label: 'Create' });
  for (const color of ['primary', 'secondary', 'surface', 'tonal'] as const) {
    fab.color = color;
    await fab.updateComplete;
    expect(fab.getAttribute('color')).toBe(color);
  }
  fab.setAttribute('color', 'neon');
  await fab.updateComplete;
  expect(fab.color).toBe('primary');
});

test('FAB-A01-F05 tone and appearance are validated and win over color via CSS', async () => {
  const fab = await add({
    icon: '+',
    label: 'Create',
    tone: 'danger',
    appearance: 'soft',
  });
  expect(fab.tone).toBe('danger');
  expect(fab.appearance).toBe('soft');
  fab.setAttribute('tone', 'bogus');
  fab.setAttribute('appearance', 'bogus');
  await fab.updateComplete;
  expect(fab.tone).toBeUndefined();
  expect(fab.appearance).toBeUndefined();
});

// FAB-A01-F06
test('FAB-A01-F06 elevation sets rest, hover (+1) and press (-1) levels', async () => {
  const fab = await add({ icon: '+', label: 'Create', elevation: '1' });
  const style = part(fab, 'base')?.style;
  expect(style?.getPropertyValue('--war-fab-rest')).toBe('var(--war-fab-e1)');
  expect(style?.getPropertyValue('--war-fab-hover')).toBe('var(--war-fab-e2)');
  expect(style?.getPropertyValue('--war-fab-press')).toBe('var(--war-fab-e0)');
});

test('FAB-A01-F06 elevation is clamped to 0..3 and NaN uses the default', async () => {
  const fab = await add({ icon: '+', label: 'Create', elevation: '9' });
  let style = part(fab, 'base')?.style;
  expect(style?.getPropertyValue('--war-fab-rest')).toBe('var(--war-fab-e3)');
  expect(style?.getPropertyValue('--war-fab-hover')).toBe('var(--war-fab-e3)');
  fab.elevation = -5;
  await fab.updateComplete;
  style = part(fab, 'base')?.style;
  expect(style?.getPropertyValue('--war-fab-rest')).toBe('var(--war-fab-e0)');
  fab.elevation = Number.NaN;
  await fab.updateComplete;
  expect(part(fab, 'base')?.style.getPropertyValue('--war-fab-rest')).toBe(
    'var(--war-fab-e2)',
  );
});

// FAB-A01-F07
test('FAB-A01-F07 loading shows a spinner, sets aria-busy and blocks repeat clicks', async () => {
  const fab = await add({ icon: '+', label: 'Create', loading: '' });
  const handler = vi.fn();
  fab.addEventListener('war-click', handler);
  const base = part<HTMLButtonElement>(fab, 'base');
  expect(part(fab, 'spinner')).not.toBeNull();
  expect(base?.getAttribute('aria-busy')).toBe('true');
  expect(base?.getAttribute('aria-disabled')).toBe('true');
  expect(base?.disabled).toBe(false);
  base?.click();
  base?.click();
  expect(handler).not.toHaveBeenCalled();
});

test('FAB-A01-F07 the icon box stays in the layout while loading and ends with the state', async () => {
  const fab = await add({ icon: '+', label: 'Create', loading: '' });
  expect(part(fab, 'base')?.hasAttribute('data-loading')).toBe(true);
  expect(part(fab, 'icon')).not.toBeNull();
  fab.loading = false;
  await fab.updateComplete;
  expect(part(fab, 'spinner')).toBeNull();
  expect(part(fab, 'base')?.getAttribute('aria-busy')).toBe('false');
  const handler = vi.fn();
  fab.addEventListener('war-click', handler);
  part(fab, 'base')?.click();
  expect(handler).toHaveBeenCalledTimes(1);
});

// FAB-A01-F08
test('FAB-A01-F08 parseBadge handles dot, counts, truncation and invalid input', () => {
  expect(parseBadge('dot')).toEqual({ kind: 'dot' });
  expect(parseBadge('7')).toEqual({ kind: 'count', text: '7' });
  expect(parseBadge('100')).toEqual({ kind: 'count', text: '99+' });
  expect(parseBadge('100', 999)).toEqual({ kind: 'count', text: '100' });
  expect(parseBadge('0')).toBeUndefined();
  expect(parseBadge('-3')).toBeUndefined();
  expect(parseBadge('abc')).toBeUndefined();
  expect(parseBadge('12345678901234')).toBeUndefined();
  expect(parseBadge(undefined)).toBeUndefined();
});

test('FAB-A01-F08 a count badge is decorative and never enters the accessible name', async () => {
  const fab = await add({ icon: '+', label: 'Inbox', badge: '120' });
  const badge = part(fab, 'badge');
  expect(badge?.textContent?.trim()).toBe('99+');
  expect(badge?.getAttribute('aria-hidden')).toBe('true');
  expect(part(fab, 'base')?.getAttribute('aria-label')).toBe('Inbox');
});

test('FAB-A01-F08 a dot badge has no text and an invalid badge renders nothing', async () => {
  const fab = await add({ icon: '+', label: 'Inbox', badge: 'dot' });
  expect(part(fab, 'badge')?.hasAttribute('data-dot')).toBe(true);
  expect(part(fab, 'badge')?.textContent?.trim()).toBe('');
  fab.badge = 'nope';
  await fab.updateComplete;
  expect(part(fab, 'badge')).toBeNull();
});

test('FAB-A01-F08 badge-label becomes the description, not the name', async () => {
  const fab = await add({
    icon: '+',
    label: 'Inbox',
    badge: '3',
    'badge-label': '3 unread',
  });
  const base = part(fab, 'base');
  const id = base?.getAttribute('aria-describedby') ?? '';
  expect(fab.shadowRoot?.getElementById(id)?.textContent).toBe('3 unread');
  expect(base?.getAttribute('aria-label')).toBe('Inbox');
});

// FAB-A01-F09
test('FAB-A01-F09 progress draws a ring with the clamped value and describes the percentage', async () => {
  const fab = await add({ icon: '+', label: 'Upload', progress: '42' });
  const arc = fab.shadowRoot?.querySelector('.arc');
  expect(arc?.getAttribute('stroke-dasharray')).toBe('42 100');
  const id = part(fab, 'base')?.getAttribute('aria-describedby') ?? '';
  expect(fab.shadowRoot?.getElementById(id)?.textContent).toBe('42%');
  expect(part(fab, 'progress')?.getAttribute('aria-hidden')).toBe('true');
});

test('FAB-A01-F09 zero shows an empty ring and out-of-range values are clamped', async () => {
  const fab = await add({ icon: '+', label: 'Upload', progress: '0' });
  expect(
    fab.shadowRoot?.querySelector('.arc')?.getAttribute('stroke-dasharray'),
  ).toBe('0 100');
  fab.progress = 250;
  await fab.updateComplete;
  expect(
    fab.shadowRoot?.querySelector('.arc')?.getAttribute('stroke-dasharray'),
  ).toBe('100 100');
  fab.progress = -4;
  await fab.updateComplete;
  expect(
    fab.shadowRoot?.querySelector('.arc')?.getAttribute('stroke-dasharray'),
  ).toBe('0 100');
});

test('FAB-A01-F09 invalid progress hides the ring and indeterminate shows a spinning arc without a percentage', async () => {
  const fab = await add({ icon: '+', label: 'Upload', progress: 'abc' });
  expect(part(fab, 'progress')).toBeNull();
  fab.indeterminate = true;
  fab.progress = 50;
  await fab.updateComplete;
  expect(part(fab, 'progress')?.hasAttribute('data-indeterminate')).toBe(true);
  expect(part(fab, 'base')?.hasAttribute('aria-describedby')).toBe(false);
});

// FAB-A01-F10
test('FAB-A01-F10 an icon-only FAB shows its label as tooltip after the delay on hover and hides on leave', async () => {
  vi.useFakeTimers();
  const fab = await add({ icon: '+', label: 'Create', 'tooltip-delay': '300' });
  const base = part(fab, 'base') as HTMLElement;
  pointer(base, 'pointerenter');
  vi.advanceTimersByTime(299);
  await fab.updateComplete;
  expect(part(fab, 'tooltip')).toBeNull();
  vi.advanceTimersByTime(1);
  await fab.updateComplete;
  const tip = part(fab, 'tooltip');
  expect(tip?.textContent).toBe('Create');
  expect(tip?.getAttribute('role')).toBe('tooltip');
  expect(tip?.getAttribute('data-placement')).toBe('top');
  expect(base.hasAttribute('aria-describedby')).toBe(false);
  pointer(base, 'pointerleave');
  await fab.updateComplete;
  expect(part(fab, 'tooltip')).toBeNull();
});

test('FAB-A01-F10 keyboard focus shows the tooltip immediately, Escape dismisses it and blur hides it', async () => {
  vi.useFakeTimers();
  const fab = await add({ icon: '+', label: 'Create', tooltip: 'Create item' });
  const base = part(fab, 'base') as HTMLElement;
  base.dispatchEvent(new FocusEvent('focus'));
  vi.advanceTimersByTime(0);
  await fab.updateComplete;
  expect(part(fab, 'tooltip')?.textContent).toBe('Create item');
  expect(base.getAttribute('aria-describedby')).toBe(part(fab, 'tooltip')?.id);
  base.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  await fab.updateComplete;
  expect(part(fab, 'tooltip')).toBeNull();
  base.dispatchEvent(new FocusEvent('focus'));
  vi.advanceTimersByTime(0);
  await fab.updateComplete;
  base.dispatchEvent(new FocusEvent('blur'));
  await fab.updateComplete;
  expect(part(fab, 'tooltip')).toBeNull();
});

test('FAB-A01-F10 an extended FAB has no tooltip unless one is set; invalid placement falls back to top', async () => {
  vi.useFakeTimers();
  const fab = await add({
    icon: '+',
    label: 'Create',
    extended: '',
    'tooltip-placement': 'sideways',
  });
  const base = part(fab, 'base') as HTMLElement;
  pointer(base, 'pointerenter');
  vi.advanceTimersByTime(1000);
  await fab.updateComplete;
  expect(part(fab, 'tooltip')).toBeNull();
  expect(fab.tooltipPlacement).toBe('top');
  fab.tooltip = 'Hint';
  fab.tooltipPlacement = 'start';
  await fab.updateComplete;
  pointer(base, 'pointerenter');
  vi.advanceTimersByTime(1000);
  await fab.updateComplete;
  expect(part(fab, 'tooltip')?.getAttribute('data-placement')).toBe('start');
});

test('FAB-A01-F10 touch long press shows the tooltip, hides it later and swallows the click', async () => {
  vi.useFakeTimers();
  const fab = await add({ icon: '+', label: 'Create' });
  const handler = vi.fn();
  fab.addEventListener('war-click', handler);
  const base = part(fab, 'base') as HTMLElement;
  pointer(base, 'pointerenter', 'touch');
  vi.advanceTimersByTime(1000);
  await fab.updateComplete;
  expect(part(fab, 'tooltip')).toBeNull();
  pointer(base, 'pointerdown', 'touch');
  vi.advanceTimersByTime(500);
  await fab.updateComplete;
  expect(part(fab, 'tooltip')?.textContent).toBe('Create');
  pointer(base, 'pointerup', 'touch');
  base.click();
  expect(handler).not.toHaveBeenCalled();
  base.click();
  expect(handler).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(2000);
  await fab.updateComplete;
  expect(part(fab, 'tooltip')).toBeNull();
});

test('FAB-A01-F10 a short touch tap does not show the tooltip and still activates', async () => {
  vi.useFakeTimers();
  const fab = await add({ icon: '+', label: 'Create' });
  const handler = vi.fn();
  fab.addEventListener('war-click', handler);
  const base = part(fab, 'base') as HTMLElement;
  pointer(base, 'pointerdown', 'touch');
  vi.advanceTimersByTime(200);
  pointer(base, 'pointerup', 'touch');
  vi.advanceTimersByTime(1000);
  await fab.updateComplete;
  base.click();
  expect(part(fab, 'tooltip')).toBeNull();
  expect(handler).toHaveBeenCalledTimes(1);
});

test('FAB-A01-F10 a disabled FAB never shows a tooltip and removal clears pending timers', async () => {
  vi.useFakeTimers();
  const fab = await add({ icon: '+', label: 'Create', disabled: '' });
  pointer(part(fab, 'base') as HTMLElement, 'pointerenter');
  vi.advanceTimersByTime(1000);
  await fab.updateComplete;
  expect(part(fab, 'tooltip')).toBeNull();
  fab.disabled = false;
  await fab.updateComplete;
  pointer(part(fab, 'base') as HTMLElement, 'pointerenter');
  fab.remove();
  expect(vi.getTimerCount()).toBe(0);
});

// FAB-A01-F11
test('FAB-A01-F11 active swaps to the active icon; both icons stay in the DOM', async () => {
  const fab = await add({ icon: '+', 'active-icon': 'x', label: 'Menu' });
  const base = part(fab, 'base');
  expect(base?.hasAttribute('data-morph')).toBe(true);
  expect(base?.hasAttribute('data-active')).toBe(false);
  expect(part(fab, 'active-icon')?.textContent?.trim()).toBe('x');
  fab.active = true;
  await fab.updateComplete;
  expect(part(fab, 'base')?.hasAttribute('data-active')).toBe(true);
  expect(fab.hasAttribute('active')).toBe(true);
  expect(part(fab, 'base')?.getAttribute('aria-label')).toBe('Menu');
});

test('FAB-A01-F11 without an active icon the same icon rotates; rapid toggles end in the last state', async () => {
  const fab = await add({ icon: '+', label: 'Menu' });
  expect(part(fab, 'base')?.hasAttribute('data-morph')).toBe(false);
  for (let i = 0; i < 5; i++) fab.active = !fab.active;
  await fab.updateComplete;
  expect(fab.active).toBe(true);
  expect(part(fab, 'base')?.hasAttribute('data-active')).toBe(true);
});

test('FAB-A01-F11 a slotted active icon enables the morph', async () => {
  const fab = await add(
    { icon: '+', label: 'Menu' },
    '<svg slot="active-icon"></svg>',
  );
  const slot = fab.shadowRoot?.querySelector(
    'slot[name="active-icon"]',
  ) as HTMLSlotElement;
  slot.dispatchEvent(new Event('slotchange'));
  await fab.updateComplete;
  expect(part(fab, 'base')?.hasAttribute('data-morph')).toBe(true);
});

// FAB-A01-F12
test('FAB-A01-F12 custom content replaces the icon and stays inside the content part', async () => {
  const fab = await add({ label: 'Profile' }, '<img alt="" src="a.png">');
  const slot = fab.shadowRoot?.querySelector(
    'slot:not([name])',
  ) as HTMLSlotElement;
  expect(slot.assignedElements()).toHaveLength(1);
  slot.dispatchEvent(new Event('slotchange'));
  await fab.updateComplete;
  expect(part(fab, 'base')?.hasAttribute('data-content')).toBe(true);
  expect(part(fab, 'content')?.contains(slot)).toBe(true);
  expect(part(fab, 'base')?.getAttribute('aria-label')).toBe('Profile');
});

test('FAB-A01-F12 an empty or whitespace-only slot keeps the icon', async () => {
  const fab = await add({ icon: '+', label: 'Create' }, '  \n ');
  const slot = fab.shadowRoot?.querySelector(
    'slot:not([name])',
  ) as HTMLSlotElement;
  slot.dispatchEvent(new Event('slotchange'));
  await fab.updateComplete;
  expect(part(fab, 'base')?.hasAttribute('data-content')).toBe(false);
});
