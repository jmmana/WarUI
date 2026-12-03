import { afterEach, expect, test, vi } from 'vitest';
import { WarSpinner } from './war-spinner.js';
import {
  Announcer,
  formatValueText,
  milestoneFor,
  parseRoleMode,
} from './spinner-a11y.js';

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
