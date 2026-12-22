import { WarAccordionGrab } from './accordion-list-grab.js';
import type { DragState } from './accordion-reorder.js';
import { WarAccordionItem } from './war-accordion-item.js';

/** Pointer reordering. */
export abstract class WarAccordionDrag extends WarAccordionGrab {
  abstract toggleSection(id: string, collapsed?: boolean): void;
  protected handlePointerDown(event: PointerEvent): void {
    if (!this.canReorderItems() || event.button > 0) return;
    const path = event.composedPath();
    const item = path.find(
      (node): node is WarAccordionItem => node instanceof WarAccordionItem,
    );
    if (!item || item.disabled || !this.getItems().includes(item)) return;
    const handle = path.some(
      (node) =>
        node instanceof Element && node.classList.contains('drag-handle'),
    );
    const heading = path.some(
      (node) => node instanceof Element && node.classList.contains('heading'),
    );
    if (this.dragHandle === 'handle' ? !handle : !heading) return;
    const state: DragState = {
      item,
      startX: event.clientX,
      startY: event.clientY,
      started: false,
      touchReady: event.pointerType !== 'touch',
    };
    this.#drag = state;
    if (!state.touchReady)
      state.timer = setTimeout(() => (state.touchReady = true), 300);
    this.#handleDragTracking(state);
  }
  /** Follows the pointer until it is released or cancelled. */
  #handleDragTracking(state: DragState): void {
    const doc = this.ownerDocument;
    const move = (e: PointerEvent) => this.#handleDragMove(state, e, end);
    const end = (commit: boolean, e?: PointerEvent) => {
      doc.removeEventListener('pointermove', move);
      doc.removeEventListener('pointerup', up);
      doc.removeEventListener('pointercancel', cancel);
      this.#handleDragEnd(state, commit, e);
    };
    const up = (e: PointerEvent) => end(true, e);
    const cancel = () => end(false);
    doc.addEventListener('pointermove', move);
    doc.addEventListener('pointerup', up);
    doc.addEventListener('pointercancel', cancel);
  }
  /** Starts the drag past the threshold and marks the drop position. */
  #handleDragMove(
    state: DragState,
    e: PointerEvent,
    end: (commit: boolean) => void,
  ): void {
    const item = state.item;
    if (!state.started) {
      const distance = Math.hypot(
        e.clientX - state.startX,
        e.clientY - state.startY,
      );
      if (!state.touchReady) {
        if (distance > 8) end(false);
        return;
      }
      if (distance < 4) return;
      state.started = true;
      item.setAttribute('data-dragging', '');
    }
    const drop = this.#getDropTarget(e.clientY, item);
    this.#setDropMarker(
      drop,
      this.#canCrossSection(item, drop) ? undefined : 'invalid',
    );
    this.#handleHoverHeading(e.clientY);
  }
  /** Ends a drag and moves the item when it was released over a target. */
  #handleDragEnd(state: DragState, commit: boolean, e?: PointerEvent): void {
    const item = state.item;
    clearTimeout(state.timer);
    item.removeAttribute('data-dragging');
    const drop =
      state.started && e ? this.#getDropTarget(e.clientY, item) : undefined;
    this.#setDropMarker(undefined);
    clearTimeout(this.#hoverTimer);
    this.#drag = undefined;
    if (state.started) {
      const swallow = (c: Event) => c.stopPropagation();
      this.addEventListener('click', swallow, { capture: true });
      setTimeout(() => this.removeEventListener('click', swallow, true), 0);
    }
    if (!commit || !drop) return;
    const target = this.sectionOf.get(drop.over.value);
    if (this.#getCrossingTarget(item, drop)) {
      if (this.#canCrossSection(item, drop))
        this.moveToSection(item.value, target!, this.#getIndexIn(drop));
    } else this.reorderItem(item.value, drop.index, 'pointer');
  }
  /** Target index and edge for a pointer position. */
  #getDropTarget(
    y: number,
    dragged: WarAccordionItem,
  ):
    | { index: number; over: WarAccordionItem; edge: 'before' | 'after' }
    | undefined {
    const items = this.getItems().filter((item) => !item.hidden);
    const from = items.indexOf(dragged);
    for (const [index, item] of items.entries()) {
      const rect = item.getBoundingClientRect();
      if (y < rect.top + rect.height / 2)
        return {
          index: index > from ? index - 1 : index,
          over: item,
          edge: 'before',
        };
    }
    const last = items[items.length - 1];
    return last
      ? { index: items.length - 1, over: last, edge: 'after' }
      : undefined;
  }
  #setDropMarker(
    drop: { over: WarAccordionItem; edge: 'before' | 'after' } | undefined,
    state?: 'invalid',
  ): void {
    for (const item of this.getItems()) item.removeAttribute('data-drop');
    drop?.over.setAttribute('data-drop', state ?? drop.edge);
  }
  #getCrossingTarget(
    item: WarAccordionItem,
    drop: { over: WarAccordionItem; edge: 'before' | 'after' },
  ): boolean {
    return (
      this.crossSectionReorder &&
      this.isGrouped() &&
      this.sectionOf.get(drop.over.value) !== this.sectionOf.get(item.value)
    );
  }
  #getIndexIn(drop: {
    over: WarAccordionItem;
    edge: 'before' | 'after';
  }): number {
    const section = this.sectionOf.get(drop.over.value);
    const ids = this.getItems()
      .filter((candidate) => this.sectionOf.get(candidate.value) === section)
      .map((candidate) => candidate.value);
    return ids.indexOf(drop.over.value) + (drop.edge === 'after' ? 1 : 0);
  }
  #canCrossSection(
    item: WarAccordionItem,
    drop: { over: WarAccordionItem; edge: 'before' | 'after' } | undefined,
  ): boolean {
    if (!drop || !this.#getCrossingTarget(item, drop)) return true;
    const entry = this.getEntryById(item.value);
    if (!entry) return false;
    return this.canMoveTo(
      entry,
      item.value,
      this.sectionOf.get(drop.over.value)!,
      this.#getIndexIn(drop),
    );
  }
  #handleHoverHeading(y: number): void {
    if (!this.crossSectionReorder || !this.expandOnDragHover) return;
    const heading = [
      ...(this.renderRoot?.querySelectorAll<HTMLElement>(
        '.section[data-section]',
      ) ?? []),
    ].find((node) => {
      const rect = node.getBoundingClientRect();
      return y >= rect.top && y <= rect.top + rect.height;
    });
    const id = heading?.dataset.section;
    if (this.#hoverTarget === id) return;
    this.#hoverTarget = id;
    clearTimeout(this.#hoverTimer);
    if (id && this.collapsedSections.includes(id))
      this.#hoverTimer = setTimeout(() => this.toggleSection(id, false), 600);
  }
  #hoverTarget?: string;
  #hoverTimer?: ReturnType<typeof setTimeout>;
  #drag?: DragState;
}
