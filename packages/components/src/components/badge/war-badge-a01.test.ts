import { afterEach, expect, test, vi } from 'vitest';
import {
  WarBadge,
  formatCount,
  parseCount,
  truncate,
  type WarBadgeChangeDetail,
} from './war-badge.js';

async function add(
  attributes: Record<string, string> = {},
  props: Partial<Record<keyof WarBadge, unknown>> = {},
): Promise<WarBadge> {
  const badge = new WarBadge();
  for (const [name, value] of Object.entries(attributes))
    badge.setAttribute(name, value);
  Object.assign(badge, props);
  document.body.append(badge);
  await badge.updateComplete;
  return badge;
}

function part(badge: WarBadge, name: string): HTMLElement | null {
  return badge.shadowRoot?.querySelector(`[part="${name}"]`) ?? null;
}

function shown(badge: WarBadge): string | undefined {
  const text = part(badge, 'label')?.textContent?.trim();
  return text ? text : undefined;
}

async function settle(badge: WarBadge): Promise<void> {
  for (let i = 0; i < 4; i += 1) {
    await Promise.resolve();
    await badge.updateComplete;
  }
}

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

test('F01 shows a count, caps it at max and handles invalid input', async () => {
  const badge = await add({ count: '5' });
  expect(shown(badge)).toBe('5');
  expect(badge.getAttribute('role')).toBe('status');
  badge.setAttribute('count', '150');
  await badge.updateComplete;
  expect(shown(badge)).toBe('99+');
  expect(badge.getAttribute('aria-label')).toBe('150');
  expect(part(badge, 'base')?.getAttribute('title')).toBe('150');
  badge.max = 200;
  await badge.updateComplete;
  expect(shown(badge)).toBe('150');
  badge.max = Number.NaN;
  badge.count = 100;
  await badge.updateComplete;
  expect(shown(badge)).toBe('99+');
  badge.count = 'many';
  await badge.updateComplete;
  expect(shown(badge)).toBeUndefined();
});

test('F01 edge cases: zero, negative and huge numbers', async () => {
  expect(parseCount(-4)).toBe(0);
  expect(parseCount(Number.POSITIVE_INFINITY)).toBe(Number.MAX_SAFE_INTEGER);
  expect(parseCount(Number.NaN)).toBeUndefined();
  expect(parseCount(7.9)).toBe(7);
  const badge = await add({}, { count: 1e21 });
  expect(shown(badge)).toBe('99+');
  badge.count = -3;
  await badge.updateComplete;
  expect(shown(badge)).toBeUndefined();
});

test('F01 emits war-change with the displayed value', async () => {
  const badge = await add({ count: '1' });
  const details: WarBadgeChangeDetail[] = [];
  badge.addEventListener('war-change', (event) =>
    details.push((event as CustomEvent<WarBadgeChangeDetail>).detail),
  );
  badge.count = 150;
  await badge.updateComplete;
  expect(details).toEqual([
    {
      value: 150,
      previous: 1,
      reason: 'display',
      count: 150,
      display: '99+',
      full: '150',
    },
  ]);
});

test('F02 renders a dot without content and a pulse attribute', async () => {
  const badge = await add({ dot: '', 'hide-when-empty': '' });
  expect(part(badge, 'base')?.hasAttribute('data-dot')).toBe(true);
  expect(shown(badge)).toBeUndefined();
  expect(badge.hasAttribute('data-hidden')).toBe(false);
  expect(badge.getAttribute('aria-label')).toBe('New');
  badge.label = 'Unread';
  badge.pulse = true;
  await badge.updateComplete;
  expect(badge.getAttribute('aria-label')).toBe('Unread');
  expect(badge.hasAttribute('pulse')).toBe(true);
  badge.dot = false;
  await badge.updateComplete;
  expect(badge.hasAttribute('data-hidden')).toBe(true);
});

test('F03 shows text, truncates long text and ignores empty text', async () => {
  const badge = await add({ text: 'Beta' });
  expect(shown(badge)).toBe('Beta');
  badge.text = 'An extraordinarily long label';
  await badge.updateComplete;
  expect(shown(badge)).toBe('An extraord\u2026');
  expect(part(badge, 'base')?.getAttribute('title')).toBe(
    'An extraordinarily long label',
  );
  badge.text = '   ';
  await badge.updateComplete;
  expect(shown(badge)).toBeUndefined();
  badge.text = { bad: true } as unknown as string;
  await badge.updateComplete;
  expect(shown(badge)).toBeUndefined();
  badge.text = 'שלום';
  await badge.updateComplete;
  expect(shown(badge)).toBe('שלום');
});

test('F04 shows a built-in icon, a slotted icon and ignores unknown icons', async () => {
  const badge = await add({ icon: 'check' });
  expect(part(badge, 'icon')?.hasAttribute('hidden')).toBe(false);
  expect(part(badge, 'icon')?.textContent?.trim()).toBe('\u2713');
  expect(part(badge, 'icon')?.getAttribute('aria-hidden')).toBe('true');
  badge.icon = 'nope';
  await badge.updateComplete;
  expect(part(badge, 'icon')?.textContent?.trim()).toBe('nope');
  badge.icon = '';
  await badge.updateComplete;
  expect(part(badge, 'icon')?.hasAttribute('hidden')).toBe(true);
  expect(
    part(badge, 'icon')?.querySelector('slot[name="icon"]'),
  ).not.toBeNull();
});

test('F05 hides zero by default and shows it with show-zero', async () => {
  const badge = await add({ count: '0', 'hide-when-empty': '' });
  expect(badge.hasAttribute('data-hidden')).toBe(true);
  expect(badge.hasAttribute('aria-label')).toBe(false);
  badge.setAttribute('show-zero', '');
  await badge.updateComplete;
  expect(shown(badge)).toBe('0');
  expect(badge.hasAttribute('data-hidden')).toBe(false);
  badge.count = null;
  await badge.updateComplete;
  expect(badge.hasAttribute('data-hidden')).toBe(true);
  badge.count = undefined;
  await badge.updateComplete;
  expect(badge.hasAttribute('data-hidden')).toBe(true);
  badge.count = 0;
  await badge.updateComplete;
  expect(shown(badge)).toBe('0');
});

test('F06 formats by cap, compact and locale', async () => {
  expect(formatCount(1234, { format: 'compact' })).toBe('1.2k');
  expect(formatCount(1999, { format: 'compact' })).toBe('1.9k');
  expect(formatCount(12_000, { format: 'compact' })).toBe('12k');
  expect(formatCount(2_500_000, { format: 'compact' })).toBe('2.5M');
  expect(formatCount(999, { format: 'compact' })).toBe('999');
  expect(formatCount(1234567, { format: 'locale', locale: 'en' })).toBe(
    '1,234,567',
  );
  expect(formatCount(1234, { format: 'locale', locale: 'not a locale!' })).toBe(
    '1234',
  );
  expect(formatCount(100, { format: 'bogus', max: 99 })).toBe('99+');
  const badge = await add({ count: '1234', format: 'compact' });
  expect(shown(badge)).toBe('1.2k');
  badge.format = 'locale';
  badge.locale = 'en';
  await badge.updateComplete;
  expect(shown(badge)).toBe('1,234');
  badge.format = 'nonsense';
  await badge.updateComplete;
  expect(shown(badge)).toBe('99+');
});

test('F07 pops on change when animate is set, coalesces and respects reduced motion', async () => {
  vi.useFakeTimers();
  const badge = await add({ count: '1', animate: '' });
  badge.count = 2;
  await badge.updateComplete;
  expect(badge.hasAttribute('data-pop')).toBe(true);
  badge.count = 3;
  await badge.updateComplete;
  badge.count = 4;
  await badge.updateComplete;
  expect(badge.hasAttribute('data-pop')).toBe(true);
  vi.advanceTimersByTime(300);
  expect(badge.hasAttribute('data-pop')).toBe(false);
  const view = badge.ownerDocument.defaultView!;
  view.matchMedia = () => ({ matches: true }) as unknown as MediaQueryList;
  badge.count = 5;
  await badge.updateComplete;
  expect(badge.hasAttribute('data-pop')).toBe(false);
  expect(shown(badge)).toBe('5');
});

test('F07 does not animate by default', async () => {
  const badge = await add({ count: '1' });
  badge.count = 2;
  await badge.updateComplete;
  expect(badge.hasAttribute('data-pop')).toBe(false);
});

test('F08 hides when empty without removing the host and can stay visible', async () => {
  const badge = await add({ 'hide-when-empty': '' });
  expect(badge.hasAttribute('data-hidden')).toBe(true);
  expect(badge.isConnected).toBe(true);
  badge.count = 3;
  await badge.updateComplete;
  expect(badge.hasAttribute('data-hidden')).toBe(false);
  badge.count = null;
  badge.setAttribute('hide-when-empty', 'false');
  await badge.updateComplete;
  expect(badge.hasAttribute('data-hidden')).toBe(false);
  expect(badge.hideWhenEmpty).toBe(false);
  expect(part(badge, 'base')?.hasAttribute('data-empty')).toBe(true);
  badge.setAttribute('hide-when-empty', '');
  await badge.updateComplete;
  expect(badge.hasAttribute('data-hidden')).toBe(true);
  badge.removeAttribute('hide-when-empty');
  await badge.updateComplete;
  expect(badge.hideWhenEmpty).toBe(false);
});

test('F09 limits characters with an ellipsis and a full-value title', async () => {
  expect(truncate('abcdef', 4)).toBe('abc\u2026');
  expect(truncate('abc', 4)).toBe('abc');
  expect(truncate('abc', 0)).toBe('\u2026');
  expect(truncate('abc', Number.NaN)).toBe('abc');
  expect(truncate('\u{1F468}\u200D\u{1F469}\u200D\u{1F467}ab', 2)).toBe(
    '\u{1F468}\u200D\u{1F469}\u200D\u{1F467}\u2026',
  );
  const badge = await add({ count: '123456', format: 'locale', locale: 'en' });
  badge.maxChars = 4;
  await badge.updateComplete;
  expect(shown(badge)).toBe('123\u2026');
  expect(part(badge, 'base')?.getAttribute('title')).toBe('123456');
  badge.setAttribute('max-chars', 'abc');
  await badge.updateComplete;
  expect(shown(badge)).toBe('123,456');
});

test('F10 shows loading until a promise resolves, then the value', async () => {
  let resolve!: (value: number) => void;
  const promise = new Promise<number>((r) => (resolve = r));
  const badge = await add({}, { value: promise as unknown as number });
  expect(badge.getAttribute('aria-busy')).toBe('true');
  expect(part(badge, 'base')?.hasAttribute('data-loading')).toBe(true);
  expect(badge.hasAttribute('data-hidden')).toBe(false);
  resolve(7);
  await settle(badge);
  expect(shown(badge)).toBe('7');
  expect(badge.hasAttribute('aria-busy')).toBe(false);
});

test('F10 shows the fallback and emits war-error when the source fails', async () => {
  const badge = new WarBadge();
  const errors: unknown[] = [];
  badge.addEventListener('war-error', (event) =>
    errors.push((event as CustomEvent).detail),
  );
  badge.value = Promise.reject(new Error('boom')) as unknown as number;
  document.body.append(badge);
  await settle(badge);
  expect(shown(badge)).toBe('\u2013');
  expect(part(badge, 'base')?.hasAttribute('data-error')).toBe(true);
  expect(errors).toHaveLength(1);
});

test('F10 follows async iterables and observables and cancels stale sources', async () => {
  const stale = new Promise<number>((r) => setTimeout(() => r(1), 0));
  const badge = await add({}, { value: stale });
  const unsubscribe = vi.fn();
  let next!: (value: unknown) => void;
  badge.value = {
    subscribe(observer: { next(value: unknown): void }) {
      next = (value) => observer.next(value);
      return { unsubscribe };
    },
  } as unknown as number;
  await badge.updateComplete;
  await new Promise((r) => setTimeout(r, 5));
  await badge.updateComplete;
  expect(shown(badge)).toBe('\u2026');
  next(4);
  await badge.updateComplete;
  expect(shown(badge)).toBe('4');
  async function* stream() {
    await Promise.resolve();
    yield 1;
    yield 2;
  }
  badge.value = stream() as unknown as number;
  await new Promise((r) => setTimeout(r, 5));
  await badge.updateComplete;
  expect(unsubscribe).toHaveBeenCalledTimes(1);
  expect(shown(badge)).toBe('2');
  badge.remove();
  badge.value = 5;
  document.body.append(badge);
  await badge.updateComplete;
  expect(shown(badge)).toBe('5');
});

test('F10 unsubscribes on disconnect', async () => {
  const unsubscribe = vi.fn();
  const badge = await add(
    {},
    { value: { subscribe: () => ({ unsubscribe }) } },
  );
  badge.remove();
  expect(unsubscribe).toHaveBeenCalledTimes(1);
});

test('F11 appends a unit to counts only and includes it in the accessible name', async () => {
  const badge = await add({ count: '42', suffix: '%' });
  expect(part(badge, 'suffix')?.textContent).toBe('%');
  expect(badge.getAttribute('aria-label')).toBe('42%');
  badge.suffix = 'a very long unit';
  await badge.updateComplete;
  expect(part(badge, 'suffix')?.textContent).toBe('a very l');
  badge.text = 'New';
  await badge.updateComplete;
  expect(part(badge, 'suffix')).toBeNull();
  badge.text = '';
  badge.count = 0;
  await badge.updateComplete;
  expect(part(badge, 'suffix')).toBeNull();
  badge.suffix = undefined;
  badge.count = 3;
  await badge.updateComplete;
  expect(part(badge, 'suffix')).toBeNull();
});

test('F12 shows a trend marker with text, not only colour', async () => {
  const badge = await add({ count: '10', delta: '5' });
  expect(part(badge, 'delta')?.textContent).toBe('\u25B2 +5');
  expect(part(badge, 'base')?.getAttribute('data-trend')).toBe('up');
  expect(badge.getAttribute('aria-label')).toBe('10 up 5');
  badge.setAttribute('delta', '-2500');
  await badge.updateComplete;
  expect(part(badge, 'delta')?.textContent).toBe('\u25BC \u22122.5k');
  expect(badge.getAttribute('aria-label')).toBe('10 down 2.5k');
  badge.setAttribute('delta', '0');
  await badge.updateComplete;
  expect(part(badge, 'base')?.getAttribute('data-trend')).toBe('flat');
  expect(badge.getAttribute('aria-label')).toBe('10 no change');
  badge.setAttribute('delta', 'abc');
  await badge.updateComplete;
  expect(part(badge, 'delta')).toBeNull();
});

test('F12 delta="auto" tracks the change since the previous count', async () => {
  const badge = await add({ count: '10', delta: 'auto' });
  expect(part(badge, 'delta')).toBeNull();
  badge.count = 14;
  await badge.updateComplete;
  expect(part(badge, 'delta')?.textContent).toBe('\u25B2 +4');
  badge.count = 9;
  await badge.updateComplete;
  expect(part(badge, 'delta')?.textContent).toBe('\u25BC \u22125');
});

test('accessibility: an author role is kept, the badge is not focusable and has an accessible name', async () => {
  const badge = await add({ role: 'img', count: '3' });
  expect(badge.getAttribute('role')).toBe('img');
  expect(badge.hasAttribute('tabindex')).toBe(false);
  badge.label = 'notifications';
  await badge.updateComplete;
  expect(badge.getAttribute('aria-label')).toBe('notifications 3');
});
