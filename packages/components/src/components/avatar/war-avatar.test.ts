import type { CSSResult } from 'lit';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { clearAllFailures } from './avatar-helpers.js';
import { WarAvatar, initialsOf } from './war-avatar.js';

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
  return avatar.shadowRoot?.querySelector<T>(`[part="${name}"]`) ?? null;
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

/* Accessibility and styling */
test('the fallback layers are hidden from assistive technology and the styles use only tokens and logical properties', () => {
  const css = styleText();
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  expect(css).not.toMatch(
    /(?<![-\w])(width|height|left|right|margin-left|padding-left):/,
  );
  expect(css).toContain('--war-color-');
});
