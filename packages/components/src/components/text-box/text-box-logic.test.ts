import { expect, it } from 'vitest';
import {
  applyMask,
  count,
  counterState,
  counterText,
  filterCharacters,
  maskPlaceholder,
  normaliseLineEndings,
  transformCase,
} from './text-box-logic.js';

it('formats a phone mask and skips typed literals', () => {
  const result = applyMask('(55) 1234', '(99) 9999-9999');
  expect(result.display).toBe('(55) 1234');
  expect(result.raw).toBe('551234');
  expect(result.complete).toBe(false);
  expect(applyMask('5512345678', '(99) 9999-9999').display).toBe(
    '(55) 1234-5678',
  );
});

it('rejects characters the slot does not accept', () => {
  const result = applyMask('a1b2', '99');
  expect(result.display).toBe('12');
  expect(result.rejected).toBe(2);
  expect(result.complete).toBe(true);
});

it('escapes tokens as literals and keeps the caret by accepted characters', () => {
  expect(applyMask('12', '\\99-99').display).toBe('91-2');
  expect(applyMask('1234', '99-99', { caretRaw: 2 }).caret).toBe(2);
  expect(applyMask('1234', '99-99', { caretRaw: 3 }).caret).toBe(4);
});

it('draws the placeholder for what is missing', () => {
  expect(maskPlaceholder('99/99', 1)).toBe('_/__');
});

it('filters, transforms and counts', () => {
  expect(filterCharacters('a1b2-c3', '[0-9]')).toBe('123');
  expect(transformCase('aBc', 'upper')).toBe('ABC');
  expect(count('👨‍👩‍👧 hi', 'character')).toBe(4);
  expect(count('one two  three', 'word')).toBe(3);
  expect(count('é', 'byte')).toBe(2);
  expect(normaliseLineEndings('a\r\nb\rc')).toBe('a\nb\nc');
  expect(counterText(3, 10, 'used')).toBe('3 / 10');
  expect(counterText(3, 10, 'remaining')).toBe('7');
  expect(counterState(9, 10)).toBe('warning');
  expect(counterState(11, 10)).toBe('over');
});
