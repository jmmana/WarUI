import type { DockLayout } from '@warlockcode/warui-core/dock/layout';
import type { DockNode } from '@warlockcode/warui-core/dock/document-area';
import { dragSplitter } from '@warlockcode/warui-core/dock/splits';
import type { WarDockManager } from '../war-dock-manager.js';
import { getLinkedIds, getLinks, handleLinked, type Link } from './link.js';
import { getSplitId, getSplitters, getSplits } from './model.js';
import { applyPixels, getLimits, getUnits, getWeights } from './units.js';

export type ResizeSource = 'pointer' | 'keyboard' | 'api';

/** Private members of the dock manager that resizing uses. */
export interface ResizeHost {
  direction: string;
  current: DockLayout | null;
  edit(change: (layout: DockLayout) => DockLayout): boolean;
}

/** The pixels of a split, or its shares when nothing is laid out. */
export interface Measure {
  pixels: number[];
  space: number;
}

/** One resize, from `war-resize-start` to `war-resize-end`. */
export interface Resize {
  source: ResizeSource;
  splitId: string;
  order: number;
  index: number;
  space: number;
  before: number[];
  after: number[];
  unitsBefore: (number | string)[];
  unitsAfter: (number | string)[];
  node: DockNode;
  /** The groups of linked splitters that move with it. */
  links: Link[];
  /** True once `war-resize-start` was sent. */
  started: boolean;
  /** The snap point the splitter is in. */
  snapped?: number | null;
  /** What a ghost drag would apply. */
  preview?: { pixels: number[]; units: (number | string)[] };
  /** The collapsed pane this drag expanded. */
  expanded?: number;
  /** Where `restoreOnReverse` continues from. */
  origin?: { pixels: number[]; delta: number };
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

/** The elements of the children of a split. */
export function getCells(split: HTMLElement | null): HTMLElement[] {
  return Array.from(split?.children ?? []).filter(
    (child): child is HTMLElement => child.classList.contains('cell'),
  );
}

/** Measures the children of a split along its axis. */
export function measureSplit(host: WarDockManager, order: number): Measure {
  const split = getSplitElement(host, order);
  const vertical = split?.dataset['orientation'] === 'vertical';
  const pixels = getCells(split).map((cell) => {
    const rect = cell.getBoundingClientRect();
    return vertical ? rect.height : rect.width;
  });
  const space = pixels.reduce((sum, value) => sum + value, 0);
  if (space > 0) return { pixels, space };
  const node = getSplit(host, order);
  return { pixels: node ? getWeights(node) : [], space: 1 };
}

/** The sizes after the splitter moves `delta`, inside the limits. */
export function computeSizes(
  resize: Pick<Resize, 'node' | 'before' | 'index' | 'space'>,
  delta: number,
): number[] {
  const { node, before, index, space } = resize;
  return dragSplitter(
    before,
    index,
    delta,
    getLimits(node, before, index, space),
    node['overflowMode'] === 'push' ? { overflow: 'push' } : {},
  );
}

/** Sends one resize event with the sizes in units and in pixels. */
export function emitResize(
  host: WarDockManager,
  type: 'war-resize-start' | 'war-resize' | 'war-resize-end',
  resize: Resize,
  cancelled = false,
): void {
  const { source, splitId, index } = resize;
  host.dispatchEvent(
    new CustomEvent(type, {
      bubbles: true,
      composed: true,
      detail: {
        splitterId: `${splitId}:${index}`,
        splitId,
        index,
        source,
        sizesBefore: [...resize.unitsBefore],
        sizesAfter: [...(resize.preview?.units ?? resize.unitsAfter)],
        // Sizes are kept from start to end, so right-to-left changes nothing.
        logicalSizes: [...(resize.preview?.units ?? resize.unitsAfter)],
        pixelsBefore: [...resize.before],
        pixelsAfter: [...(resize.preview?.pixels ?? resize.after)],
        isPreview: resize.preview !== undefined,
        linkedSplitterIds: resize.links.flatMap(({ members }) =>
          getLinkedIds(host, members),
        ),
        // Panes that gave up space beyond the two beside the splitter.
        pushed: resize.before.flatMap((size, i) =>
          i !== index && i !== index + 1 && resize.after[i] !== size ? [i] : [],
        ),
        ...(type === 'war-resize-end' ? { cancelled } : {}),
      },
    }),
  );
}

/** A resize of one splitter; nothing is announced yet. */
export function createResize(
  host: WarDockManager,
  order: number,
  index: number,
  source: ResizeSource,
): Resize | null {
  const node = getSplit(host, order);
  if (!node) return null;
  const { pixels, space } = measureSplit(host, order);
  const units = getUnits(node);
  const resize: Resize = {
    source,
    splitId: getSplitId(node, order),
    order,
    index,
    space,
    before: pixels,
    after: pixels,
    unitsBefore: units,
    unitsAfter: units,
    node,
    started: false,
    // A call from code may move every splitter of the split.
    links: getLinks(
      host,
      order,
      source === 'api'
        ? getWeights(node)
            .slice(1)
            .map((_, i) => i)
        : [index],
    ),
  };
  return resize;
}

/** Announces the start of a resize, once, before its first change. */
export function emitStart(host: WarDockManager, resize: Resize): void {
  if (resize.started) return;
  resize.started = true;
  emitResize(host, 'war-resize-start', resize);
}

/** Writes new pixel sizes into the layout. */
export function applySizes(
  host: WarDockManager,
  resize: Resize,
  pixels: number[],
): void {
  const own = resize.links.length ? handleLinked(host, resize, pixels) : pixels;
  resize.after = own;
  getResizeHost(host).edit((layout) => {
    const node = getSplits(layout)[resize.order];
    if (node) {
      applyPixels(node, own);
      resize.unitsAfter = getUnits(node);
    }
    return layout;
  });
}

/** Puts back the sizes the resize started with, exactly as written. */
export function applyStart(host: WarDockManager, resize: Resize): void {
  resize.after = resize.before;
  resize.unitsAfter = resize.unitsBefore;
  getResizeHost(host).edit((layout) => {
    const splits = getSplits(layout);
    const members = resize.links.flatMap((link) => link.members);
    for (const { order, node: from } of [resize, ...members]) {
      const node = splits[order];
      if (node) applyNode(node, from);
    }
    const child = splits[resize.order]?.children?.[resize.expanded ?? -1];
    if (child) child['collapsed'] = true;
    return layout;
  });
}

/** Copies the sizes of a split as it was written before. */
function applyNode(node: DockNode, from: DockNode): void {
  node['sizes'] = structuredClone(from['sizes']);
  node.children?.forEach((child, i) => {
    const size = from.children?.[i]?.['size'];
    if (size !== undefined) child['size'] = size;
  });
}
