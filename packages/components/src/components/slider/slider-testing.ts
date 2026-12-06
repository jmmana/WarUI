import type { WarSliderDebugState } from './slider-model.js';

export interface WarSliderTestableElement extends HTMLElement {
  disabled?: boolean;
  readOnly?: boolean;
  updateComplete: Promise<boolean>;
  getValue(): number | string | Date;
  getRawValue(): number;
  getState(): WarSliderDebugState;
}

export interface DragWarSliderOptions {
  /** Number of intermediate pointermove steps (default 4). */
  steps?: number;
  /** Pointer ID to dispatch (default 1). */
  pointerId?: number;
  /** Assert `role="slider"` and `aria-valuenow` match after drag (default true). */
  verifyA11y?: boolean;
}

export interface PressWarSliderKeyOptions {
  shiftKey?: boolean;
  altKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
  repeat?: number;
  verifyA11y?: boolean;
}

function getThumbElement(el: WarSliderTestableElement): HTMLElement {
  const thumb = el.shadowRoot?.querySelector<HTMLElement>('.thumb');
  if (!thumb) {
    throw new Error('WarSlider thumb element not rendered.');
  }
  return thumb;
}

function getTrackElement(el: WarSliderTestableElement): HTMLElement {
  const track = el.shadowRoot?.querySelector<HTMLElement>('.track');
  if (!track) {
    throw new Error('WarSlider track element not rendered.');
  }
  return track;
}

function assertThumbA11y(el: WarSliderTestableElement): void {
  const thumb = getThumbElement(el);
  const role = thumb.getAttribute('role');
  if (role !== 'slider') {
    throw new Error(`Expected thumb role="slider", received "${role}".`);
  }
  const valueNow = thumb.getAttribute('aria-valuenow');
  if (valueNow === null || valueNow === '') {
    throw new Error('Expected thumb aria-valuenow attribute to be populated.');
  }
  if (!thumb.getAttribute('aria-label') && !thumb.getAttribute('aria-labelledby')) {
    throw new Error('Expected thumb to expose an accessible name (aria-label or aria-labelledby).');
  }
}

/** Simulates a pointer drag along the slider track to `targetValue` and awaits Lit update completion. */
export async function dragWarSliderTo(
  el: WarSliderTestableElement,
  targetValue: number,
  options: DragWarSliderOptions = {},
): Promise<number> {
  await el.updateComplete;
  const state = el.getState();
  if (state.disabled || state.readOnly) {
    return state.rawValue;
  }
  if (options.verifyA11y !== false) {
    assertThumbA11y(el);
  }

  const track = getTrackElement(el);
  const rect = track.getBoundingClientRect();
  const effectiveWidth = rect.width > 0 ? rect.width : 200;
  const effectiveHeight = rect.height > 0 ? rect.height : 20;
  const left = rect.width > 0 ? rect.left : 0;
  const top = rect.height > 0 ? rect.top : 0;
  const restoreRect =
    rect.width > 0
      ? null
      : (() => {
          const orig = track.getBoundingClientRect.bind(track);
          track.getBoundingClientRect = () => ({
            left,
            top,
            right: left + effectiveWidth,
            bottom: top + effectiveHeight,
            width: effectiveWidth,
            height: effectiveHeight,
            x: left,
            y: top,
            toJSON: () => ({}),
          });
          return orig;
        })();

  try {
    const span = state.max - state.min;
    const clampRatio = (val: number) =>
      span <= 0 ? 0 : Math.min(1, Math.max(0, (val - state.min) / span));
    const toClient = (ratio: number) => {
      const reversed = state.direction === 'rtl' && state.orientation === 'horizontal';
      if (state.orientation === 'vertical') {
        const y = top + (1 - ratio) * effectiveHeight;
        return { clientX: left + effectiveWidth / 2, clientY: y };
      }
      const visualRatio = reversed ? 1 - ratio : ratio;
      return {
        clientX: left + visualRatio * effectiveWidth,
        clientY: top + effectiveHeight / 2,
      };
    };

    const startRatio = clampRatio(state.rawValue);
    const endRatio = clampRatio(targetValue);
    const steps = Math.max(1, options.steps ?? 4);
    const pointerId = options.pointerId ?? 1;

    const startPt = toClient(startRatio);
    track.dispatchEvent(
      new PointerEvent('pointerdown', {
        pointerId,
        button: 0,
        clientX: startPt.clientX,
        clientY: startPt.clientY,
        bubbles: true,
        composed: true,
      }),
    );

    for (let i = 1; i <= steps; i += 1) {
      const ratio = startRatio + ((endRatio - startRatio) * i) / steps;
      const pt = toClient(ratio);
      track.dispatchEvent(
        new PointerEvent('pointermove', {
          pointerId,
          clientX: pt.clientX,
          clientY: pt.clientY,
          bubbles: true,
          composed: true,
        }),
      );
    }

    const endPt = toClient(endRatio);
    track.dispatchEvent(
      new PointerEvent('pointerup', {
        pointerId,
        button: 0,
        clientX: endPt.clientX,
        clientY: endPt.clientY,
        bubbles: true,
        composed: true,
      }),
    );

    await el.updateComplete;
    return el.getRawValue();
  } finally {
    if (restoreRect) {
      track.getBoundingClientRect = restoreRect;
    }
  }
}

/** Simulates pressing a key on the slider thumb one or more times and awaits update completion. */
export async function pressWarSliderKey(
  el: WarSliderTestableElement,
  key: string,
  options: PressWarSliderKeyOptions = {},
): Promise<number> {
  await el.updateComplete;
  if (options.verifyA11y !== false) {
    assertThumbA11y(el);
  }
  const thumb = getThumbElement(el);
  const count = Math.max(1, options.repeat ?? 1);
  for (let i = 0; i < count; i += 1) {
    thumb.dispatchEvent(
      new KeyboardEvent('keydown', {
        key,
        shiftKey: Boolean(options.shiftKey),
        altKey: Boolean(options.altKey),
        ctrlKey: Boolean(options.ctrlKey),
        metaKey: Boolean(options.metaKey),
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    thumb.dispatchEvent(
      new KeyboardEvent('keyup', {
        key,
        shiftKey: Boolean(options.shiftKey),
        altKey: Boolean(options.altKey),
        ctrlKey: Boolean(options.ctrlKey),
        metaKey: Boolean(options.metaKey),
        bubbles: true,
        composed: true,
      }),
    );
  }
  await el.updateComplete;
  return el.getRawValue();
}

/** Simulates clicking the slider track at a normalized `[0, 1]` ratio. */
export async function clickWarSliderTrack(
  el: WarSliderTestableElement,
  ratio: number,
): Promise<number> {
  await el.updateComplete;
  const state = el.getState();
  const clamped = Math.min(1, Math.max(0, ratio));
  const target = state.min + clamped * (state.max - state.min);
  return dragWarSliderTo(el, target, { steps: 1 });
}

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
export const WarSliderTesting = {
  dragTo: dragWarSliderTo,
  pressKey: pressWarSliderKey,
  clickTrack: clickWarSliderTrack,
  assertState: assertWarSliderState,
} as const;
