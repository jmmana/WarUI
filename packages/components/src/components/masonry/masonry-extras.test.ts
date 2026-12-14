import { afterEach, expect, test } from 'vitest';
import {
  columnSpread,
  detectScriptLanguage,
  findOverlaps,
  getMasonryPreset,
  migrateMasonryTokens,
  registerMasonryPreset,
  springEasing,
} from './masonry-extras.js';
import { WarMasonry } from './war-masonry.js';

afterEach(() => document.body.replaceChildren());

test('spring easing settles at one and gets longer with mass', () => {
  const light = springEasing({ stiffness: 170, damping: 20, mass: 1 });
  const heavy = springEasing({ stiffness: 170, damping: 20, mass: 4 });
  expect(light.easing).toMatch(/^linear\(.*1\)$/);
  expect(heavy.duration).toBeGreaterThan(light.duration);
});

test('presets can be registered', () => {
  registerMasonryPreset('slow', { duration: 900, easing: 'ease' });
  expect(getMasonryPreset('slow')?.duration).toBe(900);
});

test('token migration renames and reports unknown tokens', () => {
  const result = migrateMasonryTokens({
    '--msnry-bg': 'var(--surface)',
    '--x': '1',
  });
  expect(result.tokens['--war-masonry-item-bg']).toBe('var(--surface)');
  expect(result.unknown).toEqual(['--x']);
});

test('script detection and overlap helpers', () => {
  expect(detectScriptLanguage('مرحبا')).toBe('ar');
  expect(detectScriptLanguage('hello')).toBeUndefined();
  const a = { key: 'a', x: 0, y: 0, width: 10, height: 10 };
  expect(findOverlaps([a, { ...a, key: 'b', x: 5 }])).toEqual([['a', 'b']]);
  expect(findOverlaps([a, { ...a, key: 'b', x: 10 }])).toEqual([]);
  expect(columnSpread([10, 30, 20])).toBe(20);
});

test('data saver, formatting and token map on the element', async () => {
  const m = new WarMasonry();
  m.dataSaver = 'on';
  m.locale = 'de';
  m.timeZone = 'UTC';
  m.tokenMap = { 'item-bg': 'surface' };
  document.body.append(m);
  await m.updateComplete;
  expect(m.dataSaving).toBe(true);
  expect(m.formatNumber(1234.5)).toBe('1.234,5');
  expect(m.formatDate(new Date(0), { dateStyle: 'short' })).toContain('70');
  expect(m.style.getPropertyValue('--war-masonry-item-bg')).toBe(
    'var(--surface)',
  );
  expect(m.migrateTokens({ '--msnry-radius': '4px' }).renamed).toEqual({
    '--msnry-radius': '--war-masonry-item-radius',
  });
});
