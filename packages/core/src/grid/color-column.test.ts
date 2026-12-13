import { describe, expect, it } from 'vitest';
import { normalizeGridColor, validateGridColor } from './color-column.js';

describe('color column', () => {
  it('normalises hex forms', () => {
    expect(normalizeGridColor('#FA0')).toBe('#ffaa00');
    expect(normalizeGridColor('00ff00')).toBe('#00ff00');
    expect(normalizeGridColor('red')).toBeUndefined();
  });
  it('restricts to the palette unless custom is allowed', () => {
    expect(validateGridColor('#fff', ['#ffffff']).valid).toBe(true);
    expect(validateGridColor('#123', ['#ffffff']).valid).toBe(false);
    expect(validateGridColor('#123', ['#ffffff'], true).valid).toBe(true);
  });
});
