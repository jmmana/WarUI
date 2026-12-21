/** One part of a stacked, multi-task, step or legend display. */
export interface ProgressPart {
  value: number;
  label?: string;
  /** Theme colour name (`primary`, `success`, ...) or a `var(--x)` reference. */
  color?: string;
  description?: string;
}

/** A coloured band starting at `from`. */
export interface ProgressZone {
  from: number;
  color?: string;
  label?: string;
}

/** A named point on the track. */
export interface ProgressMarker {
  value: number;
  label?: string;
}

const palette = ['primary', 'success', 'warning', 'danger'] as const;

/**
 * Resolves a colour name to a theme token; unknown input uses the palette.
 * @exception sync-public-contract: exported function progressColor is public API; callers read its result at once.
 */
export function progressColor(color: string | undefined, index = 0): string {
  if (color?.startsWith('var(')) return color;
  const name = /^[a-z-]+$/.test(color ?? '')
    ? color
    : palette[index % palette.length];
  return `var(--war-color-${name})`;
}

/**
 * Percentage that never reads 100 before completion nor 0 once started.
 * @exception default-path
 */
export function progressPercent(
  ratio: number,
  precision = 0,
  mode: 'floor' | 'round' | 'ceil' = 'floor',
): number {
  const digits = Math.min(6, Math.max(0, Math.trunc(precision) || 0));
  const factor = 10 ** digits;
  const scaled = Number((ratio * 100 * factor).toFixed(6));
  const percent =
    (mode === 'round'
      ? Math.round(scaled)
      : mode === 'ceil'
        ? Math.ceil(scaled)
        : Math.floor(scaled)) / factor;
  if (ratio < 1 && percent >= 100) return 100 - 1 / factor;
  if (ratio > 0 && percent <= 0) return 1 / factor;
  return percent;
}

/**
 * `m:ss` or `h:mm:ss` with locale digits.
 * @exception sync-public-contract: exported function progressDuration is public API; callers read its result at once.
 */
export function progressDuration(ms: number, locale = 'en'): string {
  const total = Math.max(0, Math.round(ms / 1000));
  const pad = new Intl.NumberFormat(locale, { minimumIntegerDigits: 2 });
  const plain = new Intl.NumberFormat(locale);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  const seconds = pad.format(total % 60);
  return hours
    ? `${plain.format(hours)}:${pad.format(minutes)}:${seconds}`
    : `${plain.format(minutes)}:${seconds}`;
}

/**
 * Speed (units per second) and remaining time from timed samples.
 * @exception sync-public-contract: exported function progressEstimate is public API; callers read its result at once.
 */
export function progressEstimate(
  samples: readonly { at: number; value: number }[],
  max: number,
): { speed: number; remaining: number } | null {
  const first = samples[0];
  const last = samples.at(-1);
  if (!first || !last || last.at <= first.at || last.value <= first.value)
    return null;
  const speed = ((last.value - first.value) / (last.at - first.at)) * 1000;
  return { speed, remaining: (Math.max(0, max - last.value) / speed) * 1000 };
}

/**
 * Accented, padded copy of a string for layout testing.
 * @exception sync-public-contract: exported function progressPseudoLocalize is public API; callers read its result at once.
 */
export function progressPseudoLocalize(text: string): string {
  const accents: Record<string, string> = {
    a: 'á',
    e: 'é',
    i: 'í',
    o: 'ó',
    u: 'ú',
    n: 'ñ',
    c: 'ç',
  };
  const body = text.replace(/\{[\w-]+\}|[aeiounc]/g, (m) => accents[m] ?? m);
  return `[${body} ${'~'.repeat(Math.ceil(text.length / 3))}]`;
}

/** Custom properties that restyle a progress bar, for export or brand kits. */
export const progressTokens: readonly string[] = [
  '--war-progress-bar-track',
  '--war-progress-bar-fill',
  '--war-progress-bar-buffer',
  '--war-progress-bar-error-color',
  '--war-progress-bar-success-color',
  '--war-progress-bar-track-size',
  '--war-progress-bar-radius',
  '--war-progress-bar-duration',
  '--war-progress-bar-easing',
  '--war-progress-bar-font-size',
];

/**
 * CSS text for a selector, built from token values (no inline styles needed).
 * @exception sync-public-contract: exported function progressThemeCss is public API; callers read its result at once.
 */
export function progressThemeCss(
  selector: string,
  values: Readonly<Record<string, string>>,
): string {
  const body = Object.entries(values)
    .filter(([name]) => progressTokens.includes(name))
    .map(([name, value]) => `${name}:${value.replace(/[;{}]/g, '')};`)
    .join('');
  return `${selector}{${body}}`;
}
