/**
 * Column track model for WarDashboardLayout (DASH-A01-F08 and DASH-A01-F09,
 * issue #263, parent epic #85).
 *
 * Framework-free and DOM-free. A track list replaces equal columns:
 *
 * - `'2fr'` or `{ fr: 2 }` is a fractional track;
 * - `'240px'` or `{ px: 240 }` is a fixed track;
 * - `min` and `max` bound the final width of a track in pixels;
 * - item coordinates stay integers that refer to track indices.
 *
 * Sizing algorithm (see `resolveColumnTracks`):
 * 1. Fixed tracks receive their declared width, clamped to their bounds.
 * 2. If fixed widths plus fr minimums fit, the remaining space is shared
 *    across fr tracks by weight. Tracks that violate a bound are frozen at
 *    that bound and the space is redistributed. Every pass freezes at least
 *    one track, so N tracks need at most N passes.
 * 3. Otherwise `trackOverflow` decides: 'scroll' keeps the minimums and the
 *    content becomes wider than the container; 'compress' shrinks fr tracks
 *    below their minimum first and fixed tracks last.
 */

export type TrackOverflow = 'scroll' | 'compress';

export interface TrackDefinition {
  fr?: number;
  px?: number;
  min?: number;
  max?: number;
}

export type TrackInput = string | TrackDefinition;

export interface ParsedTrack {
  kind: 'fr' | 'px';
  /** Weight for fr tracks, declared width in pixels for px tracks. */
  size: number;
  min: number;
  max: number;
}

export interface TrackWarning {
  code: 'zero-fr' | 'min-greater-than-max' | 'columns-conflict';
  index?: number;
  message: string;
}

export interface ResolveTracksOptions {
  /** Container width in pixels. */
  width: number;
  /** Gutter between tracks in pixels. Default: 0. */
  gap?: number;
  /** Padding on the left and the right of the container. Default: 0. */
  padding?: number;
  /** Explicit column count. A value that differs from the tracks logs a warning. */
  columns?: number;
  /** Behaviour when the tracks do not fit. Default: 'scroll'. */
  trackOverflow?: TrackOverflow;
  /** Receives warnings. Default: console.warn. */
  warn?: (warning: TrackWarning) => void;
}

export interface ResolvedTracks {
  /** Derived column count: always the number of tracks. */
  columns: number;
  /** Pixel width of every track. */
  widths: number[];
  /** Left edge of every track, measured from the container edge (padding included). */
  offsets: number[];
  gap: number;
  padding: number;
  /** Sum of track widths + gutters + padding. */
  contentWidth: number;
  /** max(container width, contentWidth). Larger than the width only when scrolling. */
  scrollWidth: number;
  /** True when fixed widths plus fr minimums do not fit the container. */
  overflow: boolean;
  /** Number of redistribution passes (never more than the number of fr tracks). */
  iterations: number;
  warnings: TrackWarning[];
}

export interface TrackPlacement {
  x: number;
  w: number;
}

/** Smallest weight of an fr track. `0fr` is treated as this value. */
export const MIN_FR = 0.0001;

const EPSILON = 1e-9;
const TRACK_PATTERN = /^\s*(\d+(?:\.\d+)?|\.\d+)\s*(fr|px)\s*$/i;

export class TrackSpecError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TrackSpecError';
  }
}

function readNumber(value: unknown, path: string): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    throw new TrackSpecError(`${path}: expected a finite number >= 0.`);
  }
  return value;
}

/** Parses one track definition. Throws TrackSpecError for an invalid one. */
export function parseTrack(
  input: TrackInput,
  index = 0,
  warnings: TrackWarning[] = [],
): ParsedTrack {
  const path = `columnTracks[${index}]`;
  let kind: 'fr' | 'px';
  let size: number;
  let min = 0;
  let max = Infinity;

  if (typeof input === 'string') {
    const match = TRACK_PATTERN.exec(input);
    if (!match) {
      throw new TrackSpecError(
        `${path}: invalid track "${input}"; use a number followed by "fr" or "px".`,
      );
    }
    kind = match[2]?.toLowerCase() === 'px' ? 'px' : 'fr';
    size = Number(match[1]);
  } else if (
    typeof input === 'object' &&
    input !== null &&
    !Array.isArray(input)
  ) {
    const fr = readNumber(input.fr, `${path}.fr`);
    const px = readNumber(input.px, `${path}.px`);
    if (fr !== undefined && px !== undefined) {
      throw new TrackSpecError(`${path}: set either "fr" or "px", not both.`);
    }
    kind = px !== undefined ? 'px' : 'fr';
    size = px ?? fr ?? 1;
    min = readNumber(input.min, `${path}.min`) ?? 0;
    max = readNumber(input.max, `${path}.max`) ?? Infinity;
  } else {
    throw new TrackSpecError(`${path}: expected a string or an object.`);
  }

  if (kind === 'fr' && size < MIN_FR) {
    warnings.push({
      code: 'zero-fr',
      index,
      message: `${path}: fr must be positive; using ${MIN_FR}.`,
    });
    size = MIN_FR;
  }
  if (min > max) {
    warnings.push({
      code: 'min-greater-than-max',
      index,
      message: `${path}: min (${min}) is greater than max (${max}); using max = min.`,
    });
    max = min;
  }
  return { kind, size, min, max };
}

/** Parses a track list. At least one track is required. */
export function parseColumnTracks(
  inputs: readonly TrackInput[],
  warnings: TrackWarning[] = [],
): ParsedTrack[] {
  if (!Array.isArray(inputs) || inputs.length === 0) {
    throw new TrackSpecError('columnTracks: at least one track is required.');
  }
  return inputs.map((input, index) => parseTrack(input, index, warnings));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Shares `free` pixels across the fr tracks at `indices` by weight, honouring
 * min and max. Returns the number of passes, at most `indices.length`.
 */
function distribute(
  tracks: readonly ParsedTrack[],
  indices: readonly number[],
  free: number,
  widths: number[],
): number {
  let active = [...indices];
  let remaining = free;
  let passes = 0;

  while (active.length > 0) {
    passes += 1;
    const totalWeight = active.reduce((sum, i) => sum + (tracks[i]?.size ?? 0), 0);
    const proposal = (i: number): number =>
      (remaining * (tracks[i]?.size ?? 0)) / totalWeight;

    const tooSmall: number[] = [];
    const tooLarge: number[] = [];
    let violation = 0;
    for (const i of active) {
      const track = tracks[i];
      if (!track) continue;
      const wanted = proposal(i);
      const bounded = clamp(wanted, track.min, track.max);
      if (bounded > wanted) tooSmall.push(i);
      else if (bounded < wanted) tooLarge.push(i);
      violation += bounded - wanted;
    }

    if (tooSmall.length === 0 && tooLarge.length === 0) {
      for (const i of active) widths[i] = proposal(i);
      break;
    }

    const frozen =
      violation > 0
        ? tooSmall
        : violation < 0
          ? tooLarge
          : [...tooSmall, ...tooLarge];
    const frozenSet = new Set(frozen);
    const sizes = new Map<number, number>();
    for (const i of frozen) {
      const track = tracks[i];
      if (track) sizes.set(i, clamp(proposal(i), track.min, track.max));
    }
    for (const [i, size] of sizes) {
      widths[i] = size;
      remaining -= size;
    }
    active = active.filter((i) => !frozenSet.has(i));
  }
  return passes;
}

/** Resolves track widths for a container. Pure and deterministic. */
export function resolveColumnTracks(
  inputs: readonly TrackInput[],
  options: ResolveTracksOptions,
): ResolvedTracks {
  const { width, gap = 0, padding = 0, columns, trackOverflow = 'scroll' } =
    options;
  if (!Number.isFinite(width) || width < 0) {
    throw new RangeError('width must be a finite number >= 0.');
  }
  if (!Number.isFinite(gap) || gap < 0) {
    throw new RangeError('gap must be a finite number >= 0.');
  }
  if (!Number.isFinite(padding) || padding < 0) {
    throw new RangeError('padding must be a finite number >= 0.');
  }
  if (trackOverflow !== 'scroll' && trackOverflow !== 'compress') {
    throw new RangeError('trackOverflow must be "scroll" or "compress".');
  }

  const warnings: TrackWarning[] = [];
  const tracks = parseColumnTracks(inputs, warnings);
  const count = tracks.length;
  if (columns !== undefined && columns !== count) {
    warnings.push({
      code: 'columns-conflict',
      message: `columns (${columns}) conflicts with columnTracks.length (${count}); using ${count}.`,
    });
  }

  const gutters = gap * (count - 1);
  const available = Math.max(0, width - 2 * padding - gutters);
  const widths = new Array<number>(count).fill(0);
  const frIndexes: number[] = [];
  let fixedTotal = 0;
  let minTotal = 0;
  tracks.forEach((track, i) => {
    if (track.kind === 'px') {
      const fixed = clamp(track.size, track.min, track.max);
      widths[i] = fixed;
      fixedTotal += fixed;
    } else {
      frIndexes.push(i);
      minTotal += track.min;
    }
  });

  const overflow = fixedTotal + minTotal > available + EPSILON;
  let iterations = 0;
  if (!overflow) {
    iterations = distribute(tracks, frIndexes, available - fixedTotal, widths);
  } else if (trackOverflow === 'scroll') {
    for (const i of frIndexes) widths[i] = tracks[i]?.min ?? 0;
  } else {
    const frAvailable = Math.max(0, available - fixedTotal);
    const frScale = minTotal > 0 ? Math.min(1, frAvailable / minTotal) : 0;
    for (const i of frIndexes) widths[i] = (tracks[i]?.min ?? 0) * frScale;
    if (fixedTotal > available) {
      const scale = fixedTotal > 0 ? available / fixedTotal : 0;
      tracks.forEach((track, i) => {
        if (track.kind === 'px') widths[i] = (widths[i] ?? 0) * scale;
      });
    }
  }

  const offsets: number[] = [];
  let cursor = padding;
  for (const w of widths) {
    offsets.push(cursor);
    cursor += w + gap;
  }
  const used = widths.reduce((sum, w) => sum + w, 0);
  const contentWidth = 2 * padding + used + gutters;

  const emit =
    options.warn ??
    ((warning: TrackWarning): void => {
      console.warn(`[warui] ${warning.message}`);
    });
  for (const warning of warnings) emit(warning);

  return {
    columns: count,
    widths,
    offsets,
    gap,
    padding,
    contentWidth,
    scrollWidth: Math.max(width, contentWidth),
    overflow,
    iterations,
    warnings,
  };
}

/**
 * Width of an item that spans `span` tracks starting at `start`: the spanned
 * track widths plus the internal gutters.
 */
export function spanWidth(
  resolved: Pick<ResolvedTracks, 'widths' | 'gap'>,
  start: number,
  span: number,
): number {
  if (
    !Number.isInteger(start) ||
    !Number.isInteger(span) ||
    start < 0 ||
    span < 1 ||
    start + span > resolved.widths.length
  ) {
    throw new RangeError('Span is outside the track list.');
  }
  let total = resolved.gap * (span - 1);
  for (let i = start; i < start + span; i += 1) total += resolved.widths[i] ?? 0;
  return total;
}

/** Returns a copy of the track list without the track at `index`. */
export function removeTrack<T extends TrackInput>(
  tracks: readonly T[],
  index: number,
): T[] {
  if (!Number.isInteger(index) || index < 0 || index >= tracks.length) {
    throw new RangeError('Track index is out of range.');
  }
  if (tracks.length === 1) {
    throw new TrackSpecError('columnTracks: the last track cannot be removed.');
  }
  return tracks.filter((_, i) => i !== index);
}

/**
 * Clamps placements into `columns` tracks: width within 1..columns and
 * x within 0..columns - w. Returns new objects; the input is not mutated.
 * Resolving collisions afterwards belongs to the collision model.
 */
export function normalizePlacements<T extends TrackPlacement>(
  items: readonly T[],
  columns: number,
): T[] {
  if (!Number.isInteger(columns) || columns < 1) {
    throw new RangeError('columns must be an integer >= 1.');
  }
  return items.map((item) => {
    const w = clamp(Math.trunc(item.w), 1, columns);
    const x = clamp(Math.trunc(item.x), 0, columns - w);
    return { ...item, x, w };
  });
}

/**
 * Normalizes placements after the track at `index` was removed from a list of
 * `columns` tracks. Items left of the track stay, items right of it move one
 * track left, an item spanning it becomes one track narrower, and a one-track
 * item that sat on it moves to the track that took its place.
 */
export function removeTrackFromPlacements<T extends TrackPlacement>(
  items: readonly T[],
  index: number,
  columns: number,
): T[] {
  if (!Number.isInteger(columns) || columns < 2) {
    throw new RangeError('columns must be an integer >= 2.');
  }
  if (!Number.isInteger(index) || index < 0 || index >= columns) {
    throw new RangeError('Track index is out of range.');
  }
  const remaining = columns - 1;
  const moved = items.map((item) => {
    const end = item.x + item.w;
    if (end <= index) return { ...item };
    if (item.x > index) return { ...item, x: item.x - 1 };
    if (item.w > 1) return { ...item, w: item.w - 1 };
    return { ...item, x: Math.min(index, remaining - 1), w: 1 };
  });
  return normalizePlacements(moved, remaining);
}