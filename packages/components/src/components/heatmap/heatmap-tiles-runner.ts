import { svg } from 'lit';
import { loadHeatmapModule, loadedHeatmapModules, type HeatmapModuleName } from './heatmap-modules.js';
import type { CrunchTask } from './heatmap-crunch.js';
import type { TileManager } from './heatmap-tiles.js';
import type { HeatmapHost } from './heatmap-host.js';
import type { WarHeatmap } from './war-heatmap.js';

/** Executes getRenderer for WarHeatmap. */
export function getRenderer(host: HeatmapHost): 'svg' | 'canvas' {
  return host.useCanvas ? 'canvas' : 'svg';
}

/** Executes paintCanvas for WarHeatmap. */
export function paintCanvas(self: HeatmapHost): void {
  const plot = self.renderRoot.querySelector<HTMLElement>('.plot');
  let canvas = self.renderRoot.querySelector<HTMLCanvasElement>(
    'canvas[part="paint"]',
  );
  if (!self.useCanvas || !plot) {
    canvas?.remove();
    return;
  }
  const svgNode = plot.querySelector('svg');
  if (!svgNode) return;
  if (!canvas) {
    canvas = self.ownerDocument.createElement('canvas');
    canvas.setAttribute('part', 'paint');
    canvas.setAttribute('aria-hidden', 'true');
    plot.prepend(canvas);
  }
  const ratio = self.ownerDocument.defaultView?.devicePixelRatio || 1;
  const box = svgNode.getBoundingClientRect();
  const host = plot.getBoundingClientRect();
  const width = Number(svgNode.getAttribute('width')) || box.width;
  const height = Number(svgNode.getAttribute('height')) || box.height;
  canvas.width = Math.max(1, Math.round(width * ratio));
  canvas.height = Math.max(1, Math.round(height * ratio));
  canvas.style.setProperty('position', 'absolute');
  canvas.style.setProperty('pointer-events', 'none');
  canvas.style.setProperty('inset-block-start', `${box.top - host.top}px`);
  canvas.style.setProperty('inset-inline-start', `${box.left - host.left}px`);
  canvas.style.setProperty('inline-size', `${width}px`);
  canvas.style.setProperty('block-size', `${height}px`);
  const context = canvas.getContext?.('2d');
  if (!context) return;
  context.scale(ratio, ratio);
  const clip = self.paintBox;
  context.save();
  context.beginPath();
  context.rect(clip.x, clip.y, clip.width, clip.height);
  context.clip();
  for (const cell of self.paint) {
    context.globalAlpha = cell.opacity;
    context.fillStyle = self.cssColor(cell.fill);
    context.beginPath();
    if (self.radius > 0 && context.roundRect)
      context.roundRect(cell.x, cell.y, cell.width, cell.height, self.radius);
    else context.rect(cell.x, cell.y, cell.width, cell.height);
    context.fill();
  }
  context.restore();
}

/** Executes restartRefinement for WarHeatmap. */
export function restartRefinement(host: HeatmapHost): void {
  clearTimeout(host.refineTimer);
  host.refineStep = 0;
  const step = () => {
    host.refineTimer = setTimeout(() => {
      host.refineStep++;
      if (host.refineStep >= host.refinementSteps) {
        host.say('Heat map complete');
        host.emit('refined', { steps: host.refinementSteps });
      } else step();
    }, host.refineDelay);
  };
  step();
}

/** Executes startTiles for WarHeatmap. */
export async function startTiles(host: HeatmapHost): Promise<void> {
  host.tiles?.destroy();
  host.tiles = undefined;
  host.tileRange = '';
  if (!host.tileLoader) return;
  const { TileManager: Manager } =
    await loadHeatmapModule<typeof import('./heatmap-tiles.js')>('tiles');
  const rows = host.rows ?? [];
  const columns = host.columns ?? [];
  host.tileMatrix = rows.map(() => columns.map(() => null));
  host.tiles = new Manager(
    host.tileLoader,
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
  host.data = host.tileMatrix.map((line) => [...line]);
  host.requestUpdate();
}

/** Executes watchTiles for WarHeatmap. */
export function watchTiles(host: HeatmapHost, rows: [number, number], columns: [number, number]): void {
  const key = `${rows.join(',')}|${columns.join(',')}`;
  if (key === host.tileRange) return;
  host.tileRange = key;
  queueMicrotask(() => host.tiles?.view(rows, columns));
}

/** Executes retryTiles for WarHeatmap. */
export function retryTiles(host: HeatmapHost): void {
  host.tiles?.retryFailed();
}

/** Executes getTileStatus for WarHeatmap. */
export function getTileStatus(host: HeatmapHost): { loading: number; loaded: number; failed: number } {
  return host.tiles?.counts() ?? { loading: 0, loaded: 0, failed: 0 };
}

/** Executes runJob for WarHeatmap. */
export async function runJob(host: HeatmapHost, task: CrunchTask): Promise<{ inWorker: boolean }> {
  host.job?.cancel();
  const { runCrunch } =
    await loadHeatmapModule<typeof import('./heatmap-crunch.js')>('crunch');
  const job = runCrunch(task, {
    worker: host.worker,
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

/** Executes cancelJob for WarHeatmap. */
export function cancelJob(host: HeatmapHost): void {
  host.job?.cancel();
  host.job = undefined;
  host.say('Job cancelled');
}

/** Executes loadModule for WarHeatmap. */
export async function loadModule(host: HeatmapHost, name: HeatmapModuleName): Promise<void> {
  try {
    await loadHeatmapModule(name);
    host.say(`${name} module ready`);
    host.emit('module-loaded', { name });
  } catch (error) {
    host.emit('module-failed', { name, message: String(error) });
    throw error;
  }
}

/** Executes preload for WarHeatmap. */
export function preload(host: HeatmapHost, ...names: HeatmapModuleName[]): void {
  for (const name of names) void host.loadModule(name).catch(() => {});
}

/** Executes getLoadedModules for WarHeatmap. */
export function getLoadedModules(host: HeatmapHost): HeatmapModuleName[] {
  return loadedHeatmapModules();
}

/** Executes staticFallback for WarHeatmap. */
export function staticFallback(host: HeatmapHost): string {
  const escape = (text: string) =>
    text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const { header, rows } = host.getTableData();
  return `<table><caption>${escape(host.heading || 'Heat map')}</caption><thead><tr>${header
    .map((h) => `<th scope="col">${escape(String(h))}</th>`)
    .join('')}</tr></thead><tbody>${rows
    .map(
      (row) =>
        `<tr><th scope="row">${escape(row.category ?? '')}</th>${row.values
          .map(
            (v) =>
              `<td>${v === null ? '' : escape(host.formatValue(v))}</td>`,
          )
          .join('')}</tr>`,
    )
    .join('')}</tbody></table>`;
}
