import { WarAccordionReorder } from './accordion-list-reorder.js';
import { WarAccordionItem } from './war-accordion-item.js';

/** Keyboard reordering. */
export abstract class WarAccordionGrab extends WarAccordionReorder {
  protected handleGrabKey(event: CustomEvent<{ key: string }>): void {
    const item = event
      .composedPath()
      .find(
        (node): node is WarAccordionItem => node instanceof WarAccordionItem,
      );
    if (!item || !this.keyboardReorder || !this.canReorderItems()) return;
    const key = event.detail.key;
    const items = this.getItems();
    const at =
      this.#grab?.value === item.value ? this.#grab.at : items.indexOf(item);
    if (!this.#grab) return this.#handleGrabStart(item, key, at);
    if (this.#grab.value !== item.value) return;
    if (key === ' ' || key === 'Enter') return this.#handleGrabEnd(item, true);
    if (key === 'Escape') return this.#handleGrabEnd(item, false);
    if (this.#applySectionStep(item, key, at)) return;
    const target =
      key === 'ArrowUp'
        ? at - 1
        : key === 'ArrowDown'
          ? at + 1
          : key === 'Home'
            ? 0
            : items.length - 1;
    if (target < 0 || target >= items.length || target === at) return;
    this.move(item.value, target);
    this.#grab.at = target;
    this.emitReorderAnnouncement('move', item, target + 1);
    this.focusReordered(item);
  }
  /** Picks an item up with space or enter. */
  #handleGrabStart(item: WarAccordionItem, key: string, at: number): void {
    if (key !== ' ' && key !== 'Enter') return;
    const section = this.sectionOf.get(item.value);
    this.#grab = {
      value: item.value,
      from: at,
      at,
      section,
      sectionIndex: this.getSiblingIds(section).indexOf(item.value),
    };
    item.grabbed = true;
    this.emitReorderAnnouncement('grab', item, at + 1);
  }
  /** Drops the grabbed item, or puts it back. */
  #handleGrabEnd(item: WarAccordionItem, commit: boolean): void {
    const grab = this.#grab!;
    this.#grab = undefined;
    item.grabbed = false;
    if (!commit) return this.#handleGrabCancel(item, grab);
    const index = grab.at;
    if (index !== grab.from && !grab.crossed)
      this.emit('item-reorder', {
        itemId: item.value,
        fromIndex: grab.from,
        toIndex: index,
        order: this.order,
        source: 'keyboard',
      });
    this.emitReorderAnnouncement('drop', item, index + 1);
  }
  /** Moves a grabbed item back where it was picked up. */
  #handleGrabCancel(
    item: WarAccordionItem,
    grab: {
      from: number;
      at: number;
      section?: string;
      sectionIndex: number;
      crossed?: boolean;
    },
  ): void {
    if (grab.crossed && grab.section !== undefined)
      this.moveToSection(item.value, grab.section, grab.sectionIndex);
    else this.move(item.value, grab.from);
    grab.at = grab.from;
    this.emitReorderAnnouncement('cancel', item, grab.from + 1);
    this.focusReordered(item);
  }
  /** Moves the grabbed item into the next section at an edge; true when handled. */
  #applySectionStep(item: WarAccordionItem, key: string, at: number): boolean {
    if (
      !this.crossSectionReorder ||
      !this.isGrouped() ||
      (key !== 'ArrowUp' && key !== 'ArrowDown')
    )
      return false;
    const current = this.sectionOf.get(item.value)!;
    const siblings = this.getSiblingIds(current);
    const edge = key === 'ArrowDown' ? siblings.length - 1 : 0;
    if (siblings.indexOf(item.value) !== edge) return false;
    const next =
      this.sectionIds[
        this.sectionIds.indexOf(current) + (key === 'ArrowDown' ? 1 : -1)
      ];
    if (next === undefined) return false;
    const index = key === 'ArrowDown' ? 0 : this.getSiblingIds(next).length;
    if (this.moveToSection(item.value, next, index)) {
      this.#grab!.crossed = true;
      this.#grab!.at = at;
      this.emitReorderAnnouncement('move', item, index + 1);
      this.stateAnnouncement = `${this.stateAnnouncement} (${next})`;
      this.focusReordered(item);
    }
    return true;
  }
  #grab?: {
    value: string;
    from: number;
    at: number;
    section?: string;
    sectionIndex: number;
    crossed?: boolean;
  };
}
