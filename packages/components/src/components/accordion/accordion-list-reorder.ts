import { WarAccordionSelection } from './accordion-list-selection.js';
import { accordionTemplate } from './accordion-messages.js';
import type { WarAccordionReorderAnnouncements } from './accordion-reorder.js';
import { OTHER_SECTION } from './accordion-sections.js';
import { devWarn } from '../../base/dev-warn.js';
import { WarAccordionItem } from './war-accordion-item.js';
import type {
  WarAccordionData,
  WarAccordionResult,
} from './accordion-list-types.js';
import { formatScalar } from './accordion-list-text.js';
import type { UnitOf } from './accordion-list-types.js';

/** Moves items and announces the moves. */
export abstract class WarAccordionReorder extends WarAccordionSelection {
  protected abstract updateTabStops(): void;
  declare protected syncItems: () => void;
  /** Current order of item values. */
  get order(): string[] {
    const markup = this.getItems()
      .filter((item) => item.parentNode === this)
      .map((item) => item.value);
    const data = (this.items ?? []).flatMap((entry, index) =>
      entry ? [formatScalar(entry.value) || `item-${index}`] : [],
    );
    return [...markup, ...data];
  }
  protected canReorderItems(): boolean {
    return (
      this.reorderable &&
      !(this.reorderDisabledWhileFiltering && this.isSearching())
    );
  }
  /** Moves an item and reports it; false when a listener cancelled the move. */
  reorderItem(
    value: string,
    toIndex: number,
    source: 'pointer' | 'keyboard' | 'api' = 'api',
  ): boolean {
    const items = this.getItems();
    const fromIndex = items.findIndex((item) => item.value === value);
    if (fromIndex < 0) return false;
    const target = Math.max(0, Math.min(items.length - 1, toIndex));
    if (target === fromIndex) return false;
    if (
      !this.emit(
        'before-reorder',
        { itemId: value, fromIndex, toIndex: target, source },
        { cancelable: true },
      )
    )
      return false;
    const before = this.getItems().map((item) => item.value);
    this.move(value, target);
    const order = before.filter((id) => id !== value);
    order.splice(target, 0, value);
    this.emit('item-reorder', {
      itemId: value,
      fromIndex,
      toIndex: target,
      order,
      source,
    });
    return true;
  }
  /** Moves an item programmatically; emits item-reorder with source "api". */
  moveItem(id: string, toIndex: number): boolean {
    return this.reorderItem(id, toIndex, 'api');
  }
  protected emitReorderAnnouncement(
    kind: keyof WarAccordionReorderAnnouncements,
    item: WarAccordionItem,
    position: number,
  ): void {
    const defaults: WarAccordionReorderAnnouncements = {
      grab: '{title}, grabbed, position {position} of {total}',
      move: '{title}, position {position} of {total}',
      drop: '{title} dropped, position {position} of {total}',
      cancel: 'Move cancelled. {title}, position {position} of {total}',
    };
    const items = this.getItems();
    this.stateAnnouncement = accordionTemplate(
      this.reorderAnnouncements[kind] ?? defaults[kind],
      {
        title: item.header,
        position,
        total: items.length,
      },
    );
  }
  protected focusReordered(item: WarAccordionItem): void {
    void this.updateComplete
      .then(() => item.updateComplete)
      .then(() => item.focusHandle());
  }
  protected canMoveTo(
    entry: WarAccordionData,
    id: string,
    section: string,
    index: number,
  ): boolean {
    if (this.lockedItems.includes(id)) return false;
    return this.canDrop ? this.canDrop(entry, section, index) : true;
  }
  protected getSiblingIds(section: string | undefined): string[] {
    return this.getItems()
      .filter((candidate) => this.sectionOf.get(candidate.value) === section)
      .map((candidate) => candidate.value);
  }
  /** Moves an entry to another section by rewriting its group field. */
  moveToSection(id: string, section: string, index?: number): boolean {
    if (!this.items || this.groupBy) {
      devWarn(
        'war-accordion-list',
        'moveToSection needs data items grouped through groupField.',
      );
      return false;
    }
    const list = [...this.items];
    const at = list.findIndex(
      (entry, i) => entry && (formatScalar(entry.value) || `item-${i}`) === id,
    );
    const entry = list[at];
    const fromSection = this.sectionOf.get(id);
    if (!entry || fromSection === undefined || fromSection === section)
      return false;
    const anchors = this.#getSectionMembers(list, section);
    const toIndex = Math.max(0, Math.min(index ?? Infinity, anchors.length));
    if (!this.canMoveTo(entry, id, section, toIndex)) return false;
    const fromIndex = this.#getSectionMembers(list, fromSection).indexOf(id);
    const moved = {
      ...entry,
      [this.groupField]: section === OTHER_SECTION ? undefined : section,
    };
    list.splice(at, 1);
    const position = this.#getInsertPosition(list, anchors, toIndex);
    list.splice(position < 0 ? list.length : position, 0, moved);
    this.items = list;
    this.emit('item-move', {
      itemId: id,
      fromSection,
      toSection: section,
      fromIndex,
      toIndex,
    });
    return true;
  }
  /** The ids of the entries of one section, in order. */
  #getSectionMembers(
    list: ReadonlyArray<WarAccordionData | null>,
    target: string,
  ): string[] {
    return list.flatMap((candidate, i) =>
      candidate &&
      this.sectionOf.get(formatScalar(candidate.value) || `item-${i}`) ===
        target
        ? [formatScalar(candidate.value) || `item-${i}`]
        : [],
    );
  }
  /** Where to insert a moved entry so it lands at its index in the section. */
  #getInsertPosition(
    list: ReadonlyArray<WarAccordionData | null>,
    anchors: string[],
    toIndex: number,
  ): number {
    const find = (id: string) =>
      list.findIndex(
        (candidate, i) =>
          candidate && (formatScalar(candidate.value) || `item-${i}`) === id,
      );
    const before = anchors[toIndex];
    if (before) return find(before);
    return anchors.length > 0
      ? find(anchors[anchors.length - 1]!) + 1
      : list.length;
  }
  protected getUnitKey(unit: UnitOf): string {
    return unit.kind === 'section'
      ? `section:${unit.section.id}`
      : this.getEntryKey(unit.entry, unit.index);
  }
  /** Opened values, oldest first. */
  protected override appliedOrder: string[] = [];
  /** Moves focus to the header of an item. */
  focusItem(value: string | number): WarAccordionResult {
    if (typeof value === 'number') {
      const entry = this.items?.[value];
      if (!entry) return this.getMissingResult(String(value));
      value = this.getEntryKey(entry, value);
    }
    const index = this.indices.get(value);
    if (this.virtualize && index !== undefined) {
      if (this.items?.[index]?.disabled) return { status: 'blocked' };
      this.focusedIndex = index;
      this.activeItemId = value;
      this.scrollToItem(index);
      const key = value;
      void this.updateComplete.then(async () => {
        const target = this.getItemByValue(key);
        await target?.updateComplete;
        target?.focus();
      });
      return { status: 'unchanged' };
    }
    const item = this.getItemByValue(value);
    if (!item) return this.getMissingResult(value);
    if (item.disabled) return { status: 'blocked' };
    this.activeItemId = item.value;
    this.updateTabStops();
    item.focus();
    return { status: 'unchanged' };
  }
  /**
   * Moves an item within its group (markup items or data items) to a new index.
   * The cancelable `war-reorder` event runs first.
   */
  move(value: string, to: number): WarAccordionResult {
    const item = this.getItemByValue(value);
    if (!item) return this.getMissingResult(value);
    const markup = this.getItems().filter((entry) => entry.parentNode === this);
    const isMarkup = markup.includes(item);
    const group = isMarkup
      ? markup
      : this.getItems().filter((entry) => !markup.includes(entry));
    const from = group.indexOf(item);
    const target = Math.max(0, Math.min(group.length - 1, to));
    if (from === target) return { status: 'unchanged' };
    if (
      !this.emit('reorder', { value, from, to: target }, { cancelable: true })
    )
      return { status: 'blocked' };
    if (isMarkup) {
      const rest = group.filter((entry) => entry !== item);
      this.insertBefore(
        item,
        rest[target] ?? rest[rest.length - 1]!.nextSibling,
      );
      this.syncItems();
    } else if (this.items) {
      const list = [...this.items];
      const at = list.findIndex(
        (entry, index) =>
          entry && (formatScalar(entry.value) || `item-${index}`) === value,
      );
      const [moved] = list.splice(at, 1);
      const before = group.filter((entry) => entry !== item)[target];
      const position = before
        ? list.findIndex(
            (entry, index) =>
              entry &&
              (formatScalar(entry.value) || `item-${index}`) === before.value,
          )
        : list.length;
      list.splice(position, 0, moved!);
      this.items = list;
    }
    return { status: 'unchanged' };
  }
}
