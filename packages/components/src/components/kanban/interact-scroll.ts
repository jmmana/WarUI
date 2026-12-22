import { transferAutoScrollSpeed } from '../transfer-list/transfer-dnd.js';

const EDGE = 48;
const MAX_STEP = 18;

/** Returns how far to scroll for a pointer near either end of a range. */
function getStep(point: number, start: number, end: number): number {
  const edge = Math.min(EDGE, (end - start) / 4);
  return (
    transferAutoScrollSpeed(Math.max(0, end - point), edge, MAX_STEP) -
    transferAutoScrollSpeed(Math.max(0, point - start), edge, MAX_STEP)
  );
}

/** Scrolls one element on one axis when the pointer is near its edge; true when it moved. */
function applyEdgeScroll(
  element: Element,
  axis: 'x' | 'y',
  x: number,
  y: number,
): boolean {
  const isPage = element === element.ownerDocument.scrollingElement;
  const view = element.ownerDocument.defaultView!;
  const rect = isPage
    ? { left: 0, top: 0, right: view.innerWidth, bottom: view.innerHeight }
    : element.getBoundingClientRect();
  if (
    !isPage &&
    (x < rect.left - EDGE ||
      x > rect.right + EDGE ||
      y < rect.top - EDGE ||
      y > rect.bottom + EDGE)
  )
    return false;
  const step =
    axis === 'x'
      ? getStep(x, rect.left, rect.right)
      : getStep(y, rect.top, rect.bottom);
  if (!step) return false;
  const before = axis === 'x' ? element.scrollLeft : element.scrollTop;
  if (axis === 'x') element.scrollLeft += step;
  else element.scrollTop += step;
  return before !== (axis === 'x' ? element.scrollLeft : element.scrollTop);
}

/** Returns the elements that can scroll while dragging over a board, innermost first. */
function getScrollers(
  host: HTMLElement,
  root: ParentNode,
  x: number,
): [Element, 'x' | 'y'][] {
  const scrollers: [Element, 'x' | 'y'][] = [];
  for (const cell of root.querySelectorAll('.war-kanban-cards')) {
    const rect = cell.getBoundingClientRect();
    if (x >= rect.left && x <= rect.right) scrollers.push([cell, 'y']);
  }
  const board = root.querySelector('[part="board"]');
  if (board) scrollers.push([board, 'x'], [board, 'y']);
  for (
    let node: Node | null = host;
    node;
    node = node.parentNode ?? (node as ShadowRoot).host ?? null
  ) {
    if (
      !(node instanceof Element) ||
      node === node.ownerDocument.scrollingElement
    )
      continue;
    const { overflowX, overflowY } = getComputedStyle(node);
    if (/auto|scroll/.test(overflowX)) scrollers.push([node, 'x']);
    if (/auto|scroll/.test(overflowY)) scrollers.push([node, 'y']);
  }
  const page = host.ownerDocument.scrollingElement;
  if (page) scrollers.push([page, 'x'], [page, 'y']);
  return scrollers;
}

/** Scrolls every frame while a drag rests near an edge; returns the function that stops it. */
export function createAutoScroll(
  host: HTMLElement,
  root: ParentNode,
  point: () => { x: number; y: number },
  onScroll: () => void,
): () => void {
  let frame = 0;
  const tick = (): void => {
    const { x, y } = point();
    let isMoved = false;
    for (const [element, axis] of getScrollers(host, root, x))
      isMoved = applyEdgeScroll(element, axis, x, y) || isMoved;
    if (isMoved) onScroll();
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
}
