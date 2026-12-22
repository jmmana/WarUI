import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetHeatmapModules } from './heatmap-modules.js';
import { WarHeatmap } from './war-heatmap.js';

afterEach(() => {
  document.body.replaceChildren();
  resetHeatmapModules();
});

async function mount(props: Partial<WarHeatmap>) {
  const element = new WarHeatmap();
  Object.assign(element, { noAnimation: true }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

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

describe('job cancelled while its code loads', () => {
  it('does not start a job cancelled before its code has loaded', async () => {
    const heat = await mount({ data: [], rows: [], columns: [] });
    const run = heat.runJob({ xs: [1, 2], ys: [1, 2], binsX: 2, binsY: 2, combine: 'count' });
    heat.cancelJob();
    await expect(run).rejects.toMatchObject({ name: 'AbortError' });
    expect(heat.getGrid().rows).toEqual([]);
  });
});
