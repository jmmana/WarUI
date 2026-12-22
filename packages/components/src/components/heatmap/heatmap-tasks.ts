/** Tile loading and worker jobs: loaded the first time one of them runs. */
import { loadHeatmapModule } from './heatmap-modules.js';
import type { CrunchTask } from './heatmap-crunch.js';
import type { HeatmapHost } from './heatmap-host.js';
import type { WarHeatmapTileLoader } from './heatmap-types.js';

/** Creates the tile manager of `tileLoader` and draws the empty grid. */
export async function handleTiles(host: HeatmapHost, loader: WarHeatmapTileLoader, isStale: () => boolean): Promise<void> {
  const { TileManager: Manager } =
    await loadHeatmapModule<typeof import('./heatmap-tiles.js')>('tiles');
  if (isStale()) return;
  const rows = host.rows ?? [];
  const columns = host.columns ?? [];
  host.tileMatrix = rows.map(() => columns.map(() => null));
  host.tiles = new Manager(
    loader,
    Math.max(1, host.tileSize),
    { rows: rows.length, columns: columns.length },
    {
      loaded: (tile, values) => {
        values.forEach((line, r) =>
          line.forEach((value, c) => {
            const target = host.tileMatrix[tile.row0 + r];
            if (target) target[tile.column0 + c] = value;
          }),
        );
        // One update per frame, however many tiles arrive together.
        if (!host.tileFlush)
          host.tileFlush = setTimeout(() => {
            host.tileFlush = undefined;
            host.data = host.tileMatrix.map((line) => [...line]);
          }, 16);
        host.emit('tile-loaded', { row0: tile.row0, column0: tile.column0 });
      },
      failed: (tile, error) =>
        host.emit('tile-failed', {
          row0: tile.row0,
          column0: tile.column0,
          message: String(error),
        }),
      change: (counts) => {
        host.say(
          counts.failed
            ? `${counts.failed} tiles failed to load`
            : counts.loading
              ? `Loading ${counts.loading} tiles`
              : 'All visible tiles loaded',
        );
      },
    },
  );
  // The next picture must ask the new manager for the range it shows.
  host.tileRange = '';
  host.data = host.tileMatrix.map((line) => [...line]);
  host.requestUpdate();
}

/** Runs one crunch job and shows its grid. */
export async function handleJob(host: HeatmapHost, task: CrunchTask, isWorker: boolean, isCancelled: () => boolean): Promise<{ inWorker: boolean }> {
  const { runCrunch } =
    await loadHeatmapModule<typeof import('./heatmap-crunch.js')>('crunch');
  if (isCancelled()) throw new DOMException('Cancelled', 'AbortError');
  const job = runCrunch(task, {
    worker: isWorker,
    onProgress: (fraction) => host.emit('progress', { fraction }),
  });
  host.job = job;
  try {
    const result = await job.promise;
    host.rows = result.grid.map((_, i) => `y${i + 1}`);
    host.columns = (result.grid[0] ?? []).map((_, i) => `x${i + 1}`);
    host.data = result.grid;
    host.say('Job finished');
    return { inWorker: result.inWorker };
  } finally {
    if (host.job === job) host.job = undefined;
  }
}
