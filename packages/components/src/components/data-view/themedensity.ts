import { registerDataViewFeatures } from './features.js';
import type { WarDataViewTheme } from './themetokens.js';

type Density = 'compact' | 'standard' | 'comfortable';

interface DensityHost extends HTMLElement {
  density?: Density;
  estimatedItemSize?: number;
  theme?: WarDataViewTheme;
}

/** Documented density token values per level (px for heights). */
export const DENSITY_TOKENS: Record<
  Density,
  { row: number; header: number; padding: string; font: string; target: number }
> = {
  compact: {
    row: 32,
    header: 32,
    padding: '0.25rem 0.5rem',
    font: '0.875rem',
    target: 24,
  },
  standard: {
    row: 48,
    header: 40,
    padding: '0.5rem 0.75rem',
    font: '0.9375rem',
    target: 32,
  },
  comfortable: {
    row: 56,
    header: 48,
    padding: '0.75rem 1rem',
    font: '1rem',
    target: 44,
  },
};

const last = new WeakMap<HTMLElement, { density: Density; row: number }>();

/** Row height: explicit theme.rowHeight wins over the density preset. */
export function rowHeightFor(host: DensityHost): number {
  const level =
    DENSITY_TOKENS[host.density ?? 'standard'] ?? DENSITY_TOKENS.standard;
  return host.theme?.rowHeight ?? level.row;
}

/** Writes --war-dv-density-* tokens, keeps scroll anchored and fires war-density-change once per change. */
export function syncDensity(host: DensityHost): void {
  const density = host.density ?? 'standard';
  const level = DENSITY_TOKENS[density] ?? DENSITY_TOKENS.standard;
  const row = rowHeightFor(host);
  const set = (name: string, value: string): void =>
    host.style.setProperty(`--war-dv-density-${name}`, value);
  set('row-height', `${row}px`);
  set('header-height', `${level.header}px`);
  set('padding', level.padding);
  set('font-size', level.font);
  set('min-target', `${level.target}px`);
  const previous = last.get(host);
  last.set(host, { density, row });
  if (!previous || (previous.density === density && previous.row === row))
    return;
  if (host.estimatedItemSize !== undefined) host.estimatedItemSize = row;
  if (host.scrollTop > 0)
    host.scrollTop = Math.round((host.scrollTop / previous.row) * row);
  host.dispatchEvent(
    new CustomEvent('war-density-change', {
      bubbles: true,
      composed: true,
      detail: { from: previous.density, to: density, rowHeight: row },
    }),
  );
}

registerDataViewFeatures({ syncDensity, rowHeightFor });
