import { describe, expect, it } from 'vitest';
import { createCollationMatcher } from './collation-filter.js';

describe('collation filter', () => {
  it('ignores case and accents at base sensitivity', () => {
    const match = createCollationMatcher();
    expect(match('Émile Zola', 'emile')).toBe(true);
    expect(match('Jose', 'josé')).toBe(true);
    expect(match('Anna', 'bob')).toBe(false);
  });
  it('can keep accents significant', () => {
    const match = createCollationMatcher({ sensitivity: 'case' });
    expect(match('émile', 'emile')).toBe(true);
    expect(match('Emile', 'emile')).toBe(false);
    const accent = createCollationMatcher({ sensitivity: 'accent' });
    expect(accent('Émile', 'emile')).toBe(false);
  });
  it('supports startsWith, equals and normalization', () => {
    expect(createCollationMatcher({ mode: 'startsWith' })('Zoë', 'zo')).toBe(
      true,
    );
    expect(createCollationMatcher({ mode: 'startsWith' })('Zoë', 'oe')).toBe(
      false,
    );
    expect(
      createCollationMatcher({ mode: 'equals' })('e\u0301', '\u00e9'),
    ).toBe(true);
    expect(createCollationMatcher()(null, 'a')).toBe(false);
  });
});
