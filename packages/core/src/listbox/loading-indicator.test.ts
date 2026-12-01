import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LoadingIndicator } from './loading-indicator.js';

describe('LoadingIndicator', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('never shows the spinner when loading ends before the delay', () => {
    const changes: boolean[] = [];
    const indicator = new LoadingIndicator({
      spinnerDelayMs: 200,
      spinnerMinDurationMs: 300,
      onChange: ({ spinnerVisible }) => changes.push(spinnerVisible),
    });
    indicator.setSourceLoading(true);
    vi.advanceTimersByTime(100);
    indicator.setSourceLoading(false);
    vi.advanceTimersByTime(1000);
    expect(indicator.spinnerVisible).toBe(false);
    expect(changes).not.toContain(true);
  });

  it('shows the spinner after the delay and announces it once', () => {
    const announced: string[] = [];
    const indicator = new LoadingIndicator({
      spinnerDelayMs: 100,
      onAnnounce: (text) => announced.push(text),
    });
    indicator.setSourceLoading(true);
    expect(indicator.spinnerVisible).toBe(false);
    vi.advanceTimersByTime(100);
    expect(indicator.spinnerVisible).toBe(true);
    expect(indicator.announcement).toBe('Loading results');
    expect(announced).toEqual(['Loading results']);
  });

  it('keeps the spinner for the minimum duration', () => {
    const indicator = new LoadingIndicator({
      spinnerDelayMs: 100,
      spinnerMinDurationMs: 300,
    });
    indicator.setSourceLoading(true);
    vi.advanceTimersByTime(100);
    expect(indicator.spinnerVisible).toBe(true);
    vi.advanceTimersByTime(50);
    indicator.setSourceLoading(false);
    vi.advanceTimersByTime(249);
    expect(indicator.spinnerVisible).toBe(true);
    vi.advanceTimersByTime(1);
    expect(indicator.spinnerVisible).toBe(false);
  });

  it('stays visible when loading restarts during the minimum duration', () => {
    const indicator = new LoadingIndicator({
      spinnerDelayMs: 0,
      spinnerMinDurationMs: 300,
    });
    indicator.setSourceLoading(true);
    expect(indicator.spinnerVisible).toBe(true);
    indicator.setSourceLoading(false);
    vi.advanceTimersByTime(100);
    indicator.setSourceLoading(true);
    vi.advanceTimersByTime(1000);
    expect(indicator.spinnerVisible).toBe(true);
    indicator.setSourceLoading(false);
    vi.advanceTimersByTime(300);
    expect(indicator.spinnerVisible).toBe(false);
  });

  it('toggles aria-busy immediately, before the spinner delay', () => {
    const indicator = new LoadingIndicator({ spinnerDelayMs: 500 });
    expect(indicator.ariaBusy).toBe('false');
    indicator.setSourceLoading(true);
    expect(indicator.ariaBusy).toBe('true');
    expect(indicator.spinnerVisible).toBe(false);
    indicator.setSourceLoading(false);
    expect(indicator.ariaBusy).toBe('false');
  });

  it('lets an explicit loading value override the source', () => {
    const indicator = new LoadingIndicator({
      spinnerDelayMs: 0,
      spinnerMinDurationMs: 0,
    });
    indicator.setLoading(true);
    expect(indicator.busy).toBe(true);
    expect(indicator.spinnerVisible).toBe(true);
    indicator.setSourceLoading(true);
    indicator.setLoading(false);
    expect(indicator.busy).toBe(false);
    expect(indicator.spinnerVisible).toBe(false);
    indicator.setLoading(undefined);
    expect(indicator.busy).toBe(true);
  });

  it('uses a static indicator under reduced motion', () => {
    let reduced = false;
    const indicator = new LoadingIndicator({ reducedMotion: () => reduced });
    expect(indicator.spinnerKind).toBe('animated');
    reduced = true;
    expect(indicator.spinnerKind).toBe('static');
  });

  it('follows a source and hides the spinner when it stops loading', () => {
    let listener = (): void => undefined;
    const source = {
      loading: false,
      subscribe(next: () => void) {
        listener = next;
        return () => undefined;
      },
    };
    const indicator = new LoadingIndicator({
      spinnerDelayMs: 0,
      spinnerMinDurationMs: 0,
    });
    indicator.connect(source);
    source.loading = true;
    listener();
    expect(indicator.spinnerVisible).toBe(true);
    source.loading = false; // for example after a request error
    listener();
    expect(indicator.spinnerVisible).toBe(false);
  });

  it('treats invalid timings as zero', () => {
    const indicator = new LoadingIndicator({
      spinnerDelayMs: Number.NaN,
      spinnerMinDurationMs: -5,
    });
    indicator.setSourceLoading(true);
    expect(indicator.spinnerVisible).toBe(true);
    indicator.setSourceLoading(false);
    expect(indicator.spinnerVisible).toBe(false);
  });
});