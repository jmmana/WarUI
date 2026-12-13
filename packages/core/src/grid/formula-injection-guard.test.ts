import { describe, expect, it } from 'vitest';
import {
  isInjectionRisk,
  pasteAsText,
  sanitizeCell,
} from './formula-injection-guard.js';

describe('formula injection guard', () => {
  it('detects risky prefixes', () => {
    for (const s of ['=1', '+1', '-1', '@x', '\tx', '\rx'])
      expect(isInjectionRisk(s)).toBe(true);
    expect(isInjectionRisk('hello')).toBe(false);
  });
  it('sanitizes text cells by default but not real formulas', () => {
    expect(sanitizeCell('=cmd()')).toBe("'=cmd()");
    expect(sanitizeCell('=A1', { isFormulaCell: true })).toBe('=A1');
    expect(sanitizeCell('=A1', { isFormulaCell: true, valuesMode: true })).toBe(
      "'=A1",
    );
    expect(sanitizeCell('=x', { sanitize: false })).toBe('=x');
  });
  it('pastes external formulas as text', () => {
    expect(pasteAsText('=A1', 'web', ['sheet']).asFormula).toBe(false);
    expect(pasteAsText('=A1', 'sheet', ['sheet']).asFormula).toBe(true);
  });
});
