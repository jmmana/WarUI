export interface GridScrollPos {
  top: number;
  left: number;
}

/** Single scroll source; panes follow, wheel is routed to the source, no feedback loops. */
export class GridScrollSync {
  private pos: GridScrollPos = { top: 0, left: 0 };
  private readonly panes = new Map<string, GridScrollPos>();
  private applying = false;
  handlerCalls = 0;
  constructor(
    private readonly onScroll: (p: GridScrollPos) => void = () => undefined,
  ) {}
  register(pane: string): void {
    this.panes.set(pane, { ...this.pos });
  }
  getScrollPosition(): GridScrollPos {
    return { ...this.pos };
  }
  setScrollPosition(p: Partial<GridScrollPos>): void {
    this.pos = { top: p.top ?? this.pos.top, left: p.left ?? this.pos.left };
    this.flush();
  }
  /** A pane reports a scroll; ignored while we are applying our own sync (breaks loops). */
  paneScrolled(pane: string, p: GridScrollPos): void {
    if (this.applying) return;
    this.pos = { ...p };
    this.flush(pane);
  }
  /** Wheel/touch over any pane is routed to the main source. */
  wheel(dx: number, dy: number): void {
    this.setScrollPosition({
      left: Math.max(0, this.pos.left + dx),
      top: Math.max(0, this.pos.top + dy),
    });
  }
  private flush(except?: string): void {
    this.applying = true;
    for (const k of this.panes.keys())
      if (k !== except) this.panes.set(k, { ...this.pos });
    this.applying = false;
    this.handlerCalls++;
    this.onScroll(this.getScrollPosition());
  }
  paneOffset(pane: string): GridScrollPos | undefined {
    return this.panes.get(pane);
  }
}
