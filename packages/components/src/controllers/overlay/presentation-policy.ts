import { canFocus, type InitialFocusTarget } from '../focus-utils.js';

/** Presentation modes of the command palette. */
export type PresentationMode =
  'modal' | 'inline' | 'popover' | 'drawer' | 'sheet';

/** 'auto' restores the opener, 'none' leaves focus alone, anything else is a CSS selector. */
export type RestoreFocusSetting = 'auto' | 'none' | (string & {});

export interface FocusScrollPolicy {
  initialFocus: InitialFocusTarget;
  restoreFocus: RestoreFocusSetting;
  trapFocus: boolean;
  lockScroll: boolean;
  preserveScrollbarGap: boolean;
}

/**
 * Per-mode defaults.
 *
 * | mode    | trapFocus | lockScroll | preserveScrollbarGap | initialFocus | restoreFocus |
 * | ------- | --------- | ---------- | -------------------- | ------------ | ------------ |
 * | modal   | on        | on         | on                   | input        | auto         |
 * | drawer  | on        | on         | on                   | input        | auto         |
 * | sheet   | on        | on         | on                   | input        | auto         |
 * | popover | off       | off        | off                  | input        | auto         |
 * | inline  | off       | off        | off                  | none         | none         |
 *
 * Non-modal modes (popover, inline) never trap focus, even when asked to.
 */
export const FOCUS_SCROLL_DEFAULTS: Readonly<
  Record<PresentationMode, Readonly<FocusScrollPolicy>>
> = {
  modal: {
    initialFocus: 'input',
    restoreFocus: 'auto',
    trapFocus: true,
    lockScroll: true,
    preserveScrollbarGap: true,
  },
  drawer: {
    initialFocus: 'input',
    restoreFocus: 'auto',
    trapFocus: true,
    lockScroll: true,
    preserveScrollbarGap: true,
  },
  sheet: {
    initialFocus: 'input',
    restoreFocus: 'auto',
    trapFocus: true,
    lockScroll: true,
    preserveScrollbarGap: true,
  },
  popover: {
    initialFocus: 'input',
    restoreFocus: 'auto',
    trapFocus: false,
    lockScroll: false,
    preserveScrollbarGap: false,
  },
  inline: {
    initialFocus: 'none',
    restoreFocus: 'none',
    trapFocus: false,
    lockScroll: false,
    preserveScrollbarGap: false,
  },
};

const MODAL_MODES: ReadonlySet<PresentationMode> = new Set([
  'modal',
  'drawer',
  'sheet',
]);

/** Merges author overrides over the mode defaults. */
export function resolveFocusScrollPolicy(
  mode: PresentationMode,
  overrides: Partial<FocusScrollPolicy> = {},
): FocusScrollPolicy {
  const base = FOCUS_SCROLL_DEFAULTS[mode];
  return {
    initialFocus: overrides.initialFocus ?? base.initialFocus,
    restoreFocus: overrides.restoreFocus ?? base.restoreFocus,
    trapFocus:
      MODAL_MODES.has(mode) && (overrides.trapFocus ?? base.trapFocus),
    lockScroll: overrides.lockScroll ?? base.lockScroll,
    preserveScrollbarGap:
      overrides.preserveScrollbarGap ?? base.preserveScrollbarGap,
  };
}

/**
 * Returns the element itself when it can take focus, otherwise the nearest
 * focusable ancestor (crossing shadow roots), otherwise undefined.
 */
export function nearestFocusable(
  element: HTMLElement | null | undefined,
): HTMLElement | undefined {
  let node: HTMLElement | null = element ?? null;
  while (node) {
    if (node.isConnected && node.tabIndex >= 0 && canFocus(node)) return node;
    const root: Node = node.getRootNode();
    node =
      node.parentElement ??
      (root instanceof ShadowRoot && root.host instanceof HTMLElement
        ? root.host
        : null);
  }
  return undefined;
}

export interface RestoreTargetOptions {
  restoreFocus: RestoreFocusSetting;
  /** The element that had focus when the palette opened. */
  origin?: HTMLElement | null;
  document: Document;
}

/**
 * Chain: custom selector (when it resolves to a focusable element), then the
 * origin, then the origin's nearest focusable ancestor. Returns undefined when
 * focus should stay where it is.
 */
export function resolveRestoreTarget(
  options: RestoreTargetOptions,
): HTMLElement | undefined {
  const { restoreFocus, origin, document } = options;
  if (restoreFocus === 'none') return undefined;
  if (restoreFocus !== 'auto') {
    let custom: HTMLElement | null = null;
    try {
      custom = document.querySelector<HTMLElement>(restoreFocus);
    } catch {
      // An invalid selector falls back to the origin.
    }
    if (custom && custom.tabIndex >= 0 && canFocus(custom)) return custom;
  }
  return nearestFocusable(origin);
}