import { describe, expect, expectTypeOf, test } from 'vitest';
import {
  WAR_APPEARANCES,
  WAR_SHAPES,
  WAR_SIZES,
  WAR_TONES,
  clamp,
  enumOr,
  toneStyles,
  type WarAppearance,
  type WarShape,
  type WarSize,
  type WarTone,
} from './variants.js';

test('exposes the shared vocabulary', () => {
  expect(WAR_TONES).toEqual([
    'primary',
    'neutral',
    'success',
    'warning',
    'danger',
    'info',
  ]);
  expect(WAR_APPEARANCES).toEqual(['filled', 'outlined', 'soft']);
  expect(WAR_SIZES).toEqual(['xs', 'sm', 'md', 'lg', 'xl']);
  expect(WAR_SHAPES).toEqual(['circle', 'rounded', 'square', 'pill']);
});

test('types are derived from the vocabulary arrays', () => {
  expectTypeOf<WarTone>().toEqualTypeOf<(typeof WAR_TONES)[number]>();
  expectTypeOf<WarAppearance>().toEqualTypeOf<
    (typeof WAR_APPEARANCES)[number]
  >();
  expectTypeOf<WarSize>().toEqualTypeOf<(typeof WAR_SIZES)[number]>();
  expectTypeOf<WarShape>().toEqualTypeOf<(typeof WAR_SHAPES)[number]>();
});

describe('enumOr', () => {
  test('returns allowed values unchanged', () => {
    expect(enumOr('danger', WAR_TONES, 'primary')).toBe('danger');
  });

  test.each([
    undefined,
    null,
    '',
    'PRIMARY',
    ' primary',
    'unknown',
    42,
    {},
    [],
    () => 'primary',
    Symbol('x'),
  ])('falls back safely for %s', (value) => {
    expect(enumOr(value, WAR_TONES, 'neutral')).toBe('neutral');
  });

  test('accepts a non-string fallback such as undefined', () => {
    expect(enumOr('x', WAR_SIZES, undefined)).toBeUndefined();
  });

  test('does not match inherited object keys', () => {
    expect(enumOr('toString', WAR_SIZES, 'md')).toBe('md');
  });
});

describe('clamp', () => {
  test.each([
    [5, 0, 10, 5],
    [-1, 0, 10, 0],
    [11, 0, 10, 10],
    [0, 0, 10, 0],
    [10, 0, 10, 10],
  ])('clamp(%s, %s, %s) = %s', (n, min, max, expected) => {
    expect(clamp(n, min, max)).toBe(expected);
  });

  test.each([NaN, Infinity, -Infinity, undefined, null, '5', {}])(
    'uses the minimum for invalid input %s',
    (value) => {
      expect(clamp(value, 2, 8)).toBe(2);
    },
  );

  test('uses and clamps the fallback', () => {
    expect(clamp(NaN, 0, 10, 4)).toBe(4);
    expect(clamp(NaN, 0, 10, 99)).toBe(10);
    expect(clamp(NaN, 0, 10, NaN)).toBe(0);
  });

  test('swaps inverted bounds', () => {
    expect(clamp(5, 10, 0)).toBe(5);
    expect(clamp(50, 10, 0)).toBe(10);
  });
});

describe('toneStyles', () => {
  const css = toneStyles('badge').cssText;

  test.each(WAR_TONES)('emits a rule for the %s tone', (tone) => {
    expect(css).toContain(`:host([tone='${tone}'])`);
    expect(css).toContain(`--war-color-${tone}-container`);
    for (const appearance of WAR_APPEARANCES) {
      expect(css).toContain(
        `:host([tone='${tone}'][appearance='${appearance}'])`,
      );
    }
  });

  test('maps to fill, text and stroke variables of the prefix', () => {
    expect(css).toContain('--war-badge-fill: var(--war-color-danger)');
    expect(css).toContain('--war-badge-text: var(--war-color-on-danger)');
    expect(css).toContain('--war-badge-stroke: var(--war-color-danger)');
    expect(css).toContain(
      ":host([tone='info'][appearance='outlined']) { --war-badge-fill: var(--war-color-surface); --war-badge-text: var(--war-color-info)",
    );
  });

  test('uses only design tokens, never colour literals', () => {
    const values = [...css.matchAll(/--war-badge-\w+:\s*([^;]+);/g)].map(
      (match) => match[1],
    );
    expect(values.length).toBeGreaterThan(0);
    for (const value of values) {
      expect(value).toMatch(/^var\(--war-color-[a-z-]+\)$/);
    }
  });

  test.each(['', 'Button', '1a', 'a b', 'a;}body{', "a'", 'a_b'])(
    'rejects the unsafe prefix %j',
    (prefix) => {
      expect(() => toneStyles(prefix)).toThrow(TypeError);
    },
  );

  test('rejects non-string prefixes', () => {
    expect(() => toneStyles(undefined as unknown as string)).toThrow(
      TypeError,
    );
  });
});
