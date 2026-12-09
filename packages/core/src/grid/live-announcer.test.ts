import { describe, expect, it } from 'vitest';
import { afterEach, vi } from 'vitest';
import { createLiveAnnouncer } from './live-announcer.js';

afterEach(() => vi.useRealTimers());

describe('live announcer', () => {
  it('creates a polite and an assertive region', () => {
    const host = document.createElement('div');
    const a = createLiveAnnouncer(host, { label: 'Orders' });
    expect(
      host.querySelector('[role=status][aria-live=polite]'),
    ).not.toBeNull();
    expect(
      host
        .querySelector('[role=alert][aria-live=assertive]')
        ?.getAttribute('aria-label'),
    ).toBe('Orders assertive announcements');
    a.dispose();
    expect(host.children.length).toBe(0);
  });
  it('announces, re-announces identical text and ignores blanks', () => {
    const host = document.createElement('div');
    const a = createLiveAnnouncer(host);
    const polite = host.querySelector('[role=status]')!;
    a.announce('3 rows');
    expect(polite.textContent).toBe('3 rows');
    a.announce('3 rows');
    expect(polite.textContent).toBe('3 rows\u00a0');
    a.announce('   ');
    expect(a.history).toEqual(['3 rows', '3 rows']);
    a.announce('Saved failed', 'assertive');
    expect(host.querySelector('[role=alert]')!.textContent).toBe(
      'Saved failed',
    );
  });
  it('clears the region after a delay', () => {
    vi.useFakeTimers();
    const host = document.createElement('div');
    const a = createLiveAnnouncer(host, { clearAfter: 1000 });
    a.announce('hello');
    vi.advanceTimersByTime(1000);
    expect(host.querySelector('[role=status]')!.textContent).toBe('');
  });
});
