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
  return avatar.shadowRoot?.querySelector<T>(`[part~="${name}"]`) ?? null;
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

/** Events raised inside the shadow root must be composed to reach the host. */
function fire(target: Element, event: Event): void {
  target.dispatchEvent(event);
}

const focusin = () =>
  new FocusEvent('focusin', { bubbles: true, composed: true });
const focusout = () =>
  new FocusEvent('focusout', { bubbles: true, composed: true });
const keydown = (init: KeyboardEventInit) =>
  new KeyboardEvent('keydown', {
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });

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

// A05-F01 role and accessible name
test('A05-F01 computes the name from accessible-label, then alt, then name', async () => {
  const avatar = await add({ name: 'Ana Lopez', alt: 'Photo of Ana' });
  expect(avatar.getAttribute('role')).toBe('img');
  expect(avatar.getAttribute('aria-label')).toBe('Photo of Ana');
  avatar.accessibleLabel = 'Ana, team lead';
  await avatar.updateComplete;
  expect(avatar.getAttribute('aria-label')).toBe('Ana, team lead');
  avatar.accessibleLabel = '';
  avatar.alt = '';
  await avatar.updateComplete;
  expect(avatar.getAttribute('aria-label')).toBe('Ana Lopez');
});

test('A05-F01 describes the image, initials and status in a linked description', async () => {
  const avatar = await add({ name: 'Ana Lopez', status: 'busy' });
  const description = part(avatar, 'description');
  expect(description?.textContent).toBe('Showing initials AL. Status: Busy.');
  expect(avatar.getAttribute('aria-description')).toBe(
    'Showing initials AL. Status: Busy.',
  );
  const button = await add({
    name: 'Ana Lopez',
    interactive: '',
    status: 'busy',
  });
  expect(part(button, 'base')?.getAttribute('aria-describedby')).toBe(
    part(button, 'description')?.id,
  );
  avatar.src = 'https://example.com/ana.png';
  await avatar.updateComplete;
  expect(part(avatar, 'description')?.textContent).toContain(
    'Showing the image.',
  );
});

test('A05-F01 reports a missing name of an interactive avatar in development', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  await add({ interactive: '' });
  expect(warn).not.toHaveBeenCalled();
  WarAvatar.development = true;
  const avatar = await add({ interactive: '' });
  expect(warn.mock.calls.length).toBeGreaterThan(0);
  expect(warn.mock.calls[0]?.[0]).toContain('[war-avatar]');
  avatar.name = 'Ana';
  await avatar.updateComplete;
  expect(part(avatar, 'base')?.getAttribute('aria-label')).toBe('Ana');
});

test('A05-F01 hides a decorative avatar from assistive technology', async () => {
  const avatar = await add({ decorative: '', name: 'Ana' });
  expect(avatar.getAttribute('aria-hidden')).toBe('true');
  expect(avatar.hasAttribute('role')).toBe(false);
  expect(part(avatar, 'description')).toBeNull();
  const button = await add({ decorative: '', name: 'Ana', interactive: '' });
  expect(button.hasAttribute('aria-hidden')).toBe(false);
  expect(part(button, 'base')?.getAttribute('aria-label')).toBe('Ana');
});

test('A05-F01 keeps long labels as the name without truncating them', async () => {
  const label = 'A'.repeat(300);
  const avatar = await add({ 'accessible-label': label });
  expect(avatar.getAttribute('aria-label')).toBe(label);
});

// A05-F02 keymap
test('A05-F02 documents every key and publishes it as help text', async () => {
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
  const keys = avatar.shadowRoot?.querySelector<HTMLElement>(
    '[id^="war-avatar-keys-"]',
  );
  expect(part(avatar, 'base')?.getAttribute('aria-describedby')).toContain(
    keys?.id ?? 'missing',
  );
  expect(keys?.textContent).toBe(avatar.keymapHelp);
  expect(avatar.keymapHelp).toContain('Escape');
});

test('A05-F02 logs Enter and Space as activate, ignores held keys and IME input', async () => {
  const avatar = await add({ name: 'Ana', interactive: '' });
  const keys = vi.fn();
  avatar.addEventListener('war-key', keys);
  const base = part(avatar, 'base') as HTMLElement;
  fire(base, keydown({ key: 'Enter' }));
  fire(base, keydown({ key: ' ' }));
  const held = keydown({ key: 'Enter', repeat: true });
  fire(base, held);
  fire(base, keydown({ key: 'Enter', isComposing: true }));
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

test('A05-F02 does not take keys it does not use, such as Escape without a tooltip', async () => {
  const avatar = await add({ name: 'Ana', interactive: '' });
  const keys = vi.fn();
  avatar.addEventListener('war-key', keys);
  const escape = keydown({ key: 'Escape' });
  const tab = keydown({ key: 'Tab' });
  fire(part(avatar, 'base') as HTMLElement, escape);
  fire(part(avatar, 'base') as HTMLElement, tab);
  expect(keys).not.toHaveBeenCalled();
  expect(escape.defaultPrevented).toBe(false);
  expect(tab.defaultPrevented).toBe(false);
});

// A05-F03 focus management
test('A05-F03 focus() lands on the button of an interactive avatar', async () => {
  const avatar = await add({ name: 'Ana', interactive: '' });
  avatar.focus();
  expect(avatar.shadowRoot?.activeElement).toBe(part(avatar, 'base'));
});

test('A05-F03 a non-interactive avatar without tooltip takes no focus and traps nothing', async () => {
  const avatar = await add({ name: 'Ana' });
  avatar.focus();
  expect(avatar.shadowRoot?.activeElement).toBeNull();
  expect(part(avatar, 'base')?.hasAttribute('tabindex')).toBe(false);
});

test('A05-F03 a disabled avatar leaves the tab order and ignores activation', async () => {
  const avatar = await add({ name: 'Ana', interactive: '', disabled: '' });
  const base = part(avatar, 'base') as HTMLElement;
  expect(base.getAttribute('tabindex')).toBe('-1');
  expect(base.getAttribute('aria-disabled')).toBe('true');
});

test('A05-F03 focus rings are never removed and focus is not announced', async () => {
  const avatar = await add({ name: 'Ana', interactive: '' });
  expect(styles()).toContain(':focus-visible');
  expect(styles()).not.toMatch(/outline:\s*(none|0)\b/);
  avatar.focus();
  await flush();
  expect(liveText()).toBe('');
});

// A05-F04 announcements
test('A05-F04 announces a changed status through a single polite live region', async () => {
  const avatar = await add({ name: 'Ana', status: 'online' });
  avatar.status = 'busy';
  await avatar.updateComplete;
  await flush();
  expect(liveText()).toBe('Status changed from Online to Busy.');
  expect(document.querySelectorAll('[data-war-live-region]')).toHaveLength(1);
  const region = document.querySelector('[data-war-live-region]');
  expect(region?.getAttribute('aria-live')).toBe('polite');
});

test('A05-F04 groups a burst of changes into one message', async () => {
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

test('A05-F04 verbosity is configurable: off, brief and verbose', async () => {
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

test('A05-F04 handles empty data and invalid levels', async () => {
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

// A05-F05 text alternative
test('A05-F05 describe() matches the visual state and is linked by description', async () => {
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
  expect(part(avatar, 'initials')?.textContent?.trim()).toBe('AL');
});

test('A05-F05 the text alternative can be visible, screen-reader only or hidden', async () => {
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
  expect(avatar.hasAttribute('aria-description')).toBe(false);
  avatar.textAlternative = 'bogus' as never;
  await avatar.updateComplete;
  expect(avatar.textAlternative).toBe('sr-only');
});

test('A05-F05 describes empty data', async () => {
  const avatar = await add();
  expect(avatar.describe()).toBe('No image or initials.');
});

test('A05-F05 falls back to initials when the image fails and ignores unsafe URLs', async () => {
  const avatar = await add({ name: 'Ana', src: 'https://example.com/a.png' });
  expect(avatar.display).toBe('image');
  avatar.shadowRoot?.querySelector('img')?.dispatchEvent(new Event('error'));
  await avatar.updateComplete;
  expect(avatar.display).toBe('initials');
  avatar.src = 'javascript:alert(1)';
  await avatar.updateComplete;
  expect(avatar.shadowRoot?.querySelector('img')).toBeNull();
});

// A05-F07 pointer-free alternatives
test('A05-F07 every pointer action has a labelled keyboard alternative', async () => {
  const avatar = await add({
    name: 'Ana',
    interactive: '',
    'tooltip-text': 'Details',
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

test('A05-F07 activation works from the keyboard and the pointer, and steps are announced', async () => {
  const avatar = await add({
    name: 'Ana',
    interactive: '',
    'announce-level': 'verbose',
  });
  const activate = vi.fn();
  avatar.addEventListener('war-activate', activate);
  const base = part(avatar, 'base') as HTMLButtonElement;
  base.click();
  base.dispatchEvent(
    new MouseEvent('click', { detail: 1, bubbles: true, composed: true }),
  );
  expect(
    activate.mock.calls.map((call) => (call[0] as CustomEvent<unknown>).detail),
  ).toEqual([{ source: 'keyboard' }, { source: 'pointer' }]);
  await flush();
  expect(liveText()).toBe('Ana activated.');
});

test('A05-F07 a disabled avatar and a cancelled activation do nothing', async () => {
  const disabled = await add({ name: 'Ana', interactive: '', disabled: '' });
  const activate = vi.fn();
  disabled.addEventListener('war-activate', activate);
  (part(disabled, 'base') as HTMLButtonElement).click();
  expect(activate).not.toHaveBeenCalled();

  const avatar = await add({ name: 'Ana', interactive: '' });
  const click = vi.fn();
  avatar.addEventListener('war-activate', (event) => event.preventDefault());
  avatar.addEventListener('war-click', click);
  (part(avatar, 'base') as HTMLButtonElement).click();
  expect(click).not.toHaveBeenCalled();
});

// A05-F08 tooltip
test('A05-F08 details appear on focus and on hover, with the tooltip pattern', async () => {
  const avatar = await add({
    name: 'Ana',
    interactive: '',
    'tooltip-text': 'Team lead',
    'tooltip-delay': '0',
  });
  const tooltip = part(avatar, 'tooltip') as HTMLElement;
  expect(tooltip.getAttribute('role')).toBe('tooltip');
  expect(tooltip.hidden).toBe(true);
  expect(part(avatar, 'base')?.getAttribute('aria-describedby')).toContain(
    tooltip.id,
  );
  const base = part(avatar, 'base') as HTMLElement;
  fire(base, focusin());
  await avatar.updateComplete;
  expect(tooltip.hidden).toBe(false);
  fire(base, focusout());
  await avatar.updateComplete;
  expect(tooltip.hidden).toBe(true);
  avatar.dispatchEvent(new Event('pointerenter'));
  await avatar.updateComplete;
  expect(tooltip.hidden).toBe(false);
});

test('A05-F08 show-on-focus="false" keeps the tooltip hover only', async () => {
  const avatar = await add({
    name: 'Ana',
    interactive: '',
    'tooltip-text': 'Team lead',
    'tooltip-delay': '0',
    'show-on-focus': 'false',
  });
  fire(part(avatar, 'base') as HTMLElement, focusin());
  await avatar.updateComplete;
  expect((part(avatar, 'tooltip') as HTMLElement).hidden).toBe(true);
});

test('A05-F08 Escape dismisses the tooltip and keeps focus', async () => {
  const avatar = await add({
    name: 'Ana',
    interactive: '',
    'tooltip-text': 'Team lead',
    'tooltip-delay': '0',
  });
  avatar.focus();
  const base = part(avatar, 'base') as HTMLElement;
  fire(base, focusin());
  await avatar.updateComplete;
  expect((part(avatar, 'tooltip') as HTMLElement).hidden).toBe(false);
  fire(base, keydown({ key: 'Escape' }));
  await avatar.updateComplete;
  expect((part(avatar, 'tooltip') as HTMLElement).hidden).toBe(true);
  expect(avatar.shadowRoot?.activeElement).toBe(base);
});

test('A05-F08 the tooltip persists while hovered, even after focus leaves', async () => {
  const avatar = await add({
    name: 'Ana',
    interactive: '',
    'tooltip-text': 'Team lead',
    'tooltip-delay': '0',
  });
  const base = part(avatar, 'base') as HTMLElement;
  avatar.dispatchEvent(new Event('pointerenter'));
  fire(base, focusin());
  fire(base, focusout());
  await avatar.updateComplete;
  expect((part(avatar, 'tooltip') as HTMLElement).hidden).toBe(false);
  avatar.dispatchEvent(new Event('pointerleave'));
  await avatar.updateComplete;
  expect((part(avatar, 'tooltip') as HTMLElement).hidden).toBe(true);
});

test('A05-F08 a static avatar with a tooltip becomes reachable by keyboard', async () => {
  const avatar = await add({ name: 'Ana', 'tooltip-text': 'Team lead' });
  const base = part(avatar, 'base') as HTMLElement;
  expect(base.getAttribute('tabindex')).toBe('0');
  expect(base.getAttribute('role')).toBe('img');
  expect(base.getAttribute('aria-label')).toBe('Ana');
  expect(avatar.hasAttribute('role')).toBe(false);
  avatar.focus();
  expect(avatar.shadowRoot?.activeElement).toBe(base);
});

// A05-F09 forced colours
test('A05-F09 forced-colours styles use system colours and mark selection', async () => {
  const css = styles();
  expect(css).toContain('@media (forced-colors: active)');
  for (const color of ['CanvasText', 'Highlight', 'GrayText', 'Canvas'])
    expect(css).toContain(color);
  const avatar = await add({
    name: 'Ana',
    selectable: '',
    selected: '',
    status: 'busy',
  });
  expect(part(avatar, 'check')?.textContent).toBe('✓');
});

test('A05-F09 statuses carry a glyph and text, not only colour', async () => {
  const glyphs = new Set<string>();
  for (const status of ['online', 'away', 'busy', 'offline']) {
    const avatar = await add({ name: 'Ana', status });
    glyphs.add(part(avatar, 'status')?.textContent ?? '');
    expect(part(avatar, 'description')?.textContent).toContain('Status:');
  }
  expect(glyphs.size).toBe(4);
  const unknown = await add({ name: 'Ana', status: 'sleeping' });
  expect(unknown.status).toBeUndefined();
  expect(part(unknown, 'status')).toBeNull();
});

// A05-F10 reduced motion
test('A05-F10 honours the system preference and the manual override', async () => {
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

test('A05-F10 stills the animation but keeps the status information', async () => {
  const css = styles();
  expect(css).toContain('@media (prefers-reduced-motion: reduce)');
  expect(css).toContain(":host([motion='reduce'])");
  expect(css).toContain(":host(:not([motion='full']))");
  const avatar = await add({ name: 'Ana', status: 'online', motion: 'reduce' });
  expect(part(avatar, 'status')?.textContent).toBe('●');
  expect(css).toMatch(/opacity: 0\.7/);
  expect(css).not.toMatch(/blink|steps\(/);
});

// A05-F11 touch and magnification
test('A05-F11 interactive avatars get a 44px hit area that can be turned off', async () => {
  expect(styles()).toContain('--war-touch-target-size, 2.75rem');
  const avatar = await add({ name: 'Ana', interactive: '' });
  expect(part(avatar, 'frame')?.hasAttribute('data-touch-target')).toBe(true);
  avatar.setAttribute('touch-targets', 'false');
  await avatar.updateComplete;
  expect(part(avatar, 'frame')?.hasAttribute('data-touch-target')).toBe(false);
  const plain = await add({ name: 'Ana' });
  expect(part(plain, 'frame')?.hasAttribute('data-touch-target')).toBe(false);
});

test('A05-F11 sizes scale with text and invalid sizes fall back', async () => {
  const css = styles();
  expect(css).toMatch(/--war-avatar-size: 4.5rem/);
  expect(css).not.toMatch(/--war-avatar-size:\s*\d+px/);
  expect(css).toContain('overflow-wrap: anywhere');
  const avatar = await add({ name: 'Ana', size: 'huge' });
  expect(avatar.size).toBe('md');
  avatar.size = 'xs';
  await avatar.updateComplete;
  expect(avatar.getAttribute('size')).toBe('xs');
});

// A05-F12 changes over time
test('A05-F12 describeChanges() lists changes on demand, concisely, and announces them', async () => {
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

test('A05-F12 caps long summaries', async () => {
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
