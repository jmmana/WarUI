import { afterEach, expect, test, vi } from 'vitest';
import {
  DEFAULT_AVATAR_PALETTE,
  FAILURE_TTL_MS,
  applyAllFailuresReset,
  colorFromName,
  getInitials,
  getInitialsWithRules,
  hasRecentFailure,
  isFamilyNameFirst,
  resolveKind,
  resolveSprite,
  computeTeamTiles,
  isSafeImageSource,
  isSafeSrcset,
  parseInitials,
  parseFocalPoint,
  setFailure,
  resolveCached,
  resolveCrossOrigin,
  resolveReferrerPolicy,
} from './avatar-helpers.js';

afterEach(() => {
  applyAllFailuresReset();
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
  expect(parseInitials('  abc ')).toBe('ab');
  expect(parseInitials(null)).toBe('');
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
  setFailure('a.png', 1000);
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

/* AVAT-A04-F01 */
test.each([
  ['Ludwig van Beethoven', undefined, 'LB'],
  ['Dr. Ada Lovelace', undefined, 'AL'],
  ['Dr', undefined, 'D'],
  ['Anne-Marie', undefined, 'A'],
  ['Anne-Marie', { splitHyphens: true }, 'AM'],
  ['Jean-Luc Picard', undefined, 'JP'],
  ['a', undefined, 'A'],
  ['Ada Lovelace', { max: 1 }, 'A'],
  ['Ludwig van Beethoven', { particles: [] }, 'LB'],
  ['Maria de Souza', { particles: ['de'] }, 'MS'],
  ['Mx Ada Lovelace', { prefixes: ['mx'] }, 'AL'],
  ['', undefined, ''],
])('F01 name rules: %s %j -> %s', (name, rules, expected) => {
  expect(getInitialsWithRules(name, rules)).toBe(expected);
});

test('F01 particles are skipped only between first and last word and invalid rules are safe', () => {
  expect(getInitialsWithRules('van Gogh')).toBe('VG');
  expect(getInitialsWithRules('Ada de la Cruz', { particles: ['de', 'la'] })).toBe('AC');
  expect(getInitialsWithRules(42)).toBe('');
  expect(getInitialsWithRules('Ada Lovelace', null)).toBe('AL');
  expect(getInitialsWithRules('Ada Lovelace', { particles: 5, prefixes: [1, null] })).toBe('AL');
  expect(getInitialsWithRules('Ada Lovelace', { max: 9 })).toBe('AL');
});

/* AVAT-A04-F02 */
test('F02 family-name-first locales put the family initial first; unknown locales keep the default', () => {
  expect(getInitialsWithRules('Min Kim', undefined, 'ko')).toBe('KM');
  expect(getInitialsWithRules('Min Kim', undefined, 'ja-JP')).toBe('KM');
  expect(getInitialsWithRules('Min Kim', undefined, 'en-US')).toBe('MK');
  expect(getInitialsWithRules('Min Kim', undefined, 'xx-not a locale')).toBe('MK');
  expect(getInitialsWithRules('Min Kim', undefined, 42)).toBe('MK');
  expect(isFamilyNameFirst('zh-Hans-CN')).toBe(true);
  expect(isFamilyNameFirst('')).toBe(false);
});

test('F02 mixed scripts and emoji produce usable initials', () => {
  expect(getInitialsWithRules('山田 Taro', undefined, 'ja')).toBe('T山');
  expect(getInitialsWithRules('😀 Ada Lovelace 🎉', undefined, 'en')).toBe('AL');
  expect(getInitialsWithRules('😀', undefined, 'en')).toBe('');
});

/* AVAT-A04-F04 */
test('F04 unknown kinds fall back to person', () => {
  expect(resolveKind('bot')).toBe('bot');
  expect(resolveKind('system')).toBe('system');
  expect(resolveKind('alien')).toBe('person');
  expect(resolveKind(undefined)).toBe('person');
});

/* AVAT-A04-F05 */
test('F05 team tiles: up to four, overflow tile, invalid entries dropped', () => {
  expect(computeTeamTiles(undefined)).toEqual([]);
  expect(computeTeamTiles([])).toEqual([]);
  expect(computeTeamTiles([{ name: 'Ada Lovelace' }])).toHaveLength(1);
  expect(computeTeamTiles([{ name: 'Ada Lovelace' }])[0]?.text).toBe('A');
  expect(computeTeamTiles([null, 'x', {}, { name: ' ' }, { src: 'javascript:alert(1)' }])).toEqual([]);
  const unsafe = computeTeamTiles([{ name: 'Ada', src: 'javascript:alert(1)' }]);
  expect(unsafe[0]?.src).toBeUndefined();
  const many = computeTeamTiles(Array.from({ length: 7 }, (_, i) => ({ name: `P${i}` })));
  expect(many).toHaveLength(4);
  expect(many[3]).toMatchObject({ text: '+4', overflow: true });
  expect(computeTeamTiles(Array.from({ length: 4 }, (_, i) => ({ name: `P${i}` })))).toHaveLength(4);
});

/* AVAT-A04-F11 */
test('F11 sprite tiles are read row by row; bad sheets and indexes are rejected', () => {
  const sheet = { src: '/s.png', columns: 3, rows: 2 };
  expect(resolveSprite(sheet, 0)).toMatchObject({ column: 0, row: 0 });
  expect(resolveSprite(sheet, 4)).toMatchObject({ column: 1, row: 1 });
  expect(resolveSprite(sheet, 6)).toBeUndefined();
  expect(resolveSprite(sheet, -1)).toBeUndefined();
  expect(resolveSprite(sheet, 1.5)).toBeUndefined();
  expect(resolveSprite(sheet, '1')).toBeUndefined();
  expect(resolveSprite(sheet, undefined)).toBeUndefined();
  expect(resolveSprite(undefined, 0)).toBeUndefined();
  expect(resolveSprite({ src: '', columns: 1, rows: 1 }, 0)).toBeUndefined();
  expect(resolveSprite({ src: '/s.png', columns: 0, rows: 1 }, 0)).toBeUndefined();
  expect(resolveSprite({ src: '/s.png', columns: 1000, rows: 1 }, 0)).toBeUndefined();
});
