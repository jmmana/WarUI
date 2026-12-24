import { afterEach, describe, expect, it, vi } from 'vitest';
// Registers the reader of the rendered grid, as the component does.
import './data-view-virtual-groups-detail.js';
import { scrollToIndexAligned } from './virtualoffsets-measure.js';

/** A host with only what an aligned scroll reads. */
function createHost(props: object): Parameters<typeof scrollToIndexAligned>[0] {
  const keys = Array.from({ length: 500 }, (_, id) => id);
  return {
    scrollTop: 0,
    clientHeight: 300,
    visibleKeys: () => keys,
    getItemByKey: () => undefined,
    emit: () => undefined,
    requestUpdate: () => undefined,
    ...props,
  } as unknown as Parameters<typeof scrollToIndexAligned>[0];
}

describe('aligned scroll of a virtual list', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('counts the rows of a grid, not its items', async () => {
    vi.stubGlobal('getComputedStyle', () => ({ gridTemplateColumns: '200px 200px 200px', rowGap: '20px' }));
    const host = createHost({ virtual: true, layout: 'grid', renderRoot: { querySelector: () => ({}) } });
    await scrollToIndexAligned(host, 401);
    // Item 401 is in row 133; a row is 48 px and the gap.
    expect(host.scrollTop).toBe(133 * 68);
  });

  it.each([
    [{ virtual: true }, 400 * 48],
    [{ virtual: true, estimatedItemSize: 30 }, 400 * 30],
    [{ virtual: true, itemSizes: new Map([[0, 100]]) }, 400 * 48 + 52],
    [{ virtual: true, virtualization: { enabled: true } }, 400 * 40],
  ])('lands where the item is drawn: %o', async (props, top) => {
    const host = createHost(props);
    await scrollToIndexAligned(host, 400);
    expect(host.scrollTop).toBe(top);
  });
});
