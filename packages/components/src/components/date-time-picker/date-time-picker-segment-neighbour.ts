/**
 * The segment drawn beside this one, as laid out on screen; null at the edge,
 * undefined where nothing is laid out and the order has to be assumed.
 */
export function getVisualNeighbour(current: HTMLElement, right: boolean): number | null | undefined {
  const drawn = [...(current.parentElement?.querySelectorAll<HTMLElement>('[data-index]') ?? [])]
    .filter((segment) => segment.getBoundingClientRect().width > 0)
    .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left);
  const at = drawn.indexOf(current);
  if (at < 0) return undefined;
  const next = drawn[at + (right ? 1 : -1)];
  return next ? Number(next.dataset['index']) : null;
}
