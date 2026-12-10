import { describe, expect, it } from 'vitest';
import {
  assessQuality,
  builtInRules,
  qualityCue,
  summarizeQuality,
} from './data-quality.js';

const rows = [
  { name: 'Ada', email: 'ada@x.org', age: 36 },
  { name: ' Bob ', email: 'bob@', age: 250 },
  { name: '', email: '', age: 20 },
];
const rules = {
  name: [builtInRules.required(), builtInRules.trimmed()],
  email: [builtInRules.email()],
  age: [builtInRules.range(0, 120)],
};

describe('data quality', () => {
  const issues = assessQuality(rows, rules);
  it('finds issues per cell', () => {
    expect(
      issues.map((i) => `${String(i.rowIndex)}:${i.columnId}:${i.ruleId}`),
    ).toEqual([
      '1:name:trimmed',
      '1:email:email',
      '1:age:range',
      '2:name:required',
    ]);
  });
  it('treats blank optional values as valid except for required', () => {
    expect(builtInRules.email().test('', {})).toBe(true);
    expect(builtInRules.required().test('', {})).toBe(false);
    expect(builtInRules.range(0, 1).test('n/a', {})).toBe(true);
  });
  it('summarizes', () => {
    expect(summarizeQuality(issues, 9)).toEqual({
      error: 2,
      warning: 1,
      info: 1,
      cleanShare: 0.556,
    });
    expect(summarizeQuality([], 0).cleanShare).toBe(1);
  });
  it('gives a text cue with the worst severity', () => {
    expect(qualityCue(issues.filter((i) => i.rowIndex === 1))).toBe(
      'error: Not a valid email address',
    );
    expect(qualityCue([])).toBe('');
  });
});
