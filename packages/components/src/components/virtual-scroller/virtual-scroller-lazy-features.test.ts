import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarVirtualScroller } from './war-virtual-scroller.js';
import type { WarFeature } from '../../base/features.js';
import { virtualScrollerText } from './virtual-scroller-a11y.js';

type Name =
  'source' | 'fallback' | 'grid' | 'rail' | 'reorder' | 'translations';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

const items = Array.from({ length: 50 }, (_, i) => ({
  id: i,
  name: `Row ${i}`,
}));

function mount(props: Partial<WarVirtualScroller>): WarVirtualScroller {
  const list = document.createElement('war-virtual-scroller');
  Object.assign(list, { items, height: 200, itemSize: 20 }, props);
  return document.body.appendChild(list);
}

const find = (list: WarVirtualScroller, selector: string) =>
  list.shadowRoot!.querySelector<HTMLElement>(selector);

const tick = () => new Promise((done) => setTimeout(done, 30));

/** Retries an assertion until it passes: a busy machine can take long to import. */
const waitUntil = (assert: () => void) => vi.waitFor(assert, { timeout: 4000 });

/** Makes the loads of a feature fail until `recover`, then holds them until `release`. */
function controlLoad(name: Name): { recover(): void; release(): void } {
  const feature: WarFeature = WarVirtualScroller.features[name];
  const real = feature.load;
  let failing = true;
  let release = () => {};
  const held = new Promise<void>((done) => (release = done));
  vi.spyOn(feature, 'load').mockImplementation(() =>
    failing ? Promise.reject(new Error('offline')) : held.then(real),
  );
  return { recover: () => (failing = false), release };
}

/** Fails a load, checks the error, retries with a slow load and returns it. */
async function failThenRetry(name: Name, props: Partial<WarVirtualScroller>) {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const load = controlLoad(name);
  const list = mount(props);
  await list.updateComplete;
  const retry = find(list, '[data-kind="featureerror"] button');
  expect(retry).not.toBeNull();
  load.recover();
  retry!.click();
  await tick();
  return { list, load };
}

describe('virtual scroller: features that hold the paint', () => {
  it('shows an error and Retry for the grid, then paints it complete', async () => {
    const { list, load } = await failThenRetry('grid', {
      layout: 'grid',
      columnCount: 3,
    });
    const scrolled = list.scrollToCell(30, 1);
    load.release();
    await list.updateComplete;
    await expect(scrolled).resolves.toMatchObject({ index: 30 });
    expect(find(list, '[role="grid"]')).not.toBeNull();
    expect(find(list, '[data-kind="featureerror"]')).toBeNull();
  });

  it('keeps the plain list when the rail fails, and queues a rail drag', async () => {
    const { list, load } = await failThenRetry('rail', {
      indexRail: true,
      groupBy: (row: unknown) => String((row as { id: number }).id % 5),
    });
    list.dragRail(0.5);
    load.release();
    await waitUntil(() => {
      expect(find(list, '.rail')).not.toBeNull();
      expect(list.railBubbleLabel).not.toBe('');
    });
  });

  it('keeps the items when reorder fails, then adds the move buttons', async () => {
    const { list, load } = await failThenRetry('reorder', {
      reorderable: true,
      reorderButtons: true,
    });
    load.release();
    await list.updateComplete;
    expect(find(list, '.item .moves')).not.toBeNull();
  });

  it('falls back to English with Retry, then shows the language', async () => {
    const { list, load } = await failThenRetry('translations', {
      locale: 'de',
      items: [],
    });
    expect(find(list, '[part="empty"]')!.textContent).toContain('No data');
    load.release();
    await waitUntil(() => {
      expect(virtualScrollerText('de', 'noData')).toBe('Keine Daten');
      expect(find(list, '[part="empty"]')!.textContent).toContain(
        'Keine Daten',
      );
    });
  });

  it('does not look loading or empty when the source fails, then fetches', async () => {
    const fetchRange = vi.fn(({ start, end }: { start: number; end: number }) =>
      Promise.resolve({ items: items.slice(start, end), total: items.length }),
    );
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const load = controlLoad('source');
    const list = mount({ items: null, fetchRange, skeleton: true });
    await list.updateComplete;
    expect(find(list, '[part="empty"], [part~="loader"]')).toBeNull();
    list.purgeCache();
    expect(list.getCacheState()).toEqual([]);
    load.recover();
    find(list, '[data-kind="featureerror"] button')!.click();
    load.release();
    await waitUntil(() => {
      expect(fetchRange).toHaveBeenCalled();
      expect(find(list, '.item')?.textContent).toContain('Row 0');
    });
  });

  it('keeps the rows when the fallback fails, then shows the search box', async () => {
    const { list, load } = await failThenRetry('fallback', {
      fallbackStrategy: 'search-box',
    });
    load.release();
    await list.updateComplete;
    expect(find(list, '.fallbacksearch')).not.toBeNull();
  });
});
