/**
 * Brand themes of the dashboard: a name, a built-in or registered theme it
 * extends and the `--war-dash-*` tokens it changes. Register one and set
 * `theme` to its name. Nothing here leaves the page.
 */
import { themes } from '@warlockcode/warui-themes';
import { devWarn } from '../../base/dev-warn.js';
import type { ResolvedTheme } from '../../base/theme-scope.js';

export interface DashboardThemeInput {
  extends?: string;
  tokens?: Record<string, string>;
}

export interface DashboardTheme {
  readonly name: string;
  readonly extends: string;
  readonly tokens: Readonly<Record<string, string>>;
}

const registry = new Map<string, DashboardTheme>();

const isBuiltInTheme = (name: string): name is ResolvedTheme =>
  Object.hasOwn(themes, name);

/** True for a token a theme may hold: a dashboard name and a value that loads nothing and closes no rule. */
const isSafe = ([name, value]: [string, string]): boolean =>
  /^--war-dash-[\w-]+$/.test(name) && !/url\(|expression\(|[;{}<]/i.test(value);

/** Describes a theme; tokens that are not allowed are left out with a warning. */
export function createDashboardTheme(
  name: string,
  input: DashboardThemeInput = {},
): DashboardTheme {
  if (!/^[a-z][\w-]*$/i.test(name) || isBuiltInTheme(name) || name === 'auto')
    throw new Error(`"${name}" cannot name a theme`);
  const entries = Object.entries(input.tokens ?? {});
  for (const [token, value] of entries)
    if (!isSafe([token, value]) || !isValid(token, value))
      devWarn('dashboard-layout', `theme "${name}": ${token} is not valid`);
  return {
    name,
    extends: input.extends ?? 'light',
    tokens: Object.fromEntries(
      entries.filter((e) => isSafe(e) && isValid(...e)),
    ),
  };
}

/** False only for a colour token whose value the browser does not read as a colour. */
function isValid(token: string, value: string): boolean {
  if (!/(color|-bg|-border|-outline)(-hover)?$/.test(token)) return true;
  const css = globalThis.CSS;
  return /var\(/.test(value) || !css?.supports || css.supports('color', value);
}

/** The built-in theme at the root of an `extends` chain; throws on a circle or an unknown name. */
function getBaseTheme(theme: DashboardTheme): ResolvedTheme {
  const seen = new Set([theme.name]);
  let next = theme.extends;
  while (!isBuiltInTheme(next)) {
    const parent = registry.get(next);
    if (seen.has(next) || !parent)
      throw new Error(
        `theme "${theme.name}" ${seen.has(next) ? 'extends itself' : `extends the unknown "${next}"`}`,
      );
    seen.add(next);
    next = parent.extends;
  }
  return next;
}

/** Makes a theme usable as `theme="name"`; a name used twice is replaced with a warning. */
export function setDashboardTheme(theme: DashboardTheme): void {
  getBaseTheme(theme);
  if (registry.has(theme.name))
    devWarn('dashboard-layout', `theme "${theme.name}" is replaced`);
  registry.set(theme.name, theme);
}

/** The tokens of a theme over those of every theme it extends. */
function getMergedTokens(theme: DashboardTheme): Record<string, string> {
  const parent = registry.get(theme.extends);
  return { ...(parent && getMergedTokens(parent)), ...theme.tokens };
}

/** A registered theme with its built-in base and all its tokens. */
export function getDashboardTheme(
  name: string,
): { base: ResolvedTheme; tokens: Record<string, string> } | undefined {
  const theme = registry.get(name);
  return theme && { base: getBaseTheme(theme), tokens: getMergedTokens(theme) };
}

/** The declarations of a registered theme; empty for any other name. */
export function getDashboardThemeCss(name: string): string {
  return Object.entries(getDashboardTheme(name)?.tokens ?? {})
    .map(([token, value]) => `${token}:${value}`)
    .join(';');
}

/** Every dashboard colour token of a theme, so an export looks the same on any page. */
function getColorTokens(name: string): Record<string, string> {
  const custom = getDashboardTheme(name);
  const palette =
    themes[custom?.base ?? (isBuiltInTheme(name) ? name : 'light')];
  const { surface, primary, border } = palette;
  const text = palette['on-surface'];
  const mix = (color: string, share: number) =>
    `color-mix(in srgb, ${color} ${share}%, transparent)`;
  return {
    '--war-dash-tile-bg': surface,
    '--war-dash-tile-color': text,
    '--war-dash-tile-border': border,
    '--war-dash-title-color': text,
    '--war-dash-handle-color': border,
    '--war-dash-handle-color-hover': primary,
    '--war-dash-focus-color': primary,
    '--war-dash-placeholder-bg': mix(primary, 20),
    '--war-dash-placeholder-outline': primary,
    '--war-dash-placeholder-invalid-bg': mix(text, 15),
    '--war-dash-placeholder-invalid-outline': text,
    ...custom?.tokens,
  };
}

/** A theme as CSS under its own selector, or as JSON that `createDashboardTheme` takes back. */
export function formatDashboardTheme(
  name: string,
  format: 'css' | 'json' = 'css',
): string {
  if (format === 'json') {
    const theme = registry.get(name);
    return JSON.stringify(
      { name, extends: theme?.extends ?? name, tokens: theme?.tokens ?? {} },
      null,
      2,
    );
  }
  const body = Object.entries(getColorTokens(name))
    .map(([token, value]) => `  ${token}: ${value};`)
    .join('\n');
  return `war-dashboard-layout[theme='${name}'] {\n${body}\n}`;
}

function getLuminance(color: string): number | undefined {
  const hex = /^#([\da-f]{6})$/i.exec(color.trim())?.[1];
  if (!hex) return undefined;
  const [r, g, b] = [0, 2, 4].map((at) => {
    const c = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

export interface DashboardContrast {
  pair: string;
  ratio: number;
  needs: number;
}

/** The colour pairs of a theme under the WCAG minimum; pairs that are not plain hex colours are skipped. */
export function getContrastFailures(name: string): DashboardContrast[] {
  const tokens = getColorTokens(name);
  const bg = getLuminance(tokens['--war-dash-tile-bg']!);
  const text = name === 'high-contrast' ? 7 : 4.5;
  return (
    [
      ['--war-dash-title-color', text],
      ['--war-dash-tile-color', text],
      ['--war-dash-focus-color', 3],
    ] as const
  ).flatMap(([token, needs]) => {
    const fg = getLuminance(tokens[token]!);
    if (bg === undefined || fg === undefined) return [];
    const ratio = (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
    return ratio < needs ? [{ pair: token, ratio, needs }] : [];
  });
}
