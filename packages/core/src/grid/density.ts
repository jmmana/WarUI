import { GridConfigError } from './create-grid.js';

export type GridDensity = 'compact' | 'normal' | 'comfortable';

export interface GridDensityTokens {
  readonly rowHeight: number;
  readonly headerHeight: number;
  readonly cellPaddingInline: number;
  /** Interactive target size in CSS pixels. */
  readonly controlSize: number;
}

/** Density token table in CSS pixels at the default font size. */
export const gridDensityTokens: Readonly<
  Record<GridDensity, GridDensityTokens>
> = Object.freeze({
  compact: Object.freeze({
    rowHeight: 28,
    headerHeight: 32,
    cellPaddingInline: 8,
    controlSize: 24,
  }),
  normal: Object.freeze({
    rowHeight: 36,
    headerHeight: 40,
    cellPaddingInline: 12,
    controlSize: 32,
  }),
  comfortable: Object.freeze({
    rowHeight: 48,
    headerHeight: 52,
    cellPaddingInline: 16,
    controlSize: 44,
  }),
});

/** Payload of the `densitychange` callback and DOM event. */
export interface DensityChange {
  readonly previous: GridDensity;
  readonly next: GridDensity;
}

export interface GridDensityOptions {
  /** Defaults to 'normal'. */
  readonly density?: GridDensity;
  readonly onDensityChange?: (event: DensityChange) => void;
}

export interface GridDensityController {
  getDensity(): GridDensity;
  setDensity(density: GridDensity): void;
  getTokens(): GridDensityTokens;
  onDensityChange(listener: (event: DensityChange) => void): () => void;
  dispose(): void;
}

const isDensity = (v: unknown): v is GridDensity =>
  v === 'compact' || v === 'normal' || v === 'comfortable';

/**
 * Maps a scroll offset between row heights so the first visible row and its
 * fractional offset stay the same.
 */
export function anchorScrollTop(
  scrollTop: number,
  oldRowHeight: number,
  newRowHeight: number,
): number {
  if (
    !Number.isFinite(scrollTop) ||
    scrollTop < 0 ||
    !(oldRowHeight > 0) ||
    !(newRowHeight > 0)
  )
    throw new RangeError('Invalid scroll anchor input');
  const index = Math.floor(scrollTop / oldRowHeight);
  return (
    index * newRowHeight +
    ((scrollTop - index * oldRowHeight) / oldRowHeight) * newRowHeight
  );
}

/**
 * Applies a density to a host through `data-war-density` and tokens. Theme is
 * untouched, so density and theme are independent.
 */
export function createGridDensity(
  host: HTMLElement,
  options: GridDensityOptions = {},
): GridDensityController {
  const initial = options.density ?? 'normal';
  if (!isDensity(initial))
    throw new GridConfigError(
      'density',
      'expected "compact", "normal" or "comfortable"',
    );
  let current: GridDensity = initial;
  let disposed = false;
  const listeners = new Set<(event: DensityChange) => void>();
  if (options.onDensityChange) listeners.add(options.onDensityChange);
  const apply = () => {
    const t = gridDensityTokens[current];
    host.setAttribute('data-war-density', current);
    host.style.setProperty('--war-grid-row-height', `${t.rowHeight}px`);
    host.style.setProperty('--war-grid-header-height', `${t.headerHeight}px`);
    host.style.setProperty(
      '--war-grid-cell-padding-inline',
      `${t.cellPaddingInline}px`,
    );
    host.style.setProperty('--war-grid-control-size', `${t.controlSize}px`);
  };
  apply();
  return {
    getDensity: () => current,
    getTokens: () => gridDensityTokens[current],
    setDensity(next) {
      if (disposed) return;
      if (!isDensity(next))
        throw new GridConfigError(
          'density',
          'expected "compact", "normal" or "comfortable"',
        );
      if (next === current) return;
      const event: DensityChange = { previous: current, next };
      current = next;
      apply();
      for (const l of [...listeners]) {
        try {
          l(event);
        } catch (error) {
          console.error(error);
        }
      }
      if (typeof CustomEvent === 'function')
        host.dispatchEvent(new CustomEvent('densitychange', { detail: event }));
    },
    onDensityChange(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      listeners.clear();
      host.removeAttribute('data-war-density');
    },
  };
}
