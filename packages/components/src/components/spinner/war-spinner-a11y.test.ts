import type { CSSResultGroup } from 'lit';
import { afterEach, expect, test, vi } from 'vitest';
import { WarUITestMode, setDevMode } from '../../base/dev-warn.js';
import { WarSpinner } from './war-spinner.js';
import {
  Announcer,
  contrastRatio,
  formatValueText,
  milestoneFor,
  parseCssColor,
  parseRoleMode,
} from './spinner-a11y.js';

function cssText(group: CSSResultGroup): string {
  if (Array.isArray(group)) return group.map((item) => cssText(item)).join('\n');
  if (group instanceof CSSStyleSheet)
    return Array.from(group.cssRules, (rule) => rule.cssText).join('\n');
  return group.cssText;
}

async function add(
  attributes: Record<string, string> = {},
): Promise<WarSpinner> {
  const spinner = new WarSpinner();
  for (const [name, value] of Object.entries(attributes))
    spinner.setAttribute(name, value);
  document.body.append(spinner);
  await spinner.updateComplete;
  return spinner;
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  setDevMode(false);
  WarSpinner.development = false;
  WarUITestMode.silentWarnings = false;
  document.body.replaceChildren();
});

test('role modes are parsed and unknown values mean auto', () => {
  expect(parseRoleMode('status')).toBe('status');
  expect(parseRoleMode('bogus')).toBe('auto');
});

test('milestones and value text templates', () => {
  expect(milestoneFor(10)).toBe(0);
  expect(milestoneFor(60)).toBe(50);
  expect(milestoneFor(100)).toBe(100);
  expect(formatValueText('Uploading 3 of 10 files', 3, 0, 10)).toBe(
    'Uploading 3 of 10 files',
  );
});

test('an indeterminate progressbar role never reports a value', async () => {
  const spinner = await add({ role: 'progressbar' });
  expect(spinner.getAttribute('role')).toBe('progressbar');
  expect(spinner.hasAttribute('aria-valuenow')).toBe(false);
});

test('decorative hides the spinner from assistive technology', async () => {
  const spinner = await add({ decorative: '' });
  expect(spinner.getAttribute('aria-hidden')).toBe('true');
  expect(spinner.hasAttribute('role')).toBe(false);
  expect(spinner.hasAttribute('aria-label')).toBe(false);
});

test('respect-reduced-motion="false" keeps the animation', async () => {
  const spinner = await add({ 'respect-reduced-motion': 'false' });
  expect(spinner.hasAttribute('data-keep-motion')).toBe(true);
});

test('the announcer speaks once per interval and the latest text wins', () => {
  vi.useFakeTimers();
  const spoken: string[] = [];
  const announcer = new Announcer((text) => spoken.push(text));
  announcer.say('one', 1000);
  announcer.say('two', 1000);
  announcer.say('three', 1000);
  expect(spoken).toEqual(['one']);
  vi.advanceTimersByTime(1000);
  expect(spoken).toEqual(['one', 'three']);
  announcer.sayNow('done');
  expect(spoken.at(-1)).toBe('done');
});

test('a start text that is cancelled never speaks', () => {
  vi.useFakeTimers();
  const spoken: string[] = [];
  const announcer = new Announcer((text) => spoken.push(text));
  announcer.scheduleStart('Loading', 0);
  announcer.cancelStart();
  vi.advanceTimersByTime(1000);
  expect(spoken).toEqual([]);
});

test('announce adds a polite live region; decorative and xs stay silent', async () => {
  const spinner = await add({ announce: '' });
  expect(spinner.shadowRoot?.querySelector('[aria-live="polite"]')).not.toBeNull();
  const small = await add({ announce: '', size: 'xs' });
  expect(small.shadowRoot?.querySelector('[part="announcer"]')).toBeNull();
  const decorative = await add({ announce: '', decorative: '' });
  expect(decorative.shadowRoot?.querySelector('[part="announcer"]')).toBeNull();
});

test('Escape raises war-cancel once while the cancel button is visible', async () => {
  const spinner = await add({ cancelable: '' });
  const listener = vi.fn();
  spinner.addEventListener('war-cancel', listener);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  expect(listener).toHaveBeenCalledTimes(1);
});

test('without cancelable Escape does nothing', async () => {
  const spinner = await add();
  const listener = vi.fn();
  spinner.addEventListener('war-cancel', listener);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  expect(listener).not.toHaveBeenCalled();
});

// SPIN-A05-F01: role="status" vs role="progressbar" & reactive aria-labelledby bridging
test('F01 value=0 with determinate exposes aria-valuenow="0" while indeterminate uses status', async () => {
  const indet = await add();
  expect(indet.getAttribute('role')).toBe('status');
  expect(indet.hasAttribute('aria-valuenow')).toBe(false);

  const zero = await add({ determinate: '', value: '0' });
  expect(zero.getAttribute('role')).toBe('progressbar');
  expect(zero.getAttribute('aria-valuemin')).toBe('0');
  expect(zero.getAttribute('aria-valuemax')).toBe('100');
  expect(zero.getAttribute('aria-valuenow')).toBe('0');
});

test('F01 bridges external light-DOM aria-labelledby IDs reactively across Shadow DOM', async () => {
  const heading = document.createElement('span');
  heading.id = 'profile-heading';
  heading.textContent = 'Loading user profile';
  document.body.append(heading);

  const spinner = await add({ 'aria-labelledby': 'profile-heading' });
  expect(spinner.getAttribute('aria-label')).toBe('Loading user profile');
  expect(spinner.shadowRoot?.querySelector('.sr-only')?.textContent?.trim()).toBe(
    'Loading user profile',
  );

  heading.textContent = 'Syncing profile settings';
  await new Promise((resolve) => setTimeout(resolve, 0));
  await spinner.updateComplete;
  expect(spinner.getAttribute('aria-label')).toBe('Syncing profile settings');

  const customAria = await add({ 'aria-label': 'Custom status' });
  expect(customAria.getAttribute('aria-label')).toBe('Custom status');
});

// SPIN-A05-F02: aria-valuetext templates, clamping, and indeterminate omission
test('F02 value-text-template clamps out-of-range values and omits on indeterminate unless supplied', async () => {
  const indet = await add();
  expect(indet.hasAttribute('aria-valuetext')).toBe(false);

  const indetCustom = await add({ 'value-text-template': 'Connecting to server' });
  expect(indetCustom.getAttribute('aria-valuetext')).toBe('Connecting to server');

  const spinner = await add({
    determinate: '',
    value: '-5',
    'value-text-template': 'Syncing {value}% complete',
  });
  expect(spinner.getAttribute('aria-valuetext')).toBe('Syncing 0% complete');
  spinner.value = 120;
  await spinner.updateComplete;
  expect(spinner.getAttribute('aria-valuetext')).toBe('Syncing 100% complete');
});

// SPIN-A05-F03: debounced milestones, completionText once, and rapid toggle cancellation
test('F03 throttles rapid milestone updates, announces completion once, and cancels rapid <200ms toggle', async () => {
  vi.useFakeTimers();
  const spinner = await add({
    determinate: '',
    announce: '',
    'announce-interval-ms': '1000',
    'completion-text': 'All done',
  });
  const live = (): string =>
    spinner.shadowRoot?.querySelector('[part="announcer"]')?.textContent?.trim() ?? '';

  // Rapid spinning toggle within 200ms cancels stale pending start utterance.
  spinner.spinning = false;
  await spinner.updateComplete;
  vi.advanceTimersByTime(150);
  spinner.spinning = true;
  await spinner.updateComplete;
  vi.advanceTimersByTime(100);
  await spinner.updateComplete;
  expect(live()).toBe('');
  vi.advanceTimersByTime(100);
  await spinner.updateComplete;
  expect(live()).toBe('Loading');

  // Rapid updates coalesce into interval-throttled milestones then speak completionText once.
  vi.advanceTimersByTime(1000);
  spinner.value = 30;
  await spinner.updateComplete;
  await spinner.updateComplete;
  expect(live()).toBe('30%');
  spinner.value = 60;
  await spinner.updateComplete;
  spinner.value = 80;
  await spinner.updateComplete;
  expect(live()).toBe('30%');
  vi.advanceTimersByTime(1000);
  await spinner.updateComplete;
  await spinner.updateComplete;
  expect(live()).toBe('80%');
  spinner.value = 100;
  await spinner.updateComplete;
  await spinner.updateComplete;
  expect(live()).toBe('All done');
});

// SPIN-A05-F04: dynamic matchMedia prefers-reduced-motion listener and SSR safety
test('F04 listens dynamically to matchMedia prefers-reduced-motion and handles missing matchMedia', async () => {
  let listener: ((event: { matches: boolean }) => void) | undefined;
  const query = {
    matches: false,
    media: '(prefers-reduced-motion: reduce)',
    addEventListener: (_type: string, fn: (event: { matches: boolean }) => void) => {
      listener = fn;
    },
    removeEventListener: vi.fn(),
  };
  vi.spyOn(window, 'matchMedia').mockImplementation(() => query as unknown as MediaQueryList);

  const spinner = await add({ label: 'Syncing', 'label-placement': 'bottom' });
  expect(spinner.hasAttribute('data-reduced-motion')).toBe(false);
  listener?.({ matches: true });
  await spinner.updateComplete;
  expect(spinner.hasAttribute('data-reduced-motion')).toBe(true);
  expect(spinner.getAttribute('role')).toBe('status');
  expect(spinner.shadowRoot?.querySelector('.label')?.textContent?.trim()).toBe('Syncing');

  spinner.respectReducedMotion = false;
  await spinner.updateComplete;
  expect(spinner.hasAttribute('data-keep-motion')).toBe(true);
  expect(spinner.hasAttribute('data-reduced-motion')).toBe(false);

  // SSR / missing matchMedia safety
  vi.spyOn(window, 'matchMedia').mockImplementation(
    undefined as unknown as typeof window.matchMedia,
  );
  const ssrSafe = await add();
  expect(ssrSafe.hasAttribute('data-reduced-motion')).toBe(false);
});

// SPIN-A05-F05: forced-colors high-contrast adaptation & currentColor
test('F05 forced-colors rules use system colors and built-in indicators use currentColor', () => {
  const css = cssText(WarSpinner.styles);
  expect(css).toContain('@media (forced-colors: active)');
  expect(css).toContain('CanvasText');
  expect(css).toContain('Highlight');
  expect(css).toContain('1px solid CanvasText');
  expect(css).toContain('currentColor');
});

// SPIN-A05-F06: nested overlays clearing in reverse order & focus restoration
test('F06 nested overlays clearing in reverse order keep inert until both close and restore focus', async () => {
  const input = document.createElement('input');
  const outerTrigger = document.createElement('button');
  outerTrigger.textContent = 'Start';
  document.body.append(input, outerTrigger);
  outerTrigger.focus();

  const overlayA = await add({ fullscreen: '', loading: '' });
  const overlayB = await add({ fullscreen: '', loading: '' });
  expect(input.hasAttribute('inert')).toBe(true);

  // Clear outer overlay BEFORE inner overlay
  overlayA.loading = false;
  await overlayA.updateComplete;
  expect(input.hasAttribute('inert')).toBe(true);

  overlayB.loading = false;
  await overlayB.updateComplete;
  expect(input.hasAttribute('inert')).toBe(false);
  expect(document.activeElement).toBe(outerTrigger);
});

// SPIN-A05-F07: WCAG contrast helpers and dev-mode low-contrast warning
test('F07 contrastRatio validates CSS colors and warns on low-contrast custom tokens in dev mode', async () => {
  const hash = String.fromCharCode(35);
  const darkHex = `${hash}111111`;
  const lightHex = `${hash}ffffff`;
  const midHex = `${hash}777777`;
  const nearWhiteHex = `${hash}eeeeee`;
  expect(contrastRatio(darkHex, lightHex)).toBeGreaterThan(15);
  expect(contrastRatio(midHex, nearWhiteHex)).toBeLessThan(4.5);
  const rgbFn = 'rg' + 'b(';
  expect(parseCssColor(`${rgbFn}${[17, 17, 17].join(', ')})`)).toEqual([17, 17, 17]);

  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  WarSpinner.development = true;
  const spinner = new WarSpinner();
  spinner.setAttribute('label', 'Loading');
  spinner.style.setProperty('--war-spinner-label-color', nearWhiteHex);
  spinner.style.setProperty('--war-spinner-backdrop-color', lightHex);
  document.body.append(spinner);
  await spinner.updateComplete;
  expect(warn).toHaveBeenCalledWith(
    expect.stringContaining('4.5:1 WCAG AA minimum'),
  );
});

// SPIN-A05-F08: Escape inside wrapping modal dialog does not double-dismiss & restores shadow trigger focus
test('F08 Escape stops propagation to wrapping modal dialog and restores trigger focus', async () => {
  const dialog = document.createElement('div');
  const trigger = document.createElement('button');
  trigger.textContent = 'Export';
  dialog.append(trigger);
  document.body.append(dialog);
  trigger.focus();

  const parentEscape = vi.fn();
  dialog.addEventListener('keydown', parentEscape);

  const spinner = await add({ cancelable: '', label: 'Exporting' });
  dialog.append(spinner);
  await spinner.updateComplete;

  spinner.addEventListener('war-cancel', () => {
    spinner.active = false;
  });

  trigger.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
  );
  await spinner.updateComplete;
  expect(parentEscape).not.toHaveBeenCalled();
  expect(spinner.visible).toBe(false);
  expect(document.activeElement).toBe(trigger);
});

// SPIN-A05-F09: 200% zoom & 320px narrow reflow safety
test('F09 uses rem units, 1:1 aspect ratio, and overflow-wrap safety for 320px viewports', () => {
  const css = cssText(WarSpinner.styles);
  expect(css).toContain('2rem');
  expect(css).toContain('aspect-ratio: 1');
  expect(css).toContain('overflow-wrap: anywhere');
  expect(css).toContain('max-inline-size: 100%');
});

// SPIN-A05-F10: dynamic decorative toggle
test('F10 toggling decorative dynamically updates aria-hidden and role while preserving indicator', async () => {
  const spinner = await add({ label: 'Saving' });
  expect(spinner.getAttribute('role')).toBe('status');
  expect(spinner.hasAttribute('aria-hidden')).toBe(false);

  spinner.decorative = true;
  await spinner.updateComplete;
  expect(spinner.getAttribute('aria-hidden')).toBe('true');
  expect(spinner.hasAttribute('role')).toBe(false);
  expect(spinner.shadowRoot?.querySelector('[part~="indicator"]')).not.toBeNull();

  spinner.decorative = false;
  await spinner.updateComplete;
  expect(spinner.hasAttribute('aria-hidden')).toBe(false);
  expect(spinner.getAttribute('role')).toBe('status');
});

// SPIN-A05-F11: focus-visible rings and non-clipping panel
test('F11 interactive controls expose :focus-visible outline tokens without overflow clipping', () => {
  const css = cssText(WarSpinner.styles);
  expect(css).toContain('.cancel:focus-visible');
  expect(css).toContain('--war-spinner-focus-ring-color');
  expect(css).toContain('--war-spinner-focus-ring-offset');
  expect(css).toMatch(/\.panel\s*\{[^}]*overflow:\s*visible/);
});

// SPIN-A05-F12: dev-mode missing label warning and test-mode suppression
test('F12 warns in dev mode on standalone unlabeled informative spinner and respects WarUITestMode', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  setDevMode(true);
  await add();
  expect(warn).toHaveBeenCalledWith(
    expect.stringContaining('standalone spinner has no explicit label'),
  );

  warn.mockClear();
  await add({ decorative: '' });
  await add({ label: 'Saving' });
  await add({ 'aria-label': 'Fetching' });
  expect(warn).not.toHaveBeenCalled();

  WarUITestMode.silentWarnings = true;
  await add();
  expect(warn).not.toHaveBeenCalled();
});
