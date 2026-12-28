import type { DockValidationIssue } from '@warlockcode/warui-core/dock/validate';
import type { WarDockManager } from '../war-dock-manager.js';
import { handleAnimation, type AnimateOptions } from './animate.js';
import { getInitialCollapsed, getInitialUnits } from './baseline.js';
import { getPane, toggleCollapsed } from './collapse.js';
import { getLayoutErrors, type CheckOptions } from './layout-check.js';
import { getSplitId, getSplitKey, getSplits } from './model.js';
import {
  applySavedSizes,
  getSavedSizes,
  getUnknownIds,
  parseSavedSizes,
  type DockSizes,
  type RestoreOptions,
} from './persist.js';
import { syncLinked } from './link-sync.js';
import {
  applySizes,
  createResize,
  emitResize,
  getCells,
  getResizeHost,
  getSplit,
  getSplitElement,
  measureSplit,
} from './session.js';
import { parseRequest } from './request.js';
import { getUnits } from './units.js';
import { resolveProposal } from './veto.js';

/** The position of the split with this id; throws when there is none. */
function getOrder(host: WarDockManager, splitId: string, what: string): number {
  const order = getSplits(getResizeHost(host).current).findIndex(
    (node, i) => getSplitId(node, i) === splitId,
  );
  if (order < 0) throw new RangeError(`${what}: no split "${splitId}"`);
  return order;
}

/** Moves the panes of a split while `change` writes their new sizes. */
async function handleChange(
  host: WarDockManager,
  order: number,
  options: AnimateOptions,
  change: () => unknown,
): Promise<void> {
  const split = getSplitElement(host, order);
  await handleAnimation(split, getCells(split), options, change);
  // The splitters are described where the panes stopped.
  if (options.animate) host.requestUpdate();
}

/** Sets the sizes of one split, as `setSizes` of the element does. */
export async function setSizes(
  host: WarDockManager,
  splitId: string,
  sizes: (number | string)[],
  options: AnimateOptions = {},
): Promise<number[]> {
  const order = getOrder(host, splitId, 'setSizes');
  const node = getSplit(host, order);
  const { space } = measureSplit(host, order);
  const next = node && parseRequest(node, sizes, space);
  const resize = next && createResize(host, order, 0, 'api');
  if (!next || !resize)
    throw new RangeError(`setSizes: no sizes for split "${splitId}"`);
  const approved = resolveProposal(host, resize, next);
  if (approved)
    await handleChange(host, order, options, () => {
      applySizes(host, resize, approved);
      emitResize(host, 'war-resize', resize);
    });
  emitResize(host, 'war-resize-end', resize, !approved);
  if (!approved) throw new Error('setSizes: refused by war-before-resize');
  const total = resize.after.reduce((a, b) => a + b, 0);
  return resize.after.map((value) => value / total);
}

/** Puts back the sizes one split, or every split, started with. */
export async function handleReset(
  host: WarDockManager,
  splitId?: string,
  options: AnimateOptions = {},
): Promise<void> {
  const orders =
    splitId === undefined
      ? getSplits(getResizeHost(host).current).map((_, order) => order)
      : [getOrder(host, splitId, 'resetSizes')];
  await Promise.all(
    orders.map(async (order) => {
      const node = getSplit(host, order)!;
      const key = getSplitKey(node);
      const units = getInitialUnits(host, key);
      const folded = getInitialCollapsed(host, key);
      const toggle = async (collapsed: boolean): Promise<void> => {
        for (const [i, was] of folded.entries())
          if (was === collapsed)
            await toggleCollapsed(host, order, i, collapsed, 'api');
      };
      await toggle(false);
      if (units.length)
        await setSizes(host, getSplitId(node, order), units, options);
      await toggle(true);
    }),
  );
}

/** Collapses or expands the pane with this node id. */
export async function setCollapsed(
  host: WarDockManager,
  nodeId: string,
  collapsed: boolean,
  options: AnimateOptions = {},
): Promise<boolean> {
  const pane = getPane(host, nodeId);
  if (!pane) throw new RangeError(`collapsePane: no pane "${nodeId}"`);
  let toggled: Promise<boolean> = Promise.resolve(false);
  await handleChange(host, pane.order, options, () => {
    toggled = toggleCollapsed(host, pane.order, pane.index, collapsed, 'api');
  });
  return toggled;
}

/** The configured and resolved size of each pane of one split. */
export function getSizes(
  host: WarDockManager,
  splitId: string,
): { size: number | string; pixels: number }[] {
  const order = getOrder(host, splitId, 'getSizes');
  const node = getSplit(host, order);
  const { pixels, space } = measureSplit(host, order);
  return (node ? getUnits(node) : []).map((size, i) => ({
    size,
    pixels: space > 1 ? (pixels[i] ?? 0) : 0,
  }));
}

/** The sizes and collapsed panes, ready to be stored by the app. */
export function getSizesToSave(host: WarDockManager): DockSizes {
  return getSavedSizes(getResizeHost(host).current);
}

/** Puts saved sizes back; panes are matched by their node id. */
export async function setSavedSizes(
  host: WarDockManager,
  state: DockSizes | string,
  options: RestoreOptions = {},
): Promise<void> {
  const saved = parseSavedSizes(state, options);
  const unknown = getUnknownIds(getResizeHost(host).current, saved);
  if (unknown.length) {
    const text = `restoreSizes: no pane "${unknown.join('", "')}"`;
    if (options.strict) throw new RangeError(text);
    console.warn(`war-dock-manager: ${text}`);
  }
  const spaces = getSplits(getResizeHost(host).current).map(
    (_, order) => measureSplit(host, order).space,
  );
  const restored = new Set<number>();
  getResizeHost(host).edit((layout) => {
    getSplits(layout).forEach((node, order) => {
      if (applySavedSizes(node, saved, spaces[order]!)) restored.add(order);
    });
    return layout;
  });
  await host.updateComplete;
  // A state that names one row of a linked group moves the others with it.
  await syncLinked(host, (order) => restored.has(order));
}

/** Every fault of a layout, with its path and code. */
export function getFaults(
  _host: WarDockManager,
  config: unknown,
  options: CheckOptions = {},
): DockValidationIssue[] {
  return getLayoutErrors(config, options);
}
