export interface WarGridScrollerContext {
  applyScroll(top: number, left: number): void;
  getScroll(): { top: number; left: number };
  readonly rowHeight: number;
}

/** Scroll handler hook: a custom scroller drives the viewport and returns a cleanup function. */
export function createGridScrollerHost(
  hook: (ctx: WarGridScrollerContext) => (() => void) | void,
) {
  const pos = { top: 0, left: 0 };
  const listeners: ((p: { top: number; left: number }) => void)[] = [];
  const ctx: WarGridScrollerContext = {
    rowHeight: 30,
    applyScroll(top, left) {
      pos.top = Math.max(0, top);
      pos.left = Math.max(0, left);
      listeners.forEach((l) => l({ ...pos }));
    },
    getScroll: () => ({ ...pos }),
  };
  const cleanup = hook(ctx);
  return {
    onScroll: (l: (p: { top: number; left: number }) => void) =>
      void listeners.push(l),
    getScroll: () => ctx.getScroll(),
    scrollToRow: (index: number) =>
      ctx.applyScroll(index * ctx.rowHeight, pos.left),
    destroy: () => cleanup?.(),
  };
}
