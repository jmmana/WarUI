/** Scrolls the list while a rubber-band drag rests near its edge. */

const SPEEDS = { slow: 4, normal: 10, fast: 20 } as const;

export type LassoScrollSpeed = keyof typeof SPEEDS;

/** Returns the element that scrolls the list, or nothing when the page does. */
export function getLassoScroller(items: HTMLElement): HTMLElement | undefined {
  const page = [document.body, document.documentElement];
  let node: Node | null = items;
  while (node) {
    if (node instanceof HTMLElement) {
      if (page.includes(node)) return undefined;
      const overflow = getComputedStyle(node).overflowY;
      if (/auto|scroll/.test(overflow) && node.scrollHeight > node.clientHeight)
        return node;
    }
    // A shadow root has no parent node: go on from its host.
    node = node.parentNode ?? (node as Partial<ShadowRoot>).host ?? null;
  }
  return undefined;
}

/** Returns the pixels to scroll in one frame for a pointer at `y`; 0 outside the edge zones. */
export function getLassoScrollStep(
  y: number,
  view: { top: number; bottom: number },
  edge: number,
  speed: LassoScrollSpeed,
): number {
  const step = SPEEDS[speed] ?? SPEEDS.normal;
  if (y > view.bottom - edge) return step;
  return y < view.top + edge ? -step : 0;
}
