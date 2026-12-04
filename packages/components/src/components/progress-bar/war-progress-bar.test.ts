import { CSSResult } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarProgressBar } from './war-progress-bar.js';

async function mount(properties: Partial<WarProgressBar> = {}) {
  const bar = Object.assign(
    new WarProgressBar(),
    { transition: false },
    properties,
  );
  document.body.append(bar);
  await bar.updateComplete;
  return bar;
}

function track(bar: WarProgressBar): HTMLElement {
  return bar.shadowRoot!.querySelector<HTMLElement>('[role=progressbar]')!;
}

function animationStyles(): string {
  const sheet = WarProgressBar.styles[1];
  return sheet instanceof CSSResult ? sheet.cssText : '';
}

function message(bar: WarProgressBar): HTMLElement | null {
  return bar.shadowRoot!.querySelector<HTMLElement>('[part=message]');
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('WarProgressBar', () => {
  it('PROG-A01-F01 fills the track and reports clamped, negative and invalid values', async () => {
    const bar = await mount({ value: 70, label: 'Upload' });
    const invalid =
      vi.fn<(event: HTMLElementEventMap['war-progress-invalid']) => void>();
    bar.addEventListener('war-progress-invalid', invalid);
    expect(track(bar).getAttribute('aria-label')).toBe('Upload');
    expect(track(bar).getAttribute('aria-valuemin')).toBe('0');
    expect(track(bar).getAttribute('aria-valuemax')).toBe('100');
    expect(
      track(bar)
        .querySelector<HTMLElement>('[part=fill]')
        ?.style.getPropertyValue('--progress'),
    ).toBe('0.7');
    await bar.setValue(-5);
    expect(track(bar).getAttribute('aria-valuenow')).toBe('0');
    expect(invalid.mock.calls[0]![0].detail).toMatchObject({
      input: -5,
      value: 0,
      reason: 'range',
    });
    await bar.setValue(125);
    expect(track(bar).getAttribute('aria-valuenow')).toBe('100');
    expect(invalid.mock.calls[1]![0].detail.value).toBe(100);
    await bar.setValue(Number.NaN);
    expect(track(bar).hasAttribute('aria-valuenow')).toBe(false);
    expect(invalid.mock.calls[2]![0].detail.reason).toBe('invalid');
  });

  it('PROG-A01-F02 announces unknown progress without a value and accepts zero', async () => {
    const bar = await mount({ indeterminate: true });
    expect(track(bar).dataset.mode).toBe('unknown');
    expect(track(bar).hasAttribute('aria-valuenow')).toBe(false);
    expect(track(bar).querySelector('[part=activity]')).not.toBeNull();
    const styles = animationStyles();
    expect(styles).toMatch(/animation: war-progress-activity/);
    expect(styles).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*animation: none/,
    );
    bar.value = 0;
    await bar.updateComplete;
    expect(track(bar).dataset.mode).toBe('known');
    expect(track(bar).getAttribute('aria-valuenow')).toBe('0');
    bar.hidden = true;
    void bar.setValue(undefined);
    await bar.setValue(36);
    expect(track(bar).getAttribute('aria-valuenow')).toBe('36');
  });

  it('PROG-A01-F03 maps reversed, decimal, huge and equal bounds and reads real units', async () => {
    const bar = await mount({
      min: 12.5,
      max: -2.5,
      value: 5,
      valueFormat: (value, min, max) => `${value} MB of ${min}–${max} MB`,
    });
    expect(bar.percent).toBe(50);
    expect(track(bar).getAttribute('aria-valuenow')).toBe('5');
    expect(track(bar).getAttribute('aria-valuetext')).toBe(
      '5 MB of -2.5–12.5 MB',
    );
    bar.min = -Number.MAX_VALUE;
    bar.max = Number.MAX_VALUE;
    await bar.setValue(0);
    expect(bar.percent).toBe(50);
    bar.min = 7;
    bar.max = 7;
    await bar.setValue(7.5);
    expect(track(bar).getAttribute('aria-valuemax')).toBe('8');
    expect(bar.percent).toBe(50);
  });

  it('PROG-A01-F04 keeps rounded progress above zero and below 100 until endpoints', async () => {
    const bar = await mount({ value: 99.9, roundMode: 'ceil' });
    expect(track(bar).getAttribute('aria-valuetext')).toBe('99%');
    bar.percentPrecision = 2;
    await bar.setValue(99.999);
    expect(bar.percent).toBe(99.99);
    bar.roundMode = 'floor';
    await bar.setValue(0.0001);
    expect(bar.percent).toBe(0.01);
    await bar.setValue(100);
    expect(bar.percent).toBe(100);
    await bar.setValue(0);
    expect(bar.percent).toBe(0);
  });

  it('PROG-A01-F05 displays weighted and labelled steps, allows skipping and handles unknown totals', async () => {
    const bar = await mount({
      steps: [
        { label: 'Details' },
        { label: 'Verification', weight: 3 },
        { label: 'Finish' },
      ],
      currentStep: 2,
    });
    const segments = track(bar).querySelectorAll<HTMLElement>('.segment');
    expect(segments).toHaveLength(3);
    expect(segments[1]!.style.getPropertyValue('--step-weight')).toBe('3');
    expect(
      bar.shadowRoot!.querySelector('[part=labels]')?.textContent,
    ).toContain('Verification');
    expect(track(bar).getAttribute('aria-valuetext')).toBe(
      'Step 2 of 3: Verification',
    );
    bar.currentStep = 99;
    await bar.updateComplete;
    expect(bar.currentValue).toBe(3);
    bar.steps = 1;
    await bar.updateComplete;
    expect(bar.currentValue).toBe(1);
    bar.steps = 0;
    await bar.updateComplete;
    expect(track(bar).hasAttribute('aria-valuenow')).toBe(false);
  });

  it('PROG-A01-F06 signals completion once, changes style and permits reset', async () => {
    const bar = await mount({ value: 35, successMessage: 'Upload complete' });
    const completion = vi.fn();
    bar.addEventListener('war-progress-complete', completion);
    await bar.setValue(150);
    expect(bar.complete).toBe(true);
    expect(track(bar).dataset.status).toBe('success');
    expect(message(bar)?.textContent).toContain('Upload complete');
    expect(
      bar.shadowRoot!.querySelector('[role=status]')?.textContent,
    ).toContain('Upload complete');
    await bar.finish();
    expect(completion).toHaveBeenCalledTimes(1);
    await bar.reset();
    expect(bar.complete).toBe(false);
    await bar.finish();
    expect(completion).toHaveBeenCalledTimes(2);
    bar.autoReset = true;
    await bar.reset();
    await bar.finish();
    await bar.updateComplete;
    await vi.waitFor(() => expect(bar.currentValue).toBe(0));
    expect(completion).toHaveBeenCalledTimes(3);
  });

  it('PROG-A01-F06/F12 commits values from synchronous event handlers in their own update', async () => {
    const bar = await mount({ value: 50 });
    bar.addEventListener(
      'war-progress-complete',
      () => {
        void bar.reset();
      },
      { once: true },
    );
    await bar.finish();
    await bar.updateComplete;
    expect(track(bar).getAttribute('aria-valuenow')).toBe('0');
    expect(bar.complete).toBe(false);

    bar.addEventListener(
      'war-progress-change',
      () => {
        void bar.setValue(80);
      },
      { once: true },
    );
    await bar.setValue(70);
    await bar.updateComplete;
    expect(track(bar).getAttribute('aria-valuenow')).toBe('80');
  });

  it('PROG-A01-F07 pairs error styling with a message and a working retry without losing the value', async () => {
    const bar = await mount({ value: 42 });
    const retry = vi.fn();
    bar.addEventListener('war-progress-retry', retry);
    await bar.fail('Upload interrupted');
    expect(track(bar).dataset.status).toBe('error');
    expect(track(bar).getAttribute('aria-valuenow')).toBe('42');
    expect(message(bar)?.querySelector('[aria-hidden=true]')?.textContent).toBe(
      '!',
    );
    expect(message(bar)?.textContent).toContain('Upload interrupted');
    expect(
      bar.shadowRoot!.querySelector('[role=status]')?.textContent,
    ).toContain('Upload interrupted');
    message(bar)?.querySelector('button')?.click();
    await bar.updateComplete;
    expect(retry).toHaveBeenCalledTimes(1);
    expect(track(bar).dataset.status).toBe('active');
    expect(bar.currentValue).toBe(42);
    await bar.setValue(undefined);
    await bar.fail();
    expect(bar.currentValue).toBe(42);
  });

  it('PROG-A01-F08 pauses or cancels and resumes or restarts while keeping the value', async () => {
    const bar = await mount({ value: 61 });
    await bar.pause();
    expect(track(bar).dataset.status).toBe('paused');
    expect(message(bar)?.querySelector('button')?.textContent?.trim()).toBe(
      'Resume',
    );
    message(bar)?.querySelector('button')?.click();
    await bar.updateComplete;
    expect(bar.status).toBe('active');
    await bar.cancel();
    expect(track(bar).dataset.status).toBe('cancelled');
    expect(
      bar.shadowRoot!.querySelector('[role=status]')?.textContent,
    ).toContain('Cancelled');
    message(bar)?.querySelector('button')?.click();
    await bar.updateComplete;
    expect(bar.currentValue).toBe(61);
    await bar.finish();
    await bar.pause();
    await bar.resume();
    expect(bar.complete).toBe(true);
  });

  it('PROG-A01-F09 crossfades with stable visual parts and honors instant and reduced motion', async () => {
    const bar = await mount({ indeterminate: true, transition: true });
    const fill = track(bar).querySelector('[part=fill]');
    const activity = track(bar).querySelector('[part=activity]');
    await bar.setValue(0);
    expect(track(bar).querySelector('[part=fill]')).toBe(fill);
    expect(track(bar).querySelector('[part=activity]')).toBe(activity);
    expect(track(bar).dataset.mode).toBe('known');
    expect(
      bar.shadowRoot!.querySelector('[role=status]')?.textContent,
    ).toContain('0%');
    await bar.setValue(undefined);
    expect(track(bar).dataset.mode).toBe('unknown');
    expect(
      bar.shadowRoot!.querySelector('[role=status]')?.textContent,
    ).toContain('unknown');
    bar.transition = false;
    await bar.updateComplete;
    expect(track(bar).classList.contains('instant')).toBe(true);
    expect(animationStyles()).toMatch(
      /transition:\s*transform[\s\S]*@media \(prefers-reduced-motion: reduce\)[\s\S]*--bar-duration: 0ms/,
    );
  });

  it('PROG-A01-F10 suppresses small changes, coalesces bursts and does not announce each update', async () => {
    vi.useFakeTimers();
    const bar = await mount({ value: 5, smoothing: 3, throttle: 100 });
    const listener = vi.fn();
    bar.addEventListener('war-progress-change', listener);
    const initial = bar.shadowRoot!.querySelector('[role=status]')?.textContent;
    bar.value = 7;
    await bar.updateComplete;
    expect(bar.currentValue).toBe(5);
    bar.value = 35;
    await bar.updateComplete;
    bar.value = 45;
    await bar.updateComplete;
    expect(bar.currentValue).toBe(5);
    await vi.advanceTimersByTimeAsync(110);
    expect(bar.currentValue).toBe(45);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(bar.shadowRoot!.querySelector('[role=status]')?.textContent).toBe(
      initial,
    );
    bar.value = 80;
    await bar.updateComplete;
    await bar.setValue(50);
    await vi.advanceTimersByTimeAsync(110);
    expect(bar.currentValue).toBe(50);
  });

  it('PROG-A01-F11 refuses backward values explicitly and announces an allowed reversal', async () => {
    const bar = await mount({ value: 68, monotonic: true });
    const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const rejected =
      vi.fn<(event: HTMLElementEventMap['war-progress-invalid']) => void>();
    bar.addEventListener('war-progress-invalid', rejected);
    await bar.setValue(20);
    expect(bar.currentValue).toBe(68);
    expect(rejected.mock.calls[0]![0].detail.reason).toBe('backward');
    expect(warning).toHaveBeenCalledWith(
      expect.stringContaining('backward progress'),
    );
    bar.monotonic = false;
    await bar.setValue(20);
    expect(bar.currentValue).toBe(20);
    expect(bar.shadowRoot!.querySelector('[role=status]')?.textContent).toBe(
      '20%',
    );
    bar.monotonic = true;
    await bar.reset();
    expect(bar.currentValue).toBe(0);
  });

  it('PROG-A01-F12 supports detached and rapid operations with typed events and transition completion', async () => {
    const bar = new WarProgressBar();
    await bar.setValue(20);
    await bar.increment(5);
    expect(bar.value).toBe(25);
    const changed =
      vi.fn<(event: HTMLElementEventMap['war-progress-change']) => void>();
    bar.addEventListener('war-progress-change', changed);
    document.body.append(bar);
    await bar.updateComplete;
    let finishAnimation!: () => void;
    const finished = new Promise<void>((resolve) => {
      finishAnimation = resolve;
    });
    const fill = track(bar).querySelector('[part=fill]')!;
    Object.defineProperty(fill, 'getAnimations', {
      value: () => [
        { effect: { getComputedTiming: () => ({ endTime: 180 }) }, finished },
      ],
    });
    const settled = vi.fn();
    const operation = bar.setValue(75).then(settled);
    await bar.updateComplete;
    expect(settled).not.toHaveBeenCalled();
    expect(changed.mock.calls.at(-1)?.[0].detail.value).toBe(75);
    finishAnimation();
    await operation;
    expect(settled).toHaveBeenCalledTimes(1);
    void bar.increment(5);
    await bar.increment(5);
    expect(bar.currentValue).toBe(85);
    await bar.increment(Number.NaN);
    expect(bar.currentValue).toBe(85);
    bar.remove();
    await bar.fail();
    await bar.reset();
    expect(bar.value).toBe(0);
  });
});
