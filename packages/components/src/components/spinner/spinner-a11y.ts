import { formatValue, type ValueFormatter } from './spinner-shared.js';

/** Values of the `role` attribute: `auto` picks `progressbar` or `status` from the spinner mode. */
export const ROLE_MODES = ['auto', 'progressbar', 'status', 'none'] as const;
export type WarSpinnerRoleMode = (typeof ROLE_MODES)[number];

/** Progress steps that are spoken, in percent. */
export const MILESTONES = [25, 50, 75, 100] as const;
/** Milliseconds a start announcement waits, so a quick on/off never speaks. */
export const START_DELAY_MS = 200;
export const DEFAULT_ANNOUNCE_INTERVAL_MS = 2500;

/** Reads a `role` attribute; anything unknown means `auto`. */
export function parseRoleMode(value: unknown): WarSpinnerRoleMode {
  return (ROLE_MODES as readonly unknown[]).includes(value)
    ? (value as WarSpinnerRoleMode)
    : 'auto';
}

/** Boolean attribute that is off by default and also off for `"false"`. */
export const attributeOnUnlessFalse = {
  fromAttribute: (value: string | null) => value !== null && value !== 'false',
  toAttribute: (value: unknown) => (value ? '' : 'false'),
};

/** Largest milestone reached by `percent`, or 0. */
export function milestoneFor(percent: number): number {
  let reached = 0;
  for (const step of MILESTONES) if (percent >= step) reached = step;
  return reached;
}

/** `aria-valuetext` from a custom text: a template with `{value}`, `{percent}`, `{min}`, `{max}`, or a literal. */
export function formatValueText(
  template: string,
  value: number,
  min: number,
  max: number,
  formatter?: ValueFormatter,
): string {
  return template.includes('{')
    ? formatValue(template, value, min, max, formatter)
    : template;
}

/** Parses `#rgb` and `#rrggbb` into 0-255 channels. */
export function parseHexColor(
  value: string | undefined | null,
): [number, number, number] | undefined {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec((value ?? '').trim());
  const hex = match?.[1];
  if (!hex) return undefined;
  const full =
    hex.length === 3
      ? [...hex].map((digit) => digit + digit).join('')
      : hex;
  return [0, 2, 4].map((offset) =>
    Number.parseInt(full.slice(offset, offset + 2), 16),
  ) as [number, number, number];
}

/** Parses `#rgb`, `#rrggbb`, or `rgb(r, g, b)` / `rgba(r, g, b, a)` into 0-255 channels. */
export function parseCssColor(
  value: string | undefined | null,
): [number, number, number] | undefined {
  const hex = parseHexColor(value);
  if (hex) return hex;
  const match =
    /^rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i.exec(
      (value ?? '').trim(),
    );
  if (!match) return undefined;
  if (match[4] !== undefined) {
    const alphaRaw = match[4];
    const alpha = alphaRaw.endsWith('%')
      ? Number.parseFloat(alphaRaw) / 100
      : Number.parseFloat(alphaRaw);
    if (!Number.isFinite(alpha) || alpha <= 0) return undefined;
  }
  const channels = [match[1], match[2], match[3]].map((part) => {
    const num = Number.parseFloat(part ?? '');
    return Number.isFinite(num) ? Math.min(255, Math.max(0, Math.round(num))) : -1;
  });
  if (channels.some((channel) => channel < 0)) return undefined;
  return channels as [number, number, number];
}

function luminance([red, green, blue]: readonly [number, number, number]): number {
  const [r = 0, g = 0, b = 0] = [red, green, blue].map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two CSS colours (`#rgb`, `#rrggbb`, `rgb()`); `undefined` when one cannot be parsed. */
export function contrastRatio(
  foreground: string | undefined | null,
  background: string | undefined | null,
): number | undefined {
  const a = parseCssColor(foreground);
  const b = parseCssColor(background);
  if (!a || !b) return undefined;
  const high = Math.max(luminance(a), luminance(b));
  const low = Math.min(luminance(a), luminance(b));
  return (high + 0.05) / (low + 0.05);
}

/**
 * Keeps a polite live region calm: one utterance per interval (the latest
 * pending text wins), an immediate utterance for completion, and a delayed
 * start text that is cancelled when the work ends first.
 */
export class Announcer {
  private last = Number.NEGATIVE_INFINITY;
  private pending: string | undefined;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private startTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly output: (text: string) => void) {}

  /** True while a start text is waiting. */
  get startPending(): boolean {
    return this.startTimer !== undefined;
  }

  /** Speaks `text` now when the interval has passed, otherwise at the end of it. */
  say(text: string, intervalMs: number): void {
    this.cancelStart();
    const wait = this.last + intervalMs - Date.now();
    if (wait <= 0) {
      this.flush(text);
      return;
    }
    this.pending = text;
    this.timer ??= setTimeout(() => {
      this.timer = undefined;
      const next = this.pending;
      this.pending = undefined;
      if (next !== undefined) this.flush(next);
    }, wait);
  }

  /** Speaks `text` at once and drops anything pending. */
  sayNow(text: string): void {
    this.cancelStart();
    this.dropPending();
    this.flush(text);
  }

  /** Speaks `text` after `delayMs` unless `cancelStart()` or another utterance comes first. */
  scheduleStart(text: string, intervalMs: number, delayMs = START_DELAY_MS): void {
    this.cancelStart();
    this.startTimer = setTimeout(() => {
      this.startTimer = undefined;
      this.say(text, intervalMs);
    }, delayMs);
  }

  cancelStart(): void {
    if (this.startTimer !== undefined) clearTimeout(this.startTimer);
    this.startTimer = undefined;
  }

  /** Cancels everything that has not been spoken yet. */
  dispose(): void {
    this.cancelStart();
    this.dropPending();
  }

  private dropPending(): void {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    this.pending = undefined;
  }

  private flush(text: string): void {
    this.last = Date.now();
    this.output(text);
  }
}
