import { afterEach, expect, test, vi } from 'vitest';
import { WarAvatar, formatBadge, initialsOf } from './war-avatar.js';

async function add(
  attributes: Record<string, string> = {},
  html = '',
): Promise<WarAvatar> {
  const avatar = new WarAvatar();
  for (const [name, value] of Object.entries(attributes))
    avatar.setAttribute(name, value);
  avatar.innerHTML = html;
  document.body.append(avatar);
  await avatar.updateComplete;
  return avatar;
}

function part<T extends HTMLElement = HTMLElement>(
  avatar: WarAvatar,
  name: string,
): T | null {
  return avatar.shadowRoot?.querySelector<T>(`[part="${name}"]`) ?? null;
}

async function set(avatar: WarAvatar, props: Partial<Record<string, unknown>>) {
  Object.assign(avatar, props);
  await avatar.updateComplete;
}

function cssText(): string {
  const collect = (item: unknown): string =>
    Array.isArray(item)
      ? item.map(collect).join('\n')
      : String((item as { cssText?: string }).cssText ?? '');
  return collect(WarAvatar.styles);
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test('F01 offers circle, rounded and square shapes and falls back to circle', async () => {
  const avatar = await add({ name: 'Ada Lovelace' });
  expect(avatar.shape).toBe('circle');
  for (const shape of ['circle', 'rounded', 'square']) {
    await set(avatar, { shape });
    expect(avatar.getAttribute('shape')).toBe(shape);
    expect(part(avatar, 'base')?.dataset.shape).toBe(shape);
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
    expect(part(avatar, 'base')?.hasAttribute('data-custom-size')).toBe(false);
  }
  await set(avatar, { size: '72px' });
  expect(part(avatar, 'base')?.style.getPropertyValue('--war-avatar-custom-size')).toBe('72px');
  await set(avatar, { size: '2' });
  expect(part(avatar, 'base')?.style.getPropertyValue('--war-avatar-custom-size')).toBe('16px');
  await set(avatar, { size: 9000 });
  expect(part(avatar, 'base')?.style.getPropertyValue('--war-avatar-custom-size')).toBe('256px');
  await set(avatar, { size: 'huge' });
  expect(avatar.size).toBe('md');
  expect(cssText()).toMatch(/font-size: max\(0\.5rem, calc\(var\(--war-avatar-box\) \* 0\.4\)\)/);
});

test('F03 draws a ring outside the layout with a validated colour', async () => {
  const avatar = await add({ name: 'Ada' });
  expect(part(avatar, 'ring')).toBeNull();
  const custom = ['rgb', '(10, 20, 30)'].join('');
  await set(avatar, { bordered: true, ringColor: custom });
  const ring = part(avatar, 'ring');
  expect(ring?.dataset.ring).toBe('solid');
  expect(part(avatar, 'base')?.style.getPropertyValue('--war-avatar-ring-custom')).toBe(custom);
  await set(avatar, { ringColor: 'red; background: url(x)' });
  expect(part(avatar, 'base')?.style.getPropertyValue('--war-avatar-ring-custom')).toBe('');
  // The ring is absolutely positioned, so it never changes the box size.
  expect(cssText()).toMatch(/\[part='ring'\] \{\s*position: absolute/);
  await set(avatar, { bordered: false });
  expect(part(avatar, 'ring')).toBeNull();
});

test('F04 draws a gradient ring from tokens and marks it as seen', async () => {
  const avatar = await add({ name: 'Ada', ring: 'gradient' });
  expect(part(avatar, 'ring')?.dataset.ring).toBe('gradient');
  expect(part(avatar, 'ring')?.hasAttribute('data-seen')).toBe(false);
  expect(part(avatar, 'media')?.getAttribute('aria-label')).toContain('new story');
  await set(avatar, { seen: true });
  expect(part(avatar, 'ring')?.hasAttribute('data-seen')).toBe(true);
  expect(part(avatar, 'media')?.getAttribute('aria-label')).toContain('story seen');
  await set(avatar, { ring: 'rainbow' });
  expect(avatar.ring).toBeUndefined();
  expect(part(avatar, 'ring')).toBeNull();
  const css = cssText();
  expect(css).toContain('linear-gradient');
  expect(css).toContain('var(--war-color-info)');
  expect(css).toContain('print-color-adjust: exact');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
});

test('F05 shows a status dot with a glyph, a spoken text and a corner', async () => {
  const avatar = await add({ name: 'Ada' });
  expect(part(avatar, 'status')).toBeNull();
  for (const status of ['online', 'away', 'busy', 'offline']) {
    await set(avatar, { status });
    const dot = part(avatar, 'status');
    expect(dot?.textContent?.trim()).not.toBe('');
    expect(dot?.getAttribute('aria-hidden')).toBe('true');
    expect(part(avatar, 'media')?.getAttribute('aria-label')).toBe(`Ada, ${status}`);
  }
  expect(part(avatar, 'status')?.dataset.corner).toBe('bottom-end');
  await set(avatar, { statusPosition: 'top-start' });
  expect(part(avatar, 'status')?.dataset.corner).toBe('top-start');
  await set(avatar, { statusPosition: 'middle' });
  expect(avatar.statusPosition).toBe('bottom-end');
  await set(avatar, { status: 'lunar' });
  expect(avatar.status).toBeUndefined();
  expect(part(avatar, 'status')).toBeNull();
  const css = cssText();
  expect(css).toContain('inset-inline-end: var(--war-avatar-corner)');
  expect(css).not.toMatch(/(?:left|right):/);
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
  expect(part(avatar, 'media')?.getAttribute('aria-label')).toBe('Ada, 99+ notifications');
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
  expect(part(avatar, 'initials')?.textContent).toBe('ABC');
  const css = cssText();
  expect(css).toContain('--war-avatar-font-weight');
  expect(css).toContain('var(--war-color-on-primary-container)');
});

test('F08 clamps the elevation to the token scale', async () => {
  const avatar = await add({ name: 'Ada' });
  expect(part(avatar, 'base')?.dataset.elevation).toBe('0');
  for (const level of [1, 2]) {
    await set(avatar, { elevation: level });
    expect(part(avatar, 'base')?.dataset.elevation).toBe(String(level));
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
  // The overlay glyph is decorative: the avatar name is not changed.
  expect(part(avatar, 'media')?.getAttribute('aria-label')).toBe('Ada');
  const css = cssText();
  expect(css).toContain(':host(:hover) [part=\'overlay\']');
  expect(css).toContain(':host(:focus-within) [part=\'overlay\']');
  expect(css).toMatch(/@media \(hover: none\) \{\s*\[part='overlay'\] \{\s*opacity: 1/);
  await set(avatar, { disabled: true });
  expect(part(avatar, 'overlay')).toBeNull();
});

test('F09 keeps slotted overlay content reachable by keyboard', async () => {
  const avatar = await add({ name: 'Ada' }, '<button slot="overlay">Change photo</button>');
  const slot = avatar.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="overlay"]');
  slot?.dispatchEvent(new Event('slotchange'));
  await avatar.updateComplete;
  expect(part(avatar, 'overlay')?.hasAttribute('hidden')).toBe(false);
  expect(slot?.assignedElements()[0]?.textContent).toBe('Change photo');
});

test('F10 shows a silhouette placeholder with a label and accepts custom art', async () => {
  const avatar = await add({ placeholder: 'silhouette' });
  expect(avatar.shadowRoot?.querySelector('svg.silhouette')).not.toBeNull();
  expect(part(avatar, 'media')?.getAttribute('aria-label')).toBe('Unknown user');
  await set(avatar, { label: 'Deleted user' });
  expect(part(avatar, 'media')?.getAttribute('aria-label')).toBe('Deleted user');
  expect(avatar.shadowRoot?.querySelector('slot[name="placeholder"]')).not.toBeNull();
  await set(avatar, { placeholder: 'ghost', label: '' });
  expect(avatar.placeholder).toBeUndefined();
  expect(avatar.shadowRoot?.querySelector('svg.silhouette')).toBeNull();
  expect(part(avatar, 'media')?.getAttribute('aria-hidden')).toBe('true');
  const named = await add({ placeholder: 'silhouette', name: 'Ada' });
  expect(part(named, 'initials')?.textContent).toBe('A');
});

test('F11 shows verified and role marks that move aside from the status', async () => {
  const avatar = await add({ name: 'Ada' });
  expect(part(avatar, 'mark')).toBeNull();
  for (const mark of ['verified', 'staff', 'crown']) {
    await set(avatar, { mark });
    expect(part(avatar, 'mark')?.textContent?.trim()).not.toBe('');
    expect(part(avatar, 'media')?.getAttribute('aria-label')).toBe(`Ada, ${mark}`);
  }
  expect(part(avatar, 'mark')?.dataset.corner).toBe('bottom-start');
  await set(avatar, { status: 'online', statusPosition: 'bottom-start' });
  expect(part(avatar, 'mark')?.dataset.corner).toBe('top-start');
  await set(avatar, { mark: 'wizard', status: undefined });
  expect(avatar.mark).toBeUndefined();
  expect(part(avatar, 'mark')).toBeNull();
  const custom = await add({ name: 'Ada' }, '<span slot="mark">★</span>');
  custom.shadowRoot
    ?.querySelector('slot[name="mark"]')
    ?.dispatchEvent(new Event('slotchange'));
  await custom.updateComplete;
  expect(part(custom, 'mark')).not.toBeNull();
});

test('F12 uses contain fitting, padding and a neutral background for logos', async () => {
  const avatar = await add({ src: 'logo.png', name: 'Acme' });
  expect(part(avatar, 'media')?.dataset.fit).toBe('cover');
  expect(part(avatar, 'media')?.hasAttribute('data-padding')).toBe(false);
  await set(avatar, { fit: 'contain' });
  expect(part(avatar, 'media')?.dataset.fit).toBe('contain');
  expect(part(avatar, 'media')?.dataset.padding).toBe('sm');
  await set(avatar, { padding: 'lg' });
  expect(part(avatar, 'media')?.dataset.padding).toBe('lg');
  await set(avatar, { padding: 'huge' });
  expect(avatar.padding).toBeUndefined();
  await set(avatar, { fit: 'stretch' });
  expect(avatar.fit).toBe('cover');
  const css = cssText();
  expect(css).toContain('object-fit: contain');
  expect(css).toContain('var(--war-color-neutral-container)');
});

test('image falls back to initials when it fails to load and is hidden from assistive tools', async () => {
  const avatar = await add({ src: 'missing.png', name: 'Ada Lovelace' });
  const img = part<HTMLImageElement>(avatar, 'image');
  expect(img?.getAttribute('alt')).toBe('');
  img?.dispatchEvent(new Event('error'));
  await avatar.updateComplete;
  expect(part(avatar, 'image')).toBeNull();
  expect(part(avatar, 'initials')?.textContent).toBe('AL');
  expect(part(avatar, 'media')?.getAttribute('role')).toBe('img');
  await set(avatar, { src: 'other.png' });
  expect(part(avatar, 'image')).not.toBeNull();
});

test('uses only design tokens and logical properties', () => {
  const css = cssText();
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  expect(css).not.toMatch(/(?:margin|padding|border)-(?:left|right)/);
  expect(css).not.toMatch(/\b(?:left|right):/);
});
