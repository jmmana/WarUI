import { afterEach, expect, test, vi } from 'vitest';
import { WarAvatar, initialsOf } from './war-avatar.js';

async function add(attributes: Record<string, string> = {}): Promise<WarAvatar> {
  const avatar = new WarAvatar();
  for (const [name, value] of Object.entries(attributes))
    avatar.setAttribute(name, value);
  document.body.append(avatar);
  await avatar.updateComplete;
  return avatar;
}

const base = (avatar: WarAvatar): HTMLElement =>
  avatar.shadowRoot?.querySelector('[part="base"]') as HTMLElement;
const tip = (avatar: WarAvatar): HTMLElement | null =>
  avatar.shadowRoot?.querySelector('[part="tooltip"]') ?? null;

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

test('registers war-avatar', () => {
  expect(customElements.get('war-avatar')).toBe(WarAvatar);
});

test('initials come from the first and last word of the name', () => {
  expect(initialsOf('Ada Lovelace')).toBe('AL');
  expect(initialsOf('grace')).toBe('G');
  expect(initialsOf('  Jean Claude Van Damme ')).toBe('JD');
  expect(initialsOf('')).toBe('');
  expect(initialsOf(42)).toBe('');
});

test('a static avatar is an image named by the name', async () => {
  const avatar = await add({ name: 'Ada Lovelace' });
  expect(base(avatar).getAttribute('role')).toBe('img');
  expect(base(avatar).getAttribute('aria-label')).toBe('Ada Lovelace');
  expect(avatar.shadowRoot?.querySelector('[part="initials"]')?.textContent).toBe(
    'AL',
  );
});

test('A03-F04 href renders a link and unsafe URLs are ignored', async () => {
  const link = await add({ name: 'Ada', href: '/people/ada', target: '_blank' });
  const anchor = base(link);
  expect(anchor.localName).toBe('a');
  expect(anchor.getAttribute('href')).toBe('/people/ada');
  expect(anchor.getAttribute('rel')).toBe('noopener noreferrer');
  const unsafe = await add({ name: 'Eve', href: 'javascript:alert(1)' });
  expect(base(unsafe).localName).toBe('span');
});

test('A03-F04 click emits a typed war-click event with modifiers', async () => {
  const avatar = await add({ name: 'Ada', value: 'u1', interactive: '' });
  const seen: CustomEvent[] = [];
  avatar.addEventListener('war-click', (e) => seen.push(e as CustomEvent));
  expect(base(avatar).localName).toBe('button');
  base(avatar).dispatchEvent(
    new MouseEvent('click', { bubbles: true, ctrlKey: true }),
  );
  expect(seen).toHaveLength(1);
  expect(seen[0]?.detail).toMatchObject({
    value: 'u1',
    name: 'Ada',
    ctrlKey: true,
    shiftKey: false,
  });
});

test('A03-F04 a cancelled war-click stops link navigation', async () => {
  const avatar = await add({ name: 'Ada', href: '/ada' });
  avatar.addEventListener('war-click', (e) => e.preventDefault());
  const click = new MouseEvent('click', { bubbles: true, cancelable: true });
  base(avatar).dispatchEvent(click);
  expect(click.defaultPrevented).toBe(true);
});

test('A03-F04 disabled avatars ignore clicks and leave the tab order', async () => {
  const avatar = await add({ name: 'Ada', interactive: '', disabled: '' });
  const handler = vi.fn();
  avatar.addEventListener('war-click', handler);
  base(avatar).click();
  expect(handler).not.toHaveBeenCalled();
  expect(base(avatar).getAttribute('aria-disabled')).toBe('true');
  expect(base(avatar).getAttribute('tabindex')).toBe('-1');
  const link = await add({ name: 'Eve', href: '/eve', disabled: '' });
  expect(base(link).hasAttribute('href')).toBe(false);
  expect(base(link).getAttribute('aria-disabled')).toBe('true');
});

test('A03-F04 hover styles apply only to hover-capable pointers', () => {
  const css = String(
    (WarAvatar.styles as unknown as Array<{ cssText?: string }>)
      .map((s) => s.cssText ?? '')
      .join(''),
  );
  expect(css).toContain('@media (hover: hover)');
});

test('A03-F06 selectable avatars toggle with a check overlay and event', async () => {
  const avatar = await add({ name: 'Ada', selectable: '' });
  const details: unknown[] = [];
  avatar.addEventListener('war-select', (e) =>
    details.push((e as CustomEvent).detail),
  );
  expect(base(avatar).getAttribute('aria-pressed')).toBe('false');
  base(avatar).click();
  await avatar.updateComplete;
  expect(avatar.selected).toBe(true);
  expect(base(avatar).getAttribute('aria-pressed')).toBe('true');
  expect(avatar.shadowRoot?.querySelector('[part="check"]')).not.toBeNull();
  expect(details[0]).toEqual({
    value: 'Ada',
    name: 'Ada',
    selected: true,
  });
  base(avatar).click();
  await avatar.updateComplete;
  expect(avatar.selected).toBe(false);
});

test('A03-F06 a cancelled war-select keeps the state', async () => {
  const avatar = await add({ name: 'Ada', selectable: '' });
  avatar.addEventListener('war-select', (e) => e.preventDefault());
  base(avatar).click();
  await avatar.updateComplete;
  expect(avatar.selected).toBe(false);
});

test('A03-F09 the tooltip shows the name after the delay on hover', async () => {
  vi.useFakeTimers();
  const avatar = await add({ name: 'Ada Lovelace', tooltip: '', 'tooltip-delay': '300' });
  avatar.dispatchEvent(new Event('pointerenter'));
  await vi.advanceTimersByTimeAsync(299);
  await avatar.updateComplete;
  expect(tip(avatar)).toBeNull();
  await vi.advanceTimersByTimeAsync(2);
  await avatar.updateComplete;
  expect(tip(avatar)?.textContent?.trim()).toBe('Ada Lovelace');
  avatar.dispatchEvent(new Event('pointerleave'));
  await avatar.updateComplete;
  expect(tip(avatar)).toBeNull();
});

test('A03-F09 focus opens the tooltip and Escape closes it', async () => {
  vi.useFakeTimers();
  const avatar = await add({
    name: 'Ada',
    interactive: '',
    tooltip: '',
    'tooltip-delay': '0',
  });
  avatar.dispatchEvent(new Event('focusin'));
  await avatar.updateComplete;
  expect(tip(avatar)).not.toBeNull();
  avatar.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  await avatar.updateComplete;
  expect(tip(avatar)).toBeNull();
});

test('A03-F09 touch, empty names and a missing tooltip attribute show nothing', async () => {
  vi.useFakeTimers();
  const touch = await add({ name: 'Ada', tooltip: '', 'tooltip-delay': '0' });
  const event = new Event('pointerenter');
  Object.defineProperty(event, 'pointerType', { value: 'touch' });
  touch.dispatchEvent(event);
  await vi.advanceTimersByTimeAsync(10);
  await touch.updateComplete;
  expect(tip(touch)).toBeNull();
  const empty = await add({ name: '   ', tooltip: '', 'tooltip-delay': '0' });
  empty.dispatchEvent(new Event('pointerenter'));
  await empty.updateComplete;
  expect(tip(empty)).toBeNull();
  const off = await add({ name: 'Ada' });
  off.dispatchEvent(new Event('pointerenter'));
  await vi.advanceTimersByTimeAsync(1000);
  await off.updateComplete;
  expect(tip(off)).toBeNull();
});

test('A03-F09 an invalid delay falls back to the default and is clamped', async () => {
  const bad = await add({ name: 'Ada', 'tooltip-delay': 'abc' });
  expect(bad.tooltipDelay).toBe(400);
  const huge = await add({ name: 'Ada', 'tooltip-delay': '999999' });
  expect(huge.tooltipDelay).toBe(5000);
  const odd = await add({ name: 'Ada', size: 'huge', shape: 'blob' });
  expect(odd.size).toBe('md');
  expect(odd.shape).toBe('circle');
});

test('a long name stays in the tooltip using wrapping, not a fixed width', async () => {
  vi.useFakeTimers();
  const name = 'Wolfeschlegelsteinhausenbergerdorff '.repeat(5).trim();
  const avatar = await add({ name, tooltip: '', 'tooltip-delay': '0' });
  avatar.dispatchEvent(new Event('pointerenter'));
  await avatar.updateComplete;
  expect(tip(avatar)?.textContent?.trim()).toBe(name);
});
