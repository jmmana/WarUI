import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarVirtualScroller } from './war-virtual-scroller.js';

type Name = 'rail' | 'reorder';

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

/** Makes the loads of a feature fail until `recover`, then holds them until `release`. */
function controlLoad(name: Name): { recover(): void; release(): void } {
  const feature = WarVirtualScroller.features![name]!;
  const real = feature.load;
  let failing = true;
  let release = () => {};
  const held = new Promise<void>((done) => (release = done));
  vi.spyOn(
    feature as { load: () => Promise<object> },
    'load',
  ).mockImplementation(() =>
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
  it('keeps the plain list when the rail fails, and queues a rail drag', async () => {
    const { list, load } = await failThenRetry('rail', {
      indexRail: true,
      groupBy: (row: unknown) => String((row as { id: number }).id % 5),
    });
    list.dragRail(0.5);
    load.release();
    await tick();
    await list.updateComplete;
    expect(find(list, '.rail')).not.toBeNull();
    expect(list.railBubbleLabel).not.toBe('');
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
});
