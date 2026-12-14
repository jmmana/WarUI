import { describe, expect, it } from 'vitest';
import {
  gridApplyTokenOverrides,
  gridDerivedToken,
} from './theme-token-overrides.js';

describe('token overrides', () => {
  it('scoped CSS block', () => {
    const r = gridApplyTokenOverrides(
      { '--war-color-accent': 'var(--brand)' },
      '.card',
    );
    expect(r.css).toBe('.card {\n  --war-color-accent: var(--brand);\n}');
  });
  it('invalid falls back and warns', () => {
    const r = gridApplyTokenOverrides({
      '--war-color-accent': 'red; } body {',
    });
    expect(r.warnings).toHaveLength(1);
    expect(r.css).toContain('var(--war-color-primary)');
  });
  it('derived', () =>
    expect(gridDerivedToken('var(--a)', 'transparent', 20)).toBe(
      'color-mix(in srgb, var(--a) 20%, transparent)',
    ));
});
