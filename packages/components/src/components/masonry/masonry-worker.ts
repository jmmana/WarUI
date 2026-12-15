import {
  pack,
  seeded,
  type WarMasonryWorkerLike,
} from './masonry-pack.js';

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
