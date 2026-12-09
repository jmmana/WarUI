// @vitest-environment node

import { expect, test } from 'vitest';
import { tooltipTokens } from './tooltip.js';

test('TOOL-A08-F01: every tooltip token has a --war-tooltip- name, a category, a property and a fallback', () => {
  const names = tooltipTokens.map((token) => token.name);
  expect(new Set(names).size).toBe(names.length);
  expect(names.length).toBeGreaterThan(25);
  for (const token of tooltipTokens) {
    expect(token.name).toMatch(/^--war-tooltip-[a-z0-9-]+$/);
    expect(token.property).not.toBe('');
    expect(token.default).not.toBe('');
    expect(token.description).not.toBe('');
  }
});

test('TOOL-A08-F03: the high-contrast tokens are documented', () => {
  const names = tooltipTokens.map((token) => token.name);
  expect(names).toContain('--war-tooltip-hc-border-width');
  expect(names).toContain('--war-tooltip-hc-border-color');
});
