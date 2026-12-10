import { fillSeries } from './fill-series.js';

export interface SeriesDetector {
  readonly id: string;
  /** Higher runs first. Equal priorities keep registration order. */
  readonly priority: number;
  match(seed: readonly (string | number)[]): boolean;
  /** Value `step` positions after the last seed value, step starts at 1. */
  next(seed: readonly (string | number)[], step: number): string | number;
}

export interface SeriesDetectorRegistry {
  register(detector: SeriesDetector): () => void;
  detectors(): readonly SeriesDetector[];
  /** Extends the seed with the first matching detector, or the built-in series. */
  fill(seed: readonly (string | number)[], count: number): (string | number)[];
  /** The detector that would handle the seed, if any. */
  find(seed: readonly (string | number)[]): SeriesDetector | undefined;
}

export function createSeriesDetectorRegistry(): SeriesDetectorRegistry {
  const list: SeriesDetector[] = [];
  const find = (seed: readonly (string | number)[]) =>
    list.find((d) => {
      try {
        return d.match(seed);
      } catch {
        return false;
      }
    });
  return {
    register(detector) {
      const at = list.findIndex((d) => d.priority < detector.priority);
      list.splice(at < 0 ? list.length : at, 0, detector);
      return () => {
        const i = list.indexOf(detector);
        if (i >= 0) list.splice(i, 1);
      };
    },
    detectors: () => [...list],
    find,
    fill(seed, count) {
      const detector = find(seed);
      if (!detector) return fillSeries(seed, count, 'series');
      const out: (string | number)[] = [];
      for (let i = 1; i <= count; i++) out.push(detector.next(seed, i));
      return out;
    },
  };
}

const quarter = /^FY(\d{2})-Q([1-4])$/;

/** FY24-Q3, FY24-Q4, FY25-Q1. */
export const fiscalQuarterDetector: SeriesDetector = {
  id: 'fiscal-quarter',
  priority: 10,
  match: (seed) =>
    seed.length > 0 && quarter.test(String(seed[seed.length - 1])),
  next(seed, step) {
    const m = quarter.exec(String(seed[seed.length - 1]))!;
    const index = Number(m[1]) * 4 + (Number(m[2]) - 1) + step;
    const year = Math.floor(index / 4) % 100;
    return `FY${String(year).padStart(2, '0')}-Q${(index % 4) + 1}`;
  },
};
