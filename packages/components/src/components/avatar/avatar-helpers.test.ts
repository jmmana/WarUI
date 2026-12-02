import { afterEach, expect, test, vi } from 'vitest';
import {
  DEFAULT_AVATAR_PALETTE,
  FAILURE_TTL_MS,
  clearAllFailures,
  colorFromName,
  getInitials,
  hasRecentFailure,
  isSafeImageSource,
  isSafeSrcset,
  normalizeInitials,
  parseFocalPoint,
  recordFailure,
  resolveCached,
  resolveCrossOrigin,
  resolveReferrerPolicy,
} from './avatar-helpers.js';

afterEach(() => {
  clearAllFailures();
  vi.restoreAllMocks();
});

test.each([
  ['Ada Lovelace', 'AL'],
  ['ada', 'A'],
  ['Mary Jane Watson', 'MW'],
  ['  ada   lovelace  ', 'AL'],
  ['山田 太郎', '山太'],
  ['山田太郎', '山'],
  ['أحمد علي', 'أع'],
  ['अमित शर्मा', 'अश'],
  ['😀 Ada', 'A'],
  ['😀', ''],
  ['', ''],
  ['   ', ''],
  ['---', ''],
  ['José Ñandú', 'JÑ'],
])('F02 initials of %j are %j', (name, expected) => {
  expect(getInitials(name)).toBe(expected);
});

test('F02 initials honour the maximum and ignore non-strings', () => {
  expect(getInitials('Ada Lovelace', 1)).toBe('A');
  expect(getInitials(undefined)).toBe('');
  expect(getInitials(42)).toBe('');
  expect(normalizeInitials('  abc ')).toBe('ab');
  expect(normalizeInitials(null)).toBe('');
});

test('F08 colour from name is stable, case-insensitive and token based', () => {
  const first = colorFromName('Ada Lovelace');
  expect(first).toEqual(colorFromName('  ada   LOVELACE '));
  expect(first?.background).toMatch(/^var\(--war-color-[a-z-]+\)$/);
  expect(first?.foreground).toMatch(/^var\(--war-color-on-[a-z-]+\)$/);
  expect(colorFromName('')).toBeUndefined();
  expect(colorFromName(undefined)).toBeUndefined();
  expect(colorFromName('x')).toBeDefined();
});

test('F08 colours spread over the whole palette and a custom palette is data', () => {
  const used = new Set<string>();
  for (let index = 0; index < 200; index += 1)
    used.add(colorFromName(`person ${index}`)?.background ?? '');
  expect(used.size).toBe(DEFAULT_AVATAR_PALETTE.length);
  expect(colorFromName('Ada', ['accent'])?.background).toBe(
    'var(--war-color-accent)',
  );
  expect(colorFromName('Ada', ['x; inset: 0', ''])).toEqual(
    colorFromName('Ada'),
  );
  expect(colorFromName('Ada', 'nope')).toEqual(colorFromName('Ada'));
});

test.each([
  ['40% 20%', '40% 20%'],
  ['40 20', '40% 20%'],
  ['30', '30% 50%'],
  ['150% -20%', '100% 0%'],
  ['0 0', '0% 0%'],
])('F10 focal point %j becomes %j', (input, expected) => {
  expect(parseFocalPoint(input)).toBe(expected);
});

test('F10 invalid focal points are ignored', () => {
  expect(parseFocalPoint('left top')).toBeUndefined();
  expect(parseFocalPoint('')).toBeUndefined();
  expect(parseFocalPoint('1 2 3')).toBeUndefined();
  expect(parseFocalPoint(5)).toBeUndefined();
});

test('F01 only safe image sources are accepted', () => {
  for (const ok of [
    'https://example.com/a.png',
    '/img/a.png',
    'a.png',
    'blob:https://example.com/id',
    'data:image/png;base64,AAAA',
  ])
    expect(isSafeImageSource(ok)).toBe(true);
  for (const bad of [
    'javascript:alert(1)',
    'data:text/html,<script>',
    'ftp://example.com/a.png',
    '',
    '   ',
    null,
  ])
    expect(isSafeImageSource(bad)).toBe(false);
});

test('F06 srcset is validated candidate by candidate', () => {
  expect(isSafeSrcset('a.png 1x, b.png 2x')).toBe(true);
  expect(isSafeSrcset('a.png 1x,b.png 2x')).toBe(true);
  expect(isSafeSrcset('a.png 1x, javascript:alert(1) 2x')).toBe(false);
  expect(isSafeSrcset('')).toBe(false);
});

test('F04 failures are remembered until the TTL passes', () => {
  recordFailure('a.png', 1000);
  expect(hasRecentFailure('a.png', 1000 + FAILURE_TTL_MS - 1)).toBe(true);
  expect(hasRecentFailure('a.png', 1000 + FAILURE_TTL_MS)).toBe(false);
  expect(hasRecentFailure('other.png')).toBe(false);
});

test('F11 cross-origin and referrer values are validated with safe defaults', () => {
  expect(resolveCrossOrigin('anonymous')).toBe('anonymous');
  expect(resolveCrossOrigin('use-credentials')).toBe('use-credentials');
  expect(resolveCrossOrigin('bogus')).toBeUndefined();
  expect(resolveReferrerPolicy('no-referrer')).toBe('no-referrer');
  expect(resolveReferrerPolicy('bogus')).toBe('strict-origin-when-cross-origin');
  expect(resolveReferrerPolicy(undefined)).toBe('strict-origin-when-cross-origin');
});

test('F09 the resolver is called once per identity until the cache expires', async () => {
  const resolver = vi.fn((id: string) => Promise.resolve(`https://img/${id}.png`));
  const [a, b] = await Promise.all([
    resolveCached(resolver, 'ada', { now: 0, ttl: 100 }),
    resolveCached(resolver, 'ada', { now: 50, ttl: 100 }),
  ]);
  expect(a).toBe('https://img/ada.png');
  expect(b).toBe(a);
  expect(resolver).toHaveBeenCalledOnce();
  await resolveCached(resolver, 'ada', { now: 99, ttl: 100 });
  expect(resolver).toHaveBeenCalledOnce();
  await resolveCached(resolver, 'ada', { now: 100, ttl: 100 });
  expect(resolver).toHaveBeenCalledTimes(2);
});

test('F09 resolver errors are not cached and bad results become null', async () => {
  const resolver = vi
    .fn<(id: string) => Promise<string | null>>()
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce('https://img/a.png');
  await expect(resolveCached(resolver, 'a')).rejects.toThrow('offline');
  await Promise.resolve();
  await expect(resolveCached(resolver, 'a')).resolves.toBe('https://img/a.png');
  const odd = (() => 42) as unknown as (id: string) => string;
  await expect(resolveCached(odd, 'a')).resolves.toBeNull();
  const throwing = () => {
    throw new Error('sync');
  };
  await expect(resolveCached(throwing, 'a')).rejects.toThrow('sync');
});
