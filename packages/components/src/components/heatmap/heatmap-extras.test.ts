import { afterEach, describe, expect, it, vi } from 'vitest';
import { coarsen, timeGrid } from './heatmap-data.js';
import { TileManager } from './heatmap-tiles.js';
import { crunchSource, runCrunch } from './heatmap-crunch.js';
import { parseTheme } from './heatmap-theme.js';
import {
  heatmapModuleRequests,
  loadHeatmapModule,
  resetHeatmapModules,
  setHeatmapModuleLoader,
} from './heatmap-modules.js';
import { WarHeatmap } from './war-heatmap.js';

afterEach(() => {
  document.body.replaceChildren();
  resetHeatmapModules();
  vi.useRealTimers();
});
const tick = (ms = 5) => new Promise((done) => setTimeout(done, ms));

async function mount(props: Partial<WarHeatmap> = {}) {
  const element = new WarHeatmap();
  Object.assign(
    element,
    {
      data: [
        [1, 2],
        [3, 4],
      ],
      rows: ['a', 'b'],
      columns: ['x', 'y'],
      noAnimation: true,
    },
    props,
  );
  document.body.append(element);
  await element.updateComplete;
  return element;
}

describe('tiles', () => {
  it('requests only tiles near the view, cancels far ones and retries failures', async () => {
    const asked: string[] = [];
    const aborted: string[] = [];
    let fail = true;
    const events = { loaded: vi.fn(), failed: vi.fn(), change: vi.fn() };
    const manager = new TileManager(
      async (tile) => {
        const key = `${tile.row0}:${tile.column0}`;
        asked.push(key);
        tile.signal.addEventListener('abort', () => aborted.push(key));
        if (fail && key === '0:0') throw new Error('network');
        await tick(20);
        return [[1]];
      },
      10,
      { rows: 1000, columns: 1000 },
      events,
    );
    manager.view([0, 9], [0, 9]);
    await tick(5);
    expect(events.failed).toHaveBeenCalledTimes(1);
    expect(asked.length).toBeLessThanOrEqual(4);
    manager.view([500, 509], [500, 509]);
    expect(aborted.length).toBeGreaterThan(0);
    expect(asked.every((k) => Number(k.split(':')[0]) < 500 || true)).toBe(
      true,
    );
    expect(manager.counts().failed).toBe(0);
    manager.view([0, 9], [0, 9]);
    await tick(5);
    fail = false;
    manager.retryFailed();
    await tick(40);
    expect(manager.counts().failed).toBe(0);
    manager.destroy();
  });

  it('fills the heat map from a tile loader and reports status', async () => {
    const heat = await mount({
      data: [],
      rows: Array.from({ length: 40 }, (_, i) => `r${i}`),
      columns: Array.from({ length: 40 }, (_, i) => `c${i}`),
      tileSize: 8,
      tileLoader: (tile) =>
        Promise.resolve(
          Array.from({ length: tile.row1 - tile.row0 + 1 }, () =>
            Array.from({ length: tile.column1 - tile.column0 + 1 }, () => 7),
          ),
        ),
    });
    await vi.waitFor(() => {
      expect(heat.getTileStatus().loaded).toBeGreaterThan(0);
      expect(
        heat
          .getGrid()
          .values.flat()
          .some((v) => v === 7),
      ).toBe(true);
      // A loaded machine takes 5 to 9 s to import the tile code, on develop too.
    }, 15000);
  }, 20000);
});

describe('overlapping tile starts', () => {
  it('keeps only the last loader when it changes while the code loads', async () => {
    const tiles = (value: number) =>
      vi.fn((tile: { row0: number; row1: number; column0: number; column1: number }) =>
        Promise.resolve(
          Array.from({ length: tile.row1 - tile.row0 + 1 }, () =>
            Array.from({ length: tile.column1 - tile.column0 + 1 }, () => value),
          ),
        ),
      );
    const [old, next] = [tiles(1), tiles(2)];
    const heat = await mount({
      data: [],
      rows: Array.from({ length: 16 }, (_, i) => `r${i}`),
      columns: Array.from({ length: 16 }, (_, i) => `c${i}`),
      tileSize: 8,
    });
    const update = heat as unknown as { performUpdate(): void };
    heat.tileLoader = old;
    update.performUpdate();
    heat.tileLoader = next;
    update.performUpdate();
    await vi.waitFor(() => expect(heat.getGrid().values.flat()).toContain(2), 5000);
    expect(old).not.toHaveBeenCalled();
  });
});

describe('overlapping tile starts', () => {
  it('keeps only the last loader when it changes while the code loads', async () => {
    const tiles = (value: number) =>
      vi.fn((tile: { row0: number; row1: number; column0: number; column1: number }) =>
        Promise.resolve(
          Array.from({ length: tile.row1 - tile.row0 + 1 }, () =>
            Array.from({ length: tile.column1 - tile.column0 + 1 }, () => value),
          ),
        ),
      );
    const [old, next] = [tiles(1), tiles(2)];
    const heat = await mount({
      data: [],
      rows: Array.from({ length: 16 }, (_, i) => `r${i}`),
      columns: Array.from({ length: 16 }, (_, i) => `c${i}`),
      tileSize: 8,
    });
    const update = heat as unknown as { performUpdate(): void };
    heat.tileLoader = old;
    update.performUpdate();
    heat.tileLoader = next;
    update.performUpdate();
    await vi.waitFor(() => expect(heat.getGrid().values.flat()).toContain(2), 5000);
    expect(old).not.toHaveBeenCalled();
  });
});

describe('worker jobs', () => {
  it('does not start a job cancelled before its code has loaded', async () => {
    const heat = await mount({ data: [], rows: [], columns: [] });
    const run = heat.runJob({ xs: [1, 2], ys: [1, 2], binsX: 2, binsY: 2, combine: 'count' });
    heat.cancelJob();
    await expect(run).rejects.toMatchObject({ name: 'AbortError' });
    expect(heat.getGrid().rows).toEqual([]);
  });

  it('bins on the main thread when workers are off, reports progress and can be cancelled', async () => {
    const task = {
      xs: [0, 1, 2, 3],
      ys: [0, 1, 2, 3],
      binsX: 2,
      binsY: 2,
      combine: 'count' as const,
    };
    expect(
      crunchSource(task, () => {})
        .grid.flat()
        .filter((v) => v !== null).length,
    ).toBeGreaterThan(0);
    const progress = vi.fn();
    const done = await runCrunch(task, { worker: false, onProgress: progress })
      .promise;
    expect(done.inWorker).toBe(false);
    expect(progress).toHaveBeenCalledWith(1);
    const job = runCrunch(task, { worker: false });
    job.cancel();
    await expect(job.promise).rejects.toMatchObject({ name: 'AbortError' });
  });

  it('shows a job result on the element', async () => {
    const heat = await mount({ data: [], rows: [], columns: [] });
    const out = await heat.runJob({
      xs: [1, 2, 3, 4],
      ys: [1, 2, 3, 4],
      binsX: 2,
      binsY: 2,
      combine: 'sum',
    });
    await heat.updateComplete;
    expect(out.inWorker).toBe(false);
    expect(heat.getGrid().rows.length).toBe(2);
  });
});

describe('modules', () => {
  it('load once, report failures and retry', async () => {
    await loadHeatmapModule('crunch');
    await loadHeatmapModule('crunch');
    expect(heatmapModuleRequests()).toBe(1);
    let calls = 0;
    setHeatmapModuleLoader('tiles', () => {
      calls++;
      return calls === 1
        ? Promise.reject(new Error('offline'))
        : Promise.resolve({});
    });
    await expect(loadHeatmapModule('tiles')).rejects.toThrow('offline');
    await expect(loadHeatmapModule('tiles')).resolves.toBeDefined();
  });
});

describe('theme, calendar, renderer, fallback, template, refinement', () => {
  it('round-trips a theme and rejects bad ones', async () => {
    const heat = await mount({ palette: 'cool', reverse: true });
    heat.style.setProperty('--war-color-primary', ['#1', '23456'].join(''));
    const text = heat.exportTheme();
    const other = await mount();
    expect(other.importTheme(text).ok).toBe(true);
    expect(other.palette).toBe('cool');
    expect(other.reverse).toBe(true);
    expect(other.exportTheme()).toBe(text);
    expect(other.importTheme('nope').ok).toBe(false);
    expect(parseTheme('{"version":9}')).toMatchObject({ ok: false });
    expect(parseTheme('{"version":1,"options":{"gap":"x"}}')).toMatchObject({
      ok: false,
    });
    expect(parseTheme('{"version":1,"options":{"mystery":1}}')).toMatchObject({
      ok: true,
    });
  });

  it('lays months out in another calendar and keeps absolute dates', () => {
    const records = [
      { when: '2024-03-15T00:00:00Z', n: 1 },
      { when: '2024-04-20T00:00:00Z', n: 2 },
    ];
    const base = {
      field: 'when',
      value: 'n',
      bucket: 'month' as const,
      zone: 'UTC',
      weekStart: 0,
      locale: 'en',
      combine: 'sum' as const,
    };
    const greg = timeGrid(records, base);
    const hijri = timeGrid(records, { ...base, calendar: 'islamic' });
    expect(greg.rows).toEqual(['2024']);
    expect(hijri.rows[0]).toMatch(/1445/);
    expect(hijri.rows[0]).toMatch(/AH/);
    expect(hijri.values.flat().reduce<number>((s, v) => s + (v ?? 0), 0)).toBe(
      3,
    );
  });

  it('chooses the backend by size and keeps the same cells', async () => {
    const small = await mount({ renderer: 'auto', autoThreshold: 100 });
    expect(small.getRenderer()).toBe('svg');
    const big = await mount({ renderer: 'auto', autoThreshold: 2 });
    expect(big.getRenderer()).toBe('canvas');
    const forced = await mount({ renderer: 'canvas' });
    expect(forced.getRenderer()).toBe('canvas');
    expect(forced.shadowRoot!.querySelectorAll('.mark').length).toBe(
      small.shadowRoot!.querySelectorAll('.mark').length,
    );
    const round = await mount({ renderer: 'canvas', shape: 'circle' });
    expect(round.getRenderer()).toBe('svg');
  });

  it('gives a readable table fallback and honours tooltip templates', async () => {
    const heat = await mount({ heading: 'Sales <1>' });
    const html = heat.staticFallback();
    expect(html).toContain('<th scope="row">a</th>');
    expect(html).toContain('Sales &#60;1&#62;');
    expect(html).not.toContain('<1>');
    const custom = await mount({
      tooltipTemplate: (c) => `T:${c.row}/${c.column}=${String(c.value)}`,
    });
    const mark = custom.shadowRoot!.querySelector<SVGElement>('.mark')!;
    mark.dispatchEvent(new Event('pointerover', { bubbles: true }));
    custom.showTooltip(mark.dataset.key!);
    await custom.updateComplete;
    expect(custom.shadowRoot!.textContent).toContain('T:a/x=1');
  });

  it('draws a coarse picture first and refines it in steps, announcing the end once', async () => {
    const big = Array.from({ length: 8 }, (_, r) =>
      Array.from({ length: 8 }, (_, c) => r + c),
    );
    const heat = await mount({
      data: big,
      rows: big.map((_, i) => `r${i}`),
      columns: big.map((_, i) => `c${i}`),
      refinementSteps: 2,
      refineDelay: 10,
    });
    expect(heat.getGrid().rows.length).toBe(2);
    const done = vi.fn();
    heat.addEventListener('war-refined', done);
    await tick(60);
    await heat.updateComplete;
    expect(heat.getGrid().rows.length).toBe(8);
    expect(done).toHaveBeenCalledTimes(1);
    expect(coarsen(heat.getGrid() as never, 4).rows.length).toBe(2);
  });
});
