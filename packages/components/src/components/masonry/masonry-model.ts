export interface WarMasonryPackItem {
  /** Size along the packing direction, in pixels. */
  size: number;
  /** Number of tracks the item covers. */
  span: number;
  /** Explicit first track, zero based. */
  track?: number;
}

export interface WarMasonryPackOptions {
  tracks: number;
  gap: number;
  /** Place items in track order instead of in the shortest track. */
  preserveOrder: boolean;
  /** Tracks closer than this many pixels count as equally high. */
  tolerance: number;
  /** Breaks ties between equal tracks; leftmost wins when it is 0. */
  seed: number;
}

export interface WarMasonryPlacement {
  track: number;
  span: number;
  offset: number;
  size: number;
}

/** Small deterministic generator, so a seed always gives the same layout. */
export function seeded(seed: number): () => number {
  let state = seed >>> 0 || 1;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Chooses the number of tracks for a given width. @exception default-path */
export function resolveTracks(
  width: number,
  options: {
    columns: number;
    breakpoints: Record<string, number> | null;
    minWidth: number;
    maxWidth: number;
    maxTracks: number;
    gap: number;
  },
): number {
  let tracks = Math.max(1, Math.round(options.columns) || 1);
  const points = Object.entries(options.breakpoints ?? {})
    .map(([at, count]) => [Number(at), count] as const)
    .filter(([at]) => Number.isFinite(at))
    .sort((a, b) => a[0] - b[0]);
  if (points.length) {
    // Missing breakpoints inherit from the next smaller one.
    tracks = points[0]![1];
    for (const [at, count] of points) if (width >= at) tracks = count;
  } else if (options.minWidth > 0) {
    tracks = Math.max(
      1,
      Math.floor((width + options.gap) / (options.minWidth + options.gap)),
    );
  }
  if (options.maxWidth > 0 && width > 0)
    tracks = Math.max(
      tracks,
      Math.ceil((width + options.gap) / (options.maxWidth + options.gap)),
    );
  if (options.maxTracks > 0) tracks = Math.min(tracks, options.maxTracks);
  return Math.max(1, tracks);
}

/** Packs items into tracks so that no gaps stay between them. @exception default-path */
export function pack(
  items: readonly WarMasonryPackItem[],
  options: WarMasonryPackOptions,
): { placements: WarMasonryPlacement[]; lengths: number[]; length: number } {
  const tracks = Math.max(1, options.tracks);
  const lengths = new Array<number>(tracks).fill(0);
  const random = options.seed ? seeded(options.seed) : null;
  const placements = items.map((item, index): WarMasonryPlacement => {
    const span = Math.min(tracks, Math.max(1, Math.round(item.span) || 1));
    const last = tracks - span;
    let track: number;
    if (item.track !== undefined && item.track >= 0)
      track = Math.min(last, Math.floor(item.track));
    else if (options.preserveOrder) track = index % (last + 1);
    else {
      const reach = (from: number) =>
        Math.max(...lengths.slice(from, from + span));
      let best = Infinity;
      for (let from = 0; from <= last; from++)
        best = Math.min(best, reach(from));
      const ties: number[] = [];
      for (let from = 0; from <= last; from++)
        if (reach(from) <= best + options.tolerance) ties.push(from);
      track = ties[random ? Math.floor(random() * ties.length) : 0]!;
    }
    const offset = Math.max(...lengths.slice(track, track + span));
    const end = offset + item.size;
    for (let t = track; t < track + span; t++) lengths[t] = end + options.gap;
    return { track, span, offset, size: item.size };
  });
  const length = Math.max(
    0,
    ...lengths.map((l) => (l > 0 ? l - options.gap : 0)),
  );
  return { placements, lengths, length };
}

/** What the packing worker receives. */
export interface WarMasonryPackJob {
  id: number;
  items: WarMasonryPackItem[];
  options: WarMasonryPackOptions;
}

/** What the packing worker answers; `error` is set when packing threw. */
export interface WarMasonryPackReply {
  id: number;
  result?: ReturnType<typeof pack>;
  error?: string;
}

/** The part of a Web Worker the masonry uses, so tests and hosts can supply their own. */
export interface WarMasonryWorkerLike {
  postMessage(message: WarMasonryPackJob): void;
  addEventListener(
    type: 'message' | 'error',
    listener: (event: never) => void,
  ): void;
  removeEventListener(
    type: 'message' | 'error',
    listener: (event: never) => void,
  ): void;
  terminate(): void;
}

/**
 * Source of a worker script that runs the very same `pack` as the main thread
 * (the function text is reused, never re-implemented).
 */
export function packerWorkerSource(): string {
  return [
    `const ${seeded.name} = ${seeded.toString()};`,
    `const ${pack.name} = ${pack.toString()};`,
    'self.onmessage = (event) => {',
    '  const { id, items, options } = event.data;',
    '  try {',
    `    self.postMessage({ id, result: ${pack.name}(items, options) });`,
    '  } catch (error) {',
    '    self.postMessage({ id, error: String(error) });',
    '  }',
    '};',
  ].join('\n');
}

/** Starts the built-in packing worker, or returns `null` where workers do not exist. */
export function createPackerWorker(): WarMasonryWorkerLike | null {
  const g = globalThis as {
    Worker?: new (url: string) => WarMasonryWorkerLike;
    Blob?: typeof Blob;
    URL?: typeof URL;
  };
  if (!g.Worker || !g.Blob || !g.URL?.createObjectURL) return null;
  try {
    const url = g.URL.createObjectURL(
      new g.Blob([packerWorkerSource()], { type: 'text/javascript' }),
    );
    return new g.Worker(url);
  } catch {
    return null;
  }
}
