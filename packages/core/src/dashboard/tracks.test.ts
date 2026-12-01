import { describe, expect, it } from 'vitest';
import {
  normalizePlacements,
  parseColumnTracks,
  removeTrack,
  removeTrackFromPlacements,
  resolveColumnTracks,
  spanWidth,
  TrackSpecError,
  type TrackWarning,
} from './tracks.js';

const sum = (values: readonly number[]): number =>
  values.reduce((a, b) => a + b, 0);

describe('parseColumnTracks', () => {
  it('parses fr and px strings and objects', () => {
    const tracks = parseColumnTracks([
      '2fr',
      ' 240px ',
      { fr: 1.5, min: 100 },
      { px: 50, max: 80 },
      {},
    ]);
    expect(tracks.map((t) => [t.kind, t.size])).toEqual([
      ['fr', 2],
      ['px', 240],
      ['fr', 1.5],
      ['px', 50],
      ['fr', 1],
    ]);
    expect(tracks[2]?.min).toBe(100);
    expect(tracks[3]?.max).toBe(80);
  });

  it('rejects invalid definitions', () => {
    expect(() => parseColumnTracks([])).toThrow(TrackSpecError);
    expect(() => parseColumnTracks(['wide'])).toThrow(/columnTracks\[0\]/);
    expect(() => parseColumnTracks(['-1fr'])).toThrow(TrackSpecError);
    expect(() => parseColumnTracks([{ fr: 1, px: 10 }])).toThrow(/not both/);
    expect(() => parseColumnTracks([{ fr: Number.NaN }])).toThrow(
      TrackSpecError,
    );
    expect(() => parseColumnTracks([{ min: -1 }])).toThrow(TrackSpecError);
  });

  it('treats fr=0 as the minimum weight with a warning', () => {
    const warnings: TrackWarning[] = [];
    const [track] = parseColumnTracks(['0fr'], warnings);
    expect(track?.size).toBe(0.0001);
    expect(warnings.map((w) => w.code)).toEqual(['zero-fr']);
  });
});

describe('fractional tracks (F08)', () => {
  it('distributes the available width by fr after gutters', () => {
    const r = resolveColumnTracks(['2fr', '1fr', '1fr'], {
      width: 1000,
      gap: 16,
      warn: () => {},
    });
    expect(r.widths[0]).toBeCloseTo(484, 6);
    expect(r.widths[1]).toBeCloseTo(242, 6);
    expect(r.widths[2]).toBeCloseTo(242, 6);
  });

  it('keeps widths + gutters + padding equal to the container width', () => {
    const r = resolveColumnTracks(['1.618fr', '1fr', '3fr', '1fr'], {
      width: 1000,
      gap: 16,
      padding: 12,
    });
    expect(Math.abs(r.contentWidth - 1000)).toBeLessThan(1);
    expect(r.offsets[0]).toBe(12);
    expect(r.overflow).toBe(false);
  });

  it('derives columns from the tracks and warns on a conflict', () => {
    const seen: TrackWarning[] = [];
    const r = resolveColumnTracks(['1fr', '1fr', '1fr'], {
      width: 300,
      columns: 12,
      warn: (w) => seen.push(w),
    });
    expect(r.columns).toBe(3);
    expect(seen.map((w) => w.code)).toEqual(['columns-conflict']);

    const quiet: TrackWarning[] = [];
    resolveColumnTracks(['1fr', '1fr'], {
      width: 300,
      columns: 2,
      warn: (w) => quiet.push(w),
    });
    expect(quiet).toEqual([]);
  });

  it('gives a zero fr track almost no width', () => {
    const r = resolveColumnTracks(['0fr', '1fr'], {
      width: 100,
      warn: () => {},
    });
    expect(r.widths[0]).toBeGreaterThan(0);
    expect(r.widths[0]).toBeLessThan(0.02);
    expect(r.warnings[0]?.code).toBe('zero-fr');
  });

  it('gives a single track the whole available width', () => {
    const r = resolveColumnTracks(['3fr'], { width: 500, padding: 10 });
    expect(r.widths).toEqual([480]);
  });

  it('computes the width of a spanning item including internal gutters', () => {
    const r = resolveColumnTracks(['2fr', '1fr', '1fr'], {
      width: 1000,
      gap: 16,
    });
    expect(spanWidth(r, 1, 2)).toBeCloseTo(242 + 242 + 16, 6);
    expect(spanWidth(r, 0, 1)).toBeCloseTo(484, 6);
    expect(() => spanWidth(r, 2, 2)).toThrow(RangeError);
  });

  it('validates numeric options', () => {
    expect(() => resolveColumnTracks(['1fr'], { width: -1 })).toThrow(
      RangeError,
    );
    expect(() => resolveColumnTracks(['1fr'], { width: 1, gap: -1 })).toThrow(
      RangeError,
    );
    expect(() =>
      resolveColumnTracks(['1fr'], {
        width: 1,
        trackOverflow: 'wrap' as never,
      }),
    ).toThrow(RangeError);
  });
});

describe('track removal normalization (F08)', () => {
  const items = [
    { id: 'map', x: 0, w: 1 },
    { id: 'a', x: 1, w: 1 },
    { id: 'b', x: 2, w: 1 },
    { id: 'wide', x: 1, w: 2 },
  ];

  it('removes a track without mutating the input', () => {
    const tracks = ['2fr', '1fr', '1fr'];
    expect(removeTrack(tracks, 1)).toEqual(['2fr', '1fr']);
    expect(tracks).toHaveLength(3);
    expect(() => removeTrack(['1fr'], 0)).toThrow(TrackSpecError);
    expect(() => removeTrack(tracks, 3)).toThrow(RangeError);
  });

  it('shifts, narrows and relocates items that used the removed track', () => {
    const snapshot = JSON.stringify(items);
    const next = removeTrackFromPlacements(items, 1, 3);
    expect(JSON.stringify(items)).toBe(snapshot);
    const byId = Object.fromEntries(next.map((i) => [i.id, i]));
    expect(byId.map).toMatchObject({ x: 0, w: 1 });
    expect(byId.a).toMatchObject({ x: 1, w: 1 });
    expect(byId.b).toMatchObject({ x: 1, w: 1 });
    expect(byId.wide).toMatchObject({ x: 1, w: 1 });
  });

  it('moves an item of the removed last track to the new last track', () => {
    const next = removeTrackFromPlacements(items, 2, 3);
    expect(next.find((i) => i.id === 'b')).toMatchObject({ x: 1, w: 1 });
    expect(next.find((i) => i.id === 'wide')).toMatchObject({ x: 1, w: 1 });
  });

  it('keeps every item inside the remaining tracks', () => {
    const next = removeTrackFromPlacements(items, 0, 3);
    for (const item of next) {
      expect(item.x).toBeGreaterThanOrEqual(0);
      expect(item.x + item.w).toBeLessThanOrEqual(2);
    }
  });

  it('clamps placements into a smaller column count', () => {
    const next = normalizePlacements(
      [
        { x: 5, w: 2 },
        { x: 0, w: 9 },
      ],
      3,
    );
    expect(next).toEqual([
      { x: 1, w: 2 },
      { x: 0, w: 3 },
    ]);
    expect(() => normalizePlacements([], 0)).toThrow(RangeError);
  });
});

describe('fixed and bounded tracks (F09)', () => {
  const watchlist = [
    '240px',
    { fr: 1, min: 180 },
    { fr: 1, min: 180 },
  ] as const;

  it('gives fixed tracks their width and splits the rest across fr tracks', () => {
    const r = resolveColumnTracks(watchlist, { width: 800 });
    expect(r.widths).toEqual([240, 280, 280]);
    expect(r.overflow).toBe(false);
  });

  it('keeps minimums and widens the content in scroll mode', () => {
    const r = resolveColumnTracks(watchlist, {
      width: 500,
      trackOverflow: 'scroll',
    });
    expect(r.widths).toEqual([240, 180, 180]);
    expect(r.overflow).toBe(true);
    expect(r.scrollWidth).toBe(sum([240, 180, 180]));
  });

  it('compresses fr tracks below their minimum first in compress mode', () => {
    const r = resolveColumnTracks(watchlist, {
      width: 500,
      trackOverflow: 'compress',
    });
    expect(r.widths[0]).toBe(240);
    expect(r.widths[1]).toBeCloseTo(130, 6);
    expect(r.widths[2]).toBeCloseTo(130, 6);
    expect(sum(r.widths)).toBeCloseTo(500, 6);
    expect(r.scrollWidth).toBeCloseTo(500, 6);
  });

  it('compresses fixed tracks last, only once fr tracks are at zero', () => {
    const r = resolveColumnTracks(['300px', { fr: 1, min: 100 }], {
      width: 200,
      trackOverflow: 'compress',
    });
    expect(r.widths[1]).toBe(0);
    expect(r.widths[0]).toBeCloseTo(200, 6);
  });

  it('handles all tracks fixed with a total that exceeds the container', () => {
    const scroll = resolveColumnTracks(['300px', '300px'], { width: 400 });
    expect(scroll.widths).toEqual([300, 300]);
    expect(scroll.scrollWidth).toBe(600);
    const compress = resolveColumnTracks(['300px', '300px'], {
      width: 400,
      trackOverflow: 'compress',
    });
    expect(compress.widths).toEqual([200, 200]);
  });

  it('leaves fixed-only tracks at their declared width when space remains', () => {
    const r = resolveColumnTracks(['100px', '120px'], { width: 500 });
    expect(r.widths).toEqual([100, 120]);
    expect(r.overflow).toBe(false);
  });

  it('redistributes space after a max bound', () => {
    const r = resolveColumnTracks([{ fr: 1, max: 100 }, '1fr'], { width: 500 });
    expect(r.widths).toEqual([100, 400]);
  });

  it('redistributes space after a min bound', () => {
    const r = resolveColumnTracks([{ fr: 1, min: 300 }, '1fr'], { width: 500 });
    expect(r.widths[0]).toBe(300);
    expect(r.widths[1]).toBeCloseTo(200, 6);
  });

  it('treats min greater than max as max = min with a warning', () => {
    const seen: TrackWarning[] = [];
    const r = resolveColumnTracks([{ fr: 1, min: 200, max: 100 }, '1fr'], {
      width: 1000,
      warn: (w) => seen.push(w),
    });
    expect(seen.map((w) => w.code)).toEqual(['min-greater-than-max']);
    expect(r.widths[0]).toBe(200);
  });

  it('clamps a fixed track into its bounds', () => {
    const r = resolveColumnTracks([{ px: 500, max: 300 }], { width: 1000 });
    expect(r.widths).toEqual([300]);
  });

  it('terminates within N passes and respects every bound', () => {
    const tracks = Array.from({ length: 50 }, (_, i) => ({
      fr: (i % 7) + 1,
      ...(i % 3 === 0 ? { min: 20 + i } : {}),
      ...(i % 5 === 0 ? { max: 30 + i } : {}),
    }));
    for (const width of [800, 1500, 4000]) {
      const r = resolveColumnTracks(tracks, { width, gap: 4 });
      expect(r.iterations).toBeLessThanOrEqual(tracks.length);
      expect(sum(r.widths) + 4 * 49).toBeLessThanOrEqual(width + 1e-6);
      r.widths.forEach((w, i) => {
        const t = tracks[i] as { min?: number; max?: number };
        expect(w).toBeGreaterThanOrEqual((t.min ?? 0) - 1e-9);
        expect(w).toBeLessThanOrEqual((t.max ?? Infinity) + 1e-9);
      });
    }
  });

  it('survives a container narrower than its padding', () => {
    const compress = resolveColumnTracks(watchlist, {
      width: 10,
      padding: 20,
      trackOverflow: 'compress',
    });
    expect(compress.widths).toEqual([0, 0, 0]);
    const scroll = resolveColumnTracks(watchlist, { width: 10, padding: 20 });
    expect(scroll.widths).toEqual([240, 180, 180]);
    expect(scroll.overflow).toBe(true);
  });

  it('reports a scrollWidth equal to the sum of the minimums in scroll mode', () => {
    const r = resolveColumnTracks(
      [{ px: 240 }, { fr: 1, min: 180 }, { fr: 2, min: 220 }],
      { width: 300, trackOverflow: 'scroll' },
    );
    expect(r.scrollWidth).toBe(240 + 180 + 220);
  });
});