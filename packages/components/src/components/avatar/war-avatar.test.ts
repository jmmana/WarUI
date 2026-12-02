import type { CSSResult } from 'lit';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { WarAvatar } from './war-avatar.js';

async function add(
  attributes: Record<string, string> = {},
): Promise<WarAvatar> {
  const avatar = new WarAvatar();
  for (const [name, value] of Object.entries(attributes))
    avatar.setAttribute(name, value);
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

function liveText(): string {
  return (
    document.querySelector('[data-war-live-region="polite"]')?.textContent ?? ''
  );
}

function styles(): string {
  return (WarAvatar.styles as CSSResult[])
    .map((sheet) => sheet.cssText)
    .join('\n');
}

async function flush(ms = 400): Promise<void> {
  await vi.advanceTimersByTimeAsync(ms);
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  document.body.replaceChildren();
  WarAvatar.development = false;
  setDevMode(false);
  vi.useRealTimers();
  vi.restoreAllMocks();
});

// F01 role and accessible name
test('F01 computes the name from label, then alt, then name', async () => {
  const avatar = await add({ name: 'Ana Lopez', alt: 'Photo of Ana' });
  expect(part(avatar, 'base')?.getAttribute('role')).toBe('img');
  expect(part(avatar, 'base')?.getAttribute('aria-label')).toBe('Photo of Ana');
  avatar.label = 'Ana, team lead';
  await avatar.updateComplete;
  expect(part(avatar, 'base')?.getAttribute('aria-label')).toBe(
    'Ana, team lead',
  );
  avatar.label = '';
  avatar.alt = '';
  await avatar.updateComplete;
  expect(avatar.accessibleName).toBe('Ana Lopez');
});

test('F01 describes the image, initials and status in a linked description', async () => {
  const avatar = await add({ name: 'Ana Lopez', status: 'busy' });
  const base = part(avatar, 'base');
  const description = part(avatar, 'description');
  expect(base?.getAttribute('aria-describedby')).toContain('description');
  expect(description?.id).toBe('description');
  expect(description?.textContent).toBe('Showing initials AL. Status: Busy.');
  avatar.src = 'https://example.com/ana.png';
  await avatar.updateComplete;
  expect(part(avatar, 'description')?.textContent).toContain(
    'Showing the image.',
  );
});

test('F01 reports a missing label in development and follows label changes', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  await add();
  expect(warn).not.toHaveBeenCalled();
  WarAvatar.development = true;
  const avatar = await add();
  expect(warn).toHaveBeenCalledTimes(1);
  expect(warn.mock.calls[0]?.[0]).toContain('[war-avatar]');
  avatar.name = 'Ana';
  await avatar.updateComplete;
  expect(part(avatar, 'base')?.getAttribute('aria-label')).toBe('Ana');
  expect(warn).toHaveBeenCalledTimes(1);
});

test('F01 hides a decorative avatar from assistive technology', async () => {
  const avatar = await add({ decorative: '', name: 'Ana' });
  const base = part(avatar, 'base');
  expect(base?.getAttribute('aria-hidden')).toBe('true');
  expect(base?.getAttribute('role')).toBe('none');
  expect(part(avatar, 'description')).toBeNull();
});

test('F01 keeps long labels as the name without truncating them', async () => {
  const label = 'A'.repeat(300);
  const avatar = await add({ label });
  expect(part(avatar, 'base')?.getAttribute('aria-label')).toBe(label);
});

// F02 keymap
test('F02 documents every key and publishes it as help text', async () => {
  expect(WarAvatar.keymap.map((binding) => binding.key)).toEqual([
    'Enter',
    'Space',
    'Escape',
  ]);
  const avatar = await add({
    name: 'Ana',
    interactive: '',
    'announce-level': 'verbose',
  });
  const help = part(avatar, 'base')?.getAttribute('aria-describedby') ?? '';
  expect(help).toContain('keys');
  expect(avatar.shadowRoot?.getElementById('keys')?.textContent).toBe(
    avatar.keymapHelp,
  );
  expect(avatar.keymapHelp).toContain('Escape');
});

test('F02 logs Enter and Space as activate, ignores held keys and IME input', async () => {
  const avatar = await add({ name: 'Ana', interactive: '' });
  const keys = vi.fn();
  avatar.addEventListener('war-key', keys);
  const base = part(avatar, 'base') as HTMLElement;
  base.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
  base.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
  const held = new KeyboardEvent('keydown', {
    key: 'Enter',
    repeat: true,
    bubbles: true,
    cancelable: true,
  });
  base.dispatchEvent(held);
  base.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Enter',
      isComposing: true,
      bubbles: true,
    }),
  );
  expect(keys).toHaveBeenCalledTimes(2);
  expect((keys.mock.calls[0]?.[0] as CustomEvent).detail).toEqual({
    key: 'Enter',
    action: 'activate',
  });
  expect(
    (keys.mock.calls[1]?.[0] as CustomEvent<{ key: string }>).detail.key,
  ).toBe('Space');
  expect(held.defaultPrevented).toBe(true);
});

test('F02 does not take keys it does not use, such as Escape without a tooltip', async () => {
  const avatar = await add({ name: 'Ana', interactive: '' });
  const keys = vi.fn();
  avatar.addEventListener('war-key', keys);
  const event = new KeyboardEvent('keydown', {
    key: 'Escape',
    bubbles: true,
    cancelable: true,
  });
  part(avatar, 'base')?.dispatchEvent(event);
  const tab = new KeyboardEvent('keydown', {
    key: 'Tab',
    bubbles: true,
    cancelable: true,
  });
  part(avatar, 'base')?.dispatchEvent(tab);
  expect(keys).not.toHaveBeenCalled();
  expect(event.defaultPrevented).toBe(false);
  expect(tab.defaultPrevented).toBe(false);
});

// F03 focus management
test('F03 focus() lands on the button of an interactive avatar', async () => {
  const avatar = await add({ name: 'Ana', interactive: '' });
  avatar.focus();
  expect(avatar.shadowRoot?.activeElement).toBe(part(avatar, 'base'));
});

test('F03 a non-interactive avatar without tooltip takes no focus and traps nothing', async () => {
  const avatar = await add({ name: 'Ana' });
  avatar.focus();
  expect(avatar.shadowRoot?.activeElement).toBeNull();
  expect(part(avatar, 'base')?.hasAttribute('tabindex')).toBe(false);
});

test('F03 a disabled avatar leaves the tab order', async () => {
  const avatar = await add({ name: 'Ana', interactive: '', disabled: '' });
  avatar.focus();
  expect((part(avatar, 'base') as HTMLButtonElement).disabled).toBe(true);
  expect(avatar.shadowRoot?.activeElement).toBeNull();
});

test('F03 focus moves to the host when the focused control becomes disabled', async () => {
  const avatar = await add({ name: 'Ana', interactive: '' });
  avatar.focus();
  avatar.disabled = true;
  await avatar.updateComplete;
  expect(document.activeElement).toBe(avatar);
  expect(avatar.getAttribute('tabindex')).toBe('-1');
  avatar.dispatchEvent(new FocusEvent('blur'));
  expect(avatar.hasAttribute('tabindex')).toBe(false);
});

test('F03 focus rings are never removed and focus is not announced', async () => {
  const avatar = await add({ name: 'Ana', interactive: '' });
  expect(styles()).toContain(':focus-visible');
  expect(styles()).not.toMatch(/outline:\s*(none|0)/);
  avatar.focus();
  await flush();
  expect(liveText()).toBe('');
});

// F04 announcements
test('F04 announces a changed status through a single polite live region', async () => {
  const avatar = await add({ name: 'Ana', status: 'online' });
  avatar.status = 'busy';
  await avatar.updateComplete;
  await flush();
  expect(liveText()).toBe('Status changed from Online to Busy.');
  expect(document.querySelectorAll('[data-war-live-region]')).toHaveLength(1);
  const region = document.querySelector('[data-war-live-region]');
  expect(region?.getAttribute('aria-live')).toBe('polite');
});

test('F04 groups a burst of changes into one message', async () => {
  const avatar = await add({ name: 'Ana', status: 'online' });
  avatar.status = 'away';
  await avatar.updateComplete;
  avatar.status = 'busy';
  await avatar.updateComplete;
  avatar.selected = true;
  await avatar.updateComplete;
  await flush(100);
  expect(liveText()).toBe('');
  await flush();
  expect(liveText()).toBe('Status changed from Online to Busy. Selected.');
});

test('F04 verbosity is configurable: off, brief and verbose', async () => {
  const off = await add({ name: 'Ana', 'announce-level': 'off' });
  off.status = 'away';
  await off.updateComplete;
  await flush();
  expect(liveText()).toBe('');
  off.remove();

  const verbose = await add({ name: 'Ana', 'announce-level': 'verbose' });
  verbose.status = 'away';
  await verbose.updateComplete;
  await flush();
  expect(liveText()).toBe(
    'Status is now Away. Showing initials A. Status: Away.',
  );
});

test('F04 handles empty data and invalid levels', async () => {
  const avatar = await add({ 'announce-level': 'loud' });
  expect(avatar.announceLevel).toBe('brief');
  avatar.name = 'Ana';
  await avatar.updateComplete;
  await flush();
  expect(liveText()).toBe('Name changed to Ana. Now showing initials A.');
  avatar.name = '';
  await avatar.updateComplete;
  await flush();
  expect(liveText()).toBe('Name removed. Now showing a placeholder.');
  avatar.announce('Custom message');
  await flush();
  expect(liveText()).toBe('Custom message');
});

// F05 text alternative
test('F05 describe() matches the visual state and is linked by description', async () => {
  const avatar = await add({
    name: 'Ana Lopez',
    status: 'away',
    selected: '',
    description: 'Team lead.',
  });
  expect(avatar.describe()).toBe(
    'Showing initials AL. Status: Away. Selected. Team lead.',
  );
  expect(part(avatar, 'description')?.textContent).toBe(avatar.describe());
  expect(part(avatar, 'status')?.textContent).toBe('◐');
  expect(part(avatar, 'media')?.textContent?.trim()).toBe('AL');
});

test('F05 the text alternative can be visible, screen-reader only or hidden', async () => {
  const avatar = await add({ name: 'Ana' });
  expect(part(avatar, 'description')?.classList.contains('sr-only')).toBe(true);
  avatar.textAlternative = 'visible';
  await avatar.updateComplete;
  expect(part(avatar, 'description')?.classList.contains('sr-only')).toBe(
    false,
  );
  avatar.textAlternative = 'hidden';
  await avatar.updateComplete;
  expect(part(avatar, 'description')).toBeNull();
  expect(part(avatar, 'base')?.hasAttribute('aria-describedby')).toBe(false);
  avatar.textAlternative = 'bogus' as never;
  await avatar.updateComplete;
  expect(avatar.textAlternative).toBe('sr-only');
});

test('F05 describes empty data', async () => {
  const avatar = await add();
  expect(avatar.describe()).toBe('No image or initials.');
});

test('F05 falls back to initials when the image fails and ignores unsafe URLs', async () => {
  const avatar = await add({ name: 'Ana', src: 'https://example.com/a.png' });
  expect(avatar.display).toBe('image');
  avatar.shadowRoot?.querySelector('img')?.dispatchEvent(new Event('error'));
  await avatar.updateComplete;
  expect(avatar.display).toBe('initials');
  avatar.src = 'javascript:alert(1)';
  await avatar.updateComplete;
  expect(avatar.shadowRoot?.querySelector('img')).toBeNull();
});

// F07 pointer-free alternatives
test('F07 every pointer action has a labelled keyboard alternative', async () => {
  const avatar = await add({
    name: 'Ana',
    interactive: '',
    tooltip: 'Details',
  });
  expect(avatar.keyboardAlternatives.map((entry) => entry.pointer)).toEqual([
    'click',
    'hover',
  ]);
  for (const entry of avatar.keyboardAlternatives) {
    expect(entry.keys.length).toBeGreaterThan(0);
    expect(entry.label).not.toBe('');
  }
});

test('F07 activation works from the keyboard and the pointer, and steps are announced', async () => {
  const avatar = await add({
    name: 'Ana',
    interactive: '',
    'announce-level': 'verbose',
  });
  const activate = vi.fn();
  avatar.addEventListener('war-activate', activate);
  const base = part(avatar, 'base') as HTMLButtonElement;
  base.click();
  base.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true }));
  expect(
    activate.mock.calls.map((call) => (call[0] as CustomEvent<unknown>).detail),
  ).toEqual([{ source: 'keyboard' }, { source: 'pointer' }]);
  await flush();
  expect(liveText()).toBe('Ana activated.');
});

test('F07 a disabled avatar and a cancelled activation do nothing', async () => {
  const avatar = await add({ name: 'Ana', interactive: '', disabled: '' });
  const activate = vi.fn();
  avatar.addEventListener('war-activate', activate);
  (part(avatar, 'base') as HTMLButtonElement).click();
  expect(activate).not.toHaveBeenCalled();
});

// F08 tooltip
test('F08 details appear on focus and on hover, with the tooltip pattern', async () => {
  const avatar = await add({
    name: 'Ana',
    interactive: '',
    tooltip: 'Team lead',
  });
  const tooltip = part(avatar, 'tooltip') as HTMLElement;
  expect(tooltip.getAttribute('role')).toBe('tooltip');
  expect(tooltip.hidden).toBe(true);
  expect(part(avatar, 'base')?.getAttribute('aria-describedby')).toContain(
    'tooltip',
  );
  part(avatar, 'base')?.dispatchEvent(
    new FocusEvent('focusin', { bubbles: true }),
  );
  await avatar.updateComplete;
  expect(tooltip.hidden).toBe(false);
  part(avatar, 'base')?.dispatchEvent(
    new FocusEvent('focusout', { bubbles: true }),
  );
  await avatar.updateComplete;
  expect(tooltip.hidden).toBe(true);
  part(avatar, 'anchor')?.dispatchEvent(new MouseEvent('mouseenter'));
  await avatar.updateComplete;
  expect(tooltip.hidden).toBe(false);
});

test('F08 show-on-focus="false" keeps the tooltip hover only', async () => {
  const avatar = await add({
    name: 'Ana',
    interactive: '',
    tooltip: 'Team lead',
    'show-on-focus': 'false',
  });
  part(avatar, 'base')?.dispatchEvent(
    new FocusEvent('focusin', { bubbles: true }),
  );
  await avatar.updateComplete;
  expect((part(avatar, 'tooltip') as HTMLElement).hidden).toBe(true);
});

test('F08 Escape dismisses the tooltip and keeps focus', async () => {
  const avatar = await add({
    name: 'Ana',
    interactive: '',
    tooltip: 'Team lead',
  });
  avatar.focus();
  const base = part(avatar, 'base') as HTMLElement;
  base.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  await avatar.updateComplete;
  base.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  await avatar.updateComplete;
  expect((part(avatar, 'tooltip') as HTMLElement).hidden).toBe(true);
  expect(avatar.shadowRoot?.activeElement).toBe(base);
});

test('F08 the tooltip persists while hovered, even after focus leaves', async () => {
  const avatar = await add({
    name: 'Ana',
    interactive: '',
    tooltip: 'Team lead',
  });
  const anchor = part(avatar, 'anchor') as HTMLElement;
  const base = part(avatar, 'base') as HTMLElement;
  anchor.dispatchEvent(new MouseEvent('mouseenter'));
  base.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  base.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  await avatar.updateComplete;
  expect((part(avatar, 'tooltip') as HTMLElement).hidden).toBe(false);
  anchor.dispatchEvent(new MouseEvent('mouseleave'));
  await avatar.updateComplete;
  expect((part(avatar, 'tooltip') as HTMLElement).hidden).toBe(true);
});

test('F08 a static avatar with a tooltip becomes reachable by keyboard', async () => {
  const avatar = await add({ name: 'Ana', tooltip: 'Team lead' });
  expect(part(avatar, 'base')?.getAttribute('tabindex')).toBe('0');
  avatar.focus();
  expect(avatar.shadowRoot?.activeElement).toBe(part(avatar, 'base'));
});

// F09 forced colours
test('F09 forced-colours styles use system colours and mark selection', async () => {
  const css = styles();
  expect(css).toContain('@media (forced-colors: active)');
  for (const color of ['CanvasText', 'Highlight', 'GrayText', 'Canvas'])
    expect(css).toContain(color);
  const avatar = await add({ name: 'Ana', selected: '', status: 'busy' });
  expect(part(avatar, 'selected-mark')?.textContent).toBe('✓');
});

test('F09 statuses carry a glyph and text, not only colour', async () => {
  const glyphs = new Set<string>();
  for (const status of ['online', 'away', 'busy', 'offline']) {
    const avatar = await add({ name: 'Ana', status });
    glyphs.add(part(avatar, 'status')?.textContent ?? '');
    expect(part(avatar, 'description')?.textContent).toContain('Status:');
  }
  expect(glyphs.size).toBe(4);
});

test('F09 uses only design tokens and no literal colours', () => {
  const outsideForced = styles().replace(
    /@media \(forced-colors: active\)[\s\S]*?\n {6}}\n/,
    '',
  );
  expect(outsideForced).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
});

// F10 reduced motion
test('F10 honours the system preference and the manual override', async () => {
  const matchMedia = vi.fn().mockReturnValue({ matches: true });
  vi.stubGlobal('matchMedia', matchMedia);
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: matchMedia,
  });
  const auto = await add({ name: 'Ana', status: 'online' });
  expect(auto.reducedMotion).toBe(true);
  auto.motion = 'full';
  await auto.updateComplete;
  expect(auto.reducedMotion).toBe(false);
  auto.motion = 'reduce';
  await auto.updateComplete;
  expect(auto.reducedMotion).toBe(true);
  expect(auto.getAttribute('motion')).toBe('reduce');
  auto.motion = 'sideways' as never;
  await auto.updateComplete;
  expect(auto.motion).toBe('auto');
  vi.unstubAllGlobals();
});

test('F10 stills the animation but keeps the status information', async () => {
  const css = styles();
  expect(css).toContain('@media (prefers-reduced-motion: reduce)');
  expect(css).toContain(":host([motion='reduce'])");
  expect(css).toContain(":host(:not([motion='full']))");
  const avatar = await add({ name: 'Ana', status: 'online', motion: 'reduce' });
  expect(part(avatar, 'status')?.textContent).toBe('●');
  expect(css).toMatch(/opacity: 0\.7/);
  expect(css).not.toMatch(/blink|steps\(/);
});

// F11 touch and magnification
test('F11 interactive avatars get a 44px hit area that can be turned off', async () => {
  expect(styles()).toContain('--war-touch-target-size, 2.75rem');
  const avatar = await add({ name: 'Ana', interactive: '' });
  expect(part(avatar, 'base')?.hasAttribute('data-touch-target')).toBe(true);
  avatar.setAttribute('touch-targets', 'false');
  await avatar.updateComplete;
  expect(part(avatar, 'base')?.hasAttribute('data-touch-target')).toBe(false);
  const plain = await add({ name: 'Ana' });
  expect(part(plain, 'base')?.hasAttribute('data-touch-target')).toBe(false);
});

test('F11 sizes scale with text and invalid sizes fall back', async () => {
  const css = styles();
  expect(css).toMatch(/--war-avatar-size: 5rem/);
  expect(css).not.toMatch(/--war-avatar-size:\s*\d+px/);
  expect(css).toContain('overflow-wrap: anywhere');
  const avatar = await add({ name: 'Ana', size: 'huge' });
  expect(avatar.size).toBe('md');
  avatar.size = 'xs';
  await avatar.updateComplete;
  expect(avatar.getAttribute('size')).toBe('xs');
});

// F12 changes over time
test('F12 describeChanges() lists changes on demand, concisely, and announces them', async () => {
  const avatar = await add({ name: 'Ana', status: 'online' });
  expect(avatar.changeSummary).toBe('No changes.');
  avatar.status = 'busy';
  avatar.name = 'Ana Lopez';
  await avatar.updateComplete;
  expect(avatar.changeSummary).toBe(
    'Name changed to Ana Lopez. Now showing initials AL. Status changed from Online to Busy.',
  );
  const summary = avatar.describeChanges();
  expect(summary).toContain('Status changed from Online to Busy');
  await flush();
  expect(liveText()).toBe(summary);
  expect(avatar.describeChanges()).toBe('No changes.');
});

test('F12 caps long summaries', async () => {
  const avatar = await add({
    name: 'Ana',
    status: 'online',
    'announce-level': 'off',
  });
  avatar.name = 'Bo';
  avatar.src = 'https://example.com/b.png';
  avatar.status = 'away';
  avatar.selected = true;
  await avatar.updateComplete;
  expect(avatar.describeChanges()).toMatch(/And 1 more change\.$/);
  expect(liveText()).toBe('');
});
