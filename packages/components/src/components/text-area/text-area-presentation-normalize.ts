import type {
  WarTextAreaDensity,
  WarTextAreaScrollbar,
  WarTextAreaSize,
  WarTextAreaToolbarConfig,
  WarTextAreaToolbarItem,
  WarTextAreaToolbarPosition,
  WarTextAreaVariant,
} from './text-area-presentation-types.js';

export const MAX_SYNTAX_MATCHES = 500;

export const MAX_SYNTAX_TEXT_LENGTH = 50_000;

const SIZE_VALUES = new Set<string>(['sm', 'md', 'lg']);

const DENSITY_VALUES = new Set<string>(['compact', 'comfortable', 'spacious']);

const VARIANT_VALUES = new Set<string>([
  'outlined',
  'filled',
  'underline',
  'borderless',
]);

const SCROLLBAR_VALUES = new Set<string>([
  'auto',
  'styled',
  'native',
  'hidden',
]);

const TOOLBAR_POSITIONS = new Set<string>(['header', 'footer', 'both']);

/** Normalizes size preset, defaulting to `md`. */
export function resolveSize(value: string | undefined): WarTextAreaSize {
  const norm = value?.trim().toLowerCase();
  if (norm && SIZE_VALUES.has(norm)) return norm as WarTextAreaSize;
  return 'md';
}

/** Normalizes density preset, defaulting to `comfortable`. */
export function resolveDensity(value: string | undefined): WarTextAreaDensity {
  const norm = value?.trim().toLowerCase();
  if (norm && DENSITY_VALUES.has(norm)) return norm as WarTextAreaDensity;
  return 'comfortable';
}

/** Normalizes visual variant, defaulting to `outlined`. */
export function resolveVariant(value: string | undefined): WarTextAreaVariant {
  const norm = value?.trim().toLowerCase();
  if (norm === 'underlined') return 'underline';
  if (norm && VARIANT_VALUES.has(norm)) return norm as WarTextAreaVariant;
  return 'outlined';
}

/** Normalizes scrollbar style mode, defaulting to `auto`. */
export function resolveScrollbar(
  value: string | undefined,
): WarTextAreaScrollbar {
  const norm = value?.trim().toLowerCase();
  if (norm && SCROLLBAR_VALUES.has(norm)) return norm as WarTextAreaScrollbar;
  return 'auto';
}

/** Normalizes toolbar placement, defaulting to `header`. */
export function resolveToolbarPosition(
  value: string | undefined,
): WarTextAreaToolbarPosition {
  const norm = value?.trim().toLowerCase();
  if (norm && TOOLBAR_POSITIONS.has(norm)) {
    return norm as WarTextAreaToolbarPosition;
  }
  return 'header';
}

/** Resolves `toolbar` and `toolbarPosition` into normalized header and footer tool item lists. */
export function resolveToolbarItems(
  toolbar:
    | readonly WarTextAreaToolbarItem[]
    | WarTextAreaToolbarConfig
    | boolean
    | WarTextAreaToolbarPosition
    | undefined,
  toolbarPosition: WarTextAreaToolbarPosition,
): {
  headerItems: readonly WarTextAreaToolbarItem[];
  footerItems: readonly WarTextAreaToolbarItem[];
  showHeaderSlot: boolean;
  showFooterSlot: boolean;
} {
  if (!toolbar) {
    return {
      headerItems: [],
      footerItems: [],
      showHeaderSlot:
        toolbarPosition === 'header' || toolbarPosition === 'both',
      showFooterSlot:
        toolbarPosition === 'footer' || toolbarPosition === 'both',
    };
  }
  if (typeof toolbar === 'boolean') {
    return {
      headerItems: [],
      footerItems: [],
      showHeaderSlot:
        toolbarPosition === 'header' || toolbarPosition === 'both',
      showFooterSlot:
        toolbarPosition === 'footer' || toolbarPosition === 'both',
    };
  }
  if (typeof toolbar === 'string') {
    const pos = resolveToolbarPosition(toolbar);
    return {
      headerItems: [],
      footerItems: [],
      showHeaderSlot: pos === 'header' || pos === 'both',
      showFooterSlot: pos === 'footer' || pos === 'both',
    };
  }
  if (Array.isArray(toolbar)) {
    const pos = resolveToolbarPosition(toolbarPosition);
    return {
      headerItems: pos === 'header' || pos === 'both' ? toolbar : [],
      footerItems: pos === 'footer' || pos === 'both' ? toolbar : [],
      showHeaderSlot: pos === 'header' || pos === 'both',
      showFooterSlot: pos === 'footer' || pos === 'both',
    };
  }

  const config = toolbar as WarTextAreaToolbarConfig;
  const pos = resolveToolbarPosition(config.position ?? toolbarPosition);
  const baseItems = Array.isArray(config.items) ? config.items : [];
  const customFooter = Array.isArray(config.footerItems)
    ? config.footerItems
    : [];

  return {
    headerItems: pos === 'header' || pos === 'both' ? baseItems : [],
    footerItems:
      customFooter.length > 0
        ? customFooter
        : pos === 'footer' || pos === 'both'
          ? baseItems
          : [],
    showHeaderSlot: pos === 'header' || pos === 'both',
    showFooterSlot:
      customFooter.length > 0 || pos === 'footer' || pos === 'both',
  };
}
