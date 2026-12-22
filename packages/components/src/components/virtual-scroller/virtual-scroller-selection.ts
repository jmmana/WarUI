import { VirtualScrollerRail } from './virtual-scroller-rail.js';

/** Selection and focus. */
export abstract class VirtualScrollerSelection extends VirtualScrollerRail {
  protected disabledAt(index: number): boolean {
    const item = this.itemAt(index);
    return !!this.itemDisabled?.(item, index);
  }

  protected selectableAt(index: number): boolean {
    const row = this.rows?.[index];
    if (row && row.kind !== 'item') return false;
    if (this.disabledAt(index)) return false;
    return this.itemSelectable
      ? this.itemSelectable(this.itemAt(index), index)
      : true;
  }

  /** Whether a key is selected; works for rows that are not mounted. */
  isSelected(key: unknown): boolean {
    this.syncSelection();
    if (!this.allMode) return this.picked.has(key);
    const at = this.getIndexForKey(key);
    return at >= 0 && this.selectableAt(at) && !this.excluded.has(key);
  }

  protected syncSelection(): void {
    if (this.selectedKeys !== this.selRef) {
      this.selRef = this.selectedKeys;
      this.picked = new Set(this.selectedKeys ?? []);
      this.allMode = false;
      this.excluded = new Set();
    }
  }

  /** What is selected: the keys, or everything except the exclusions. */
  getSelection(): {
    mode: 'keys' | 'all';
    keys: unknown[];
    exclusions: unknown[];
  } {
    this.syncSelection();
    return this.allMode
      ? { mode: 'all', keys: [], exclusions: [...this.excluded] }
      : { mode: 'keys', keys: [...this.picked], exclusions: [] };
  }

  /** How many items are selected, without listing them in all mode. */
  getSelectedCount(): number {
    this.syncSelection();
    if (!this.allMode) return this.picked.size;
    let blocked = 0;
    if (this.itemDisabled || this.itemSelectable || this.rows)
      for (let i = 0; i < this.totalItems; i++)
        if (!this.selectableAt(i)) blocked++;
    return Math.max(0, this.totalItems - blocked - this.excluded.size);
  }

  protected commit(
    next: { picked?: Set<unknown>; all?: boolean; excluded?: Set<unknown> },
    reason: string,
    keys: unknown[],
  ): boolean {
    this.syncSelection();
    const source = this.modality;
    const proposed = next.all
      ? { mode: 'all', keys: [], exclusions: [...(next.excluded ?? [])] }
      : {
          mode: 'keys',
          keys: [...(next.picked ?? this.picked)],
          exclusions: [],
        };
    const limit = this.maxSelection;
    if (limit > 0 && !next.all && proposed.keys.length > limit) {
      this.send('selectionblocked', { reason, limit });
      return false;
    }
    const detail = { ...proposed, reason, source, changed: keys };
    if (!this.send('beforeselectionchange', detail, true)) return false;
    if (!this.controlledSelection) {
      this.allMode = !!next.all;
      this.excluded = next.excluded ?? new Set();
      if (!next.all) this.picked = next.picked ?? this.picked;
    }
    this.send('selectionchange', detail);
    if (reason === 'range' || reason === 'all')
      this.say('selected', '{count} selected', {
        count: next.all ? this.getSelectedCount() : proposed.keys.length,
      });
    this.requestUpdate();
    return true;
  }

  /** Selects one item and nothing else, or adds it with `add`. */
  select(key: unknown, add = false): void {
    if (this.selectionMode === 'none') return;
    this.syncSelection();
    const at = this.getIndexForKey(key);
    if (at >= 0 && !this.selectableAt(at)) return;
    const next = new Set(
      add && this.selectionMode === 'multiple' ? this.picked : [],
    );
    next.add(key);
    this.anchorKey = key;
    this.commit({ picked: next }, 'select', [key]);
  }

  /** Flips one item and keeps the rest. */
  toggleSelection(key: unknown): void {
    if (this.selectionMode === 'none') return;
    this.syncSelection();
    const at = this.getIndexForKey(key);
    if (at >= 0 && !this.selectableAt(at)) return;
    this.anchorKey = key;
    if (this.allMode) {
      const excluded = new Set(this.excluded);
      if (excluded.has(key)) excluded.delete(key);
      else excluded.add(key);
      this.commit({ all: true, excluded }, 'toggle', [key]);
      return;
    }
    const next =
      this.selectionMode === 'multiple'
        ? new Set(this.picked)
        : new Set<unknown>();
    if (this.picked.has(key)) next.delete(key);
    else next.add(key);
    this.commit({ picked: next }, 'toggle', [key]);
  }

  /** Selects the items from one key to another, unmounted ones included. */
  selectRange(from: unknown, to: unknown, add = false): void {
    if (this.selectionMode !== 'multiple') return;
    this.syncSelection();
    const a = this.getIndexForKey(from);
    const b = this.getIndexForKey(to);
    if (a < 0 || b < 0) return;
    const next = new Set(add ? this.picked : []);
    const keys: unknown[] = [];
    for (let i = Math.min(a, b); i <= Math.max(a, b); i++)
      if (this.selectableAt(i)) {
        const key = this.keyOf(i);
        next.add(key);
        keys.push(key);
      }
    this.commit({ picked: next }, 'range', keys);
  }

  /** Selects everything; deselecting afterwards records exclusions. */
  selectAll(): void {
    if (this.selectionMode !== 'multiple') return;
    this.commit({ all: true, excluded: new Set() }, 'all', []);
  }

  /** Empties the selection. */
  clearSelection(): void {
    this.commit({ picked: new Set() }, 'clear', []);
  }

  /** The anchor of range selection and the key that has focus. */
  getFocus(): { focusedKey: unknown; anchorKey: unknown } {
    return { focusedKey: this.focusKey, anchorKey: this.anchorKey };
  }

  protected setFocus(index: number): void {
    const key = this.keyOf(index);
    if (key !== this.focusKey) {
      if (
        !this.send('beforefocus', { key, index, source: this.modality }, true)
      )
        return;
      this.send('focuschange', { key, index, source: this.modality });
    }
    this.focusKey = key;
    this.focusAt = index;
    this.activeIndex = index;
    this.focusIndex = this.focusFocused() ? index : this.focusIndex;
  }

  protected focusFocused(): boolean {
    return this.focusInside;
  }

  /** Scrolls to an item that may not be mounted and focuses it once it is. */
  async focusItem(key: unknown): Promise<void> {
    const at = this.getIndexForKey(key);
    if (at < 0) return;
    this.setFocus(at);
    this.focusIndex = at;
    await this.scrollToIndex(at, 'auto');
    await this.updateComplete;
    if (this.focusModel === 'roving')
      this.renderRoot
        .querySelector<HTMLElement>(`[data-index="${at}"]`)
        ?.focus({ preventScroll: true });
  }

  protected isDisabledForFocus(index: number): boolean {
    return this.disabledBehavior === 'skip-focus' && this.disabledAt(index);
  }

  protected nextEnabled(from: number, step: 1 | -1): number {
    for (let i = from; i >= 0 && i < this.totalItems; i += step)
      if (!this.isDisabledForFocus(i)) return i;
    return -1;
  }

  protected itemId(index: number): string {
    return `${this.uid}-${String(this.keyOf(index)).replace(/[^\w-]/gu, '_')}`;
  }

  /** The id of the active item, or nothing when it is not in the DOM. */
  getActiveDescendantId(): string | undefined {
    const at = this.activeIndex;
    const range = this.rangeOf();
    const mounted =
      (at >= range.start && at < range.end) ||
      (this.keepActiveMounted &&
        this.focusModel === 'activedescendant' &&
        at >= 0);
    return at >= 0 && at < this.totalItems && mounted
      ? this.itemId(at)
      : undefined;
  }

  /** Lets another element, such as a text input, drive the list. */
  handleKeydown(event: KeyboardEvent): void {
    this.onKey(event);
  }

  protected abstract say(key: string, fallback: string, values: Record<string, number>): void;
}
