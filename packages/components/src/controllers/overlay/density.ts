export type PaletteDensity = 'compact' | 'comfortable' | 'spacious';

export interface DensityTokens {
  rowHeight: number;
  inputHeight: number;
  paddingInline: number;
  fontSize: number;
  focusWidth: number;
}

/** Minimum touch target in sheet mode, in px. */
export const TOUCH_TARGET_MIN = 44;
/** Text never drops below this size, in px. */
export const MIN_FONT_SIZE = 12;
export const DEFAULT_DENSITY: PaletteDensity = 'comfortable';

/** Token table in px. Focus indicators grow with density. */
export const paletteDensities: Readonly<
  Record<PaletteDensity, DensityTokens>
> = {
  compact: {
    rowHeight: 32,
    inputHeight: 36,
    paddingInline: 8,
    fontSize: 12,
    focusWidth: 2,
  },
  comfortable: {
    rowHeight: 40,
    inputHeight: 44,
    paddingInline: 12,
    fontSize: 14,
    focusWidth: 2,
  },
  spacious: {
    rowHeight: 52,
    inputHeight: 56,
    paddingInline: 16,
    fontSize: 16,
    focusWidth: 3,
  },
};

function isDensity(value: unknown): value is PaletteDensity {
  return typeof value === 'string' && value in paletteDensities;
}

/** Resolves tokens for a density; unknown values use the default. Sheet mode enforces touch minimums. */
export function densityTokens(density: unknown, sheet = false): DensityTokens {
  const base = paletteDensities[isDensity(density) ? density : DEFAULT_DENSITY];
  return {
    ...base,
    rowHeight: sheet
      ? Math.max(base.rowHeight, TOUCH_TARGET_MIN)
      : base.rowHeight,
    inputHeight: sheet
      ? Math.max(base.inputHeight, TOUCH_TARGET_MIN)
      : base.inputHeight,
    fontSize: Math.max(base.fontSize, MIN_FONT_SIZE),
  };
}

/**
 * Sets `data-density` and the --war-palette-* custom properties on the root.
 * It touches nothing else, so the query and the active item are preserved.
 */
export function applyDensity(
  root: HTMLElement,
  density: unknown,
  options: { sheet?: boolean } = {},
): DensityTokens {
  const tokens = densityTokens(density, options.sheet);
  root.dataset.density = isDensity(density) ? density : DEFAULT_DENSITY;
  root.style.setProperty('--war-palette-row-height', `${tokens.rowHeight}px`);
  root.style.setProperty(
    '--war-palette-input-height',
    `${tokens.inputHeight}px`,
  );
  root.style.setProperty('--war-palette-padding', `${tokens.paddingInline}px`);
  root.style.setProperty('--war-palette-font-size', `${tokens.fontSize}px`);
  root.style.setProperty('--war-palette-focus-width', `${tokens.focusWidth}px`);
  return tokens;
}

/** Number of whole rows that fit in `availableHeight` px. */
export function visibleRows(
  availableHeight: number,
  density: unknown,
  sheet = false,
): number {
  return Math.max(
    0,
    Math.floor(availableHeight / densityTokens(density, sheet).rowHeight),
  );
}