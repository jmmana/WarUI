import { describe, expect, it } from 'vitest';
import { checkGridPrChecklist } from './contributor-pr-checklist.js';

describe('contributor pr checklist', () => {
  it('passes a compliant PR', () => {
    const r = checkGridPrChecklist({
      branch: 'fix/sort-ties',
      commitMessages: ['fix(sort): stable ties'],
      hasTests: true,
      hasDocsExample: true,
      hasChangelogEntry: true,
    });
    expect(r.every((x) => x.ok)).toBe(true);
  });
  it('flags problems', () => {
    const r = checkGridPrChecklist({
      branch: 'My Branch',
      commitMessages: ['updated stuff'],
      hasTests: false,
      hasDocsExample: true,
      hasChangelogEntry: true,
    });
    expect(r.filter((x) => !x.ok)).toHaveLength(3);
  });
});
