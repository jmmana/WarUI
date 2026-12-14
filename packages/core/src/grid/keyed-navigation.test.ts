import { expect, it } from 'vitest';
import { createKeyedNavigation } from './keyed-navigation.js';

it('loads the page of a known key and reveals it', async () => {
  const revealed: unknown[] = [];
  const nav = createKeyedNavigation({
    resolve: (k) =>
      Promise.resolve(
        k === 'k42'
          ? { page: 4, index: 2 }
          : k === 'f'
            ? ('filtered' as const)
            : null,
      ),
    reveal: (l) => void revealed.push(l),
  });
  expect((await nav.navigateToRow('k42')).status).toBe('ok');
  expect(revealed).toEqual([{ page: 4, index: 2 }]);
  expect(nav.focusedKey()).toBe('k42');
  expect((await nav.navigateToRow('zz')).status).toBe('not-found');
  expect((await nav.navigateToRow('f')).status).toBe('filtered');
  expect(nav.focusedKey()).toBe('k42');
});
it('keeps focus on the last of two rapid requests and reports unsupported lookups', async () => {
  const nav = createKeyedNavigation({
    resolve: (k) =>
      new Promise((r) =>
        setTimeout(
          () => r({ page: 0, index: k === 'a' ? 1 : 2 }),
          k === 'a' ? 20 : 1,
        ),
      ),
    reveal: () => undefined,
  });
  const [a, b] = await Promise.all([
    nav.navigateToRow('a'),
    nav.navigateToRow('b'),
  ]);
  expect(a.status).toBe('superseded');
  expect(b.status).toBe('ok');
  expect(nav.focusedKey()).toBe('b');
  const off = createKeyedNavigation({
    resolve: () => null,
    reveal: () => undefined,
    supportsLookup: false,
  });
  expect((await off.navigateToRow('x')).status).toBe('unsupported');
});
it('auto navigates when the focused key changes', async () => {
  const seen: string[] = [];
  const nav = createKeyedNavigation({
    resolve: (k) => ({ page: 0, index: Number(k) }),
    reveal: (l) => void seen.push(String(l.index)),
    autoNavigateToFocusedRow: true,
  });
  await nav.setFocusedKey('7');
  expect(seen).toEqual(['7']);
});
it('resolves a location synchronously when the model allows it', () => {
  const nav = createKeyedNavigation({
    resolve: (k) => (k === 'a' ? { page: 1, index: 0 } : null),
    reveal: () => undefined,
  });
  expect(nav.resolveRowLocation('a').status).toBe('ok');
  expect(nav.resolveRowLocation('b').status).toBe('not-found');
  expect(nav.focusedKey()).toBeNull();
});
