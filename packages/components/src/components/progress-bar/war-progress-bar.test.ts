import { afterEach, expect, test, vi } from 'vitest';
import {
  WarProgressBar,
  warProgressBarTokens,
  type WarProgressBarEventMap,
} from './war-progress-bar.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

async function mount(init: Partial<WarProgressBar> = {}) {
  const bar = Object.assign(new WarProgressBar(), init);
  document.body.append(bar);
  await bar.updateComplete;
  return { bar, root: bar.shadowRoot! };
}

test('PROG-A01-F01 fills the track from the value and custom normalized range', async () => {
  const { root } = await mount({ value: 40, min: 20, max: 60 });
  expect(
    root.querySelector<HTMLElement>('.fill')?.style.getPropertyValue(
      '--war-progress-bar-fill-size',
    ),
  ).toBe('50%');
  expect(root.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow'))
    .toBe('40');
});

test('PROG-A01-F01 clamps out-of-range values and reports the original and clamped values', async () => {
  const bar = new WarProgressBar();
  const event = vi.fn<(event: WarProgressBarEventMap['war-out-of-range']) => void>();
  bar.addEventListener('war-out-of-range', event);
  bar.value = 140;
  document.body.append(bar);
  await bar.updateComplete;
  expect(bar.shadowRoot?.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow'))
    .toBe('100');
  expect(event.mock.calls[0]?.[0].detail).toEqual({
    value: 140,
    min: 0,
    max: 100,
    clampedValue: 100,
  });
});

test('PROG-A01-F01 normalizes reversed, equal and non-finite ranges safely', async () => {
  const { bar, root } = await mount({ min: 80, max: 20, value: 50 });
  expect(root.querySelector('[role=progressbar]')?.getAttribute('aria-valuemin'))
    .toBe('20');
  expect(root.querySelector('[role=progressbar]')?.getAttribute('aria-valuemax'))
    .toBe('80');
  expect(root.querySelector<HTMLElement>('.fill')?.style.getPropertyValue(
    '--war-progress-bar-fill-size',
  )).toBe('50%');
  bar.min = 4;
  bar.max = 4;
  bar.value = Number.NaN;
  await bar.updateComplete;
  expect(root.querySelector('[role=progressbar]')?.getAttribute('aria-valuemax'))
    .toBe('5');
});

test('PROG-A01-F02 marks the bar indeterminate and omits its current value', async () => {
  const { root } = await mount({ indeterminate: true, value: 25 });
  const progress = root.querySelector('[role=progressbar]');
  expect(progress?.hasAttribute('data-indeterminate')).toBe(true);
  expect(progress?.hasAttribute('aria-valuenow')).toBe(false);
  expect(root.querySelector('.fill')).not.toBeNull();
  expect(root.querySelector('.status-row')?.textContent).toContain(
    'Progress amount unknown',
  );
  expect(root.querySelector('.status-row')?.textContent).not.toContain('0%');
});

test('PROG-A01-F02 switches to a determinate value as soon as one is supplied', async () => {
  const { bar, root } = await mount({ indeterminate: true });
  bar.value = 25;
  await bar.updateComplete;
  await bar.updateComplete;
  expect(root.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow'))
    .toBe('25');
  expect(root.querySelector('[role=progressbar]')?.hasAttribute('data-indeterminate'))
    .toBe(false);
});

test('PROG-A01-F02 animates indeterminate mode and has a static reduced-motion rule', async () => {
  const { root } = await mount({ indeterminate: true });
  expect(root.textContent).toBeTruthy();
  expect(root.querySelector('style')?.textContent).toContain(
    'prefers-reduced-motion',
  );
  expect(root.querySelector('style')?.textContent).toContain(
    'war-progress-bar-indeterminate',
  );
});

test('PROG-A01-F03 maps custom real ranges to the track', async () => {
  const { root } = await mount({ min: 20, max: 80, value: 50 });
  expect(root.querySelector<HTMLElement>('.fill')?.style.getPropertyValue(
    '--war-progress-bar-fill-size',
  )).toBe('50%');
});

test('PROG-A01-F03 formats real values in visible and accessible text', async () => {
  const { bar, root } = await mount({
    min: 20,
    max: 80,
    value: 50,
    valueFormat: (value) => `${value} MB`,
  });
  expect(root.querySelector('[role=progressbar]')?.getAttribute('aria-valuetext'))
    .toContain('50 MB');
  expect(root.querySelector('[role=progressbar]')?.getAttribute('aria-valuetext'))
    .toContain('80 MB');
  expect(root.querySelector('.range-value')?.textContent).toContain('50 MB');
  bar.value = 51.25;
  await bar.updateComplete;
  expect(root.querySelector('[role=progressbar]')?.getAttribute('aria-valuetext'))
    .toContain('51.25 MB');
});

test('PROG-A01-F03 handles reversed, large and decimal ranges', async () => {
  const { bar, root } = await mount({
    min: 1_000_000_000,
    max: 0,
    value: 250_000_000,
  });
  expect(root.querySelector<HTMLElement>('.fill')?.style.getPropertyValue(
    '--war-progress-bar-fill-size',
  )).toBe('25%');
  bar.min = 0.1;
  bar.max = 0.3;
  bar.value = 0.2;
  await bar.updateComplete;
  expect(root.querySelector<HTMLElement>('.fill')?.style.getPropertyValue(
    '--war-progress-bar-fill-size',
  )).toBe('50%');
  bar.min = -1e308;
  bar.max = 1e308;
  bar.value = 0;
  await bar.updateComplete;
  expect(root.querySelector<HTMLElement>('.fill')?.style.getPropertyValue(
    '--war-progress-bar-fill-size',
  )).toBe('50%');
});

test('PROG-A01-F04 rounds tiny positive progress up instead of displaying zero', async () => {
  const { root } = await mount({ value: 0.1, max: 100, percentPrecision: 0 });
  expect(root.querySelector('.status-row')?.textContent).toContain('1%');
});

test('PROG-A01-F04 does not display 100 before completion', async () => {
  const { bar, root } = await mount({
    value: 99.99,
    percentPrecision: 0,
    roundMode: 'ceil',
  });
  expect(root.querySelector('.status-row')?.textContent).toContain('99%');
  bar.value = 100;
  await bar.updateComplete;
  expect(root.querySelector('.status-row')?.textContent).toContain('100%');
});

test('PROG-A01-F04 applies configurable precision and rounding modes', async () => {
  const { bar, root } = await mount({
    value: 31.26,
    percentPrecision: 1,
    roundMode: 'floor',
  });
  expect(root.querySelector('.status-row')?.textContent).toContain('31.2%');
  bar.roundMode = 'ceil';
  await bar.updateComplete;
  expect(root.querySelector('.status-row')?.textContent).toContain('31.3%');
});

test('PROG-A01-F05 renders one track segment for every step', async () => {
  const { root } = await mount({
    steps: 4,
    currentStep: 2,
  });
  expect(root.querySelectorAll('.step')).toHaveLength(4);
  expect(root.querySelectorAll('.step[data-active]')).toHaveLength(2);
});

test('PROG-A01-F05 applies unequal step widths', async () => {
  const { root } = await mount({
    steps: [
      { label: 'Short', width: 1 },
      { label: 'Long', width: 3 },
    ],
    currentStep: 1,
  });
  const segments = root.querySelectorAll<HTMLElement>('.step');
  expect(segments[0]?.style.getPropertyValue('--war-progress-bar-step-size'))
    .toBe('25%');
  expect(segments[1]?.style.getPropertyValue('--war-progress-bar-step-size'))
    .toBe('75%');
});

test('PROG-A01-F05 shows labels and exposes the current step and total', async () => {
  const { root } = await mount({
    steps: [{ label: 'Setup' }, { label: 'Review' }, { label: 'Done' }],
    currentStep: 2,
  });
  expect(root.querySelector('.step-labels')?.textContent).toContain('Setup');
  expect(root.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow'))
    .toBe('2');
  expect(root.querySelector('[role=progressbar]')?.getAttribute('aria-valuetext'))
    .toContain('2 of 3');
});

test('PROG-A01-F06 detects completion and changes to the success style', async () => {
  const { bar, root } = await mount({ value: 100 });
  expect(root.querySelector('.track')?.getAttribute('data-status')).toBe('complete');
  expect(root.querySelector('[part=status]')?.textContent).toContain('Complete');
  expect(bar.shadowRoot?.querySelector('style')?.textContent).toContain(
    'war-progress-bar-complete-color',
  );
});

test('PROG-A01-F06 emits completion exactly once until reset', async () => {
  const bar = new WarProgressBar();
  const completed = vi.fn();
  bar.addEventListener('war-complete', completed);
  document.body.append(bar);
  await bar.updateComplete;
  bar.value = 100;
  await bar.updateComplete;
  bar.value = 120;
  await bar.updateComplete;
  expect(completed).toHaveBeenCalledTimes(1);
  await bar.reset();
  bar.value = 100;
  await bar.updateComplete;
  expect(completed).toHaveBeenCalledTimes(2);
});

test('PROG-A01-F06 supports completion messages and optional automatic reset', async () => {
  vi.useFakeTimers();
  const { bar, root } = await mount({
    value: 100,
    completionMessage: 'Upload finished',
    autoReset: true,
    transition: false,
  });
  expect(root.querySelector('[part=status]')?.textContent).toContain(
    'Upload finished',
  );
  await vi.advanceTimersByTimeAsync(1000);
  await bar.updateComplete;
  expect(bar.value).toBe(0);
  expect(bar.status).toBe('active');
});

test('PROG-A01-F07 shows the error style and keeps the last value', async () => {
  const { bar, root } = await mount({
    value: 42,
    status: 'error',
    errorMessage: 'Upload failed',
  });
  expect(root.querySelector('.track')?.getAttribute('data-status')).toBe('error');
  expect(root.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow'))
    .toBe('42');
  expect(root.querySelector('[part=status]')?.textContent).toContain(
    'Upload failed',
  );
  expect(root.querySelector('[part=status] .icon')?.textContent).toBe('!');
});

test('PROG-A01-F07 retries with a native keyboard-focusable control', async () => {
  const retry = vi.fn();
  const { bar, root } = await mount({
    value: 42,
    status: 'error',
    retry,
  });
  const button = root.querySelector<HTMLButtonElement>('button');
  expect(button?.type).toBe('button');
  expect(button?.tabIndex).toBe(0);
  button?.focus();
  expect(root.activeElement).toBe(button);
  button?.click();
  await Promise.resolve();
  expect(retry).toHaveBeenCalledOnce();
  expect(bar.value).toBe(42);
});

test('PROG-A01-F07 announces retry errors and retains the progress value', async () => {
  const retry = vi.fn(() => Promise.reject(new Error('retry failed')));
  const { bar, root } = await mount({ value: 31, status: 'error', retry });
  const error = vi.fn();
  bar.addEventListener('war-error', error);
  root.querySelector('button')?.click();
  await Promise.resolve();
  await Promise.resolve();
  await bar.updateComplete;
  expect(error).toHaveBeenCalledOnce();
  expect(bar.value).toBe(31);
  expect(root.querySelector('[part=announcement]')?.textContent).toContain(
    'Retry failed',
  );
});

test('PROG-A01-F08 exposes distinct paused and cancelled states', async () => {
  const { bar, root } = await mount({ value: 35, status: 'paused' });
  expect(root.querySelector('.track')?.getAttribute('data-status')).toBe('paused');
  expect(root.querySelector('[part=status]')?.textContent).toContain('paused');
  bar.status = 'cancelled';
  await bar.updateComplete;
  expect(root.querySelector('.track')?.getAttribute('data-status')).toBe(
    'cancelled',
  );
  expect(root.querySelector('[part=status] .icon')?.textContent).toBe('×');
});

test('PROG-A01-F08 pause and resume controls preserve the value', async () => {
  const { bar, root } = await mount({ value: 35 });
  root.querySelector('button')?.click();
  await bar.updateComplete;
  expect(bar.status).toBe('paused');
  expect(bar.value).toBe(35);
  expect(root.querySelector('button')?.textContent).toContain('Resume');
  root.querySelector('button')?.click();
  await bar.updateComplete;
  expect(bar.status).toBe('active');
  expect(bar.value).toBe(35);
});

test('PROG-A01-F08 supports cancel and restart without losing the value before restart', async () => {
  const { bar, root } = await mount({ value: 48 });
  await bar.cancel();
  expect(bar.value).toBe(48);
  expect(bar.status).toBe('cancelled');
  root.querySelector('button')?.click();
  await bar.updateComplete;
  expect(bar.value).toBe(0);
  expect(bar.status).toBe('active');
});

test('PROG-A01-F09 transitions determinate fill and exposes the mode change', async () => {
  const { bar, root } = await mount({ value: 20, transition: true, smoothing: 120 });
  expect(root.querySelector<HTMLElement>('.fill')?.style.getPropertyValue(
    '--war-progress-bar-transition-duration',
  )).toBe('120ms');
  bar.indeterminate = true;
  await bar.updateComplete;
  expect(root.querySelector('[role=progressbar]')?.hasAttribute('data-indeterminate'))
    .toBe(true);
  expect(root.querySelector('[role=progressbar]')?.hasAttribute('aria-valuenow'))
    .toBe(false);
});

test('PROG-A01-F09 skips CSS transition and animation when reduced motion is requested', async () => {
  const { root } = await mount({ indeterminate: true });
  const css = root.querySelector('style')?.textContent ?? '';
  expect(css).toContain('prefers-reduced-motion');
  expect(css).toContain('animation: none');
});

test('PROG-A01-F09 keeps the transition short and configurable', async () => {
  const { bar, root } = await mount({ smoothing: 180 });
  expect(root.querySelector<HTMLElement>('.fill')?.style.getPropertyValue(
    '--war-progress-bar-transition-duration',
  )).toBe('180ms');
  bar.smoothing = 80;
  await bar.updateComplete;
  expect(root.querySelector<HTMLElement>('.fill')?.style.getPropertyValue(
    '--war-progress-bar-transition-duration',
  )).toBe('80ms');
});

test('PROG-A01-F10 ignores small value changes while smoothing is enabled', async () => {
  const { bar } = await mount({ value: 10, smoothing: 100, minChange: 2 });
  await bar.setValue(11);
  expect(bar.value).toBe(10);
  await bar.setValue(13);
  expect(bar.value).toBe(13);
});

test('PROG-A01-F10 throttles rapid programmatic updates to the latest value', async () => {
  vi.useFakeTimers();
  const { bar } = await mount({ value: 10, throttle: 100, transition: false, smoothing: 0 });
  await bar.setValue(20);
  const pending = bar.setValue(30);
  expect(bar.value).toBe(20);
  await vi.advanceTimersByTimeAsync(100);
  await pending;
  expect(bar.value).toBe(30);
});

test('PROG-A01-F10 coalesces polite announcements instead of announcing every update', async () => {
  vi.useFakeTimers();
  const { bar, root } = await mount({ transition: false, smoothing: 0 });
  const announcements = vi.fn();
  bar.addEventListener('war-announce', announcements);
  bar.value = 10;
  await bar.updateComplete;
  bar.value = 20;
  await bar.updateComplete;
  expect(announcements).not.toHaveBeenCalled();
  await vi.advanceTimersByTimeAsync(400);
  await bar.updateComplete;
  expect(announcements).toHaveBeenCalledOnce();
  expect(root.querySelector('[part=announcement]')?.textContent).toContain('20');
});

test('PROG-A01-F11 refuses backward values in monotonic mode', async () => {
  const { bar } = await mount({
    value: 70,
    monotonic: true,
    transition: false,
  });
  const warning = vi.fn();
  bar.addEventListener('war-warning', warning);
  await bar.setValue(30);
  expect(bar.value).toBe(70);
  expect(warning).toHaveBeenCalledOnce();
});

test('PROG-A01-F11 animates reversible values when monotonic mode is disabled', async () => {
  const { bar, root } = await mount({
    value: 70,
    monotonic: false,
    transition: true,
    smoothing: 75,
  });
  const pending = bar.setValue(30);
  expect(bar.value).toBe(30);
  await pending;
  expect(root.querySelector<HTMLElement>('.fill')?.style.getPropertyValue(
    '--war-progress-bar-fill-size',
  )).toBe('30%');
});

test('PROG-A01-F11 warns on a refused reversal but allows explicit reset', async () => {
  const { bar } = await mount({
    value: 70,
    monotonic: true,
    transition: false,
  });
  const warning = vi.fn();
  bar.addEventListener('war-warning', warning);
  await bar.setValue(10);
  expect(warning.mock.calls[0]?.[0].detail.message).toContain('backward');
  await bar.reset();
  expect(bar.value).toBe(0);
});

test('PROG-A01-F12 exposes typed set, increment, complete, fail and reset methods', async () => {
  const bar = new WarProgressBar();
  bar.transition = false;
  bar.smoothing = 0;
  await bar.setValue(20);
  await bar.increment(5);
  expect(bar.value).toBe(25);
  await bar.fail();
  expect(bar.status).toBe('error');
  await bar.complete();
  expect(bar.value).toBe(100);
  expect(bar.status).toBe('complete');
  await bar.reset();
  expect(bar.value).toBe(0);
  expect(bar.status).toBe('active');
});

test('PROG-A01-F12 emits typed value and completion events from programmatic calls', async () => {
  const bar = new WarProgressBar();
  bar.transition = false;
  bar.smoothing = 0;
  const changed = vi.fn();
  const complete = vi.fn();
  bar.addEventListener('war-value-change', changed);
  bar.addEventListener('war-complete', complete);
  document.body.append(bar);
  await bar.updateComplete;
  await bar.setValue(40);
  await bar.complete();
  expect(changed).toHaveBeenCalled();
  expect(complete).toHaveBeenCalledOnce();
  expect(complete.mock.calls[0]?.[0].detail).toEqual({
    value: 100,
    min: 0,
    max: 100,
  });
});

test('PROG-A01-F12 methods are safe before mount and reject invalid numeric input', async () => {
  const bar = new WarProgressBar();
  bar.transition = false;
  bar.smoothing = 0;
  await bar.setValue(15);
  expect(bar.value).toBe(15);
  document.body.append(bar);
  await bar.updateComplete;
  await expect(bar.setValue(Number.NaN)).rejects.toThrow(
    'Progress value must be a finite number',
  );
});

test('PROG-A01 accessibility exposes a named progressbar and its real range', async () => {
  const { root } = await mount({
    label: 'File upload',
    min: 20,
    max: 80,
    value: 50,
  });
  const progress = root.querySelector('[role=progressbar]');
  expect(progress?.getAttribute('aria-label')).toBe('File upload');
  expect(progress?.getAttribute('aria-valuemin')).toBe('20');
  expect(progress?.getAttribute('aria-valuemax')).toBe('80');
  expect(progress?.getAttribute('aria-valuenow')).toBe('50');
  expect(progress?.getAttribute('aria-valuetext')).toContain('50');
});

test('PROG-A01 accessibility announces state and value changes politely', async () => {
  vi.useFakeTimers();
  const { bar, root } = await mount({ transition: false, smoothing: 0 });
  const live = root.querySelector('[part=announcement]');
  expect(live?.getAttribute('role')).toBe('status');
  expect(live?.getAttribute('aria-live')).toBe('polite');
  await bar.pause();
  expect(live?.textContent).toContain('paused');
  bar.value = 30;
  await bar.updateComplete;
  await vi.advanceTimersByTimeAsync(400);
  await bar.updateComplete;
  expect(live?.textContent).toContain('30');
});

test('PROG-A01 accessibility keeps status actions keyboard reachable', async () => {
  const { root } = await mount({ status: 'paused' });
  const button = root.querySelector<HTMLButtonElement>('button');
  expect(button?.type).toBe('button');
  expect(button?.tabIndex).toBe(0);
  button?.focus();
  expect(root.activeElement).toBe(button);
  expect(button?.getAttribute('aria-label')).toBe('Resume');
});

test('PROG-A01 tokens use only WarUI custom properties', () => {
  expect(Object.values(warProgressBarTokens).every((token) =>
    token.startsWith('--war-'),
  )).toBe(true);
});
