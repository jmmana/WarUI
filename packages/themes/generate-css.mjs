import { mkdir, writeFile } from 'node:fs/promises';
import { motionCss } from './dist/motion-css.js';
import { densities, scales, themes } from './dist/tokens/index.js';

const dist = new URL('./dist/', import.meta.url);
await mkdir(new URL('themes/', dist), { recursive: true });

function rule(selector, tokens, prefix = '') {
  const declarations = Object.entries(tokens)
    .map(([name, value]) => `  --war-${prefix}${name}: ${value};`)
    .join('\n');
  return `${selector} {\n${declarations}\n}\n`;
}

function media(query, css) {
  return `@media (${query}) {\n${css
    .trimEnd()
    .split('\n')
    .map((line) => `  ${line}`)
    .join('\n')}\n}\n`;
}

/**
 * Native date, time and select controls follow `color-scheme`, which is inherited
 * into shadow roots. It is never set on the document root, so the page canvas of
 * an application does not change.
 */
const scheme = (selector, value) => `${selector} {\n  color-scheme: ${value};\n}\n`;

const explicitThemes = Object.entries(themes).map(([theme, colors]) => [
  theme,
  rule(
    `[data-war-theme="${theme}"], war-empty-state[theme="${theme}"]`,
    colors,
    'color-',
  ) +
    scheme(
      `:where([data-war-theme="${theme}"]:not(:root), [data-war-theme="${theme}"] body)`,
      // The high contrast palette has a black surface.
      theme === 'light' ? 'light' : 'dark',
    ),
]);
const declarations = [
  rule(':root', { ...scales, ...densities.normal }),
  rule(':root', themes.light, 'color-'),
  media(
    'prefers-color-scheme: dark',
    // :where() keeps the specificity of `:root`, so app overrides still win.
    rule(':root:where(:not([data-war-theme]))', themes.dark, 'color-') +
      scheme(':where(:root:where(:not([data-war-theme])) body)', 'dark'),
  ),
  rule('war-empty-state[theme="auto"]', themes.light, 'color-'),
  media(
    'prefers-color-scheme: dark',
    rule('war-empty-state[theme="auto"]', themes.dark, 'color-'),
  ),
  ...explicitThemes.map(([, css]) => css),
  ...Object.entries(densities).map(([density, tokens]) =>
    rule(`[data-war-density="${density}"]`, tokens),
  ),
  media(
    'prefers-reduced-motion: reduce',
    rule(':root', {
      'duration-fast': '0ms',
      'duration-normal': '0ms',
      'duration-slow': '0ms',
    }),
  ),
];

await Promise.all([
  writeFile(new URL('tokens.css', dist), declarations.join('\n')),
  writeFile(new URL('motion.css', dist), motionCss),
  rule('war-empty-state[theme="auto"]', themes.light, 'color-'),
  media(
    'prefers-color-scheme: dark',
    rule('war-empty-state[theme="auto"]', themes.dark, 'color-'),
  ),
  ...explicitThemes.map(([theme, css]) =>
    writeFile(new URL(`themes/${theme}.css`, dist), css),
  ),
]);
