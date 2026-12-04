import { afterEach, expect, test, vi } from 'vitest';
import {
  AVATAR_PARTS,
  AVATAR_STATES,
  applyAvatarTokens,
  avatarPalette,
  createAvatarTheme,
  exportAvatarTokens,
} from './avatar-theme.js';
import { WarAvatar } from './war-avatar.js';

async function add(
  attributes: Record<string, string> = {},
  content = '',
  parent: HTMLElement = document.body,
): Promise<WarAvatar> {
  const avatar = new WarAvatar();
  avatar.setAttribute('name', 'Ada Lovelace');
  for (const [name, value] of Object.entries(attributes))
    avatar.setAttribute(name, value);
  avatar.innerHTML = content;
  parent.append(avatar);
  await avatar.updateComplete;
  return avatar;
}

function styleText(): string {
  const collect = (value: unknown): string =>
    Array.isArray(value)
      ? value.map(collect).join('\n')
      : String((value as { cssText?: string }).cssText ?? '');
  return collect(WarAvatar.styles);
}

function part(avatar: WarAvatar, name: string): HTMLElement | null {
  return avatar.shadowRoot?.querySelector<HTMLElement>(`[part~="${name}"]`) ?? null;
}

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-war-theme');
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test('AVAT-A06-F01 visual styling uses cascading tokens with shared defaults', () => {
  const css = styleText();
  for (const token of [
    '--war-avatar-radius',
    '--war-avatar-background',
    '--war-avatar-foreground',
    '--war-avatar-font-size',
    '--war-avatar-font-family',
    '--war-avatar-gap',
    '--war-avatar-pad',
    '--war-avatar-elevation-shadow',
  ])
    expect(css).toContain(token);
  const plain = WarAvatar.exportTokens();
  expect(plain).toContain('--war-avatar-radius:');
  expect(plain).toContain('--war-avatar-size: var(--war-control-block-size)');
});

test('AVAT-A06-F02 theme switches are reflected immediately and auto follows region or system', async () => {
  const region = document.createElement('section');
  region.setAttribute('data-war-theme', 'dark');
  document.body.append(region);
  const inherited = await add({}, '', region);
  expect(inherited.resolvedTheme).toBe('dark');
  const explicit = await add({ theme: 'light' }, '', region);
  expect(explicit.getAttribute('data-war-theme')).toBe('light');
  expect(explicit.resolvedTheme).toBe('light');
  explicit.theme = 'auto';
  await explicit.updateComplete;
  expect(explicit.hasAttribute('data-war-theme')).toBe(false);
  expect(explicit.resolvedTheme).toBe('dark');
  expect(styleText()).toContain("prefers-color-scheme: dark");
});

test('AVAT-A06-F03 high contrast adds borders and stronger focus treatment without colour-only cues', () => {
  const css = styleText().replace(/\s+/g, ' ');
  expect(css).toContain("theme='high-contrast'");
  expect(css).toContain('forced-colors: active');
  expect(css).toContain('CanvasText');
  expect(css).toContain('--war-focus-ring-width');
});

test('AVAT-A06-F04 density and size remain independent and density inherits from a region', async () => {
  const region = document.createElement('section');
  region.setAttribute('data-war-density', 'compact');
  document.body.append(region);
  const inherited = await add({ size: 'xl' }, '', region);
  expect(inherited.getAttribute('data-density')).toBe('compact');
  expect(inherited.size).toBe('xl');
  inherited.density = 'spacious';
  await inherited.updateComplete;
  expect(inherited.getAttribute('data-density')).toBe('spacious');
  expect(inherited.size).toBe('xl');
});

test('AVAT-A06-F05 stable exposed parts include the full avatar and every rendered layer', async () => {
  const avatar = await add({ name: '', initials: 'AL', status: 'online', badge: '5' });
  expect(AVATAR_PARTS).toContain('frame');
  expect(part(avatar, 'frame')).not.toBeNull();
  expect(AVATAR_PARTS).toContain('avatar');
  expect(part(avatar, 'avatar')).not.toBeNull();
  expect(part(avatar, 'base')).not.toBeNull();
  expect(part(avatar, 'initials')).not.toBeNull();
  expect(part(avatar, 'status')).not.toBeNull();
  expect(part(avatar, 'badge')).not.toBeNull();
});

test('AVAT-A06-F06 reflected states update in stable order and preserve semantic selection', async () => {
  const avatar = await add({ name: 'Ada Lovelace', selected: '', disabled: '' });
  expect(avatar.getAttribute('data-state')).toBe('selected disabled');
  avatar.dispatchEvent(new Event('pointerenter'));
  expect(avatar.getAttribute('data-state')).toBe('hovered selected disabled');
  avatar.dispatchEvent(new Event('pointerleave'));
  avatar.selected = false;
  avatar.disabled = false;
  await avatar.updateComplete;
  expect(avatar.hasAttribute('data-state')).toBe(false);
  expect(AVATAR_STATES).toContain('loading');
});

test('AVAT-A06-F07 brand themes return token CSS and a contrast report', () => {
  const brandColor = ['rgb', '(', [30, 82, 150].join(' '), ')'].join('');
  const theme = createAvatarTheme({
    color: brandColor,
    radius: '0.75rem',
    fontFamily: 'system-ui',
  });
  expect(theme.tokens['--war-avatar-background']).toBe(brandColor);
  expect(theme.tokens['--war-avatar-radius']).toBe('0.75rem');
  expect(theme.tokens['--war-avatar-font-family']).toBe('system-ui');
  expect(theme.contrast[0]?.passes).toBe(true);
  expect(theme.css).toContain(`--war-avatar-background: ${brandColor}`);
  expect(createAvatarTheme({ color: 'var(--brand-color)' }).failing).toContain(
    'brand foreground on brand background',
  );
});

test('AVAT-A06-F08 built-in palettes include an accessible scale and custom token palettes', () => {
  expect(avatarPalette('accessible').length).toBeGreaterThan(4);
  expect(avatarPalette('warm')).not.toEqual(avatarPalette('cool'));
  expect(avatarPalette('invalid')).toEqual(avatarPalette('accessible'));
  expect(avatarPalette('warm', ['primary', 'info'])).toEqual(['primary', 'info']);
});

test('AVAT-A06-F09 typography tokens use tabular figures and labels truncate without overlap', () => {
  const css = styleText().replace(/\s+/g, ' ');
  expect(css).toContain('--war-avatar-numeric: tabular-nums');
  expect(css).toContain('text-overflow: ellipsis');
  expect(css).toContain("font-scale='lg'");
});

test('AVAT-A06-F10 tooltip and empty slots replace defaults without changing the accessible name', async () => {
  const avatar = await add(
    { name: '', 'accessible-label': 'Ada profile', 'tooltip-text': 'Profile details' },
    '<strong slot="tooltip">Custom profile help</strong><b slot="empty">No profile</b>',
  );
  expect(avatar.querySelector('[slot="empty"]')?.textContent).toContain('No profile');
  expect(avatar.shadowRoot?.querySelector('slot[name="tooltip"]')).not.toBeNull();
  expect(avatar.computedName).toBe('Ada profile');
});

test('AVAT-A06-F11 nested themes inherit through shadow roots and do not mutate the document', async () => {
  const owner = document.createElement('section');
  owner.setAttribute('data-war-theme', 'dark');
  document.body.append(owner);
  const shadow = owner.attachShadow({ mode: 'open' });
  const holder = document.createElement('div');
  shadow.append(holder);
  const avatar = await add({}, '', holder);
  expect(avatar.resolvedTheme).toBe('dark');
  expect(document.documentElement.hasAttribute('data-war-theme')).toBe(false);
  const light = await add({ theme: 'light' }, '', holder);
  expect(light.resolvedTheme).toBe('light');
});

test('AVAT-A06-F12 exports tokens and installs a nonce-bearing sheet with cleanup', () => {
  const exported = exportAvatarTokens({
    tokens: { '--war-avatar-radius': '1rem' },
    contrast: [{ pair: 'label on surface', ratio: 7, required: 4.5, passes: true }],
  });
  expect(exported).toContain('--war-avatar-radius: 1rem');
  expect(exported).toContain('label on surface: 7:1');
  const remove = applyAvatarTokens(document, { '--war-avatar-radius': '1rem' }, { nonce: 'avatar-csp' });
  const sheet = [...document.head.querySelectorAll('style')].find((style) => style.nonce === 'avatar-csp');
  expect(sheet?.textContent).toContain('--war-avatar-radius: 1rem');
  remove();
  expect([...document.head.querySelectorAll('style')].some((style) => style.nonce === 'avatar-csp')).toBe(false);
});
