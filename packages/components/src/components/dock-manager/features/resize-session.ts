import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import type { WarDockManager } from '../war-dock-manager.js';
import {
  getShares,
  getSplitId,
  getSplitters,
  getSplits,
} from './resize-model.js';

export type ResizeSource = 'pointer' | 'keyboard' | 'api';

/** Private members of the dock manager that resizing uses. */
export interface ResizeHost {
  direction: string;
  current: DockLayout | null;
  edit(change: (layout: DockLayout) => DockLayout): boolean;
}

/** One resize, from `war-resize-start` to `war-resize-end`. */
export interface Resize {
  source: ResizeSource;
  splitId: string;
  order: number;
  index: number;
  before: number[];
  after: number[];
  /** Pixels the children share, measured when the resize starts. */
  space: number;
}

/** The host seen with its private members. */
export function getResizeHost(host: WarDockManager): ResizeHost {
  return host as unknown as ResizeHost;
}

/** The split at a position of the current layout. */
export function getSplit(
  host: WarDockManager,
  order: number,
): DockNode | undefined {
  return getSplits(getResizeHost(host).current)[order];
}

/** The splitter elements, in the order `getSplitters` lists them. */
export function getSashes(host: WarDockManager): HTMLElement[] {
  return Array.from(host.renderRoot.querySelectorAll<HTMLElement>('.sash'));
}

/** The element of the split at a position of the layout. */
export function getSplitElement(
  host: WarDockManager,
  order: number,
): HTMLElement | null {
  const at = getSplitters(getResizeHost(host).current).findIndex(
    (splitter) => splitter.order === order,
  );
  return getSashes(host)[at]?.parentElement ?? null;
}

/** The pixels the children of a split share, without its splitters. */
export function measureSpace(host: WarDockManager, order: number): number {
  const split = getSplitElement(host, order);
  if (!split) return 0;
  const vertical = split.dataset['orientation'] === 'vertical';
  const side = (element: Element): number => {
    const rect = element.getBoundingClientRect();
    return vertical ? rect.height : rect.width;
  };
  return Array.from(split.children)
    .filter((child) => child.classList.contains('cell'))
    .reduce((sum, child) => sum + side(child), 0);
}

/** Sends one resize event with the sizes in shares and in pixels. */
export function emitResize(
  host: WarDockManager,
  type: 'war-resize-start' | 'war-resize' | 'war-resize-end',
  resize: Resize,
  cancelled = false,
): void {
  const { source, splitId, index, before, after, space } = resize;
  host.dispatchEvent(
    new CustomEvent(type, {
      bubbles: true,
      composed: true,
      detail: {
        splitterId: `${splitId}:${index}`,
        splitId,
        index,
        source,
        sizesBefore: [...before],
        sizesAfter: [...after],
        pixelsBefore: before.map((share) => share * space),
        pixelsAfter: after.map((share) => share * space),
        ...(type === 'war-resize-end' ? { cancelled } : {}),
      },
    }),
  );
}

/** Starts a resize of one splitter and announces it. */
export function createResize(
  host: WarDockManager,
  order: number,
  index: number,
  source: ResizeSource,
): Resize | null {
  const node = getSplit(host, order);
  if (!node) return null;
  const splitId = getSplitId(node, order);
  const before = getShares(node);
  const resize: Resize = {
    source,
    splitId,
    order,
    index,
    before,
    after: before,
    space: measureSpace(host, order),
  };
  emitResize(host, 'war-resize-start', resize);
  return resize;
}

/** Writes new shares into the layout. */
export function applySizes(
  host: WarDockManager,
  resize: Resize,
  sizes: number[],
): void {
  resize.after = sizes;
  getResizeHost(host).edit((layout) => {
    const node = getSplits(layout)[resize.order];
    if (node) node['sizes'] = sizes;
    return layout;
  });
}
