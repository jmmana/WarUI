import { clamp } from '../../base/variants.js';

/** Why the button is (not) shown. */
export const WAR_BACK_TO_TOP_REASONS = [
  'threshold',
  'top',
  'scroll-up',
  'scroll-down',
  'manual',
  'page-length',
  'footer',
  'section',
  'jump',
  'container',
  'responsive',
] as const;

export type WarBackToTopReason = (typeof WAR_BACK_TO_TOP_REASONS)[number];

export const DEFAULT_THRESHOLD_PX = 300;

/**
 * Resolves `threshold` to pixels. A number or `"120"`/`"120px"` is pixels;
 * `"40%"` is a share of the scrollable distance. Unparseable input falls back
 * to 300px, negatives to 0 and percentages are limited to 0-100.
 */
export function thresholdPx(value: unknown, scrollable: number): number {
  const text = typeof value === 'number' ? String(value) : value;
  const match =
    typeof text === 'string'
      ? /^\s*(-?\d+(?:\.\d+)?|-?\.\d+)\s*(px|%)?\s*$/i.exec(text)
      : null;
  if (!match) return DEFAULT_THRESHOLD_PX;
  const amount = Number(match[1]);
  if (!Number.isFinite(amount)) return DEFAULT_THRESHOLD_PX;
  if (match[2] === '%') {
    return (clamp(amount, 0, 100) / 100) * Math.max(0, scrollable);
  }
  return Math.max(0, amount);
}

/** Tracks the scroll direction with a tolerance so jitter and bounce are ignored. */
export class DirectionTracker {
  direction: 'up' | 'down' | null = null;
  private extreme: number | undefined;

  reset(): void {
    this.direction = null;
    this.extreme = undefined;
  }

  update(top: number, tolerance: number): 'up' | 'down' | null {
    const reference = this.extreme ?? top;
    if (this.direction !== 'up' && top < reference - tolerance) {
      this.direction = 'up';
      this.extreme = top;
    } else if (this.direction !== 'down' && top > reference + tolerance) {
      this.direction = 'down';
      this.extreme = top;
    } else if (this.direction === 'down') {
      this.extreme = Math.max(reference, top);
    } else if (this.direction === 'up') {
      this.extreme = Math.min(reference, top);
    } else {
      this.extreme = reference;
    }
    return this.direction;
  }
}

export interface AppearanceInput {
  containerMissing: boolean;
  manual: boolean | undefined;
  top: number;
  scrollHeight: number;
  client: number;
  thresholdPx: number;
  showOnUp: boolean;
  direction: 'up' | 'down' | null;
  minPageRatio: number;
  hideForFooter: boolean;
  /** `undefined` when no `show-in` rule is active. */
  inSection: boolean | undefined;
  jumped: boolean;
  /** A responsive rule hides the button. */
  hiddenByRule?: boolean;
}

/** Pure visibility decision; the first matching rule wins. */
export function decide(input: AppearanceInput): {
  want: boolean;
  reason: WarBackToTopReason;
} {
  if (input.containerMissing) return { want: false, reason: 'container' };
  if (input.manual !== undefined) {
    return { want: input.manual, reason: 'manual' };
  }
  if (input.hiddenByRule) return { want: false, reason: 'responsive' };
  if (
    input.minPageRatio > 0 &&
    input.scrollHeight < input.client * input.minPageRatio
  ) {
    return { want: false, reason: 'page-length' };
  }
  if (input.hideForFooter) return { want: false, reason: 'footer' };
  if (input.inSection === false) return { want: false, reason: 'section' };
  if (input.jumped && input.top > 0) return { want: true, reason: 'jump' };
  if (input.top <= input.thresholdPx) return { want: false, reason: 'top' };
  if (input.showOnUp) {
    return input.direction === 'up'
      ? { want: true, reason: 'scroll-up' }
      : {
          want: false,
          reason: input.direction === 'down' ? 'scroll-down' : 'top',
        };
  }
  return { want: true, reason: 'threshold' };
}
