import { fillSeries, type FillMode } from './fill-series.js';
import type { SeriesDetectorRegistry } from './series-detectors.js';

export interface FillPreviewOptions {
  readonly seed: readonly (string | number)[];
  readonly mode?: FillMode;
  readonly detectors?: SeriesDetectorRegistry;
}

export interface FillPreview {
  /** Pointer moved `distance` cells past the end of the source. Zero or less shows no ghost. */
  update(distance: number): readonly (string | number)[];
  setMode(mode: FillMode): void;
  /** Escape or a drag back onto the source. */
  cancel(): void;
  /** The values to write on release, or none when cancelled. Ends the session. */
  commit(): readonly (string | number)[];
  readonly active: boolean;
}

export function createFillPreview(options: FillPreviewOptions): FillPreview {
  let mode = options.mode ?? 'series';
  let ghost: (string | number)[] = [];
  let active = true;
  const compute = (count: number) =>
    mode === 'series' && options.detectors?.find(options.seed)
      ? options.detectors.fill(options.seed, count)
      : fillSeries(options.seed, count, mode);
  return {
    update(distance) {
      if (!active) return [];
      ghost = distance > 0 ? compute(distance) : [];
      return ghost;
    },
    setMode(next) {
      mode = next;
      if (ghost.length > 0) ghost = compute(ghost.length);
    },
    cancel() {
      active = false;
      ghost = [];
    },
    commit() {
      const out = active ? ghost : [];
      active = false;
      ghost = [];
      return out;
    },
    get active() {
      return active;
    },
  };
}
