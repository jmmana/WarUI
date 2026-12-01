export type BackdropVariant = 'none' | 'dim' | 'blur' | 'custom';

export const DEFAULT_BACKDROP_OPACITY = 0.5;
export const DEFAULT_BACKDROP_BLUR = 8;
/** Forced-colors mode never renders the backdrop more faintly than this. */
export const FORCED_COLORS_MIN_OPACITY = 0.25;
/** Color used by the 'custom' variant. */
export const BACKDROP_COLOR_TOKEN = '--war-command-palette-backdrop-color';

export interface BackdropOptions {
  backdrop?: BackdropVariant;
  backdropOpacity?: number;
  /** Blur radius in pixels. */
  backdropBlur?: number;
}

export interface BackdropEnv {
  supportsBackdropFilter: boolean;
  forcedColors: boolean;
}

export interface ResolvedBackdrop {
  /** False for 'none': no overlay element should be rendered. */
  render: boolean;
  /** Effective variant after fallbacks. */
  variant: BackdropVariant;
  /** Style properties in camelCase, ready for Object.assign(el.style, ...). */
  style: Record<string, string>;
}

const VARIANTS: readonly string[] = ['none', 'dim', 'blur', 'custom'];

function clamp(
  value: number | undefined,
  min: number,
  max: number,
  fallback: number,
): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;
}

export function detectBackdropEnv(win: Window): BackdropEnv {
  const css = win.CSS as CSS | undefined;
  return {
    supportsBackdropFilter:
      typeof css?.supports === 'function' &&
      (css.supports('backdrop-filter', 'blur(1px)') ||
        css.supports('-webkit-backdrop-filter', 'blur(1px)')),
    forcedColors:
      typeof win.matchMedia === 'function' &&
      win.matchMedia('(forced-colors: active)').matches,
  };
}

export function resolveBackdrop(
  options: BackdropOptions,
  env: BackdropEnv,
): ResolvedBackdrop {
  const requested: BackdropVariant =
    options.backdrop && VARIANTS.includes(options.backdrop)
      ? options.backdrop
      : 'dim';
  if (requested === 'none') return { render: false, variant: 'none', style: {} };

  const opacity = clamp(
    options.backdropOpacity,
    0,
    1,
    DEFAULT_BACKDROP_OPACITY,
  );
  if (env.forcedColors) {
    return {
      render: true,
      variant: requested,
      style: {
        backgroundColor: 'CanvasText',
        opacity: String(Math.max(opacity, FORCED_COLORS_MIN_OPACITY)),
        forcedColorAdjust: 'none',
      },
    };
  }
  if (requested === 'custom') {
    return {
      render: true,
      variant: 'custom',
      style: {
        backgroundColor: `color-mix(in srgb, var(${BACKDROP_COLOR_TOKEN}, #000) ${opacity * 100}%, transparent)`,
      },
    };
  }

  const variant =
    requested === 'blur' && !env.supportsBackdropFilter ? 'dim' : requested;
  const style: Record<string, string> = {
    backgroundColor: `rgb(0 0 0 / ${opacity})`,
  };
  if (variant === 'blur') {
    const blur = clamp(
      options.backdropBlur,
      0,
      Number.POSITIVE_INFINITY,
      DEFAULT_BACKDROP_BLUR,
    );
    style.backdropFilter = `blur(${blur}px)`;
    style.webkitBackdropFilter = `blur(${blur}px)`;
  }
  return { render: true, variant, style };
}

/** Dispatches the cancelable `war-backdrop-click` event. False means canceled. */
export function dispatchBackdropClick(
  host: EventTarget,
  originalEvent: MouseEvent,
): boolean {
  return host.dispatchEvent(
    new CustomEvent('war-backdrop-click', {
      detail: { originalEvent },
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
}

export interface BackdropClickOptions {
  /** Whether a click closes the palette. Evaluated at click time. */
  closeOnBackdropClick: () => boolean;
  /** Emits backdropClick before closing. Return false if it was canceled. */
  notify: (event: MouseEvent) => boolean;
  close: () => void;
}

/**
 * A click only counts when the press and the release both happened on the
 * backdrop, so a drag that starts inside the palette never closes it.
 */
export function createBackdropGestures(
  backdrop: EventTarget,
  options: BackdropClickOptions,
): { pointerdown(event: Event): void; click(event: MouseEvent): void } {
  let armed = false;
  return {
    pointerdown(event) {
      armed = event.target === backdrop;
    },
    click(event) {
      const valid = armed && event.target === backdrop;
      armed = false;
      if (!valid) return;
      if (options.notify(event) && options.closeOnBackdropClick()) {
        options.close();
      }
    },
  };
}

/** Wires the gestures to a backdrop element and hides it from assistive tech. */
export function bindBackdropClick(
  backdrop: HTMLElement,
  options: BackdropClickOptions,
): () => void {
  const gestures = createBackdropGestures(backdrop, options);
  const doc = backdrop.ownerDocument;
  backdrop.setAttribute('aria-hidden', 'true');
  backdrop.removeAttribute('tabindex');
  doc.addEventListener('pointerdown', gestures.pointerdown, true);
  backdrop.addEventListener('click', gestures.click);
  return () => {
    doc.removeEventListener('pointerdown', gestures.pointerdown, true);
    backdrop.removeEventListener('click', gestures.click);
  };
}