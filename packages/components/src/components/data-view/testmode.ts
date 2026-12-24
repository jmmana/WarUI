/**
 * Test mode and the settled signal of WarDataView. An element is settled once
 * it has rendered and two frames pass with no change of its tree, no load or
 * save in flight, no search waiting to run, no image loading and no animation
 * that will end.
 */
import type { DataViewHost } from './data-view-host.js';

/** How an element settled; `error` is true when its load failed. */
export interface WarDataViewSettled {
  error: boolean;
}

/** Turns off every CSS transition, animation and smooth scroll of the component. */
export const TEST_MODE_STYLES =
  ':host, :host *, :host *::before, :host *::after { transition: none !important; animation: none !important; scroll-behavior: auto !important; }';

/** An animation that runs now and ends by itself. */
function isEnding(animation: Animation): boolean {
  const iterations = animation.effect?.getComputedTiming().iterations;
  return animation.playState === 'running' && iterations !== Infinity;
}

const getAnimations = (root: ParentNode): Animation[] =>
  ((root as Partial<ShadowRoot>).getAnimations?.() ?? []).filter(isEnding);

/** True while something that changes the list is still under way. */
function isBusy(host: DataViewHost): boolean {
  const state = host.loadState;
  if (state === 'loading' || state === 'refreshing' || host.pending.size) return true;
  if (!host.searchOnEnter && host.searchDraft !== undefined && host.searchDraft !== host.searchText && host.searchTimer !== undefined)
    return true;
  const images = [...host.renderRoot.querySelectorAll('img')];
  return images.some((image) => image.loading !== 'lazy' && !image.complete) || getAnimations(host.renderRoot).length > 0;
}

const getNextFrame = (): Promise<unknown> =>
  new Promise((resolve) => requestAnimationFrame(resolve));

/** True when the tree of the element stays as it is for two frames. */
async function isTreeUnchanged(root: Node): Promise<boolean> {
  let isSame = true;
  const watcher = new MutationObserver(() => {
    isSame = false;
  });
  watcher.observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
  await getNextFrame();
  await getNextFrame();
  // Records not yet delivered count too.
  if (watcher.takeRecords().length) isSame = false;
  watcher.disconnect();
  return isSame;
}

/** Resolves once the element is settled. A list that never stops changing never settles. */
export async function getSettled(host: DataViewHost): Promise<WarDataViewSettled> {
  for (;;) {
    await host.updateComplete;
    if (host.testMode)
      for (const animation of getAnimations(host.renderRoot)) animation.finish();
    if ((await isTreeUnchanged(host.renderRoot)) && !isBusy(host)) break;
  }
  return { error: host.loadState === 'error' };
}
