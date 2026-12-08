import { expect, it } from 'vitest';
import { generatePassphrase, generatePassword } from './generator.js';
import {
  crackTime,
  estimatePassword,
  hasPersonal,
  hasRepeat,
  hasSequence,
  isCommon,
} from './strength.js';

it('scores weak and strong values and detects patterns', () => {
  expect(estimatePassword('password').score).toBe(0);
  expect(estimatePassword('T7#kq!Vz9m@Lp2xR').score).toBe(4);
  expect(isCommon('Qwerty')).toBe(true);
  expect(hasRepeat('xxaaa')).toBe(true);
  expect(hasSequence('x4321')).toBe(true);
  expect(hasPersonal('anna2026', ['anna@example.com'])).toBe(true);
  expect(crackTime(80).unit).toBe('year');
});

it('generates deterministically from an injected source', () => {
  expect(generatePassword(12, () => 0)).toHaveLength(12);
  expect(generatePassphrase(3, '.', () => 0)).toBe('amber.amber.amber');
});
