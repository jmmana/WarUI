import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SearchScheduler } from './search-scheduler.js';

describe('debounced search (COMM-A03-F06)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  function typeFast(scheduler: SearchScheduler, text: string): void {
    for (let i = 1; i <= text.length; i++) {
      scheduler.schedule(text.slice(0, i));
      vi.advanceTimersByTime(50);
    }
  }

  it('fires once, debounceMs after the last keystroke', () => {
    const onSearch = vi.fn();
    const scheduler = new SearchScheduler({ onSearch, debounceMs: 250 });
    typeFast(scheduler, 'settings');
    expect(onSearch).not.toHaveBeenCalled();
    vi.advanceTimersByTime(199);
    expect(onSearch).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('settings');
  });

  it('searches on every keystroke when debounceMs is 0', () => {
    const onSearch = vi.fn();
    const scheduler = new SearchScheduler({ onSearch, debounceMs: 0 });
    typeFast(scheduler, 'abc');
    expect(onSearch).toHaveBeenCalledTimes(3);
  });

  it('flushes the pending search immediately', () => {
    const onSearch = vi.fn();
    const scheduler = new SearchScheduler({ onSearch, debounceMs: 250 });
    scheduler.schedule('set');
    expect(scheduler.pending).toBe(true);
    expect(scheduler.flushSearch()).toBe(true);
    expect(onSearch).toHaveBeenCalledWith('set');
    vi.advanceTimersByTime(1000);
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(scheduler.flushSearch()).toBe(false);
  });

  it('cancels the pending search', () => {
    const onSearch = vi.fn();
    const scheduler = new SearchScheduler({ onSearch, debounceMs: 250 });
    scheduler.schedule('set');
    scheduler.cancel();
    vi.advanceTimersByTime(1000);
    expect(onSearch).not.toHaveBeenCalled();
    expect(scheduler.pending).toBe(false);
  });

  it('calls on the leading edge and only trails when more input followed', () => {
    const onSearch = vi.fn();
    const scheduler = new SearchScheduler({
      onSearch,
      debounceMs: 250,
      leading: true,
    });
    scheduler.schedule('s');
    expect(onSearch).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(250);
    expect(onSearch).toHaveBeenCalledTimes(1);
    scheduler.schedule('s');
    scheduler.schedule('se');
    expect(onSearch).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(250);
    expect(onSearch).toHaveBeenCalledTimes(3);
    expect(onSearch).toHaveBeenLastCalledWith('se');
  });

  it('runs an empty query immediately and drops the pending search', () => {
    const onSearch = vi.fn();
    const scheduler = new SearchScheduler({ onSearch, debounceMs: 250 });
    scheduler.schedule('abc');
    scheduler.schedule('');
    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('');
    vi.advanceTimersByTime(1000);
    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it('falls back to 0 with a warning for invalid values', () => {
    const warn = vi.fn();
    const onSearch = vi.fn();
    const scheduler = new SearchScheduler({
      onSearch,
      debounceMs: Number.NaN,
      warn,
    });
    expect(warn).toHaveBeenCalledTimes(1);
    scheduler.schedule('a');
    expect(onSearch).toHaveBeenCalledTimes(1);
    scheduler.update({ debounceMs: -5 });
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('reschedules a pending search when debounceMs changes', () => {
    const onSearch = vi.fn();
    const scheduler = new SearchScheduler({ onSearch, debounceMs: 500 });
    scheduler.schedule('a');
    vi.advanceTimersByTime(400);
    scheduler.update({ debounceMs: 100 });
    vi.advanceTimersByTime(99);
    expect(onSearch).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it('runs a pending search at once when debounceMs becomes 0', () => {
    const onSearch = vi.fn();
    const scheduler = new SearchScheduler({ onSearch, debounceMs: 500 });
    scheduler.schedule('a');
    scheduler.update({ debounceMs: 0 });
    expect(onSearch).toHaveBeenCalledWith('a');
  });
});