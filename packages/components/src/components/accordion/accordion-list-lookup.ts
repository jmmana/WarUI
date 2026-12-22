import { WarAccordionIntl } from './accordion-list-intl.js';
import { WarAccordionItem } from './war-accordion-item.js';
import type {
  WarAccordionErrorCode,
  WarAccordionData,
  WarAccordionResult,
} from './accordion-list-types.js';
import type { WarAccordion } from './war-accordion.js';
import { formatScalar } from './accordion-list-text.js';

/** Finds items and entries and reads the open state. */
export abstract class WarAccordionLookup extends WarAccordionIntl {
  protected isGrouped(): boolean {
    return this.groups.length > 0 || !!this.groupBy;
  }
  protected isSearchActive(): boolean {
    return this.isSearching() || !!this.filterPredicate;
  }
  getSelectedItems(): WarAccordionItem[] {
    return this.getItems().filter((item) =>
      this.selectedIds.includes(item.value),
    );
  }
  protected getEntryById(id: string): WarAccordionData | undefined {
    return (
      (this.items ?? []).find(
        (entry, index) =>
          entry && (formatScalar(entry.value) || `item-${index}`) === id,
      ) ?? undefined
    );
  }
  protected override getEntryKey(
    entry: WarAccordionData,
    index: number,
  ): string {
    return (
      formatScalar(entry.value) ||
      formatScalar(entry.id) ||
      `item-${this.items?.indexOf(entry) ?? index}`
    );
  }
  protected getItemPath(): string[] {
    const parent =
      this.parentElement?.closest<WarAccordionItem>('war-accordion-item');
    const owner =
      parent?.parentElement?.closest<WarAccordion>('war-accordion-list');
    return parent
      ? [...((owner ? owner.getItemPath() : []) ?? []), parent.value]
      : [];
  }
  protected getStorageKey(): string {
    const path = this.getItemPath();
    return path.length
      ? `${this.persistKey}/${path.map(encodeURIComponent).join('/')}`
      : this.persistKey;
  }
  /** Items of this accordion, markup items first. */
  getItems(): WarAccordionItem[] {
    return [
      ...[
        ...this.querySelectorAll<WarAccordionItem>('war-accordion-item'),
      ].filter(
        (item) => item.parentElement?.closest('war-accordion-list') === this,
      ),
      ...(this.renderRoot?.querySelectorAll<WarAccordionItem>(
        'war-accordion-item',
      ) ?? []),
    ];
  }
  isEmpty(): boolean {
    return this.getItems().length === 0;
  }
  isExpanded(value: string): boolean {
    return this.getItemByValue(value)?.expanded ?? false;
  }
  /** Expanded values in document order. */
  getExpanded(): string[] {
    return this.getItems()
      .filter((item) => item.expanded)
      .map((item) => item.value);
  }
  protected getMissingResult(value: string): WarAccordionResult {
    this.emit('error', {
      code: 'item-not-found' satisfies WarAccordionErrorCode,
      value,
      message: `No item has the value "${value}".`,
    });
    return { status: 'not-found', code: 'item-not-found' };
  }
  protected getItemByValue(value: string): WarAccordionItem | undefined {
    return this.getItems().find((item) => item.value === value);
  }
  protected isSearching(): boolean {
    const query = this.searchQuery.trim();
    return query.length > 0 && query.length >= this.minSearchLength;
  }
}
