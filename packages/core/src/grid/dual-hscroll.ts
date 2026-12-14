/** Two horizontal scrollbars (top and bottom) kept in sync with the body without feedback loops. */
export class GridDualScrollbars {
  offsets = { top: 0, bottom: 0, body: 0 };
  writes = 0;
  private syncing = false;
  constructor(public overflowWidth: number) {}
  get visible(): boolean {
    return this.overflowWidth > 0;
  }
  getScrollLeft(): number {
    return this.offsets.body;
  }
  /** One of the three surfaces moved; the other two follow, and their echo events are ignored. */
  scrolled(source: 'top' | 'bottom' | 'body', left: number): void {
    if (this.syncing) return;
    this.syncing = true;
    this.offsets = { top: left, bottom: left, body: left };
    this.writes++;
    this.syncing = false;
  }
  setOverflow(width: number): void {
    this.overflowWidth = width;
    if (width <= 0) this.offsets = { top: 0, bottom: 0, body: 0 };
  }
}
