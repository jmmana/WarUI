import type { AccordionReorderHost } from './accordion-list-reorder-host.js';
import type { WarAccordionItem } from './war-accordion-item.js';

/** Keyboard reordering of one accordion; `features/reorder` creates it. */
export class WarAccordionGrab {
  readonly #host: AccordionReorderHost;
  constructor(host: AccordionReorderHost) {
    this.#host = host;
  }
  /** Picks up, moves, drops or cancels with the key pressed on a handle. */
  handleGrabKey(item: WarAccordionItem, key: string): void {
    if (!this.#host.keyboardReorder || !this.#host.canReorderItems()) return;
    const items = this.#host.getItems();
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
    this.#host.move(item.value, target);
    this.#grab.at = target;
    this.#host.emitReorderAnnouncement('move', item, target + 1);
    this.#host.focusReordered(item);
  }
  /** Picks an item up with space or enter. */
  #handleGrabStart(item: WarAccordionItem, key: string, at: number): void {
    if (key !== ' ' && key !== 'Enter') return;
    const section = this.#host.sectionOf.get(item.value);
    this.#grab = {
      value: item.value,
      from: at,
      at,
      section,
      sectionIndex: this.#host.getSiblingIds(section).indexOf(item.value),
    };
    item.grabbed = true;
    this.#host.emitReorderAnnouncement('grab', item, at + 1);
  }
  /** Drops the grabbed item, or puts it back. */
  #handleGrabEnd(item: WarAccordionItem, commit: boolean): void {
    const grab = this.#grab!;
    this.#grab = undefined;
    item.grabbed = false;
    if (!commit) return this.#handleGrabCancel(item, grab);
    const index = grab.at;
    if (index !== grab.from && !grab.crossed)
      this.#host.emit('item-reorder', {
        itemId: item.value,
        fromIndex: grab.from,
        toIndex: index,
        order: this.#host.order,
        source: 'keyboard',
      });
    this.#host.emitReorderAnnouncement('drop', item, index + 1);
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
      this.#host.moveToSection(item.value, grab.section, grab.sectionIndex);
    else this.#host.move(item.value, grab.from);
    grab.at = grab.from;
    this.#host.emitReorderAnnouncement('cancel', item, grab.from + 1);
    this.#host.focusReordered(item);
  }
  /** Moves the grabbed item into the next section at an edge; true when handled. */
  #applySectionStep(item: WarAccordionItem, key: string, at: number): boolean {
    if (
      !this.#host.crossSectionReorder ||
      !this.#host.isGrouped() ||
      (key !== 'ArrowUp' && key !== 'ArrowDown')
    )
      return false;
    const current = this.#host.sectionOf.get(item.value)!;
    const siblings = this.#host.getSiblingIds(current);
    const edge = key === 'ArrowDown' ? siblings.length - 1 : 0;
    if (siblings.indexOf(item.value) !== edge) return false;
    const next =
      this.#host.sectionIds[
        this.#host.sectionIds.indexOf(current) + (key === 'ArrowDown' ? 1 : -1)
      ];
    if (next === undefined) return false;
    const index =
      key === 'ArrowDown' ? 0 : this.#host.getSiblingIds(next).length;
    if (this.#host.moveToSection(item.value, next, index)) {
      this.#grab!.crossed = true;
      this.#grab!.at = at;
      this.#host.emitReorderAnnouncement('move', item, index + 1);
      this.#host.stateAnnouncement = `${this.#host.stateAnnouncement} (${next})`;
      this.#host.focusReordered(item);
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
