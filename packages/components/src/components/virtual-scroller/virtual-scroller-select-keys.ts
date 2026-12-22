import type * as Reorder from './features/reorder.js';
import type { WarVirtualScroller } from './war-virtual-scroller.js';
import { virtualScrollerEditable } from './virtual-scroller-a11y.js';
import { VirtualScrollerSelection } from './virtual-scroller-selection.js';

/** Selection keys, typeahead and focus recovery. */
export abstract class VirtualScrollerSelectKeys extends VirtualScrollerSelection {
  protected interactKey(event: KeyboardEvent, here: number): boolean {
    const target = event.target as HTMLElement | null;
    if (target !== this.viewportEl && !target?.closest?.('.item')) return false;
    this.modality = 'keyboard';
    const key = event.key;
    const mod = event.ctrlKey || event.metaKey;
    if (key === 'ContextMenu' || (key === 'F10' && event.shiftKey)) {
      if (here < 0 || here >= this.totalItems) return false;
      const rect = this.renderRoot
        .querySelector<HTMLElement>(`[data-index="${here}"]`)
        ?.getBoundingClientRect();
      this.openMenu(here, 'keyboard', rect?.x ?? 0, rect?.y ?? 0, event, rect);
      event.preventDefault();
      return true;
    }
    const reorder = this.feature<typeof Reorder>('reorder');
    if (
      reorder?.handleReorderKey(
        this as unknown as WarVirtualScroller,
        event,
        here,
      )
    )
      return true;
    if (this.typeAhead(event)) return true;
    if (this.selectionMode === 'none') return false;
    if (mod && key.toLowerCase() === 'a' && this.selectionMode === 'multiple') {
      event.preventDefault();
      this.selectAll();
      return true;
    }
    if (
      (key === ' ' || key === 'Enter') &&
      here >= 0 &&
      here < this.totalItems
    ) {
      if (this.rows && this.rows[here]?.kind !== 'item') return false;
      event.preventDefault();
      this.setFocus(here);
      const id = this.keyOf(here);
      if (!this.selectableAt(here)) return true;
      const multiple = this.selectionMode === 'multiple';
      this.applyKeySelection(event, id, multiple);
      return true;
    }
    return false;
  }

  /** Applies Space or Enter to the selection. */
  protected applyKeySelection(
    event: KeyboardEvent,
    id: unknown,
    multiple: boolean,
  ): void {
    if (event.ctrlKey) {
      const keep = this.anchorKey;
      this.toggleSelection(id);
      this.anchorKey = keep;
    } else if (event.shiftKey && multiple && this.anchorKey !== undefined)
      this.selectRange(this.anchorKey, id);
    else if (multiple && this.selectionBehavior === 'toggle')
      this.toggleSelection(id);
    else if (
      this.allowDeselect &&
      this.selectionMode === 'single' &&
      this.isSelected(id)
    )
      this.toggleSelection(id);
    else this.select(id);
  }

  protected typeAhead(event: KeyboardEvent): boolean {
    if (!this.typeahead || event.ctrlKey || event.metaKey || event.altKey)
      return false;
    if (virtualScrollerEditable(event.target)) return false;
    if (event.key === ' ' && !this.typed) return false;
    if (event.key.length !== 1) return false;
    clearTimeout(this.typedTimer);
    this.typed += event.key;
    try {
      return this.matchTyped(event);
    } finally {
      // Armed after the search, so a slow search does not count as a pause.
      this.typedTimer = setTimeout(
        () => (this.typed = ''),
        this.typeaheadTimeout,
      );
    }
  }

  /** Moves focus to the next item that matches the typed buffer. */
  protected matchTyped(event: KeyboardEvent): boolean {
    const fold = (t: string) =>
      (this.foldDiacritics
        ? t.normalize('NFD').replace(/\p{M}/gu, '')
        : t
      ).toLowerCase();
    const repeat_ =
      this.typed.length > 1 &&
      [...this.typed].every((c) => c === this.typed[0]);
    const query = fold(repeat_ ? this.typed[0]! : this.typed);
    const start =
      this.focusAt >= 0 ? this.focusAt : this.rangeOf().visibleStart - 1;
    if (this.onTypeaheadSearch) {
      event.preventDefault();
      const raw = repeat_ ? this.typed[0]! : this.typed;
      void Promise.resolve(this.onTypeaheadSearch(raw, start)).then((at) => {
        if (typeof at !== 'number' || at < 0 || at >= this.totalItems) return;
        this.setFocus(at);
        void this.focusItem(this.keyOf(at));
      });
      return true;
    }
    const test = this.createTypeMatcher(query);
    const total = this.totalItems;
    for (let n = repeat_ || this.typed.length === 1 ? 1 : 0; n <= total; n++) {
      const i = (start + n + total) % total;
      const text = fold(
        this.getItemText?.(this.itemAt(i), i) ?? this.defaultText(i),
      );
      if (!this.disabledAt(i) && test(text)) {
        event.preventDefault();
        this.setFocus(i);
        void this.focusItem(this.keyOf(i));
        return true;
      }
    }
    return true;
  }

  /** The test for one item text against the typed query. */
  protected createTypeMatcher(query: string): (text: string) => boolean {
    const collator = this.typeaheadMatchMode
      ? new Intl.Collator(this.language, { sensitivity: 'base' })
      : null;
    const test = (text: string) =>
      collator
        ? this.collated(collator, text, query)
        : typeof this.typeaheadMatcher === 'function'
          ? this.typeaheadMatcher(text, query)
          : this.typeaheadMatcher === 'contains'
            ? text.includes(query)
            : text.startsWith(query);
    return test;
  }

  protected missing(): void {
    this.syncSelection();
    const live = new Set(this.keysByIndex.length ? this.keysByIndex : []);
    if (!this.items && !this.rows) return;
    const gone: unknown[] = [];
    for (const key of this.picked) if (!live.has(key)) gone.push(key);
    this.applyFocusRecovery(live, gone);
    if (!gone.length && !this.picked.size) return;
    const pickedGone = gone.filter((k) => this.picked.has(k));
    if (pickedGone.length && this.pruneSelection && !this.controlledSelection)
      this.picked = new Set([...this.picked].filter((k) => live.has(k)));
    if (gone.length)
      this.send('missingkeys', {
        keys: gone,
        orphaned: this.pruneSelection ? [] : pickedGone,
      });
  }

  /** Moves focus off a removed item, or follows it. */
  protected applyFocusRecovery(live: Set<unknown>, gone: unknown[]): void {
    if (this.focusKey !== undefined && !live.has(this.focusKey)) {
      gone.push(this.focusKey);
      const at = Math.min(Math.max(0, this.totalItems - 1), this.focusAt);
      const next =
        this.focusFallback === 'none' || !this.totalItems
          ? -1
          : this.focusFallback === 'previous'
            ? Math.max(0, at - 1)
            : Math.min(this.totalItems - 1, at);
      const lost = this.focusKey;
      this.focusKey = next >= 0 ? this.keyOf(next) : undefined;
      this.focusAt = next;
      if (this.focusInside) {
        if (next >= 0) void this.focusItem(this.focusKey);
        else {
          this.focusInside = false;
          this.parking = true;
          this.viewportEl?.focus({ preventScroll: true });
          this.parking = false;
          this.focusInside = true;
        }
      }
      this.send('focusrecovered', {
        reason: this.filtered ? 'filtered' : 'removed',
        key: this.focusKey,
        index: next,
        previousKey: lost,
      });
      if (this.focusInside)
        this.speak(
          next >= 0
            ? this.t('itemOf', { index: next + 1, total: this.totalItems })
            : this.t('empty'),
          'normal',
        );
    } else if (this.focusKey !== undefined) {
      this.focusAt = this.keysByIndex.indexOf(this.focusKey);
      if (this.focusIndex >= 0 && this.focusIndex !== this.focusAt) {
        this.focusIndex = this.focusAt;
        this.requestUpdate();
      }
    }
  }

  protected abstract openMenu(
    index: number,
    trigger: string,
    x: number,
    y: number,
    native?: Event,
    rect?: DOMRect,
  ): void;
  protected abstract collated(
    c: Intl.Collator,
    text: string,
    query: string,
  ): boolean;
}
