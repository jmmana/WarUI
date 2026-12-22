import { cubicBezier, DIAGRAM_EASING_PRESETS } from '../diagram/animation.js';

/** Milliseconds, or the name of a `--war-duration-*` token. */
export type MotionDuration = number | 'fast' | 'normal' | 'slow';

/** A `--war-easing-*` token name, `linear`, four bezier points or a function. */
export type MotionEasing =
  | 'standard'
  | 'enter'
  | 'exit'
  | 'linear'
  | readonly [number, number, number, number]
  | ((progress: number) => number);

const DURATIONS = { fast: 120, normal: 200, slow: 320 } as const;
const EASINGS = {
  standard: 'ease-in-out',
  enter: 'ease-out',
  exit: 'ease-in',
} as const;

/** Reads a custom property of the element, or of the document root. */
function readToken(name: string, element?: Element): string {
  const target = element ?? globalThis.document?.documentElement;
  if (!target) return '';
  const view = target.ownerDocument.defaultView;
  return view?.getComputedStyle(target).getPropertyValue(name).trim() ?? '';
}

/** Turns a duration or a token name into milliseconds. */
export function resolveMotionDuration(
  duration: MotionDuration = 'normal',
  element?: Element,
): number {
  if (typeof duration === 'number') return Math.max(0, duration || 0);
  const value = readToken(`--war-duration-${duration}`, element);
  const amount = Number.parseFloat(value);
  if (!Number.isFinite(amount)) return DURATIONS[duration];
  return Math.max(0, value.endsWith('ms') ? amount : amount * 1000);
}

/** Parses a CSS easing keyword or `cubic-bezier()`. */
function parseEasing(value: string): ((t: number) => number) | undefined {
  const preset =
    DIAGRAM_EASING_PRESETS[value as keyof typeof DIAGRAM_EASING_PRESETS];
  if (preset) return cubicBezier(...preset);
  if (value === 'ease') return cubicBezier(0.25, 0.1, 0.25, 1);
  const points = /^cubic-bezier\((.+)\)$/.exec(value)?.[1]?.split(',');
  const [a, b, c, d] = (points ?? []).map(Number);
  if (points?.length !== 4) return undefined;
  return cubicBezier(a!, b!, c!, d!);
}

/** Turns an easing or a token name into a progress function. */
export function resolveMotionEasing(
  easing: MotionEasing = 'standard',
  element?: Element,
): (progress: number) => number {
  if (typeof easing === 'function') return easing;
  if (typeof easing !== 'string') return cubicBezier(...easing);
  if (easing === 'linear') return (progress) => progress;
  return (
    parseEasing(readToken(`--war-easing-${easing}`, element)) ??
    parseEasing(EASINGS[easing])!
  );
}
