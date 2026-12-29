import { mkdir, writeFile } from 'node:fs/promises';
import { motionCss } from './dist/motion-css.js';
import { densities, scales, themes as palettes } from './dist/tokens/index.js';
import { themeLayers } from './dist/tokens/theme-layers.js';

/** The palettes the components embed, plus the tokens only the stylesheets carry. */
const themes = Object.fromEntries(
  Object.entries(palettes).map(([name, colors]) => [name, { ...colors, ...themeLayers[name] }]),
);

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

/**
 * `bridge.css`, for an app that is dark by default and marks its light theme
 * with `data-theme="light"`. Import it after `tokens.css`. `data-war-theme`
 * still wins, and `:where()` keeps app overrides on `:root` in charge.
 */
function buildBridge() {
  const scheme = (theme) => {
    const root = `:root:where([data-theme="${theme}"]:not([data-war-theme]))`;
    const selector = `${root}, [data-theme="${theme}"]:where(:not(:root))`;
    return rule(selector, themes[theme], 'color-').replace('{', `{\n  color-scheme: ${theme};`);
  };
  const base = rule(':root:where(:not([data-war-theme]))', themes.dark, 'color-');
  // Charts read their own variables, so each theme boundary points them at the series tokens.
  const series = (prefix, count) =>
    Object.fromEntries(
      Array.from({ length: count }, (_, i) => [
        `${prefix}-${i + 1}`,
        `var(--war-color-series-${(i % 8) + 1})`,
      ]),
    );
  const charts = { ...series('bar-chart-color', 6), ...series('chart-color', 12) };
  return [
    base.replace('{', '{\n  color-scheme: dark;'),
    scheme('light'),
    scheme('dark'),
    rule(':where(:root, [data-theme], [data-war-theme])', charts),
    // The line chart sets its own defaults on its host, so the element is named.
    rule(':where(war-line-chart)', series('linechart-series', 8)),
  ].join('\n');
}

await Promise.all([
  writeFile(new URL('bridge.css', dist), buildBridge()),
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

const { getCalendarStylesheet } = await import('./dist/calendar-css.js');
await mkdir(new URL('calendar/', dist), { recursive: true });
for (const [file, name] of [['war-calendar', 'all'], ['war-calendar-light', 'light'], ['war-calendar-dark', 'dark'], ['war-calendar-structure', 'structure']]) {
  await writeFile(new URL(`calendar/${file}.css`, dist), getCalendarStylesheet(name));
}
