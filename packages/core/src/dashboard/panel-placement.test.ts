// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  autoPlace,
  placementAnnouncement,
  type PlacementPanel,
} from './panel-placement.js';

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface R {
  x: number;
  y: number;
  w: number;
  h: number;
}
const intersects = (a: R, b: R): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

const fixture: PlacementPanel[] = [
  { id: 'P1', x: 0, y: 0, w: 4, h: 2 },
  { id: 'P2', x: 8, y: 1, w: 4, h: 2 },
  { id: 'U1', w: 3, h: 1 },
  { id: 'U2', w: 6, h: 2 },
  { id: 'U3', w: 2, h: 2 },
];

const pos = (list: readonly R[] & { id?: never }, _?: never) => list;
void pos;

const at = (
  list: readonly (R & { id: string })[],
  id: string,
): [number, number] | undefined => {
  const found = list.find((p) => p.id === id);
  return found ? [found.x, found.y] : undefined;
};

describe('DASH-A02-F04 auto-placement', () => {
  it('places the fixture row-first', () => {
    const out = autoPlace(fixture, { columns: 12 });
    expect(at(out, 'P1')).toEqual([0, 0]);
    expect(at(out, 'P2')).toEqual([8, 1]);
    expect(at(out, 'U1')).toEqual([4, 0]);
    expect(at(out, 'U2')).toEqual([0, 2]);
    expect(at(out, 'U3')).toEqual([6, 1]);
  });

  it('places the fixture column-first', () => {
    const out = autoPlace(fixture, {
      columns: 12,
      placementStrategy: 'column-first',
    });
    expect(at(out, 'U1')).toEqual([0, 2]);
    expect(at(out, 'U2')).toEqual([0, 3]);
    expect(at(out, 'U3')).toEqual([0, 5]);
  });

  it('is deterministic and does not mutate the input', () => {
    const frozen = Object.freeze(fixture.map((p) => Object.freeze({ ...p })));
    const before = structuredClone(fixture);
    const first = autoPlace(frozen, { columns: 12 });
    const second = autoPlace(frozen, { columns: 12 });
    expect(second).toEqual(first);
    expect(frozen).toEqual(before);
  });

  it('keeps earlier panels in place when a panel is appended', () => {
    const before = autoPlace(fixture, { columns: 12 });
    const after = autoPlace([...fixture, { id: 'N1', w: 2, h: 2 }], {
      columns: 12,
    });
    for (const panel of before)
      expect(at(after, panel.id)).toEqual([panel.x, panel.y]);
  });

  it('appends rows at the bottom when there is no free space', () => {
    const out = autoPlace(
      [{ id: 'A', x: 0, y: 0, w: 4, h: 1 }, { id: 'B', w: 2, h: 1 }],
      { columns: 4 },
    );
    expect(at(out, 'B')).toEqual([0, 1]);
  });

  it('clamps a panel wider than the grid', () => {
    const out = autoPlace([{ id: 'W', w: 20, h: 1 }], { columns: 12 });
    expect(out[0]).toMatchObject({ x: 0, y: 0, w: 12 });
  });

  it('places a panel with only x in the first free row of that column', () => {
    const out = autoPlace(
      [{ id: 'A', x: 0, y: 0, w: 4, h: 2 }, { id: 'B', x: 0, w: 2, h: 1 }],
      { columns: 12 },
    );
    expect(at(out, 'B')).toEqual([0, 2]);
  });

  it('places a panel with only y in that row, or the next row with room', () => {
    const out = autoPlace(
      [
        { id: 'A', x: 0, y: 0, w: 4, h: 1 },
        { id: 'B', y: 0, w: 4, h: 1 },
        { id: 'C', y: 0, w: 9, h: 1 },
      ],
      { columns: 12 },
    );
    expect(at(out, 'B')).toEqual([4, 0]);
    expect(at(out, 'C')).toEqual([0, 1]);
  });

  it('lets definition order win between overlapping explicit panels', () => {
    const warnings: string[] = [];
    const out = autoPlace(
      [
        { id: 'A', x: 0, y: 0, w: 4, h: 2 },
        { id: 'B', x: 2, y: 1, w: 4, h: 2 },
      ],
      { columns: 12, warn: (m) => warnings.push(m) },
    );
    expect(at(out, 'A')).toEqual([0, 0]);
    expect(at(out, 'B')).toEqual([2, 2]);
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('B');
  });

  it('preserves extra fields and rejects duplicate ids', () => {
    const out = autoPlace([{ id: 'A', w: 1, h: 1, title: 'Sales' }], {
      columns: 12,
    });
    expect(out[0]?.title).toBe('Sales');
    expect(() =>
      autoPlace(
        [
          { id: 'A', w: 1, h: 1 },
          { id: 'A', w: 1, h: 1 },
        ],
        { columns: 12 },
      ),
    ).toThrow(RangeError);
  });

  it('never overlaps and never moves non-conflicting explicit panels', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const random = mulberry32(seed);
      const int = (n: number) => Math.floor(random() * n);
      const explicit: (R & { id: string })[] = [];
      const panels: PlacementPanel[] = [];
      for (let n = 0; n < 14; n++) {
        const w = 1 + int(5);
        const h = 1 + int(3);
        const id = `p${n}`;
        if (random() < 0.4) {
          const candidate = { id, x: int(12 - w + 1), y: int(6), w, h };
          if (!explicit.some((o) => intersects(candidate, o))) {
            explicit.push(candidate);
            panels.push(candidate);
            continue;
          }
        }
        panels.push(random() < 0.2 ? { id, w, h, x: int(12 - w + 1) } : { id, w, h });
      }
      for (const placementStrategy of ['row-first', 'column-first'] as const) {
        const out = autoPlace(panels, {
          columns: 12,
          placementStrategy,
          warn: () => undefined,
        });
        out.forEach((a, i) => {
          expect(a.x).toBeGreaterThanOrEqual(0);
          expect(a.x + a.w).toBeLessThanOrEqual(12);
          for (const b of out.slice(i + 1)) expect(intersects(a, b)).toBe(false);
        });
        for (const fixed of explicit)
          expect(at(out, fixed.id)).toEqual([fixed.x, fixed.y]);
      }
    }
  });

  it('announces the resulting position', () => {
    expect(placementAnnouncement('Sales', { x: 0, y: 2 })).toBe(
      'Panel Sales added at row 3, column 1',
    );
  });
});