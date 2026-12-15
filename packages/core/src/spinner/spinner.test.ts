// @vitest-environment node

import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import {
  RING_CORE_CSS,
  SPINNER_SIZE_TOKENS,
  computeRingProgress,
  resolveSpinnerAriaRole,
  resolveSpinnerSizePx,
} from './index.js';
import {
  SECONDARY_SPINNER_VARIANTS,
  getSecondaryVariantMetadata,
} from './variants.js';

describe('SPIN-A08-F09 core tree-shakeable spinner exports', () => {
  test('ring core entrypoint runs in Node with zero secondary variant imports', () => {
    const coreSource = readFileSync(new URL('./index.ts', import.meta.url), 'utf8');
    expect(coreSource).not.toContain('./variants');
    expect(coreSource).not.toMatch(/\b(window|document|HTMLElement)\b/);

    expect(SPINNER_SIZE_TOKENS.lg.px).toBe(48);
    expect(resolveSpinnerSizePx('lg')).toBe(48);
    expect(resolveSpinnerSizePx('24px')).toBe(24);
    expect(resolveSpinnerSizePx('1.5rem')).toBe(24);
    expect(computeRingProgress(75, 0, 100)).toEqual({
      fraction: 0.75,
      percent: 75,
      dasharray: '75 100',
      ariaValuenow: '75',
    });
    expect(resolveSpinnerAriaRole({ determinate: true })).toBe('progressbar');
    expect(resolveSpinnerAriaRole({ determinate: false })).toBe('status');
    expect(resolveSpinnerAriaRole({ decorative: true })).toBeUndefined();
    expect(RING_CORE_CSS).toContain('prefers-reduced-motion: reduce');
  });

  test('secondary variants are isolated in @warlockcode/warui-core/spinner/variants', () => {
    expect(SECONDARY_SPINNER_VARIANTS).toEqual([
      'dots',
      'bars',
      'orbit',
      'pulse',
      'text',
    ]);
    expect(getSecondaryVariantMetadata('orbit')).toMatchObject({
      id: 'orbit',
      supportsDeterminate: false,
      defaultCount: 2,
    });
  });

  test('package.json declares only the grid full entry as side-effectful and spinner subpath exports', () => {
    const pkg = JSON.parse(
      readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
    ) as {
      sideEffects: string[];
      exports: Record<string, unknown>;
    };
    expect(pkg.sideEffects).toEqual(['./dist/grid/full.js']);
    expect(pkg.exports['./spinner']).toEqual({
      types: './dist/spinner/index.d.ts',
      import: './dist/spinner/index.js',
    });
    expect(pkg.exports['./spinner/variants']).toEqual({
      types: './dist/spinner/variants.d.ts',
      import: './dist/spinner/variants.js',
    });
  });
});
