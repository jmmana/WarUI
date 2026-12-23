import type { DockNode } from './document-area.js';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}


/** Child rectangles of a split inside `rect`, with splitters of `thickness`. */
export function splitRects(
  orientation: 'horizontal' | 'vertical',
  rect: Rect,
  sizes: number[],
  thickness = 0,
): { panes: Rect[]; splitters: Rect[] } {
  const horizontal = orientation === 'horizontal';
  const total = horizontal ? rect.width : rect.height;
  const usable = Math.max(0, total - thickness * (sizes.length - 1));
  const panes: Rect[] = [];
  const splitters: Rect[] = [];
  let offset = 0;
  sizes.forEach((s, i) => {
    const len = usable * s;
    panes.push(
      horizontal
        ? { x: rect.x + offset, y: rect.y, width: len, height: rect.height }
        : { x: rect.x, y: rect.y + offset, width: rect.width, height: len },
    );
    offset += len;
    if (i < sizes.length - 1) {
      splitters.push(
        horizontal
          ? {
              x: rect.x + offset,
              y: rect.y,
              width: thickness,
              height: rect.height,
            }
          : {
              x: rect.x,
              y: rect.y + offset,
              width: rect.width,
              height: thickness,
            },
      );
      offset += thickness;
    }
  });
  return { panes, splitters };
}


/** Rectangles for every node id of a nested layout. */
export function layoutRects(
  root: DockNode,
  rect: Rect,
  thickness = 0,
): Record<string, Rect> {
  const out: Record<string, Rect> = {};
  const walk = (node: DockNode, r: Rect): void => {
    if (node.id) out[node.id] = r;
    if (node.type !== 'split' || !node.children) return;
    const sizes =
      (node['sizes'] as number[] | undefined) ??
      node.children.map(() => 1 / node.children!.length);
    const { panes } = splitRects(
      node['orientation'] === 'vertical' ? 'vertical' : 'horizontal',
      r,
      sizes,
      thickness,
    );
    node.children.forEach((c, i) => walk(c, panes[i] as Rect));
  };
  walk(root, rect);
  return out;
}


/** Returns the index of the splitter whose (inflated) hit area contains the point. */
export function hitTestSplitter(
  point: { x: number; y: number },
  splitters: Rect[],
  hitArea: number,
  orientation: 'horizontal' | 'vertical' = 'horizontal',
): number {
  return splitters.findIndex((s) => {
    const grow =
      Math.max(
        0,
        hitArea - (orientation === 'horizontal' ? s.width : s.height),
      ) / 2;
    return orientation === 'horizontal'
      ? point.x >= s.x - grow &&
          point.x <= s.x + s.width + grow &&
          point.y >= s.y &&
          point.y <= s.y + s.height
      : point.y >= s.y - grow &&
          point.y <= s.y + s.height + grow &&
          point.x >= s.x &&
          point.x <= s.x + s.width;
  });
}
