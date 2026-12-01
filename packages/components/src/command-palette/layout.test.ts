import { expect, test } from 'vitest';
import {
  generateTokenCss,
  layoutParts,
  layoutStyles,
  layoutTokens,
  type LayoutToken,
} from './layout.js';

const cssText = layoutStyles.cssText;

test('every documented token is consumed by the layout styles', () => {
  for (const name of Object.keys(layoutTokens))
    expect(cssText).toContain(`var(${name},`);
});

test('every part has a matching rule', () => {
  for (const part of layoutParts) expect(cssText).toContain(`.${part}`);
});

test('every palette token reference has a var() fallback', () => {
  expect(cssText).not.toMatch(/var\(--war-cp-[a-z-]+\s*\)/);
});

test('layout styles use logical properties only', () => {
  const physical =
    /(margin|padding|border)-(left|right)|(^|[\s;{])(left|right|float|clear)\s*:|text-align\s*:\s*(left|right)/;
  expect(cssText).not.toMatch(physical);
});

test('forced-colors mode drops shadows and uses system colors', () => {
  const block = cssText.slice(cssText.indexOf('@media (forced-colors: active)'));
  expect(block).toContain('box-shadow: none;');
  expect(block).toContain('CanvasText');
  expect(block).toContain('Highlight');
});

test('the focus ring keeps a minimum thickness and a solid style', () => {
  expect(cssText).toContain('outline-style: solid;');
  expect(cssText).toContain('max(');
  expect(cssText).toMatch(/max\(\s*2px,/);
});

test('generated CSS lists overrides in inventory order and scopes the selector', () => {
  const values: Partial<Record<LayoutToken, string>> = {
    '--war-cp-gap': '8px',
    '--war-cp-radius': '4px',
  };
  expect(generateTokenCss(values, '.demo')).toBe(
    '.demo {\n  --war-cp-radius: 4px;\n  --war-cp-gap: 8px;\n}',
  );
  expect(generateTokenCss({})).toBe(':root {\n}');
});

test('generated CSS skips empty and unsafe values', () => {
  expect(
    generateTokenCss({
      '--war-cp-radius': '  ',
      '--war-cp-shadow': 'none; color: red',
      '--war-cp-gap': '6px',
    }),
  ).toBe(':root {\n  --war-cp-gap: 6px;\n}');
});