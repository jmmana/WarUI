// @vitest-environment node

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expect, test } from 'vitest';
import { cardTokens } from './card.js';

test('CARD-A08-F01: every card token is documented with a --war-card- name, a category and a fallback', () => {
  expect(cardTokens.length).toBeGreaterThan(35);
  const names = cardTokens.map((token) => token.name);
  expect(new Set(names).size).toBe(names.length);
  for (const token of cardTokens) {
    expect(token.name).toMatch(/^--war-card-[a-z0-9-]+$/);
    expect(token.description).not.toBe('');
    expect(token.property).not.toBe('');
    expect(token.default).not.toBe('');
    expect(['paint', 'layout']).toContain(token.affects);
  }
});

test('CARD-A08-F06: elevation levels 1 to 5 each have a shadow token and level 0 has none', () => {
  const shadows = cardTokens.filter((token) => token.category === 'elevation');
  expect(shadows.map((token) => token.name)).toEqual(
    [1, 2, 3, 4, 5].map((n) => `--war-card-shadow-${n}`),
  );
  expect(shadows.every((token) => token.affects === 'paint')).toBe(true);
  expect(cardTokens.some((token) => token.name === '--war-card-shadow-0')).toBe(
    false,
  );
});

test('CARD-A08-F10: colour, shadow and motion tokens only repaint while spacing, border width and type reflow', () => {
  const effect = (name: string) =>
    cardTokens.find((token) => token.name === name)?.affects;
  for (const name of [
    'background',
    'foreground',
    'border-color',
    'shadow-3',
    'duration',
    'radius',
  ])
    expect(effect(`--war-card-${name}`), name).toBe('paint');
  for (const name of [
    'padding',
    'gap',
    'border-width',
    'font-size',
    'title-size',
    'min-height',
  ])
    expect(effect(`--war-card-${name}`), name).toBe('layout');
});

test('CARD-A08-F03/F07/F12: high-contrast, motion and print token sets are present', () => {
  const by = (category: string) =>
    cardTokens
      .filter((token) => token.category === category)
      .map((token) => token.name);
  expect(by('high-contrast')).toEqual([
    '--war-card-hc-border-color',
    '--war-card-hc-border-width',
  ]);
  expect(by('motion')).toEqual(['--war-card-duration', '--war-card-easing']);
  expect(by('print')).toEqual([
    '--war-card-print-background',
    '--war-card-print-foreground',
    '--war-card-print-border-color',
    '--war-card-print-border-width',
  ]);
});

test('CARD-A08-F11: the component inspector lists exactly the documented tokens', () => {
  const source = ['card-tokens-visual.ts', 'card-tokens-behavior.ts']
    .map((file) =>
      readFileSync(
        fileURLToPath(
          new URL(
            `../../../components/src/components/card/${file}`,
            import.meta.url,
          ),
        ),
        'utf8',
      ),
    )
    .join('\n');
  const inComponent = [
    ...source.matchAll(/name: '(--war-card-[a-z0-9-]+)'/g),
  ].map((match) => match[1]);
  expect(inComponent).toEqual(cardTokens.map((token) => token.name));
});

test('CARD-A08-F01: token defaults are built from base tokens', () => {
  for (const token of cardTokens.filter(
    (t) => t.category === 'color' && t.name !== '--war-card-nested-background',
  ))
    expect(token.default).toMatch(/^var\(--war-/);
});
