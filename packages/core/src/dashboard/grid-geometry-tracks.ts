export interface GapOptions {
  gap?: number;
  gapX?: number;
  gapY?: number;
}


export function resolveGap(options: GapOptions): { x: number; y: number } {
  const base = Math.max(0, options.gap ?? 0);
  return {
    x: Math.max(0, options.gapX ?? base),
    y: Math.max(0, options.gapY ?? base),
  };
}


export interface Padding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}


/** Shorthand grammar: number (all sides), [v, h], [t, h, b] or [t, r, b, l], or an object. */
export type PaddingInput =
  | number
  | readonly number[]
  | Partial<Padding>
  | undefined;


export function resolvePadding(input: PaddingInput): Padding {
  const clean = (n: number | undefined) => Math.max(0, n ?? 0);
  if (typeof input === 'number') {
    const v = clean(input);
    return { top: v, right: v, bottom: v, left: v };
  }
  if (Array.isArray(input)) {
    const [a = 0, b = a, c = a, d = b] = input as number[];
    return { top: clean(a), right: clean(b), bottom: clean(c), left: clean(d) };
  }
  const o = (input ?? {}) as Partial<Padding>;
  return {
    top: clean(o.top),
    right: clean(o.right),
    bottom: clean(o.bottom),
    left: clean(o.left),
  };
}


export interface TrackSpec {
  fr?: number;
  px?: number;
  min?: number;
  max?: number;
}


/** Parses '2fr', '240px' or a bare number (fr). Throws on anything else. */
export function parseTrack(input: string | number | TrackSpec): TrackSpec {
  if (typeof input === 'object') return input;
  if (typeof input === 'number') return { fr: input };
  const match = /^\s*(\d+(?:\.\d+)?)\s*(fr|px)?\s*$/.exec(input);
  if (!match) throw new RangeError(`Invalid track: ${input}`);
  const value = Number(match[1]);
  if (!(value > 0)) throw new RangeError(`Invalid track: ${input}`);
  return match[2] === 'px' ? { px: value } : { fr: value };
}


export function parseTracks(
  input: readonly (string | number | TrackSpec)[],
): TrackSpec[] {
  return input.map(parseTrack);
}


export function equalTracks(columns: number): TrackSpec[] {
  return Array.from({ length: columns }, () => ({ fr: 1 }));
}


/**
 * Track sizing (F08, F09). Fixed tracks first, then fr tracks share the rest.
 * A track that would break its min or max is frozen at the bound and the rest
 * is redistributed; at most N rounds for N tracks.
 * `overflow: 'scroll'` keeps minimums (the result may exceed `space`);
 * `'compress'` lets fr tracks shrink below their minimum, then fixed tracks
 * shrink proportionally.
 */
export function sizeTracks(
  space: number,
  tracks: readonly TrackSpec[],
  overflow: 'scroll' | 'compress' = 'compress',
): number[] {
  const sizes: (number | undefined)[] = tracks.map((t) =>
    t.px === undefined ? undefined : clampTo(t.px, t.min, t.max),
  );
  const frozen = new Set<number>();
  sizes.forEach((s, i) => s !== undefined && frozen.add(i));
  for (let round = 0; round <= tracks.length; round++) {
    const used = [...frozen].reduce((sum, i) => sum + (sizes[i] ?? 0), 0);
    const free = tracks.map((_, i) => i).filter((i) => !frozen.has(i));
    if (free.length === 0) break;
    const totalFr = free.reduce((sum, i) => sum + (tracks[i]?.fr ?? 1), 0);
    const remaining = Math.max(0, space - used);
    let violated = false;
    for (const i of free) {
      const t = tracks[i] as TrackSpec;
      const share = (remaining * (t.fr ?? 1)) / totalFr;
      const bounded = clampTo(share, t.min, t.max);
      if (bounded !== share) {
        sizes[i] = bounded;
        frozen.add(i);
        violated = true;
        break;
      }
    }
    if (!violated) {
      for (const i of free)
        sizes[i] = (remaining * ((tracks[i] as TrackSpec).fr ?? 1)) / totalFr;
      break;
    }
  }
  const result = sizes.map((s) => s ?? 0);
  const total = result.reduce((a, b) => a + b, 0);
  if (total > space && overflow === 'compress') {
    const fixedIdx = tracks.map((t, i) => (t.px !== undefined ? i : -1)).filter((i) => i >= 0);
    const frIdx = tracks.map((t, i) => (t.px === undefined ? i : -1)).filter((i) => i >= 0);
    const fixedTotal = fixedIdx.reduce((s, i) => s + (result[i] ?? 0), 0);
    const frSpace = Math.max(0, space - fixedTotal);
    const frTotal = frIdx.reduce((s, i) => s + (result[i] ?? 0), 0);
    if (frTotal > 0)
      for (const i of frIdx) result[i] = ((result[i] ?? 0) * frSpace) / frTotal;
    if (fixedTotal > space)
      for (const i of fixedIdx) result[i] = ((result[i] ?? 0) * space) / fixedTotal;
  }
  return result;
}


export function clampTo(value: number, min?: number, max?: number): number {
  let v = value;
  if (max !== undefined) v = Math.min(v, max);
  if (min !== undefined) v = Math.max(v, min);
  return v;
}
