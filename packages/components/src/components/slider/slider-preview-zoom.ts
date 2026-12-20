export type WarSliderPreviewEffectMode =
  | 'brightness'
  | 'contrast'
  | 'saturate'
  | 'hue'
  | 'temperature'
  | 'opacity'
  | 'custom';


export interface WarSliderPreviewEffect {
  mode: WarSliderPreviewEffectMode;
  target?: HTMLElement | string | null;
  label?: string;
  cssProperty?: string;
  filter?: (rawValue: number, ratio: number) => string;
}


const PREVIEW_EFFECT_MODES = new Set<WarSliderPreviewEffectMode>([
  'brightness',
  'contrast',
  'saturate',
  'hue',
  'temperature',
  'opacity',
  'custom',
]);


/** Type guard for live preview effect modes. */
export function isPreviewEffectMode(
  value: unknown,
): value is WarSliderPreviewEffectMode {
  return (
    typeof value === 'string' &&
    PREVIEW_EFFECT_MODES.has(value as WarSliderPreviewEffectMode)
  );
}


/** Lit attribute converter for `preview`: supports string effect names, JSON arrays/objects, or null. */
export const previewConverter = {
  fromAttribute(value: string | null): unknown {
    if (value === null) return null;
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        return JSON.parse(trimmed);
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  },
  toAttribute(value: unknown): string | null {
    if (typeof value === 'string') return value || null;
    return null;
  },
};


/** Maps the ratio from cool to warm filters. */
function resolveTemperatureEffect(ratio: number): { filter: string; opacity: string } {
    // Maps normalized ratio 0..1 from cool (negative hue shift) to warm (sepia/saturate).
    const warmth = Math.max(0, (ratio - 0.5) * 2);
    const coolness = Math.max(0, (0.5 - ratio) * 2);
    const sepiaPct = Math.round(warmth * 60);
    const hueDeg = Math.round(coolness * -24);
    const satPct = Math.round(100 + warmth * 35);
    return {
      filter: `sepia(${sepiaPct}%) hue-rotate(${hueDeg}deg) saturate(${satPct}%)`,
      opacity: '1',
    };
}

/** Maps the value to an opacity with no filter. */
function resolveOpacityEffect(rawValue: number, max: number): { filter: string; opacity: string } {
    const alpha = max > 1 ? Math.min(1, Math.max(0, rawValue / max)) : Math.min(1, Math.max(0, rawValue));
    return {
      filter: 'none',
      opacity: alpha.toFixed(3),
    };
}

/** Runs the custom filter callback, falling back to none. */
function resolveCustomEffect(rawValue: number, ratio: number, customFilter?: (rawValue: number, ratio: number) => string): { filter: string; opacity: string } {
    let cssFilter = 'none';
    if (typeof customFilter === 'function') {
      try {
        cssFilter = customFilter(rawValue, ratio) || 'none';
      } catch {
        cssFilter = 'none';
      }
    }
    return { filter: cssFilter, opacity: '1' };
}


/** Computes CSS `filter` and `opacity` declarations for a live preview effect. */
export function resolvePreviewEffectCss(
  mode: WarSliderPreviewEffectMode,
  rawValue: number,
  min: number,
  max: number,
  customFilter?: (rawValue: number, ratio: number) => string,
): { filter: string; opacity: string } {
  const span = max - min;
  const ratio =
    span > 0 ? Math.min(1, Math.max(0, (rawValue - min) / span)) : 0.5;
  const factor = max <= 3 && min >= 0 ? rawValue : rawValue / 100;
  const safeFactor = Math.max(0, Number.isFinite(factor) ? factor : 1);

  switch (mode) {
    case 'brightness':
      return {
        filter: `brightness(${safeFactor.toFixed(3)})`,
        opacity: '1',
      };
    case 'contrast':
      return {
        filter: `contrast(${safeFactor.toFixed(3)})`,
        opacity: '1',
      };
    case 'saturate':
      return {
        filter: `saturate(${safeFactor.toFixed(3)})`,
        opacity: '1',
      };
    case 'hue': {
      const deg = max <= 1 ? ratio * 360 : rawValue;
      return {
        filter: `hue-rotate(${Math.round(deg)}deg)`,
        opacity: '1',
      };
    }
    case 'temperature': return resolveTemperatureEffect(ratio);
    case 'opacity': return resolveOpacityEffect(rawValue, max);
    case 'custom': return resolveCustomEffect(rawValue, ratio, customFilter);
  }
}


export interface WarSliderZoomConfig {
  fitValue?: number;
  defaultValue?: number;
  snapLevels?: readonly number[];
  snapRadius?: number;
  showFit?: boolean;
  showReset?: boolean;
}


export const DEFAULT_ZOOM_SNAP_LEVELS: readonly number[] = [
  25, 50, 75, 100, 125, 150, 200, 300, 400,
];


export function parseBooleanOrJsonConverter<T>(
  value: string | null,
): boolean | T | null {
  if (value === null) return false;
  const trimmed = value.trim();
  const lower = trimmed.toLowerCase();
  if (lower === '' || lower === 'true') return true;
  if (lower === 'false') return false;
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    try {
      return JSON.parse(trimmed) as T;
    } catch {
      return true;
    }
  }
  return true;
}


/** Lit attribute converter for `zoom`. */
export const zoomConverter = {
  fromAttribute: (v: string | null) =>
    parseBooleanOrJsonConverter<WarSliderZoomConfig>(v),
  toAttribute: (v: unknown) => (v ? '' : null),
};


/** Resolves normalized zoom settings within `[min, max]`. */
export function resolveZoomConfig(
  zoom: boolean | WarSliderZoomConfig | null | undefined,
  min: number,
  max: number,
  defaultRaw: number,
): {
  enabled: boolean;
  fitValue: number;
  defaultValue: number;
  snapLevels: number[];
  snapRadius: number;
  showFit: boolean;
  showReset: boolean;
} {
  if (!zoom) {
    return createDisabledZoom(defaultRaw);
  }
  const cfg = typeof zoom === 'object' ? zoom : {};
  const clamp = (n: number) => Math.min(max, Math.max(min, n));
  const fallbackDefault = clamp(
    min <= 100 && max >= 100 ? 100 : defaultRaw,
  );
  const resolvedDefault =
    typeof cfg.defaultValue === 'number' && Number.isFinite(cfg.defaultValue)
      ? clamp(cfg.defaultValue)
      : fallbackDefault;
  const resolvedFit =
    typeof cfg.fitValue === 'number' && Number.isFinite(cfg.fitValue)
      ? clamp(cfg.fitValue)
      : resolvedDefault;
  const snapLevels = resolveSnapLevels(cfg, min, max);
  const span = max - min;
  const snapRadius =
    typeof cfg.snapRadius === 'number' &&
    Number.isFinite(cfg.snapRadius) &&
    cfg.snapRadius > 0
      ? cfg.snapRadius
      : span > 0
        ? Math.max(2, span * 0.025)
        : 0;
  return {
    enabled: true,
    fitValue: resolvedFit,
    defaultValue: resolvedDefault,
    snapLevels,
    snapRadius,
    showFit: cfg.showFit !== false,
    showReset: cfg.showReset !== false,
  };
}


export type WarSliderConfirmHandler = (
  value: number | string | Date,
  rawValue: number,
  element: HTMLElement,
) => boolean | Promise<boolean>;

/** Builds the zoom result used when zoom is off. */
function createDisabledZoom(defaultRaw: number): { enabled: boolean; fitValue: number; defaultValue: number; snapLevels: number[]; snapRadius: number; showFit: boolean; showReset: boolean; } {
  return {
    enabled: false,
    fitValue: defaultRaw,
    defaultValue: defaultRaw,
    snapLevels: [],
    snapRadius: 0,
    showFit: false,
    showReset: false,
  };
}

/** Filters the snap levels to the slider range, sorted ascending. */
function resolveSnapLevels(cfg: WarSliderZoomConfig, min: number, max: number) {
  const rawLevels: readonly unknown[] = Array.isArray(cfg.snapLevels)
    ? cfg.snapLevels
    : DEFAULT_ZOOM_SNAP_LEVELS;
  const snapLevels = rawLevels
    .filter((n): n is number => typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max)
    .sort((a, b) => a - b);
  return snapLevels;
}
