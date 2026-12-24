import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type ControllerHost } from './focus-utils.js';
import { LiveRegionController, type LiveRegionOptions } from './live-region.js';

const controllers: LiveRegionController[] = [];

function make(options?: LiveRegionOptions): LiveRegionController {
  const host = document.createElement('div') as unknown as ControllerHost;
  Object.assign(host, {
    addController: () => undefined,
    removeController: () => undefined,
    requestUpdate: () => undefined,
    updateComplete: Promise.resolve(true),
  });
  document.body.append(host);
  const controller = new LiveRegionController(host, options);
  controllers.push(controller);
  return controller;
}

function region(level: string): HTMLElement | null {
  return document.querySelector(`[data-war-live-region="${level}"]`);
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  for (const controller of controllers.splice(0)) controller.hostDisconnected();
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('LiveRegionController', () => {
  it('creates a visually hidden polite status region by default', () => {
    make();
    const element = region('polite');
    expect(element?.getAttribute('aria-live')).toBe('polite');
    expect(element?.getAttribute('role')).toBe('status');
    expect(element?.getAttribute('aria-atomic')).toBe('true');
    expect(element?.parentElement).toBe(document.body);
  });

  it('groups messages inside the debounce window and announces the last', () => {
    const live = make({ debounce: 100 });
    live.announce('one');
    live.announce('two');
    live.announce('three');
    vi.advanceTimersByTime(99);
    expect(region('polite')?.textContent).toBe('');
    vi.advanceTimersByTime(1);
    expect(region('polite')?.textContent).toBe('three');
  });

  it('re-announces identical text by clearing the region first', () => {
    const live = make({ debounce: 10 });
    live.announce('Saved');
    vi.advanceTimersByTime(10);
    expect(region('polite')?.textContent).toBe('Saved');
    live.announce('Saved');
    vi.advanceTimersByTime(10);
    expect(region('polite')?.textContent).toBe('');
    vi.advanceTimersByTime(1);
    expect(region('polite')?.textContent).toBe('Saved');
  });

  it('keeps polite and assertive regions separate', () => {
    const polite = make({ debounce: 0 });
    const assertive = make({ politeness: 'assertive', debounce: 0 });
    polite.announce('quiet');
    assertive.announce('urgent');
    vi.advanceTimersByTime(1);
    expect(region('polite')?.textContent).toBe('quiet');
    expect(region('assertive')?.textContent).toBe('urgent');
    expect(region('assertive')?.getAttribute('role')).toBe('alert');
  });

  it('clear() drops pending messages and empties the region', () => {
    const live = make({ debounce: 10 });
    live.announce('shown');
    vi.advanceTimersByTime(10);
    live.announce('dropped');
    live.clear();
    vi.advanceTimersByTime(50);
    expect(region('polite')?.textContent).toBe('');
  });

  it('shares one region per level and removes it with the last host', () => {
    const a = make();
    const b = make();
    expect(document.querySelectorAll('[data-war-live-region]')).toHaveLength(1);
    a.hostDisconnected();
    expect(region('polite')).not.toBeNull();
    b.hostDisconnected();
    expect(region('polite')).toBeNull();
  });

  it('ignores announcements after disconnecting and cancels pending ones', () => {
    const live = make({ debounce: 10 });
    live.announce('late');
    live.hostDisconnected();
    live.announce('ignored');
    vi.advanceTimersByTime(50);
    expect(region('polite')).toBeNull();
  });

  it.each([
    ['emptied', () => document.body.replaceChildren()],
    [
      'replaced',
      () => document.body.replaceWith(document.createElement('body')),
    ],
  ])('announces in the page after its body is %s', (_name, change) => {
    const live = make({ debounce: 10 });
    change();
    live.announce('Saved');
    vi.advanceTimersByTime(10);
    expect(region('polite')?.textContent).toBe('Saved');
    expect(region('polite')?.parentElement).toBe(document.body);
  });
});
