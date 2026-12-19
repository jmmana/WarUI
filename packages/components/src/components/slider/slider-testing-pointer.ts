import type { WarSliderTestableElement, DragWarSliderOptions, PressWarSliderKeyOptions } from './slider-testing-types.js';
import { assertThumbA11y, getTrackElement, getThumbElement } from './slider-testing-queries.js';
import type { WarSliderDebugState } from './slider-keymap-text.js';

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
    stubTrackRect(rect, track, left, top, effectiveWidth, effectiveHeight);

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

    dispatchDragEvents(clampRatio, state, targetValue, options, toClient, track);

    await el.updateComplete;
    return el.getRawValue();
  } finally {
    if (restoreRect) {
      track.getBoundingClientRect = restoreRect;
    }
  }
}


/** Gives a zero-size track a fallback rect and returns the function that restores it. */
function stubTrackRect(rect: DOMRect, track: HTMLElement, left: number, top: number, effectiveWidth: number, effectiveHeight: number) {
  return rect.width > 0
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
}

/** Dispatches the pointer down, move and up events of a drag. */
function dispatchDragEvents(clampRatio: (val: number) => number, state: WarSliderDebugState, targetValue: number, options: DragWarSliderOptions, toClient: (ratio: number) => { clientX: number; clientY: number; }, track: HTMLElement) {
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
    })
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
      })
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
    })
  );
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
