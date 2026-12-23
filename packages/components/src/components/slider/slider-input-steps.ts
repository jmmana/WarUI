import type { WarSliderMark, NormalizedSliderMark, WarSliderValueType, WarSliderKeyAction, WarSliderWheelModifier } from './slider-option-types.js';
import { decimalPlaces } from './slider-value-parsing.js';

/** Normalizes mark entries into sorted numeric positions within `[min, max]`. */
export function normalizeMarks(
  marks: ReadonlyArray<number | WarSliderMark> | null | undefined,
  parseInput: (input: number | string | Date) => number | null,
  min: number,
  max: number,
): NormalizedSliderMark[] {
  if (!marks || !Array.isArray(marks) || marks.length === 0) return [];
  const resolved: NormalizedSliderMark[] = [];
  for (const item of marks as readonly (number | WarSliderMark)[]) {
    const raw =
      typeof item === 'number'
        ? item
        : item && typeof item === 'object'
          ? parseInput(item.value)
          : null;
    if (raw === null || !Number.isFinite(raw)) continue;
    if (raw < min || raw > max) continue;
    const label =
      typeof item === 'object' && item && typeof item.label === 'string'
        ? item.label
        : '';
    resolved.push({ rawValue: raw, label });
  }
  resolved.sort((a, b) => a.rawValue - b.rawValue);
  return resolved;
}


/** Pulls a raw numeric value onto the nearest magnet target within `radius`. */
export function applyMagnetSnap(
  raw: number,
  targets: readonly NormalizedSliderMark[],
  radius: number,
): { value: number; snapped: boolean; target: NormalizedSliderMark | null } {
  if (targets.length === 0 || !Number.isFinite(radius) || radius <= 0) {
    return { value: raw, snapped: false, target: null };
  }
  let nearest: NormalizedSliderMark | null = null;
  let nearestDist = Infinity;
  for (const target of targets) {
    const dist = Math.abs(raw - target.rawValue);
    if (dist <= radius && dist < nearestDist) {
      nearestDist = dist;
      nearest = target;
    }
  }
  if (!nearest) return { value: raw, snapped: false, target: null };
  return { value: nearest.rawValue, snapped: true, target: nearest };
}


/** Resolves the fine step size used with fine modifiers and precision drags. */
export function resolveFineStep(
  fineStepInput: number | null | undefined,
  baseStep: number,
  type: WarSliderValueType,
  stopCount: number,
): number {
  if (stopCount > 0) return 1;
  if (
    typeof fineStepInput === 'number' &&
    Number.isFinite(fineStepInput) &&
    fineStepInput > 0
  ) {
    return fineStepInput;
  }
  if (type === 'number') {
    const scaled = baseStep / 10;
    const places = Math.min(10, decimalPlaces(baseStep) + 1);
    return Number(scaled.toFixed(places));
  }
  return Math.max(1, Math.round(baseStep / 10));
}


/** Resolves the coarse step size used with coarse modifiers and PageUp/PageDown. */
export function resolveCoarseStep(
  coarseStepInput: number | null | undefined,
  baseStep: number,
  span: number,
  stopCount: number,
): number {
  if (
    typeof coarseStepInput === 'number' &&
    Number.isFinite(coarseStepInput) &&
    coarseStepInput > 0
  ) {
    return coarseStepInput;
  }
  if (stopCount > 0) return 1;
  if (span <= 0) return baseStep;
  return Math.min(span, baseStep * 10);
}


/** Resolves a key press to a slider action, accounting for custom keymap, orientation, and reversal. */
export function resolveKeyAction(
  key: string,
  customKeymap: Readonly<Record<string, string>> | null | undefined,
  vertical: boolean,
  visuallyReversed: boolean,
): WarSliderKeyAction | null {
  const mapped = customKeymap?.[key];
  const validMapped =
    mapped === 'increment' ||
    mapped === 'decrement' ||
    mapped === 'pageUp' ||
    mapped === 'pageDown' ||
    mapped === 'min' ||
    mapped === 'max' ||
    mapped === 'reset' ||
    mapped === 'dismiss' ||
    mapped === 'tooltip'
      ? mapped
      : null;

  if (validMapped) return validMapped;

  switch (key) {
    case 'ArrowRight':
      return !vertical && visuallyReversed ? 'decrement' : 'increment';
    case 'ArrowLeft':
      return !vertical && visuallyReversed ? 'increment' : 'decrement';
    case 'ArrowUp':
      return vertical && visuallyReversed ? 'decrement' : 'increment';
    case 'ArrowDown':
      return vertical && visuallyReversed ? 'increment' : 'decrement';
    case 'PageUp':
      return 'pageUp';
    case 'PageDown':
      return 'pageDown';
    case 'Home':
      return 'min';
    case 'End':
      return 'max';
    default:
      return null;
  }
}


/** Checks whether the required modifier key is held on a wheel event. */
export function matchesWheelModifier(
  event: Pick<WheelEvent, 'shiftKey' | 'altKey' | 'ctrlKey' | 'metaKey'>,
  modifier: WarSliderWheelModifier,
): boolean {
  switch (modifier) {
    case 'none':
      return true;
    case 'shift':
      return event.shiftKey;
    case 'alt':
      return event.altKey;
    case 'ctrl':
      return event.ctrlKey;
    case 'meta':
      return event.metaKey;
    default:
      return false;
  }
}


/** Converts wheel deltaX/deltaY across pixel, line, and page deltaMode into normalized units. */
export function normalizeWheelDelta(
  event: Pick<WheelEvent, 'deltaX' | 'deltaY' | 'deltaMode'>,
  visuallyReversed: boolean,
): number {
  const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1;
  const dy = -event.deltaY * scale;
  const dx = (visuallyReversed ? -event.deltaX : event.deltaX) * scale;
  return Math.abs(dy) >= Math.abs(dx) ? dy : dx;
}


/** Interpolates `{value}`, `{raw}`, `{percent}`, `{min}`, `{max}`, and `{zone}` placeholders in a template. */
export function applyValueTemplate(
  template: string,
  vars: {
    value: string;
    raw?: number;
    percent?: string;
    min?: string;
    max?: string;
    zone?: string;
  },
): string {
  return template
    .replace(/\{value\}/g, vars.value)
    .replace(/\{raw\}/g, vars.raw !== undefined ? String(vars.raw) : vars.value)
    .replace(/\{percent\}/g, vars.percent ?? '')
    .replace(/\{min\}/g, vars.min ?? '')
    .replace(/\{max\}/g, vars.max ?? '')
    .replace(/\{zone\}/g, vars.zone ?? '');
}
