import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { contrastRatio } from './color.js';
import { themes as palettes } from './palette.js';
import { themeLayers } from './theme-layers.js';

const themes = {
  light: { ...palettes.light, ...themeLayers.light },
  dark: { ...palettes.dark, ...themeLayers.dark },
  'high-contrast': { ...palettes['high-contrast'], ...themeLayers['high-contrast'] },
};

test('every series colour reads on the surface levels of its theme', () => {
  for (const [name, colors] of Object.entries(themes))
    for (let series = 1; series <= 8; series++) {
      const color = colors[`series-${series}` as keyof typeof colors];
      for (const level of ['surface', 'surface-canvas', 'surface-sunken'] as const)
        expect(contrastRatio(color, colors[level]), `${name} series-${series} on ${level}`)
          .toBeGreaterThanOrEqual(3);
    }
});

test('text reads on every surface level', () => {
  for (const colors of Object.values(themes))
    for (const level of ['canvas', 'sunken', 'raised', 'overlay'] as const)
      expect(contrastRatio(colors['on-surface'], colors[`surface-${level}`]))
        .toBeGreaterThanOrEqual(4.5);
});

test('the bridge is dark by default and light under data-theme="light"', () => {
  const root = join(import.meta.dirname, '../..');
  if (!existsSync(join(root, 'dist/bridge.css'))) execFileSync('pnpm', ['run', 'build'], { cwd: root });
  const css = readFileSync(join(root, 'dist/bridge.css'), 'utf8');
  expect(css).toMatch(/^:root:where\(:not\(\[data-war-theme\]\)\) \{\n  color-scheme: dark;/);
  expect(css).toContain('[data-theme="light"]:where(:not(:root)) {\n  color-scheme: light;');
  expect(css).toContain('--war-bar-chart-color-1: var(--war-color-series-1);');
});
