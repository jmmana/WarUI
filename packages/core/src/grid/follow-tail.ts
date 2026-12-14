/** Follow-or-lock behaviour for a streaming list: follow the tail until the user scrolls away. */
export class GridTailFollower {
  following: boolean;
  scrollTop = 0;
  constructor(
    public rowCount: number,
    private readonly rowHeight: number,
    private readonly viewport: number,
    private readonly onFollowChange: (f: boolean) => void = () => undefined,
    followOnAppend = true,
  ) {
    this.following = followOnAppend;
    if (followOnAppend) this.scrollTop = this.maxTop;
  }
  get maxTop(): number {
    return Math.max(0, this.rowCount * this.rowHeight - this.viewport);
  }
  /** Rows appended at the tail. */
  append(n: number): void {
    this.rowCount += n;
    if (this.following) this.scrollTop = this.maxTop;
  }
  /** Rows prepended: keep the visible anchor when not following. */
  prepend(n: number): void {
    this.rowCount += n;
    if (this.following) this.scrollTop = this.maxTop;
    else this.scrollTop += n * this.rowHeight;
  }
  /** User scroll: leaving the tail locks, returning to the tail follows again. */
  userScroll(top: number): void {
    this.scrollTop = Math.min(top, this.maxTop);
    this.setFollowing(this.scrollTop >= this.maxTop);
  }
  jumpToLatest(): void {
    this.scrollTop = this.maxTop;
    this.setFollowing(true);
  }
  private setFollowing(f: boolean): void {
    if (f !== this.following) {
      this.following = f;
      this.onFollowChange(f);
    }
  }
}
