import { afterEach, expect, it, vi } from 'vitest';
import { warTestUtils as t } from './numeric-test-utils.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

const live = (root: ShadowRoot) => root.querySelector('.live')!;

it('NUME-A07-F04 announces changes at the chosen level', async () => {
  const field = await t.mount({ announce: true, value: 1 });
  field.setValue(4);
  await field.updateComplete;
  expect(live(field.shadowRoot!).textContent?.trim()).toBe('Value 4');
  expect(live(field.shadowRoot!).getAttribute('aria-live')).toBe('polite');
  field.announceLevel = 'assertive';
  await field.updateComplete;
  expect(live(field.shadowRoot!).getAttribute('role')).toBe('alert');
});

it('NUME-A07-F05 gives a text alternative and a description', async () => {
  const field = await t.mount({
    label: 'Volume',
    min: 0,
    max: 10,
    value: 7,
    textAlternative: '{value} of 10',
  });
  expect(t.input(field).getAttribute('aria-valuetext')).toBe('7 of 10');
  expect(field.describe()).toBe('Volume: 7, minimum 0, maximum 10');
});

it('NUME-A07-F06 exposes the position in a set', async () => {
  const field = await t.mount({ posInSet: 2, setSize: 5, value: 1 });
  expect(t.input(field).getAttribute('aria-posinset')).toBe('2');
  expect(t.input(field).getAttribute('aria-setsize')).toBe('5');
  expect(t.input(field).getAttribute('role')).toBe('spinbutton');
});

it('NUME-A07-F07 steps coarse and fine without a pointer', async () => {
  const field = await t.mount({ value: 10, keyboardAlternatives: true });
  t.press(field, 'ArrowUp', { shiftKey: true });
  expect(field.value).toBe(20);
  t.press(field, 'ArrowDown', { altKey: true });
  expect(field.value).toBe(19.9);
});

it('NUME-A07-F08 shows a tooltip on hover or focus', async () => {
  const field = await t.mount({
    tooltip: 'Whole units only',
    showOnFocus: true,
  });
  const tip = () => field.shadowRoot!.querySelector<HTMLElement>('.tip')!;
  expect(tip().hidden).toBe(true);
  field.dispatchEvent(new Event('pointerenter'));
  await field.updateComplete;
  expect(tip().hidden).toBe(false);
  field.dispatchEvent(new Event('pointerleave'));
  t.input(field).dispatchEvent(new FocusEvent('focus'));
  await field.updateComplete;
  expect(tip().hidden).toBe(false);
  expect(t.input(field).getAttribute('aria-describedby')).toContain('tip');
});

it('NUME-A07-F09 follows forced colours', async () => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('forced-colors'),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
  const field = await t.mount();
  expect(field.hasAttribute('forced-colors')).toBe(true);
});

it('NUME-A07-F10 honours reduced motion', async () => {
  const field = await t.mount({ motion: 'reduce' });
  expect(field.reducedMotion).toBe(true);
  field.motion = 'full';
  expect(field.reducedMotion).toBe(false);
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduced-motion'),
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
  field.motion = 'auto';
  expect(field.reducedMotion).toBe(true);
});

it('NUME-A07-F11 enlarges touch targets', async () => {
  const field = await t.mount({ touchTargets: 'on' });
  expect(field.hasAttribute('touch')).toBe(true);
  field.touchTargets = 'off';
  await field.updateComplete;
  expect(field.hasAttribute('touch')).toBe(false);
});

it('NUME-A07-F12 describes the changes over time', async () => {
  const field = await t.mount({ value: 3 });
  expect(field.describeChanges()).toBe('No changes yet.');
  field.setValue(5);
  field.setValue(8);
  expect(field.describeChanges()).toBe(
    'Changed from 3 to 5, then from 5 to 8.',
  );
  expect(field.changeSummary).toBe(field.describeChanges());
});
