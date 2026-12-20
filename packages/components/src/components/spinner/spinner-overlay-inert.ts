/** Elements next to the path from `node` up to `root`: everything inside `root` except the spinner's own branch. */
export function siblingsUpTo(node: Element, root: Element): Element[] {
  const result: Element[] = [];
  let current: Element = node;
  while (current !== root && current.parentElement) {
    for (const sibling of Array.from(current.parentElement.children))
      if (sibling !== current) result.push(sibling);
    current = current.parentElement;
  }
  return result;
}

const inertCounts = new WeakMap<Element, number>();

/** Makes elements inert and remembers which ones it changed, so only those are restored. */
export class InertScope {
  private changed: Element[] = [];
  private focused: HTMLElement | undefined;

  get active(): boolean {
    return this.changed.length > 0 || this.focused !== undefined;
  }

  /** Blocks the elements; remembers a focused element inside them to restore later. */
  apply(elements: readonly Element[], doc: Document): void {
    this.unmarkChanged();
    const current = doc.activeElement;
    if (
      current instanceof HTMLElement &&
      elements.some((element) => element.contains(current))
    )
      this.focused = current;
    for (const element of elements) {
      const count = inertCounts.get(element) ?? 0;
      if (count === 0 && element.hasAttribute('inert')) continue;
      inertCounts.set(element, count + 1);
      element.setAttribute('inert', '');
      this.changed.push(element);
    }
  }

  /** Unblocks and, when asked, gives focus back to the element that had it. */
  release(restoreFocus = true): void {
    this.unmarkChanged();
    const focused = this.focused;
    this.focused = undefined;
    if (!restoreFocus || !focused || !focused.isConnected) return;
    const doc = focused.ownerDocument;
    if (doc.activeElement === null || doc.activeElement === doc.body)
      focused.focus({ preventScroll: true });
  }

  private unmarkChanged(): void {
    for (const element of this.changed) {
      const next = Math.max(0, (inertCounts.get(element) ?? 1) - 1);
      if (next === 0) {
        inertCounts.delete(element);
        element.removeAttribute('inert');
      } else {
        inertCounts.set(element, next);
      }
    }
    this.changed = [];
  }
}
