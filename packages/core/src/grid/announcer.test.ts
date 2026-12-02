import { expect, it, vi } from 'vitest';
import { createGridAnnouncer } from './announcer.js';
import { GridConfigError } from './create-grid.js';

const make = (extra = {}) => {
  const container = document.createElement('div');
  document.body.append(container);
  return {
    container,
    a: createGridAnnouncer({ container, ...extra }),
  };
};

it('creates hidden but accessible live regions before any announcement', () => {
  const { container, a } = make();
  const polite = a.getRegion('polite');
  const assertive = a.getRegion('assertive');
  expect(container.contains(polite)).toBe(true);
  expect(polite.getAttribute('aria-live')).toBe('polite');
  expect(assertive.getAttribute('aria-live')).toBe('assertive');
  const root = polite.parentElement as HTMLElement;
  expect(root.style.cssText).not.toContain('display');
  expect(root.style.position).toBe('absolute');
  expect(polite.textContent).toBe('');
});

it('re-announces identical consecutive messages with a fresh node', () => {
  const { a } = make();
  a.announce('Same');
  const first = a.getRegion('polite').firstChild;
  a.announce('Same');
  const second = a.getRegion('polite').firstChild;
  expect(second).not.toBe(first);
  expect(a.getRegion('polite').textContent).toBe('Same');
  expect(a.getRegion('polite').childNodes).toHaveLength(1);
});

it('cancels, rewrites and logs through beforeAnnounce', () => {
  const listener = vi.fn();
  const { a } = make({
    beforeAnnounce: (e: { text: string }) =>
      e.text === 'no' ? false : e.text === 'up' ? 'UP' : undefined,
  });
  a.onAnnounce(listener);
  a.announce('no');
  expect(a.getRegion('polite').textContent).toBe('');
  a.announce('up');
  expect(a.getRegion('polite').textContent).toBe('UP');
  expect(a.getLog().map((e) => e.status)).toEqual(['cancelled', 'announced']);
  expect(listener).toHaveBeenCalledTimes(1);
});

it('lets the hook change politeness and uses assertive for errors', () => {
  const { a } = make({
    beforeAnnounce: (e: { text: string }) =>
      e.text === 'x' ? { politeness: 'assertive' } : undefined,
  });
  a.announce('x');
  expect(a.getRegion('assertive').textContent).toBe('x');
  a.announceKey('error.load');
  expect(a.getRegion('assertive').textContent).toBe('Failed to load rows');
});

it('interpolates catalogue keys, localizes and applies overrides', () => {
  const { container, a } = make();
  expect(a.format('sort.ascending', { column: 'Name' })).toBe(
    'Name, sorted ascending',
  );
  a.setLocale('de');
  expect(a.format('filter.result', { count: 2, total: 9 })).toBe(
    '2 von 9 Zeilen',
  );
  a.setLocale('ar');
  expect((container.firstChild as HTMLElement).dir).toBe('rtl');
  a.setLocale('fr');
  expect(a.format('selection.count', { count: 3 })).toBe('3 rows selected');
  a.setMessages({ 'selection.count': 'Chosen: {count}' });
  expect(a.format('selection.count', { count: 3 })).toBe('Chosen: 3');
  expect(a.format('custom.key')).toBe('custom.key');
  expect(() => a.setLocale('not a tag!')).toThrow(GridConfigError);
});

it('suppresses everything while disabled and handles long names', () => {
  const { a } = make({ announcerDisabled: true });
  a.announceKey('sort.ascending', { column: 'x'.repeat(5000) });
  expect(a.getRegion('polite').textContent).toBe('');
  expect(a.getLog()[0]?.status).toBe('disabled');
  a.setDisabled(false);
  a.announceKey('sort.ascending', { column: 'x'.repeat(5000) });
  expect(a.getRegion('polite').textContent).toHaveLength(5000 + 18);
});

it('debounces bursts and removes regions on dispose', () => {
  vi.useFakeTimers();
  const { container, a } = make({ debounceMs: 50 });
  a.announce('one');
  a.announce('two');
  expect(a.getRegion('polite').textContent).toBe('');
  vi.advanceTimersByTime(60);
  expect(a.getRegion('polite').textContent).toBe('two');
  a.dispose();
  expect(container.children).toHaveLength(0);
  vi.useRealTimers();
  expect(() =>
    createGridAnnouncer({ container, debounceMs: -1 }),
  ).toThrow(GridConfigError);
});
