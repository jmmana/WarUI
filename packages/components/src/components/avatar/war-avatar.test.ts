import type { CSSResult } from 'lit';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { clearAllFailures } from './avatar-helpers.js';
import { WarAvatar, formatBadge, initialsOf } from './war-avatar.js';

async function add(
  props: Partial<Record<string, unknown>> = {},
): Promise<WarAvatar> {
  const avatar = new WarAvatar();
  Object.assign(avatar, props);
  document.body.append(avatar);
  await avatar.updateComplete;
  return avatar;
}

/** Creates an avatar from HTML attributes, as markup would. */
async function addAttr(
  attributes: Record<string, string> = {},
): Promise<WarAvatar> {
  const avatar = new WarAvatar();
  for (const [name, value] of Object.entries(attributes))
    avatar.setAttribute(name, value);
  document.body.append(avatar);
  await avatar.updateComplete;
  return avatar;
}

describe('groups and interaction (A03)', () => {
const add = addAttr;
const base = (avatar: WarAvatar): HTMLElement =>
  avatar.shadowRoot?.querySelector('[part="base"]') as HTMLElement;
const tip = (avatar: WarAvatar): HTMLElement | null =>
  avatar.shadowRoot?.querySelector('[part="tooltip"]') ?? null;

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

test('AVAT-A09 emits deterministic opt-in render diagnostics and a stable test selector', async () => {
  const avatar = new WarAvatar();
  avatar.perf = true;
  avatar.renderBudget = 16;
  avatar.testId = 'avatar-fixture';
  avatar.testClock = () => 12;
  const metrics: Array<{ duration: number; budget: number; withinBudget: boolean; renderCount: number }> = [];
  avatar.addEventListener('war-perf', (event) => metrics.push((event as CustomEvent<typeof metrics[number]>).detail));
  document.body.append(avatar);
  await avatar.updateComplete;
  expect(avatar.getAttribute('data-testid')).toBe('avatar-fixture');
  expect(metrics.at(-1)).toEqual(expect.objectContaining({ duration: 0, budget: 16, withinBudget: true }));
  avatar.remove();
  const silent = new WarAvatar();
  silent.testClock = () => 20;
  const event = vi.fn();
  silent.addEventListener('war-perf', event);
  document.body.append(silent);
  await silent.updateComplete;
  expect(event).not.toHaveBeenCalled();
});

test('AVAT-A09 emits deterministic opt-in render diagnostics and a stable test selector', async () => {
  const avatar = new WarAvatar();
  avatar.perf = true;
  avatar.renderBudget = 16;
  avatar.testId = 'avatar-fixture';
  avatar.testClock = () => 12;
  const metrics: Array<{ duration: number; budget: number; withinBudget: boolean; renderCount: number }> = [];
  avatar.addEventListener('war-perf', (event) => metrics.push((event as CustomEvent<typeof metrics[number]>).detail));
  document.body.append(avatar);
  await avatar.updateComplete;
  expect(avatar.getAttribute('data-testid')).toBe('avatar-fixture');
  expect(metrics.at(-1)).toEqual(expect.objectContaining({ duration: 0, budget: 16, withinBudget: true }));
  avatar.remove();
  const silent = new WarAvatar();
  silent.testClock = () => 20;
  const event = vi.fn();
  silent.addEventListener('war-perf', event);
  document.body.append(silent);
  await silent.updateComplete;
  expect(event).not.toHaveBeenCalled();
});

test('a static avatar is an image named by the name', async () => {
  const avatar = await add({ name: 'Ada Lovelace' });
  expect(avatar.getAttribute('role')).toBe('img');
  expect(avatar.getAttribute('aria-label')).toBe('Ada Lovelace');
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

test('an interactive avatar is named on the button, not on the host', async () => {
  const avatar = await add({ name: 'Ada', interactive: '' });
  expect(avatar.hasAttribute('role')).toBe(false);
  expect(avatar.hasAttribute('aria-hidden')).toBe(false);
  expect(base(avatar).getAttribute('aria-label')).toBe('Ada');
});
});

function part<T extends Element = HTMLElement>(
  avatar: WarAvatar,
  name: string,
): T | null {
  return avatar.shadowRoot?.querySelector<T>(`[part~="${name}"]`) ?? null;
}

function detailOf(spy: { mock: { calls: unknown[][] } }): Record<string, string> {
  return (spy.mock.calls[0]?.[0] as CustomEvent<Record<string, string>>).detail;
}

function styleText(): string {
  return (WarAvatar.styles as CSSResult[]).map((sheet) => sheet.cssText).join('\n');
}

async function settle(avatar: WarAvatar): Promise<void> {
  await avatar.updateComplete;
  await avatar.updateComplete;
}

afterEach(() => {
  document.body.replaceChildren();
  clearAllFailures();
  vi.useRealTimers();
  vi.restoreAllMocks();
  WarAvatar.development = false;
});

/* F01 */
test('F01 renders the image with its source and labels the host with alt', async () => {
  const avatar = await add({ src: 'https://example.com/a.png', alt: 'Ada' });
  const image = part<HTMLImageElement>(avatar, 'image');
  expect(image?.getAttribute('src')).toBe('https://example.com/a.png');
  expect(image?.getAttribute('alt')).toBe('');
  expect(avatar.getAttribute('role')).toBe('img');
  expect(avatar.getAttribute('aria-label')).toBe('Ada');
  expect(avatar.hasAttribute('aria-hidden')).toBe(false);
  expect(avatar.state).toBe('loading');
});

test('F01 the loaded image fills the frame and raises war-load', async () => {
  const avatar = await add({ src: '/a.png', alt: 'Ada' });
  const load = vi.fn();
  avatar.addEventListener('war-load', load);
  part(avatar, 'image')?.dispatchEvent(new Event('load'));
  await settle(avatar);
  expect(avatar.state).toBe('loaded');
  expect(part(avatar, 'image')?.hasAttribute('data-loaded')).toBe(true);
  expect(load).toHaveBeenCalledOnce();
  expect(detailOf(load).src).toContain('a.png');
});

test('F01 empty alt without a name makes the avatar decorative; the name labels it otherwise', async () => {
  const decorative = await add({ src: '/a.png', alt: '' });
  expect(decorative.getAttribute('aria-hidden')).toBe('true');
  expect(decorative.hasAttribute('role')).toBe(false);
  const named = await add({ src: '/a.png', alt: '', name: 'Ada Lovelace' });
  expect(named.getAttribute('aria-label')).toBe('Ada Lovelace');
  expect(named.getAttribute('role')).toBe('img');
});

test('F01 unsafe or invalid sources are never loaded and raise war-error', async () => {
  const avatar = new WarAvatar();
  const error = vi.fn();
  avatar.addEventListener('war-error', error);
  avatar.src = 'javascript:alert(1)';
  avatar.name = 'Ada Lovelace';
  document.body.append(avatar);
  await settle(avatar);
  expect(part(avatar, 'image')).toBeNull();
  expect(part(avatar, 'initials')?.textContent).toBe('AL');
  expect(avatar.state).toBe('error');
  expect(detailOf(error).reason).toBe('invalid-src');
});

test('F01 warns in development when an image has no alt and no name', async () => {
  WarAvatar.development = true;
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  await add({ src: '/a.png' });
  expect(warn).toHaveBeenCalledOnce();
});

/* F02 */
test('F02 shows initials from the name when there is no image', async () => {
  const avatar = await add({ name: 'Ada Lovelace' });
  expect(part(avatar, 'initials')?.textContent).toBe('AL');
  expect(part(avatar, 'image')).toBeNull();
  expect(part(avatar, 'initials')?.getAttribute('aria-hidden')).toBe('true');
  expect(avatar.getAttribute('aria-label')).toBe('Ada Lovelace');
  avatar.name = '山田 太郎';
  await avatar.updateComplete;
  expect(part(avatar, 'initials')?.textContent).toBe('山太');
});

test('F02 explicit initials override the name and are limited to two characters', async () => {
  const avatar = await add({ name: 'Ada Lovelace', initials: 'xyz' });
  expect(part(avatar, 'initials')?.textContent).toBe('xy');
});

test('F02 a name without letters falls through to the icon', async () => {
  const avatar = await add({ name: '😀' });
  expect(part(avatar, 'initials')).toBeNull();
  expect(part(avatar, 'icon')).not.toBeNull();
});

test('F02 raises war-fallback once with the kind', async () => {
  const avatar = new WarAvatar();
  const fallback = vi.fn();
  avatar.addEventListener('war-fallback', fallback);
  avatar.name = 'Ada';
  document.body.append(avatar);
  await settle(avatar);
  avatar.name = 'Bob';
  await settle(avatar);
  expect(fallback).toHaveBeenCalledOnce();
  expect(detailOf(fallback)).toEqual({ kind: 'initials' });
});

/* F03 */
test('F03 shows the built-in icon when neither image nor name exists', async () => {
  const avatar = await add();
  expect(part(avatar, 'icon')?.querySelector('svg')).not.toBeNull();
  expect(part(avatar, 'initials')).toBeNull();
  expect(avatar.getAttribute('aria-hidden')).toBe('true');
});

test('F03 the icon is replaceable by text and by the icon slot', async () => {
  const avatar = await add({ fallbackIcon: '?' });
  expect(part(avatar, 'icon')?.textContent).toBe('?');
  expect(part(avatar, 'icon')?.querySelector('svg')).toBeNull();
  expect(part(avatar, 'icon')?.querySelector('slot[name="icon"]')).not.toBeNull();
  avatar.fallbackIcon = '   ';
  await avatar.updateComplete;
  expect(part(avatar, 'icon')?.querySelector('svg')).not.toBeNull();
});

/* F04 */
test('F04 a failed load switches to the fallback, raises war-error and never shows the broken image', async () => {
  const avatar = await add({ src: '/broken.png', name: 'Ada Lovelace' });
  const error = vi.fn();
  avatar.addEventListener('war-error', error);
  expect(part(avatar, 'initials')).toBeNull();
  part(avatar, 'image')?.dispatchEvent(new Event('error'));
  await settle(avatar);
  expect(avatar.state).toBe('error');
  expect(part(avatar, 'image')).toBeNull();
  expect(part(avatar, 'initials')?.textContent).toBe('AL');
  expect(error).toHaveBeenCalledOnce();
  expect(detailOf(error).reason).toBe('load');
});

test('F04 while loading the fallback is not shown, so nothing flashes', async () => {
  const avatar = await add({ src: '/slow.png', name: 'Ada Lovelace' });
  expect(avatar.state).toBe('loading');
  expect(part(avatar, 'initials')).toBeNull();
  expect(part(avatar, 'icon')).toBeNull();
});

test('F04 a recently failed URL goes straight to the fallback without loading', async () => {
  const first = await add({ src: '/bad.png', name: 'Ada' });
  part(first, 'image')?.dispatchEvent(new Event('error'));
  await settle(first);
  const second = new WarAvatar();
  const error = vi.fn();
  second.addEventListener('war-error', error);
  second.src = '/bad.png';
  second.name = 'Bob';
  document.body.append(second);
  await settle(second);
  expect(part(second, 'image')).toBeNull();
  expect(second.state).toBe('error');
  expect(detailOf(error).reason).toBe('cached');
});

test('F04 retry() bypasses the failure cache and loads again', async () => {
  const avatar = await add({ src: '/flaky.png', name: 'Ada' });
  part(avatar, 'image')?.dispatchEvent(new Event('error'));
  await settle(avatar);
  expect(avatar.state).toBe('error');
  avatar.retry();
  await settle(avatar);
  expect(avatar.state).toBe('loading');
  part(avatar, 'image')?.dispatchEvent(new Event('load'));
  await settle(avatar);
  expect(avatar.state).toBe('loaded');
});

test('F04 changing src mid-load starts a fresh load for the new source', async () => {
  const avatar = await add({ src: '/one.png' });
  avatar.src = '/two.png';
  await settle(avatar);
  expect(part(avatar, 'image')?.getAttribute('src')).toBe('/two.png');
  expect(avatar.state).toBe('loading');
});

/* F05 */
test('F05 the placeholder appears after the delay only, then disappears when loaded', async () => {
  vi.useFakeTimers();
  const avatar = await add({ src: '/a.png', placeholderDelay: 100 });
  expect(avatar.hasAttribute('loading')).toBe(true);
  expect(part(avatar, 'placeholder')).toBeNull();
  vi.advanceTimersByTime(100);
  await settle(avatar);
  expect(part(avatar, 'placeholder')?.getAttribute('data-kind')).toBe('skeleton');
  part(avatar, 'image')?.dispatchEvent(new Event('load'));
  await settle(avatar);
  expect(part(avatar, 'placeholder')).toBeNull();
  expect(avatar.hasAttribute('loading')).toBe(false);
});

test('F05 a fast load never shows the placeholder and the timer is cleared', async () => {
  vi.useFakeTimers();
  const avatar = await add({ src: '/a.png', placeholderDelay: 100 });
  part(avatar, 'image')?.dispatchEvent(new Event('load'));
  await settle(avatar);
  vi.advanceTimersByTime(500);
  await settle(avatar);
  expect(part(avatar, 'placeholder')).toBeNull();
  expect(vi.getTimerCount()).toBe(0);
});

test('F05 placeholder kinds: blur, none and invalid values', async () => {
  const avatar = await add({ src: '/a.png', placeholderDelay: 0, placeholder: 'blur' });
  expect(part(avatar, 'placeholder')?.getAttribute('data-kind')).toBe('blur');
  avatar.placeholder = 'none';
  await avatar.updateComplete;
  expect(part(avatar, 'placeholder')).toBeNull();
  avatar.placeholder = 'sparkle';
  await avatar.updateComplete;
  expect(part(avatar, 'placeholder')?.getAttribute('data-kind')).toBe('skeleton');
});

test('F05 removing the avatar while loading cancels the placeholder timer', async () => {
  vi.useFakeTimers();
  const avatar = await add({ src: '/a.png', placeholderDelay: 100 });
  avatar.remove();
  expect(vi.getTimerCount()).toBe(0);
});

test('F05 the fade respects reduced motion', () => {
  const css = styleText();
  expect(css).toMatch(
    /prefers-reduced-motion: reduce\)\s*{[^]*transition: none[^]*animation: none/,
  );
});

/* F06 */
test('F06 passes srcset and sizes through and validates candidates', async () => {
  const avatar = await add({
    src: '/a.png',
    srcset: '/a.png 1x, /a@2x.png 2x',
    sizes: '48px',
    alt: 'Ada',
  });
  const image = part<HTMLImageElement>(avatar, 'image');
  expect(image?.getAttribute('srcset')).toBe('/a.png 1x, /a@2x.png 2x');
  expect(image?.getAttribute('sizes')).toBe('48px');
  avatar.sizes = undefined;
  await avatar.updateComplete;
  expect(part(avatar, 'image')?.hasAttribute('sizes')).toBe(false);
  avatar.srcset = '/a.png 1x, javascript:alert(1) 2x';
  avatar.src = undefined;
  await settle(avatar);
  expect(avatar.state).toBe('error');
  expect(part(avatar, 'image')).toBeNull();
});

/* F07 */
test('F07 lazy loading is a native attribute and can be turned off', async () => {
  const avatar = await add({ src: '/a.png', lazy: true });
  expect(part(avatar, 'image')?.getAttribute('loading')).toBe('lazy');
  avatar.lazy = false;
  await avatar.updateComplete;
  expect(part(avatar, 'image')?.getAttribute('loading')).toBe('eager');
});

/* F08 */
test('F08 colour from name sets token variables on the fallback only', async () => {
  const avatar = await add({ name: 'Ada Lovelace', colorFromName: true });
  const style = part(avatar, 'base')?.getAttribute('style') ?? '';
  expect(style).toMatch(/--war-avatar-fill:\s*var\(--war-color-[a-z-]+\)/);
  expect(style).toMatch(/--war-avatar-text:\s*var\(--war-color-on-[a-z-]+\)/);
  expect(style).not.toMatch(/#|rgb|hsl/);
  const same = await add({ name: 'ada lovelace', colorFromName: true });
  expect(part(same, 'base')?.getAttribute('style')).toBe(style);
  avatar.palette = ['info'];
  await avatar.updateComplete;
  expect(part(avatar, 'base')?.getAttribute('style')).toContain('--war-color-info');
  avatar.colorFromName = false;
  await avatar.updateComplete;
  expect(part(avatar, 'base')?.getAttribute('style') ?? '').not.toContain(
    '--war-avatar-fill',
  );
});

/* F09 */
test('F09 the host resolver supplies the image once and results are cached', async () => {
  const resolver = vi.fn((id: string) =>
    Promise.resolve(`https://img.example/${id}.png`),
  );
  const first = await add({ resolver, identity: 'ada@example.com', alt: 'Ada' });
  expect(first.state).toBe('loading');
  expect(part(first, 'image')).toBeNull();
  await vi.waitFor(() =>
    expect(part(first, 'image')?.getAttribute('src')).toBe(
      'https://img.example/ada@example.com.png',
    ),
  );
  await add({ resolver, identity: 'ada@example.com' });
  expect(resolver).toHaveBeenCalledOnce();
});

test('F09 a resolver error falls back and raises war-error; null shows the fallback quietly', async () => {
  const failing = vi.fn(() => Promise.reject(new Error('offline')));
  const broken = new WarAvatar();
  const error = vi.fn();
  broken.addEventListener('war-error', error);
  broken.resolver = failing;
  broken.identity = 'x';
  broken.name = 'Xavier';
  document.body.append(broken);
  await vi.waitFor(() => expect(broken.state).toBe('error'));
  await settle(broken);
  expect(detailOf(error).reason).toBe('resolver');
  expect(part(broken, 'initials')?.textContent).toBe('X');

  const empty = await add({ resolver: () => Promise.resolve(null), identity: 'nobody' });
  await vi.waitFor(() => expect(empty.state).toBe('idle'));
  await settle(empty);
  expect(part(empty, 'icon')).not.toBeNull();
});

test('F09 an explicit src wins over the resolver and a stale resolution is ignored', async () => {
  const resolver = vi.fn(() => Promise.resolve('https://img.example/r.png'));
  const avatar = await add({ resolver, identity: 'a', src: '/mine.png' });
  expect(resolver).not.toHaveBeenCalled();
  expect(part(avatar, 'image')?.getAttribute('src')).toBe('/mine.png');

  let release: (value: string) => void = () => undefined;
  const slow = (): Promise<string> =>
    new Promise((resolve) => {
      release = resolve;
    });
  const late = await add({ resolver: slow, identity: 'slow' });
  late.identity = undefined;
  await settle(late);
  release('https://img.example/late.png');
  await new Promise((resolve) => setTimeout(resolve, 0));
  await settle(late);
  expect(part(late, 'image')).toBeNull();
  expect(late.state).toBe('idle');
});

/* F10 */
test('F10 the focal point becomes a clamped object-position', async () => {
  const avatar = await add({ src: '/a.png', focalPoint: '30% 20%' });
  expect(part(avatar, 'image')?.getAttribute('style')).toContain('30% 20%');
  avatar.focalPoint = '500 -5';
  await avatar.updateComplete;
  expect(part(avatar, 'image')?.getAttribute('style')).toContain('100% 0%');
  avatar.focalPoint = 'top';
  await avatar.updateComplete;
  expect(part(avatar, 'image')?.getAttribute('style') ?? '').not.toContain(
    'object-position',
  );
});

/* F11 */
test('F11 defaults are safe: strict referrer and no crossorigin attribute', async () => {
  const avatar = await add({ src: 'https://example.com/a.png' });
  const image = part(avatar, 'image');
  expect(image?.getAttribute('referrerpolicy')).toBe(
    'strict-origin-when-cross-origin',
  );
  expect(image?.hasAttribute('crossorigin')).toBe(false);
});

test('F11 valid options are applied and invalid values fall back to the defaults', async () => {
  const avatar = await add({
    src: 'https://example.com/a.png',
    crossOrigin: 'anonymous',
    referrerPolicy: 'no-referrer',
  });
  expect(part(avatar, 'image')?.getAttribute('crossorigin')).toBe('anonymous');
  expect(part(avatar, 'image')?.getAttribute('referrerpolicy')).toBe('no-referrer');
  avatar.crossOrigin = 'bogus';
  avatar.referrerPolicy = 'bogus';
  await avatar.updateComplete;
  expect(part(avatar, 'image')?.hasAttribute('crossorigin')).toBe(false);
  expect(part(avatar, 'image')?.getAttribute('referrerpolicy')).toBe(
    'strict-origin-when-cross-origin',
  );
});

/* AVAT-A04-F01 / F02 */
test('A04-F01 nameRules change how initials are derived', async () => {
  const avatar = await add({ name: 'Ludwig van Beethoven', nameRules: { particles: [] } });
  expect(part(avatar, 'initials')?.textContent).toBe('LB');
  avatar.name = 'Dr. Ada Lovelace';
  avatar.nameRules = { prefixes: [] };
  await avatar.updateComplete;
  expect(part(avatar, 'initials')?.textContent).toBe('DL');
  avatar.nameRules = { splitHyphens: true, max: 1 };
  await avatar.updateComplete;
  expect(part(avatar, 'initials')?.textContent).toBe('A');
});

test('A04-F01 explicit initials still win and invalid rules are ignored safely', async () => {
  const avatar = await add({ name: 'Ada Lovelace', initials: 'zz', nameRules: 'nope' });
  expect(part(avatar, 'initials')?.textContent).toBe('zz');
  avatar.initials = undefined;
  await avatar.updateComplete;
  expect(part(avatar, 'initials')?.textContent).toBe('AL');
});

test('A04-F02 initialsLocale puts the family initial first for family-name-first locales', async () => {
  const avatar = await add({ name: 'Min Kim', initialsLocale: 'ko' });
  expect(part(avatar, 'initials')?.textContent).toBe('KM');
  avatar.initialsLocale = 'not a locale';
  await avatar.updateComplete;
  expect(part(avatar, 'initials')?.textContent).toBe('MK');
});

/* AVAT-A04-F03 */
test('A04-F03 anonymous never loads or shows personal data and has a translatable name', async () => {
  const error = vi.fn();
  const avatar = new WarAvatar();
  avatar.addEventListener('war-error', error);
  Object.assign(avatar, {
    anonymous: true,
    src: 'javascript:alert(1)',
    name: 'Ada Lovelace',
    initials: 'AL',
    identity: 'ada@example.com',
    colorFromName: true,
  });
  document.body.append(avatar);
  await settle(avatar);
  expect(part(avatar, 'image')).toBeNull();
  expect(part(avatar, 'initials')).toBeNull();
  expect(part(avatar, 'icon')).not.toBeNull();
  expect(error).not.toHaveBeenCalled();
  expect(avatar.getAttribute('aria-label')).toBe('Anonymous user');
  expect(avatar.getAttribute('role')).toBe('img');
  expect(part(avatar, 'base')?.getAttribute('style') ?? '').not.toContain('--war-avatar-fill');
  avatar.anonymousLabel = 'Utilisateur supprimé';
  await avatar.updateComplete;
  expect(avatar.getAttribute('aria-label')).toBe('Utilisateur supprimé');
  avatar.anonymousLabel = '  ';
  await avatar.updateComplete;
  expect(avatar.getAttribute('aria-label')).toBe('Anonymous user');
  avatar.anonymous = false;
  await settle(avatar);
  expect(avatar.getAttribute('aria-label')).toBe('Ada Lovelace');
});

test('A04-F03 anonymous in a row hides the label and subtitle and keeps the icon slot', async () => {
  const avatar = await add({ anonymous: true, label: 'Ada Lovelace', subtitle: 'ada@example.com' });
  expect(part(avatar, 'label')?.textContent).toBe('Anonymous user');
  expect(part(avatar, 'subtitle')).toBeNull();
  expect(part(avatar, 'icon')?.querySelector('slot[name="icon"]')).not.toBeNull();
});

/* AVAT-A04-F04 */
test('A04-F04 bots and system accounts show a mark slot and a distinct accessible name', async () => {
  const avatar = await add({ name: 'Build bot', kind: 'bot' });
  expect(part(avatar, 'mark')?.querySelector('slot[name="mark"]')).not.toBeNull();
  expect(part(avatar, 'mark')?.getAttribute('aria-hidden')).toBe('true');
  expect(avatar.getAttribute('aria-label')).toBe('Build bot (bot)');
  avatar.kind = 'system';
  avatar.kindLabel = 'système';
  await avatar.updateComplete;
  expect(avatar.getAttribute('aria-label')).toBe('Build bot (système)');
});

test('A04-F04 unknown kinds behave as a person and anonymous hides the mark', async () => {
  const avatar = await add({ name: 'Ada', kind: 'alien' });
  expect(part(avatar, 'mark')).toBeNull();
  expect(avatar.getAttribute('aria-label')).toBe('Ada');
  avatar.kind = 'bot';
  avatar.anonymous = true;
  await avatar.updateComplete;
  expect(part(avatar, 'mark')).toBeNull();
});

/* AVAT-A04-F05 */
test('A04-F05 members build a collage of up to four tiles with automatic layout', async () => {
  const avatar = await add({ members: [{ name: 'Ada Lovelace' }] });
  expect(part(avatar, 'team')?.getAttribute('data-count')).toBe('1');
  expect(avatar.getAttribute('aria-label')).toBe('Ada Lovelace');
  avatar.members = [
    { name: 'Ada', src: 'https://example.com/a.png' },
    { name: 'Grace' },
    { name: 'Linus' },
  ];
  await avatar.updateComplete;
  expect(part(avatar, 'team')?.getAttribute('data-count')).toBe('3');
  expect(avatar.shadowRoot?.querySelectorAll('[part="tile"] img')).toHaveLength(1);
  avatar.members = Array.from({ length: 9 }, (_, i) => ({ name: `P${i}` }));
  await avatar.updateComplete;
  const tiles = avatar.shadowRoot?.querySelectorAll('[part="tile"]') ?? [];
  expect(tiles).toHaveLength(4);
  expect(tiles[3]?.textContent?.trim()).toBe('+6');
});

test('A04-F05 a missing image shows the initial; empty or invalid members use the normal avatar', async () => {
  const avatar = await add({ members: [{ name: 'Ada', src: '/a.png' }, { name: 'Grace' }] });
  const image = avatar.shadowRoot?.querySelector('[part="tile"] img');
  image?.dispatchEvent(new Event('error'));
  await avatar.updateComplete;
  expect(avatar.shadowRoot?.querySelectorAll('[part="tile"] img')).toHaveLength(0);
  expect(avatar.shadowRoot?.querySelector('[part="tile"]')?.textContent?.trim()).toBe('A');
  avatar.members = [];
  avatar.name = 'Ada Lovelace';
  await avatar.updateComplete;
  expect(part(avatar, 'team')).toBeNull();
  expect(part(avatar, 'initials')?.textContent).toBe('AL');
  avatar.members = 'nope' as never;
  await avatar.updateComplete;
  expect(part(avatar, 'team')).toBeNull();
});

/* AVAT-A04-F08 */
/* AVAT-A04-F06 */
test('A04-F06 formats last-seen timestamps by locale and keeps invalid dates empty', async () => {
  const avatar = await add({ tooltip: true, name: 'Ada Lovelace' });
  const now = Date.parse('2026-12-04T12:00:00.000Z');
  avatar.lastSeen = '2026-12-04T11:55:00.000Z';
  await avatar.updateComplete;
  expect(avatar.formatLastSeen(now)).toBe('5 minutes ago');
  avatar.lang = 'es';
  expect(avatar.formatLastSeen(now)).toBe('hace 5 minutos');
  avatar.lastSeen = 'not-a-date';
  await avatar.updateComplete;
  expect(avatar.formatLastSeen(now)).toBe('');
});

test('A04-F06 appends relative last-seen text to the tooltip', async () => {
  vi.useFakeTimers();
  const avatar = await add({ tooltip: true, tooltipDelay: 0, name: 'Ada Lovelace', lastSeen: '2026-12-04T11:55:00.000Z' });
  avatar.dispatchEvent(new Event('focusin'));
  await vi.advanceTimersByTimeAsync(1);
  await avatar.updateComplete;
  expect(part(avatar, 'tooltip')?.textContent).toContain('Ada Lovelace');
  expect(part(avatar, 'tooltip')?.textContent).toContain('Last seen');
});

/* AVAT-A04-F09 */
test('A04-F09 copies the selected identity and reports confirmation', async () => {
  const avatar = await add({ name: 'Ada Lovelace', value: 'ada-42', copyValue: 'ada@example.test' });
  expect(part<HTMLButtonElement>(avatar, 'copy')?.getAttribute('aria-label')).toBe('Copy identity');
  const original = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
  const copied = vi.fn();
  avatar.addEventListener('war-copy', copied);
  try {
    expect(await avatar.copyIdentity()).toBe(true);
    expect(writeText).toHaveBeenCalledWith('ada@example.test');
    expect((copied.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({ value: 'ada@example.test', copied: true });
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    expect(await avatar.copyIdentity()).toBe(false);
  } finally {
    if (original) Object.defineProperty(navigator, 'clipboard', original);
    else Reflect.deleteProperty(navigator, 'clipboard');
  }
});

/* AVAT-A04-F10 */
test('A04-F10 exports a deterministic canvas blob at the requested dimensions', async () => {
  const avatar = await add({ name: 'Ada Lovelace', ring: 'solid' });
  const context = {
    fillRect: vi.fn(), fillText: vi.fn(), beginPath: vi.fn(), arc: vi.fn(), clip: vi.fn(), stroke: vi.fn(),
    drawImage: vi.fn(),
  };
  const blob = new Blob(['avatar-image'], { type: 'image/png' });
  const fakeCanvas = {
    width: 0,
    height: 0,
    getContext: vi.fn(() => context),
    toBlob: vi.fn((callback: BlobCallback) => callback(blob)),
  } as unknown as HTMLCanvasElement;
  const originalCreate = document.createElement.bind(document);
  const create = vi.spyOn(document, 'createElement').mockImplementation((tag, options) =>
    tag === 'canvas' ? fakeCanvas : originalCreate(tag, options),
  );
  const result = await avatar.toImage(128);
  expect(result).toBe(blob);
  expect(fakeCanvas.width).toBe(128);
  expect(fakeCanvas.height).toBe(128);
  expect(context.fillText).toHaveBeenCalledWith('AL', 64, 64);
  create.mockRestore();
});

/* AVAT-A04-F08 */
test('A04-F08 label and subtitle form a list row that truncates safely', async () => {
  const avatar = await add({ name: 'Ada', label: 'Ada Lovelace', subtitle: 'Mathematician' });
  expect(avatar.hasAttribute('data-row')).toBe(true);
  expect(part(avatar, 'label')?.textContent).toBe('Ada Lovelace');
  expect(part(avatar, 'subtitle')?.textContent).toBe('Mathematician');
  expect(part(avatar, 'frame')?.getAttribute('aria-hidden')).toBe('true');
  expect(avatar.hasAttribute('role')).toBe(false);
  expect(avatar.hasAttribute('aria-hidden')).toBe(false);
  expect(styleText()).toContain('text-overflow: ellipsis');
});

test('A04-F08 a missing subtitle or label is omitted and alt still names the picture', async () => {
  const avatar = await add({ label: 'Ada', alt: 'Portrait of Ada' });
  expect(part(avatar, 'subtitle')).toBeNull();
  expect(part(avatar, 'frame')?.getAttribute('role')).toBe('img');
  expect(part(avatar, 'frame')?.getAttribute('aria-label')).toBe('Portrait of Ada');
  avatar.label = undefined;
  avatar.subtitle = 'Only subtitle';
  await avatar.updateComplete;
  expect(part(avatar, 'label')).toBeNull();
  expect(part(avatar, 'subtitle')?.textContent).toBe('Only subtitle');
  avatar.subtitle = '  ';
  await avatar.updateComplete;
  expect(avatar.hasAttribute('data-row')).toBe(false);
  expect(part(avatar, 'text')).toBeNull();
});

/* AVAT-A04-F11 */
test('A04-F11 a sprite sheet shows one tile of a shared picture and moves without reloading', async () => {
  const avatar = await add({
    sprite: { src: '/sheet.png', columns: 4, rows: 2 },
    index: 5,
    alt: 'Ada',
  });
  const image = part<HTMLImageElement>(avatar, 'image');
  expect(image?.getAttribute('src')).toBe('/sheet.png');
  expect(image?.getAttribute('style')).toContain('inline-size: 400%');
  expect(image?.getAttribute('style')).toContain('block-size: 200%');
  expect(image?.getAttribute('style')).toContain('translate(-25%, -50%)');
  image?.dispatchEvent(new Event('load'));
  await settle(avatar);
  avatar.index = 2;
  await settle(avatar);
  expect(avatar.state).toBe('loaded');
  expect(part(avatar, 'image')).toBe(image);
  expect(part(avatar, 'image')?.getAttribute('style')).toContain('translate(-50%, 0%)');
});

test('A04-F11 out-of-range index, missing sheet and unsafe sheet fall back and raise war-error', async () => {
  const error = vi.fn();
  const avatar = new WarAvatar();
  avatar.addEventListener('war-error', error);
  Object.assign(avatar, { sprite: { src: '/s.png', columns: 2, rows: 2 }, index: 9, name: 'Ada Lovelace' });
  document.body.append(avatar);
  await settle(avatar);
  expect(part(avatar, 'image')).toBeNull();
  expect(part(avatar, 'initials')?.textContent).toBe('AL');
  expect(detailOf(error).reason).toBe('sprite');
  avatar.index = 1;
  await settle(avatar);
  expect(part(avatar, 'image')).not.toBeNull();
  avatar.sprite = { src: 'javascript:alert(1)', columns: 2, rows: 2 };
  await settle(avatar);
  expect(avatar.state).toBe('error');
  expect(part(avatar, 'image')).toBeNull();
  avatar.sprite = { columns: 2, rows: 2 } as never;
  await settle(avatar);
  expect(avatar.state).toBe('error');
});

test('A04-F11 src wins over a sprite', async () => {
  const avatar = await add({ src: '/own.png', sprite: { src: '/s.png', columns: 2, rows: 1 }, index: 1 });
  expect(part(avatar, 'image')?.getAttribute('src')).toBe('/own.png');
  expect(part(avatar, 'image')?.getAttribute('style')).toBeNull();
});

/* AVAT-A04-F12 */
test('A04-F12 status-change reports typed transitions and click carries the identity', async () => {
  const avatar = new WarAvatar();
  const changes: Array<{ state: string; previous: string }> = [];
  avatar.addEventListener('war-status-change', (event) =>
    changes.push((event as CustomEvent<{ state: string; previous: string }>).detail),
  );
  const click = vi.fn();
  avatar.addEventListener('war-click', click);
  Object.assign(avatar, { src: '/a.png', name: 'Ada', kind: 'bot' });
  document.body.append(avatar);
  await settle(avatar);
  part(avatar, 'image')?.dispatchEvent(new Event('load'));
  await settle(avatar);
  expect(changes).toEqual([
    { state: 'loading', previous: 'idle' },
    { state: 'loaded', previous: 'loading' },
  ]);
  avatar.click();
  expect(detailOf(click)).toMatchObject({ name: 'Ada (bot)', kind: 'bot' });
});

test('A04-F12 refresh and retry are safe before mount and reload a failed picture', async () => {
  const fresh = new WarAvatar();
  expect(() => fresh.refresh()).not.toThrow();
  expect(() => fresh.retry()).not.toThrow();
  const avatar = await add({ src: '/a.png', name: 'Ada' });
  part(avatar, 'image')?.dispatchEvent(new Event('error'));
  await settle(avatar);
  expect(avatar.state).toBe('error');
  avatar.refresh();
  await settle(avatar);
  expect(avatar.state).toBe('loading');
  expect(part(avatar, 'image')).not.toBeNull();
});

test('A04-F12 a throwing listener does not block other events and removed nodes are safe', async () => {
  const avatar = new WarAvatar();
  avatar.addEventListener('war-load', () => {
    throw new Error('boom');
  });
  const later = vi.fn();
  avatar.addEventListener('war-status-change', later);
  Object.assign(avatar, { src: '/a.png', name: 'Ada' });
  document.body.append(avatar);
  await settle(avatar);
  const image = part(avatar, 'image');
  image?.dispatchEvent(new Event('load'));
  await settle(avatar);
  expect(later).toHaveBeenCalledTimes(2);
  avatar.remove();
  expect(() => avatar.refresh()).not.toThrow();
  expect(() => avatar.click()).not.toThrow();
});

test('A04-F12 interactive avatars are keyboard operable buttons', async () => {
  const avatar = await add({ name: 'Ada', interactive: true });
  const click = vi.fn();
  avatar.addEventListener('war-click', click);
  const button = part(avatar, 'base') as HTMLElement;
  // The inner native button carries the role, the name and the keyboard
  // behaviour (Enter and Space activate it natively).
  expect(button.localName).toBe('button');
  expect(button.getAttribute('aria-label')).toBe('Ada');
  expect(avatar.hasAttribute('tabindex')).toBe(false);
  button.click();
  button.click();
  expect(click).toHaveBeenCalledTimes(2);
  avatar.interactive = false;
  await avatar.updateComplete;
  expect(avatar.getAttribute('role')).toBe('img');
  expect(part(avatar, 'base')?.localName).toBe('span');
});

/* Accessibility and styling */
test('the fallback layers are hidden from assistive technology and the styles use only tokens and logical properties', () => {
  const css = styleText();
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  expect(css).not.toMatch(
    /(?<![-\w])(width|height|left|right|margin-left|padding-left):/,
  );
  expect(css).toContain('--war-color-');
});

describe('shape, size and decoration (A02)', () => {
  const add = addAttr;
  const base = (avatar: WarAvatar): HTMLElement =>
    part(avatar, 'base') as HTMLElement;
  const part = <T extends HTMLElement = HTMLElement>(
    avatar: WarAvatar,
    name: string,
  ): T | null =>
    avatar.shadowRoot?.querySelector<T>(`[part~="${name}"]`) ?? null;
  const set = async (avatar: WarAvatar, props: Partial<Record<string, unknown>>) => {
    Object.assign(avatar, props);
    await avatar.updateComplete;
  };
  const cssText = (): string => {
    const collect = (item: unknown): string =>
      Array.isArray(item)
        ? item.map(collect).join('\n')
        : String((item as { cssText?: string }).cssText ?? '');
    return collect(WarAvatar.styles);
  };

  test('F01 offers circle, rounded and square shapes and falls back to circle', async () => {
    const avatar = await add({ name: 'Ada Lovelace' });
    expect(avatar.shape).toBe('circle');
    for (const shape of ['circle', 'rounded', 'square']) {
      await set(avatar, { shape });
      expect(avatar.getAttribute('shape')).toBe(shape);
    }
    await set(avatar, { shape: 'star' });
    expect(avatar.shape).toBe('circle');
    await set(avatar, { shape: 42 });
    expect(avatar.shape).toBe('circle');
    const css = cssText();
    expect(css).toContain('--war-avatar-radius');
    expect(css).toContain('forced-colors: active');
  });

  test('F02 supports named sizes, custom pixels and falls back to md', async () => {
    const avatar = await add({ name: 'Ada' });
    expect(avatar.size).toBe('md');
    for (const size of ['xs', 'sm', 'md', 'lg', 'xl']) {
      await set(avatar, { size });
      expect(avatar.getAttribute('size')).toBe(size);
      expect(avatar.style.getPropertyValue('--war-avatar-size')).toBe('');
    }
    await set(avatar, { size: '72px' });
    expect(avatar.style.getPropertyValue('--war-avatar-size')).toBe('72px');
    await set(avatar, { size: '2' });
    expect(avatar.style.getPropertyValue('--war-avatar-size')).toBe('16px');
    await set(avatar, { size: 9000 });
    expect(avatar.style.getPropertyValue('--war-avatar-size')).toBe('256px');
    await set(avatar, { size: 'huge' });
    expect(avatar.size).toBe('md');
    expect(avatar.style.getPropertyValue('--war-avatar-size')).toBe('');
    expect(cssText()).toMatch(/calc\(var\(--war-avatar-size, var\(--war-control-block-size\)\) \* 0\.4\)/);
  });

  test('F03 draws a ring outside the layout with a validated colour', async () => {
    const avatar = await add({ name: 'Ada' });
    expect(part(avatar, 'ring')).toBeNull();
    const custom = ['rgb', '(10, 20, 30)'].join('');
    await set(avatar, { bordered: true, ringColor: custom });
    expect(part(avatar, 'ring')?.dataset.ring).toBe('solid');
    expect(part(avatar, 'frame')?.style.getPropertyValue('--war-avatar-ring-custom')).toBe(custom);
    await set(avatar, { ringColor: 'red; background: url(x)' });
    expect(part(avatar, 'frame')?.style.getPropertyValue('--war-avatar-ring-custom')).toBe('');
    expect(cssText()).toMatch(/\[part='ring'\] \{\s*position: absolute/);
    await set(avatar, { bordered: false });
    expect(part(avatar, 'ring')).toBeNull();
  });

  test('F04 draws a gradient ring from tokens and marks it as seen', async () => {
    const avatar = await add({ name: 'Ada', ring: 'gradient' });
    expect(part(avatar, 'ring')?.dataset.ring).toBe('gradient');
    expect(part(avatar, 'ring')?.hasAttribute('data-seen')).toBe(false);
    expect(avatar.getAttribute('aria-label')).toContain('new story');
    await set(avatar, { seen: true });
    expect(part(avatar, 'ring')?.hasAttribute('data-seen')).toBe(true);
    expect(avatar.getAttribute('aria-label')).toContain('story seen');
    await set(avatar, { ring: 'rainbow' });
    expect(avatar.ring).toBeUndefined();
    expect(part(avatar, 'ring')).toBeNull();
    const css = cssText();
    expect(css).toContain('linear-gradient');
    expect(css).toContain('var(--war-color-info)');
    expect(css).toContain('print-color-adjust: exact');
  });

  test('F05 shows a status dot with a glyph, a spoken text and a corner', async () => {
    const avatar = await add({ name: 'Ada' });
    expect(part(avatar, 'status')).toBeNull();
    for (const status of ['online', 'away', 'busy', 'offline']) {
      await set(avatar, { status });
      const dot = part(avatar, 'status');
      expect(dot?.textContent?.trim()).not.toBe('');
      expect(dot?.getAttribute('aria-hidden')).toBe('true');
      expect(avatar.getAttribute('aria-label')).toBe(`Ada, ${status}`);
    }
    expect(part(avatar, 'status')?.dataset.corner).toBe('bottom-end');
    await set(avatar, { statusPosition: 'top-start' });
    expect(part(avatar, 'status')?.dataset.corner).toBe('top-start');
    await set(avatar, { statusPosition: 'middle' });
    expect(avatar.statusPosition).toBe('bottom-end');
    await set(avatar, { status: 'lunar' });
    expect(avatar.status).toBeUndefined();
    expect(part(avatar, 'status')).toBeNull();
    expect(cssText()).toContain('inset-inline-end: var(--war-avatar-corner)');
  });

  test('F06 caps counts, hides zero and does not block clicks', async () => {
    expect(formatBadge(5)).toBe('5');
    expect(formatBadge(120)).toBe('99+');
    expect(formatBadge(120, 9)).toBe('9+');
    expect(formatBadge(0)).toBe('');
    expect(formatBadge('')).toBe('');
    expect(formatBadge(-4)).toBe('');
    expect(formatBadge('NEW!!')).toBe('NEW');
    const avatar = await add({ name: 'Ada', badge: '120' });
    expect(part(avatar, 'badge')?.textContent).toBe('99+');
    expect(avatar.getAttribute('aria-label')).toBe('Ada, 99+ notifications');
    await set(avatar, { badgeMax: 9 });
    expect(part(avatar, 'badge')?.textContent).toBe('9+');
    await set(avatar, { badgeMax: Number.NaN });
    expect(avatar.badgeMax).toBe(99);
    await set(avatar, { badge: '0' });
    expect(part(avatar, 'badge')).toBeNull();
    expect(cssText()).toMatch(/\[part='badge'\] \{[^}]*pointer-events: none/);
  });

  test('F07 builds initials with the chosen casing for any script', async () => {
    expect(initialsOf('ada lovelace')).toBe('AL');
    expect(initialsOf('ada lovelace', 'lower')).toBe('al');
    expect(initialsOf('Ada Lovelace', 'none')).toBe('AL');
    expect(initialsOf('ada king lovelace', 'none')).toBe('al');
    expect(initialsOf('  Madonna ')).toBe('M');
    expect(initialsOf('山田 太郎')).toBe('山太');
    expect(initialsOf('')).toBe('');
    expect(initialsOf(42)).toBe('');
    const avatar = await add({ name: 'ada lovelace', 'initials-case': 'lower' });
    expect(part(avatar, 'initials')?.textContent).toBe('al');
    await set(avatar, { initialsCase: 'bogus' });
    expect(avatar.initialsCase).toBe('upper');
    expect(part(avatar, 'initials')?.textContent).toBe('AL');
    await set(avatar, { initials: 'abcdef' });
    expect(part(avatar, 'initials')?.textContent).toBe('ab');
    expect(part(avatar, 'initials')?.dataset.case).toBe('upper');
  });

  test('F08 clamps the elevation to the token scale', async () => {
    const avatar = await add({ name: 'Ada' });
    expect(part(avatar, 'frame')?.dataset.elevation).toBe('0');
    for (const level of [1, 2]) {
      await set(avatar, { elevation: level });
      expect(part(avatar, 'frame')?.dataset.elevation).toBe(String(level));
    }
    await set(avatar, { elevation: 9 });
    expect(avatar.elevation).toBe(2);
    await set(avatar, { elevation: -3 });
    expect(avatar.elevation).toBe(0);
    await set(avatar, { elevation: Number.NaN });
    expect(avatar.elevation).toBe(0);
    const css = cssText();
    expect(css).toContain('var(--war-elevation-sm)');
    expect(css).toContain('var(--war-elevation-md)');
    expect(css).toContain('@media print');
  });

  test('F09 shows an overlay on hover and focus, always on touch, and not when disabled', async () => {
    const avatar = await add({ name: 'Ada' });
    expect(part(avatar, 'overlay')?.hasAttribute('hidden')).toBe(true);
    await set(avatar, { overlay: '✎' });
    const overlay = part(avatar, 'overlay');
    expect(overlay?.hasAttribute('hidden')).toBe(false);
    expect(overlay?.textContent).toContain('✎');
    expect(avatar.getAttribute('aria-label')).toBe('Ada');
    const css = cssText();
    expect(css).toContain(":host(:hover) [part='overlay']");
    expect(css).toContain(":host(:focus-within) [part='overlay']");
    expect(css).toMatch(/@media \(hover: none\) \{\s*\[part='overlay'\] \{\s*opacity: 1/);
    await set(avatar, { disabled: true });
    expect(part(avatar, 'overlay')).toBeNull();
  });

  test('F09 keeps slotted overlay content reachable by keyboard', async () => {
    const avatar = new WarAvatar();
    avatar.setAttribute('name', 'Ada');
    avatar.innerHTML = '<button slot="overlay">Change photo</button>';
    document.body.append(avatar);
    await avatar.updateComplete;
    const slot = avatar.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="overlay"]');
    slot?.dispatchEvent(new Event('slotchange'));
    await avatar.updateComplete;
    expect(part(avatar, 'overlay')?.hasAttribute('hidden')).toBe(false);
    expect(slot?.assignedElements()[0]?.textContent).toBe('Change photo');
  });

  test('F10 shows a silhouette placeholder with a label and accepts custom art', async () => {
    const avatar = await add({ placeholder: 'silhouette' });
    expect(avatar.shadowRoot?.querySelector('svg.silhouette')).not.toBeNull();
    expect(avatar.getAttribute('aria-label')).toBe('Unknown user');
    await set(avatar, { alt: 'Deleted user' });
    expect(avatar.getAttribute('aria-label')).toBe('Deleted user');
    expect(avatar.shadowRoot?.querySelector('slot[name="placeholder"]')).not.toBeNull();
    await set(avatar, { placeholder: 'ghost', alt: '' });
    expect(avatar.shadowRoot?.querySelector('svg.silhouette')).toBeNull();
    expect(avatar.getAttribute('aria-hidden')).toBe('true');
    const named = await add({ placeholder: 'silhouette', name: 'Ada' });
    expect(part(named, 'initials')?.textContent).toBe('A');
  });

  test('F11 shows verified and role marks that move aside from the status', async () => {
    const avatar = await add({ name: 'Ada' });
    expect(part(avatar, 'mark')).toBeNull();
    for (const mark of ['verified', 'staff', 'crown']) {
      await set(avatar, { mark });
      expect(part(avatar, 'mark')?.textContent?.trim()).not.toBe('');
      expect(avatar.getAttribute('aria-label')).toBe(`Ada, ${mark}`);
    }
    expect(part(avatar, 'mark')?.dataset.corner).toBe('bottom-start');
    await set(avatar, { status: 'online', statusPosition: 'bottom-start' });
    expect(part(avatar, 'mark')?.dataset.corner).toBe('top-start');
    await set(avatar, { mark: 'wizard', status: undefined });
    expect(avatar.mark).toBeUndefined();
    expect(part(avatar, 'mark')).toBeNull();
    const custom = new WarAvatar();
    custom.setAttribute('name', 'Ada');
    custom.innerHTML = '<span slot="mark">★</span>';
    document.body.append(custom);
    await custom.updateComplete;
    custom.shadowRoot
      ?.querySelector('slot[name="mark"]')
      ?.dispatchEvent(new Event('slotchange'));
    await custom.updateComplete;
    expect(part(custom, 'mark')).not.toBeNull();
  });

  test('F11 role marks coexist with the bot mark', async () => {
    const bot = await add({ name: 'Helper', kind: 'bot', mark: 'verified' });
    expect(bot.shadowRoot?.querySelectorAll('[part="mark"]').length).toBe(2);
  });

  test('F12 uses contain fitting, padding and a neutral background for logos', async () => {
    const avatar = await add({ src: 'logo.png', name: 'Acme' });
    expect(base(avatar).dataset.fit).toBe('cover');
    expect(base(avatar).hasAttribute('data-padding')).toBe(false);
    await set(avatar, { fit: 'contain' });
    expect(base(avatar).dataset.fit).toBe('contain');
    expect(base(avatar).dataset.padding).toBe('sm');
    await set(avatar, { padding: 'lg' });
    expect(base(avatar).dataset.padding).toBe('lg');
    await set(avatar, { padding: 'huge' });
    expect(avatar.padding).toBeUndefined();
    await set(avatar, { fit: 'stretch' });
    expect(avatar.fit).toBe('cover');
    const css = cssText();
    expect(css).toContain('object-fit: contain');
    expect(css).toContain('var(--war-color-neutral-container)');
  });

  test('decoration never changes the click detail name', async () => {
    const avatar = await add({ name: 'Ada', status: 'online', interactive: '' });
    const names: string[] = [];
    avatar.addEventListener('war-click', (event) =>
      names.push((event as CustomEvent<{ name: string }>).detail.name),
    );
    avatar.click();
    expect(names).toEqual(['Ada']);
  });
});
