import { describe, expect, it } from 'vitest';
import { getStepPath } from './line-chart-curves.js';
import type { ResolvedSeries, XY } from './line-chart-core-types.js';
import { getSimplifiedLine } from './parts/simplify.js';

type Mode = 'stepBefore' | 'stepAfter' | 'stepMiddle';

/** The corners of a step path made of M, H and V. */
function getCorners(d: string): XY[] {
  const out: XY[] = [];
  for (const [, command, body = ''] of d.matchAll(/([MHV])([^MHV]*)/g)) {
    const [first = 0, second = 0] = body.trim().split(/\s+/).map(Number);
    const last = out.at(-1) ?? { x: 0, y: 0 };
    if (command === 'M') out.push({ x: first, y: second });
    else if (command === 'H') out.push({ x: first, y: last.y });
    else out.push({ x: last.x, y: first });
  }
  return out;
}

function getDistance(p: XY, a: XY, b: XY): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1);
  const at = Math.max(0, Math.min(1, t));
  return Math.hypot(p.x - a.x - at * dx, p.y - a.y - at * dy);
}

/** How far the path `from` gets from the path `to`, sampled along `from`. */
function getReach(from: XY[], to: XY[]): number {
  let worst = 0;
  for (let i = 1; i < from.length; i++) {
    const a = from[i - 1]!;
    const b = from[i]!;
    const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2) || 1;
    for (let k = 0; k <= steps; k++) {
      const p = {
        x: a.x + ((b.x - a.x) * k) / steps,
        y: a.y + ((b.y - a.y) * k) / steps,
      };
      let near = Infinity;
      for (let j = 1; j < to.length; j++)
        near = Math.min(near, getDistance(p, to[j - 1]!, to[j]!));
      worst = Math.max(worst, near);
    }
  }
  return worst;
}

/** A seeded walk with level stretches, small drifts and jumps. */
function getRun(seed: number, count: number, gap: number): XY[] {
  let state = seed;
  const next = () => (state = (state * 48271) % 2147483647) / 2147483647;
  let y = 100;
  return Array.from({ length: count }, (_, i) => {
    const kind = next();
    if (kind > 0.85) y += (next() - 0.5) * 60;
    else if (kind > 0.4) y += (next() - 0.5) * 7;
    return { x: i * gap, y: Math.round(y * 100) / 100 };
  });
}

function getThinned(run: XY[], curve: Mode, tolerance: number) {
  const series = { curve, simplify: tolerance } as unknown as ResolvedSeries;
  return getSimplifiedLine(series, run, undefined).shown as XY[];
}

describe('simplified step lines', () => {
  for (const curve of ['stepBefore', 'stepAfter', 'stepMiddle'] as const) {
    it(`LINE-A03-F26 ${curve} stays within the tolerance of the full path`, () => {
      for (const tolerance of [0.5, 2, 4, 8])
        for (const seed of [1, 7, 42])
          for (const gap of [1, 12]) {
            const run = getRun(seed, 200, gap);
            const full = getCorners(getStepPath(run, curve));
            const thin = getCorners(
              getStepPath(getThinned(run, curve, tolerance), curve),
            );
            const worst = Math.max(getReach(full, thin), getReach(thin, full));
            expect(worst).toBeLessThanOrEqual(tolerance + 0.02);
          }
    });

    it(`LINE-A03-F26 ${curve} still drops the points of level stretches`, () => {
      const run = Array.from({ length: 1000 }, (_, i) => ({
        x: i,
        y: Math.floor(i / 100) * 50,
      }));
      expect(getThinned(run, curve, 1).length).toBeLessThanOrEqual(21);
    });
  }
});
