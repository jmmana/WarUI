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

export { getProgressPercent as progressPercent } from './progress-percent.js';
export { getProgressColor as progressColor } from './progress-color.js';
export {
  formatProgressDuration as progressDuration,
  getProgressEstimate as progressEstimate,
} from './progress-timing.js';

/**
 * Accented, padded copy of a string for layout testing.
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
