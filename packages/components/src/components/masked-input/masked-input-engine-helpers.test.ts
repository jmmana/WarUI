// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { palettes } from '@warlockcode/warui-themes';
import {
  applySlots,
  bestMask,
  compileMask,
  explainMask,
  remainingPattern,
  sanitizeText,
  stripAccents,
} from './mask-engine.js';
import { createMaskedInputTheme } from './extras.js';

describe('mask engine helpers', () => {
  it('picks the mask that accepts the most of the typed text', () => {
    expect(bestMask('1234', ['aaaa', '9999'])).toBe('9999');
    expect(bestMask('x', [])).toBe('');
  });

  it('explains a mask in words with an example', () => {
    const { text, example } = explainMask(compileMask('999-aa'));
    expect(text.length).toBeGreaterThan(0);
    expect(example.length).toBeGreaterThan(0);
  });

  it('shows what is still missing of a mask', () => {
    const slots = compileMask('999-9999');
    const { display } = applySlots('55', slots);
    expect(remainingPattern(display, slots).length).toBeGreaterThan(0);
  });

  it('strips markup, control characters and accents', () => {
    expect(sanitizeText('a<b>c\u0007d\u200Be')).toBe('acde');
    expect(stripAccents('canción')).toBe('cancion');
  });

  it('derives a field theme with enough contrast', () => {
    const theme = createMaskedInputTheme({
      color: palettes.blues.colors[3], // a brand hex from the theme palette; the engine parses hex only
      radius: '4px',
    });
    expect(theme.contrast).toBeGreaterThanOrEqual(3);
    expect(theme.css).toContain('{');
    expect(Object.keys(theme.tokens).length).toBeGreaterThan(0);
  });
});
