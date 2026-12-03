import { unsafeCSS, type CSSResult } from 'lit';

/**
 * Shared visual vocabulary for WarUI components.
 *
 * - `tone` is the semantic colour role.
 * - `appearance` is the fill treatment.
 * - `size` is the shared t-shirt scale (a component may support a subset).
 * - `shape` is the corner treatment.
 * - `variant` is NOT shared: it is the structural type owned by each component.
 * - `status` is reserved for presence in Avatar.
 *
 * @public Treat these names as semver-stable.
 */
export const WAR_TONES = [
  'primary',
  'neutral',
  'success',
  'warning',
  'danger',
  'info',
] as const;

/** Fill treatment: solid, border only, or tinted container. */
export const WAR_APPEARANCES = ['filled', 'outlined', 'soft'] as const;

/** Shared size scale. */
export const WAR_SIZES = ['xs', 'sm', 'md', 'lg', 'xl'] as const;

/** Corner treatment. */
export const WAR_SHAPES = ['circle', 'rounded', 'square', 'pill'] as const;

/** Semantic colour role: `primary | neutral | success | warning | danger | info`. */
export type WarTone = (typeof WAR_TONES)[number];

/** Fill treatment: `filled | outlined | soft`. */
export type WarAppearance = (typeof WAR_APPEARANCES)[number];

/** Shared size scale: `xs | sm | md | lg | xl`. */
export type WarSize = (typeof WAR_SIZES)[number];

/** Corner treatment: `circle | rounded | square | pill`. */
export type WarShape = (typeof WAR_SHAPES)[number];

/**
 * Returns `value` when it is one of `allowed` (case-sensitive), otherwise
 * `fallback`. Never throws, whatever the input.
 */
export function enumOr<T extends string, F = T>(
  value: unknown,
  allowed: readonly T[],
  fallback: F,
): T | F {
  return typeof value === 'string' &&
    (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

/**
 * Clamps a finite number into `[min, max]`. Non-numbers, `NaN` and infinities
 * resolve to `fallback` (default `min`), which is clamped as well. Swapped
 * bounds are normalised.
 */
export function clamp(
  n: unknown,
  min: number,
  max: number,
  fallback?: number,
): number {
  const low = Math.min(min, max);
  const high = Math.max(min, max);
  const safe = (value: unknown): value is number =>
    typeof value === 'number' && Number.isFinite(value);
  const value = safe(n) ? n : safe(fallback) ? fallback : low;
  return Math.min(high, Math.max(low, value));
}

const prefixPattern = /^[a-z][a-z0-9-]*$/;

/**
 * CSS that maps `:host([tone])` and `:host([appearance])` to
 * `--war-<prefix>-fill`, `--war-<prefix>-text` and `--war-<prefix>-stroke`
 * using only `--war-color-*` tokens. Without a tone the primary tone applies.
 * The optional fallback provides a CSS value when a shared color token is missing.
 * `prefix` must match `/^[a-z][a-z0-9-]*$/`; anything else throws.
 */
export function toneStyles(
  prefix: string,
  fallback?: (color: string) => string,
): CSSResult {
  if (typeof prefix !== 'string' || !prefixPattern.test(prefix)) {
    throw new TypeError(`Invalid tone style prefix: ${String(prefix)}`);
  }
  const fill = `--war-${prefix}-fill`;
  const text = `--war-${prefix}-text`;
  const stroke = `--war-${prefix}-stroke`;
  const color = (name: string): string =>
    fallback
      ? `var(--war-color-${name}, ${fallback(name)})`
      : `var(--war-color-${name})`;
  const rule = (selector: string, f: string, t: string, s: string): string =>
    `${selector} { ${fill}: ${f}; ${text}: ${t}; ${stroke}: ${s}; }`;
  const appearance = (tone: WarTone, kind: WarAppearance): string[] =>
    kind === 'outlined'
      ? [color('surface'), color(tone), color(tone)]
      : kind === 'soft'
        ? [
            color(`${tone}-container`),
            color(`on-${tone}-container`),
            color(`${tone}-container`),
          ]
        : [color(tone), color(`on-${tone}`), color(tone)];
  const rules: string[] = [];
  for (const kind of ['outlined', 'soft'] as const) {
    const [f, t, s] = appearance('primary', kind) as [string, string, string];
    rules.push(rule(`:host([appearance='${kind}'])`, f, t, s));
  }
  for (const tone of WAR_TONES) {
    const [f, t, s] = appearance(tone, 'filled') as [string, string, string];
    rules.push(rule(`:host([tone='${tone}'])`, f, t, s));
  }
  for (const tone of WAR_TONES) {
    for (const kind of WAR_APPEARANCES) {
      const [f, t, s] = appearance(tone, kind) as [string, string, string];
      rules.push(
        rule(`:host([tone='${tone}'][appearance='${kind}'])`, f, t, s),
      );
    }
  }
  return unsafeCSS(rules.join('\n'));
}
