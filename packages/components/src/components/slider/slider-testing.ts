import type { WarSliderDebugState } from './slider-model.js';

export type WarSliderTestFramework =
  | 'vanilla'
  | 'react'
  | 'angular'
  | 'vue'
  | 'blazor';

export interface WarSliderTestableElement extends HTMLElement {
  value?: number | string | Date | null;
  defaultValue?: number | string | Date | null;
  min?: number | string | Date | null;
  max?: number | string | Date | null;
  step?: number | null;
  label?: string;
  disabled?: boolean;
  readOnly?: boolean;
  floating?: boolean;
  popoverOpen?: boolean;
  stops?: readonly (string | number | Record<string, unknown>)[] | null;
  marks?: readonly (number | { value: number | string | Date; label?: string })[] | null;
  adapter?: {
    fromModel: (model: unknown) => number | string | Date | null | undefined;
    toModel: (value: number | string | Date, previousModel?: unknown) => unknown;
  } | null;
  model?: unknown;
  updateComplete: Promise<boolean>;
  getValue(): number | string | Date;
  getRawValue(): number;
  getState(): WarSliderDebugState;
  getPortalRoot?(): ShadowRoot | null;
  openPopover?(): void;
  closePopover?(restoreFocus?: boolean): void;
  reset?(): void;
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

function getQueryRoot(el: WarSliderTestableElement): ShadowRoot | HTMLElement {
  const portalRoot = el.getPortalRoot?.();
  if (portalRoot?.querySelector('[role="slider"]')) {
    return portalRoot;
  }
  return el.shadowRoot ?? el;
}

function getThumbElement(el: WarSliderTestableElement): HTMLElement {
  const root = getQueryRoot(el);
  const thumb =
    root.querySelector<HTMLElement>('[role="slider"]') ??
    el.shadowRoot?.querySelector<HTMLElement>('[role="slider"]');
  if (!thumb) {
    throw new Error('WarSlider accessible role="slider" thumb element not rendered.');
  }
  return thumb;
}

function getTrackElement(el: WarSliderTestableElement): HTMLElement {
  const root = getQueryRoot(el);
  const thumb = getThumbElement(el);
  const track =
    thumb.closest<HTMLElement>('[part~="track"]') ??
    root.querySelector<HTMLElement>('[part~="track"]') ??
    root.querySelector<HTMLElement>('.track');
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

/** Triggers a user interaction via accessible controls/queries without relying on internal DOM selectors. */
export async function interactWarSlider(
  el: WarSliderTestableElement,
  action: WarSliderTestAction,
): Promise<number> {
  await el.updateComplete;
  switch (action.type) {
    case 'drag':
      return dragWarSliderTo(el, action.value, {
        steps: action.steps,
        verifyA11y: action.verifyA11y,
      });
    case 'key':
      return pressWarSliderKey(el, action.key, {
        shiftKey: action.shiftKey,
        altKey: action.altKey,
        repeat: action.repeat,
        verifyA11y: action.verifyA11y,
      });
    case 'track':
      return clickWarSliderTrack(el, action.ratio);
    case 'increment':
      return pressWarSliderKey(el, 'ArrowRight', { repeat: action.steps ?? 1 });
    case 'decrement':
      return pressWarSliderKey(el, 'ArrowLeft', { repeat: action.steps ?? 1 });
    case 'open-popover': {
      const trigger = el.shadowRoot?.querySelector<HTMLButtonElement>(
        'button[aria-haspopup="dialog"]',
      );
      if (trigger) {
        trigger.click();
      } else {
        el.openPopover?.();
      }
      await el.updateComplete;
      return el.getRawValue();
    }
    case 'close-popover': {
      const root = getQueryRoot(el);
      const dialog = root.querySelector<HTMLElement>('[role="dialog"]');
      const closeBtn = dialog?.querySelector<HTMLButtonElement>(
        '[part="popover-close"]',
      );
      if (closeBtn) {
        closeBtn.click();
      } else {
        el.closePopover?.(true);
      }
      await el.updateComplete;
      return el.getRawValue();
    }
    case 'apply-popover': {
      const root = getQueryRoot(el);
      const dialog = root.querySelector<HTMLElement>('[role="dialog"]');
      const applyBtn = dialog?.querySelector<HTMLButtonElement>(
        '[part="popover-apply"]',
      );
      applyBtn?.click();
      await el.updateComplete;
      return el.getRawValue();
    }
    case 'preset': {
      const buttons = [
        ...(el.shadowRoot?.querySelectorAll<HTMLButtonElement>(
          '[part="preset"]',
        ) ?? []),
      ];
      const targetBtn =
        action.label !== undefined
          ? buttons.find((b) => b.textContent?.trim() === action.label)
          : buttons[action.index ?? 0];
      if (!targetBtn) {
        throw new Error('Matching preset button not found.');
      }
      targetBtn.click();
      await el.updateComplete;
      return el.getRawValue();
    }
    case 'reset': {
      el.reset?.();
      await el.updateComplete;
      return el.getRawValue();
    }
  }
}

/** Reads both the model state and accessible ARIA attributes from a `<war-slider>`. */
export function readWarSliderState(
  el: WarSliderTestableElement,
): WarSliderAccessibleSnapshot {
  const state = el.getState();
  const root = getQueryRoot(el);
  const thumb = root.querySelector<HTMLElement>('[role="slider"]');
  const dialog = root.querySelector<HTMLElement>('[role="dialog"]');
  return {
    ...state,
    role: thumb?.getAttribute('role') ?? null,
    ariaValueNow: thumb?.getAttribute('aria-valuenow') ?? null,
    ariaValueText: thumb?.getAttribute('aria-valuetext') ?? null,
    ariaValueMin: thumb?.getAttribute('aria-valuemin') ?? null,
    ariaValueMax: thumb?.getAttribute('aria-valuemax') ?? null,
    ariaLabel:
      thumb?.getAttribute('aria-label') ??
      thumb?.getAttribute('aria-labelledby') ??
      null,
    ariaInvalid: thumb?.getAttribute('aria-invalid') ?? null,
    portalOpen: Boolean(dialog),
  };
}

export interface WarSliderTestUtils {
  readonly framework: WarSliderTestFramework;
  setData: typeof setWarSliderData;
  interact: typeof interactWarSlider;
  readState: typeof readWarSliderState;
  dragTo: typeof dragWarSliderTo;
  pressKey: typeof pressWarSliderKey;
  clickTrack: typeof clickWarSliderTrack;
  assertState: typeof assertWarSliderState;
  /** Resolves a `<war-slider>` host from a rendered framework wrapper container using accessible queries. */
  findSlider: (container: ParentNode) => WarSliderTestableElement;
}

/** Creates framework-scoped WarSlider testing helpers (for React, Angular, Vue, Blazor, or plain JS). */
export function createWarSliderTestUtils(
  framework: WarSliderTestFramework = 'vanilla',
): WarSliderTestUtils {
  return {
    framework,
    setData: setWarSliderData,
    interact: interactWarSlider,
    readState: readWarSliderState,
    dragTo: dragWarSliderTo,
    pressKey: pressWarSliderKey,
    clickTrack: clickWarSliderTrack,
    assertState: assertWarSliderState,
    findSlider(container: ParentNode): WarSliderTestableElement {
      const candidate =
        container.querySelector<WarSliderTestableElement>('war-slider') ??
        Array.from(container.querySelectorAll<HTMLElement>('*')).find((node) =>
          Boolean(node.shadowRoot?.querySelector('[role="slider"]')),
        );
      if (!candidate) {
        throw new Error(
          `Could not locate WarSlider element in ${framework} test container.`,
        );
      }
      return candidate as WarSliderTestableElement;
    },
  };
}

/** Default framework-agnostic WarSlider testing utility bundle. */
export const warSliderTestUtils: WarSliderTestUtils =
  createWarSliderTestUtils('vanilla');

/** Bundled testing helpers for `WarSlider`. */
export const WarSliderTesting = {
  dragTo: dragWarSliderTo,
  pressKey: pressWarSliderKey,
  clickTrack: clickWarSliderTrack,
  assertState: assertWarSliderState,
  setData: setWarSliderData,
  interact: interactWarSlider,
  readState: readWarSliderState,
  forFramework: createWarSliderTestUtils,
} as const;
