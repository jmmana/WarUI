import { afterEach, expect, it, vi } from 'vitest';
import { warTestUtils as t } from './numeric-test-utils.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const part = (root: ShadowRoot, name: string) =>
  root.querySelector(`[part~="${name}"]`);

it('NUME-A06-F02 places the label and floats it', async () => {
  const field = await t.mount({ label: 'Qty', labelPosition: 'floating' });
  const label = part(field.shadowRoot!, 'label')!;
  expect(label.classList.contains('low')).toBe(true);
  field.value = 3;
  await field.updateComplete;
  expect(label.classList.contains('low')).toBe(false);
  field.labelPosition = 'start';
  await field.updateComplete;
  expect(field.getAttribute('label-position')).toBe('start');
});

it('NUME-A06-F04 shows start and end adornments', async () => {
  const field = await t.mount({ startAdornment: '$', endAdornment: 'USD' });
  const root = field.shadowRoot!;
  expect(part(root, 'adornment-start')?.textContent?.trim()).toBe('$');
  expect(part(root, 'adornment-end')?.textContent?.trim()).toBe('USD');
});

it('NUME-A06-F05 lays out spinner styles', async () => {
  const field = await t.mount({ showSpinners: true, value: 1 });
  const root = field.shadowRoot!;
  const order = () =>
    [...root.querySelectorAll('button')].map((b) =>
      b.getAttribute('aria-label'),
    );
  expect(order()).toEqual(['Decrease', 'Increase']);
  field.spinnerStyle = 'stacked';
  await field.updateComplete;
  expect(order()).toEqual(['Increase', 'Decrease']);
  field.spinnerStyle = 'split';
  await field.updateComplete;
  expect(root.querySelector('.spin')).toBeNull();
  expect(
    root.querySelector('.row')!.firstElementChild?.getAttribute('aria-label'),
  ).toBe('Decrease');
});

it('NUME-A06-F06 sizes to digits or content', async () => {
  const field = await t.mount({ digits: 6, value: 1 });
  expect(t.input(field).getAttribute('style')).toContain('6ch');
  field.digits = 0;
  field.width = 'content';
  field.value = 12345;
  await field.updateComplete;
  expect(t.input(field).getAttribute('style')).toContain('5ch');
});

it('NUME-A06-F07 reflects the inline mode', async () => {
  const field = await t.mount({ inline: true });
  expect(field.hasAttribute('inline')).toBe(true);
});

it('NUME-A06-F08 colours by sign and threshold bands', async () => {
  const field = await t.mount({
    signColors: true,
    thresholds: '50, 90',
    value: -4,
  });
  expect(field.getAttribute('sign')).toBe('negative');
  expect(field.getAttribute('band')).toBe('0');
  field.value = 60;
  await field.updateComplete;
  expect(field.getAttribute('sign')).toBe('positive');
  expect(field.getAttribute('band')).toBe('1');
  field.value = 95;
  await field.updateComplete;
  expect(field.getAttribute('band')).toBe('2');
});

it('NUME-A06-F09 exposes focus state for styling', async () => {
  const field = await t.mount({ value: 1 });
  expect(field.hasAttribute('focused')).toBe(false);
  t.input(field).dispatchEvent(new FocusEvent('focus'));
  await field.updateComplete;
  expect(field.hasAttribute('focused')).toBe(true);
  expect(part(field.shadowRoot!, 'input')).not.toBeNull();
});

it('NUME-A06-F10 counts up to a new value unless motion is reduced', async () => {
  vi.useFakeTimers();
  const field = await t.mount({
    value: 0,
    animateChanges: true,
    duration: 100,
    motion: 'full',
  });
  field.value = 100;
  await field.updateComplete;
  expect(t.input(field).value).toBe('0');
  await vi.advanceTimersByTimeAsync(50);
  await field.updateComplete;
  const mid = Number(t.input(field).value);
  expect(mid).toBeGreaterThan(0);
  expect(mid).toBeLessThan(100);
  await vi.advanceTimersByTimeAsync(100);
  await field.updateComplete;
  expect(t.input(field).value).toBe('100');
  field.motion = 'reduce';
  field.value = 5;
  await field.updateComplete;
  expect(t.input(field).value).toBe('5');
});

it('NUME-A06-F11 applies density', async () => {
  const field = await t.mount({ density: 'compact' });
  expect(field.getAttribute('density')).toBe('compact');
});

it('NUME-A06-F12 shows a caption and the range', async () => {
  const field = await t.mount({
    caption: 'Per person',
    showRange: true,
    min: 1,
    max: 9,
  });
  expect(part(field.shadowRoot!, 'caption')?.textContent?.trim()).toBe(
    'Per person · 1 – 9',
  );
});
