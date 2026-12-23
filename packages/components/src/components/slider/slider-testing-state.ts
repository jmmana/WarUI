import type { WarSliderDebugState } from './slider-model.js';
import type { WarSliderTestableElement } from './slider-testing-types.js';
import { assertThumbA11y } from './slider-testing-queries.js';

/** Asserts that `el.getState()` matches all supplied partial properties and thumb ARIA invariants. */
export function assertWarSliderState(
  el: WarSliderTestableElement,
  expected: Partial<WarSliderDebugState>,
): void {
  const actual = el.getState();
  assertThumbA11y(el);
  for (const [key, expectedVal] of Object.entries(expected)) {
    const actualVal = (actual as unknown as Record<string, unknown>)[key];
    if (expectedVal !== actualVal) {
      throw new Error(
        `WarSlider state mismatch for "${key}": expected ${JSON.stringify(expectedVal)}, got ${JSON.stringify(actualVal)}.`,
      );
    }
  }
}


/** Bundled testing helpers for `WarSlider`. */
export interface WarSliderTestData {
  value?: number | string | Date | null;
  defaultValue?: number | string | Date | null;
  min?: number | string | Date | null;
  max?: number | string | Date | null;
  step?: number | null;
  label?: string;
  disabled?: boolean;
  readOnly?: boolean;
  stops?: readonly (string | number | Record<string, unknown>)[] | null;
  marks?: readonly (number | { value: number | string | Date; label?: string })[] | null;
  model?: unknown;
}


export type WarSliderTestAction =
  | { type: 'drag'; value: number; steps?: number; verifyA11y?: boolean }
  | { type: 'key'; key: string; shiftKey?: boolean; altKey?: boolean; repeat?: number; verifyA11y?: boolean }
  | { type: 'track'; ratio: number }
  | { type: 'increment'; steps?: number }
  | { type: 'decrement'; steps?: number }
  | { type: 'open-popover' }
  | { type: 'close-popover' }
  | { type: 'apply-popover' }
  | { type: 'preset'; label?: string; index?: number }
  | { type: 'reset' };


export interface WarSliderAccessibleSnapshot extends WarSliderDebugState {
  role: string | null;
  ariaValueNow: string | null;
  ariaValueText: string | null;
  ariaValueMin: string | null;
  ariaValueMax: string | null;
  ariaLabel: string | null;
  ariaInvalid: string | null;
  portalOpen: boolean;
}


/** Sets data/properties on a `<war-slider>` element and awaits Lit update completion (fake-timer safe). */
export async function setWarSliderData(
  el: WarSliderTestableElement,
  data: WarSliderTestData,
): Promise<WarSliderDebugState> {
  await el.updateComplete;
  if (data.label !== undefined) el.label = data.label;
  if (data.min !== undefined) el.min = data.min;
  if (data.max !== undefined) el.max = data.max;
  if (data.step !== undefined) el.step = data.step;
  if (data.stops !== undefined) el.stops = data.stops;
  if (data.marks !== undefined) el.marks = data.marks;
  if (data.disabled !== undefined) el.disabled = data.disabled;
  if (data.readOnly !== undefined) el.readOnly = data.readOnly;
  if (data.defaultValue !== undefined) el.defaultValue = data.defaultValue;
  if (data.model !== undefined) el.model = data.model;
  if (data.value !== undefined) el.value = data.value;
  await el.updateComplete;
  return el.getState();
}
