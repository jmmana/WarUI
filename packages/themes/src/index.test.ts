import { expect, test } from 'vitest';
import { VERSION } from './index.js';

test('exports the scaffold version', () => {
  expect(VERSION).toBe('0.0.0');
});

import { exportTokens } from './index.js';

test('exportTokens writes every colour of a theme as CSS text and validates input', () => {
  const css = exportTokens('dark', '[data-war-theme="dark"]');
  expect(css).toContain('[data-war-theme="dark"] {');
  expect(css).toContain('--war-color-border-subtle: #334155;');
  expect(css).toContain('--war-font-size-xs');
  expect(() => exportTokens('nope' as 'light')).toThrow(RangeError);
  expect(() => exportTokens('light', 'a{}')).toThrow(TypeError);
});
