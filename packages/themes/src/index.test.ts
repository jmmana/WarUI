import { expect, test } from 'vitest';
import { VERSION } from './index.js';

test('exports the scaffold version', () => {
  expect(VERSION).toBe('0.0.0');
});
