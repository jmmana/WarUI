/** Columns that go round: copies of the entries before and after the real ones. */
export class TimeLoop {
  private readonly heard = new WeakSet<HTMLElement>();

  /** Takes the copies out, so that the render only meets its own entries. */
  handleRemove(root: ParentNode): void {
    for (const copy of root.querySelectorAll('[data-copy]')) copy.remove();
  }

  handleAdd(column: HTMLElement): void {
    this.handleRemove(column);
    const entries = [
      ...column.querySelectorAll<HTMLButtonElement>('[role=option]'),
    ];
    // A list that fits its height has nothing to go round.
    if (!entries.length || column.scrollHeight <= column.clientHeight) return;
    column.prepend(...entries.map((entry) => this.getCopy(entry)));
    column.append(...entries.map((entry) => this.getCopy(entry)));
    if (this.heard.has(column)) return;
    this.heard.add(column);
    column.addEventListener('scroll', () => this.handleScroll(column));
  }

  /** A copy is for the eye and the pointer only; assistive technology skips it. */
  private getCopy(entry: HTMLButtonElement): HTMLElement {
    const copy = entry.cloneNode(true) as HTMLButtonElement;
    for (const name of ['role', 'aria-selected', 'aria-description'])
      copy.removeAttribute(name);
    copy.setAttribute('aria-hidden', 'true');
    copy.setAttribute('data-copy', '');
    copy.tabIndex = -1;
    copy.addEventListener('click', () => entry.click());
    return copy;
  }

  /** Jumps a whole turn back when the list reaches a copy, which looks the same. */
  private handleScroll(column: HTMLElement): void {
    const first = column.querySelector<HTMLElement>('[data-copy]');
    const real = column.querySelector<HTMLElement>('[role=option]');
    if (!first || !real) return;
    const turn = real.offsetTop - first.offsetTop;
    const at = column.scrollTop;
    const to = at < turn / 2 ? at + turn : at > turn * 1.5 ? at - turn : at;
    if (to !== at) column.scrollTo({ top: to, behavior: 'instant' });
  }
}
