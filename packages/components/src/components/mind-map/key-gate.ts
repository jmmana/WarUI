/**
 * The keys of the tree before their code is known to be here: which ones are
 * left to the browser, and the queue of those pressed too early.
 */
import { featureModule, getFeatureController } from '../../base/features.js';
import type { MindMapBase } from './mind-map-base.js';

const WORKING = /^(Arrow(Up|Down|Left|Right)|Home|End|Enter|F2)$/;

/**
 * Tracks whether the user works in the map. False when the key is a Tab that
 * must move on: tabbing through a page never changes the map.
 */
function handleArming(host: MindMapBase, event: KeyboardEvent): boolean {
  if (event.key === 'Tab') return host.ui.isArmed && !event.shiftKey;
  if (event.key === 'Escape') {
    if (host.ui.isArmed && host.isEditable)
      host.ui.message = host.getText('mindMapTabFree');
    host.ui.isArmed = false;
  } else if (WORKING.test(event.key)) host.ui.isArmed = true;
  return true;
}

/** True for a key the page must not act on as well. */
function isOwnKey(host: MindMapBase, { key }: KeyboardEvent): boolean {
  if (/^(Arrow.*| |Home|End)$/.test(key)) return true;
  return host.isEditable && /^(Tab|Enter|F2|Delete|Insert)$/.test(key);
}

/** True when a key can be acted on at once, after the ones before it. */
function isReady(host: MindMapBase): boolean {
  if (host.ui.queue.length || !featureModule(host, 'interaction')) return false;
  return !host.isEditable || Boolean(getFeatureController(host, 'editing'));
}

/** A key pressed on a topic. */
export function handleTreeKey(host: MindMapBase, event: KeyboardEvent): void {
  const item = (event.target as Element).closest<HTMLElement>(
    '[role="treeitem"]',
  );
  const id = item?.dataset.id;
  if (!id || event.defaultPrevented || event.isComposing || host.isInert)
    return;
  if (!handleArming(host, event)) return;
  // Before the code is here the page must already not scroll or move on.
  if (isOwnKey(host, event)) event.preventDefault();
  if (isReady(host))
    return host.interact((module) => module.handleKey(host, id, event));
  const { queue } = host.ui;
  queue.push([id, event]);
  if (queue.length > 1) return;
  void host.getInteraction().then((module) => {
    if (module) void module.applyQueuedKeys(host);
    else queue.length = 0;
  });
}

/** Once the focus has left the tree, Tab moves on again when it comes back. */
export function handleTreeBlur(host: MindMapBase): void {
  // Later, as a redraw may take the focus away and give it back.
  setTimeout(() => {
    const focused = host.shadowRoot?.activeElement;
    if (!focused?.closest('[role="tree"]')) host.ui.isArmed = false;
  });
}
