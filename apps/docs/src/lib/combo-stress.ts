import type { WarComboBox } from '@warlockcode/warui';

export interface StressResult {
  iterations: number;
  live: number;
  heapBefore: number | undefined;
  heapAfter: number | undefined;
}

const heap = (): number | undefined =>
  (performance as { memory?: { usedJSHeapSize: number } }).memory
    ?.usedJSHeapSize;

/**
 * Mounts, opens, filters and destroys a combo box many times, then reports how many of
 * the boxes are still reachable. Boxes live in a hidden container, so nothing paints.
 */
export async function runStress(
  doc: Document,
  options: readonly unknown[],
  iterations: number,
  alive: () => boolean,
  onProgress: (done: number) => void,
  worker?: () => never,
): Promise<StressResult> {
  const refs: WeakRef<WarComboBox>[] = [];
  const before = heap();
  const host = doc.createElement('div');
  host.hidden = true;
  doc.body.append(host);
  let done = 0;
  for (; done < iterations && alive(); done += 1) {
    const box = doc.createElement('war-combo-box') as WarComboBox;
    box.options = options;
    box.virtualScroll = true;
    box.memoizeFilter = true;
    if (worker) box.workerFactory = worker;
    host.append(box);
    await box.updateComplete;
    box.show();
    box.filterStats;
    box.destroy();
    box.remove();
    refs.push(new WeakRef(box));
    if (done % 10 === 9) {
      onProgress(done + 1);
      await new Promise((r) => setTimeout(r, 0));
    }
  }
  host.remove();
  (globalThis as { gc?: () => void }).gc?.();
  await new Promise((r) => setTimeout(r, 0));
  return {
    iterations: done,
    live: refs.filter((r) => r.deref() !== undefined).length,
    heapBefore: before,
    heapAfter: heap(),
  };
}
