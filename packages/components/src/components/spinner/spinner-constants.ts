import { css } from 'lit';

export const TYPES = ['ring', 'dots', 'bars', 'pulse', 'orbit', 'text'] as const;

export const DOT_MOTIONS = ['bounce', 'pulse', 'orbit'] as const;

export const BAR_LAYOUTS = ['linear', 'radial'] as const;

export const ARTWORK_MOTIONS = ['rotate', 'pulse', 'bounce', 'none'] as const;

export const IMAGE_MOTIONS = ['fade', 'scale', 'turn', 'none'] as const;

export const LABEL_POSITIONS = ['center', 'outside'] as const;

export const LABEL_SIDES = ['top', 'bottom', 'start', 'end'] as const;

export const VARIANTS = [
  'primary',
  'neutral',
  'success',
  'warning',
  'danger',
  'inverse',
] as const;

export const COLORS = [
  'primary',
  'neutral',
  'success',
  'warning',
  'danger',
  'current',
] as const;

export const SCRIMS = ['dim', 'blur', 'clear'] as const;


/** Largest stroke (viewBox units) of `xs` and `sm`, which keeps the centre of the ring open. */
export const SMALL_STROKE_LIMIT = 40;

export const STROKE_CAPS = ['round', 'square', 'flat'] as const;

export const EASINGS = [
  'linear',
  'ease',
  'ease-in',
  'ease-out',
  'ease-in-out',
  'steps',
] as const;

export const VERTICAL_ALIGNS = [
  'baseline',
  'middle',
  'text-top',
  'text-bottom',
  'top',
  'bottom',
] as const;

export const ALIGNS = ['center', 'start', 'end', 'top', 'bottom'] as const;

export const OUTCOMES = ['success', 'error'] as const;

export const TRANSITIONS = ['fade', 'scale', 'none'] as const;

export const DEFAULT_ENTER_MS = 200;

export const DEFAULT_LEAVE_MS = 150;

export const DEFAULT_BACKDROP_OPACITY = 0.7;

export const DEFAULT_OUTCOME_MS = 1500;

export const DEFAULT_SLOW_AFTER_MS = 5000;

export const DEFAULT_TRANSITION_MS = 300;

export const DEFAULT_DURATION_MS = 1000;


export const MIN_MESSAGE_INTERVAL_MS = 1000;

export const STEP_COUNT = 12;

export function supportsColor(value: string): boolean {
  const css = (globalThis as { CSS?: { supports?: (p: string, v: string) => boolean } }).CSS;
  return css?.supports?.('color', value) ?? true;
}

export const attributeUnlessFalse = {
  fromAttribute: (value: string | null) => value !== 'false',
  toAttribute: (value: unknown) => (value ? '' : 'false'),
};
