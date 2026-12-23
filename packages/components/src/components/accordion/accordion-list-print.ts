import { WarAccordionPersistence } from './accordion-list-persistence.js';
import type { WarAccordionPrintOptions } from './accordion-reorder.js';
import { unwrap } from './accordion-unwrap.js';
import { WarAccordionItem } from './war-accordion-item.js';
import type { WarAccordion } from './war-accordion.js';

/** Printing, invalid fields and native details upgrade. */
export abstract class WarAccordionPrint extends WarAccordionPersistence {
  protected getInvalidFields(item: WarAccordionItem): HTMLElement[] {
    return [
      ...item.querySelectorAll<HTMLInputElement>('input,select,textarea'),
    ].filter((field) => !field.validity.valid);
  }
  protected handleInvalid(event: Event): void {
    const item = (event.target as Element | null)?.closest?.(
      'war-accordion-item',
    ) as WarAccordionItem | null;
    if (!item || !this.getItems().includes(item)) return;
    item.errorCount = this.getInvalidFields(item).length;
    const first = this.#invalidQueue.size === 0;
    this.#invalidQueue.add(item);
    if (first)
      queueMicrotask(() => {
        const batch = this.getItems().filter((entry) =>
          this.#invalidQueue.has(entry),
        );
        this.#invalidQueue.clear();
        this.#openInvalidItem(batch);
      });
  }
  #openInvalidItem(batch: WarAccordionItem[]): void {
    if (this.revealInvalid === 'off' || batch.length === 0) return;
    const targets = this.revealInvalid === 'first' ? batch.slice(0, 1) : batch;
    for (const item of targets) this.handleRequest(item, true, 'api');
    this.emit('invalid-reveal', { ids: targets.map((item) => item.value) });
    const field = this.getInvalidFields(targets[0]!)[0];
    if (this.focusFirstInvalid && field)
      void targets[0]!.updateComplete.then(() => field.focus());
  }
  /** Manual validation reporting for custom validators and novalidate forms. */
  reportInvalid(itemId: string, count: number): void {
    const item = this.getItemByValue(itemId);
    if (!item) return;
    item.errorCount = Math.max(0, count);
    if (count > 0) this.#openInvalidItem([item]);
  }
  /** Replaces native details/summary children with enhanced items, keeping open state. */
  protected createItemsFromDetails(): void {
    if (this.renderMode !== 'progressive' || this.#isUpgraded) return;
    const doc = this.ownerDocument;
    const details = [...this.children].filter(
      (child): child is HTMLDetailsElement =>
        child instanceof HTMLDetailsElement,
    );
    if (details.length === 0) return;
    this.#isUpgraded = true;
    if (
      details.some((entry) => entry.getAttribute('name')) &&
      !this.hasAttribute('expand-mode')
    )
      this.expandMode = 'single';
    else if (!details.some((entry) => entry.getAttribute('name')))
      this.expandMode = 'multiple';
    details.forEach((entry, index) => {
      const item = doc.createElement('war-accordion-item') as WarAccordionItem;
      item.value = entry.id || `details-${index + 1}`;
      const summary = entry.querySelector(':scope > summary');
      item.header = summary?.textContent?.trim() ?? '';
      item.defaultOpen = entry.open;
      const panel = doc.createElement('div');
      panel.slot = 'panel';
      for (const node of [...entry.childNodes])
        if (node !== summary) panel.append(node);
      item.append(panel);
      entry.replaceWith(item);
    });
    this.syncItems();
    this.emit('upgrade', { items: details.length });
  }
  #printOverride?: Partial<WarAccordionPrintOptions>;
  #invalidQueue = new Set<WarAccordionItem>();
  #isUpgraded = false;
  /** Applies the print layout; resolves when lazy panels are rendered. */
  async #applyPrintState(): Promise<void> {
    if (this.printState || this.printMode === 'none') return;
    const items = this.getItems();
    const view = this.ownerDocument.defaultView;
    this.printState = {
      expanded: items.filter((item) => item.expanded).map((item) => item.value),
      hidden: items.filter((item) => item.hidden).map((item) => item.value),
      scroll: [view?.scrollX ?? 0, view?.scrollY ?? 0],
      nested: [],
      restore: this.#printOverride,
    };
    this.#printOverride = undefined;
    this.emit('before-print', { mode: this.printMode });
    this.#applyPrintScope(items);
    const printed = items.filter((item) => !item.hidden);
    this.#applyPrintLayout(items, printed);
    this.setAttribute('data-printing', '');
    await Promise.all(items.map((item) => item.updateComplete));
  }
  /** Hides what is out of scope and opens what prints. */
  #applyPrintScope(items: WarAccordionItem[]): void {
    const state = this.printState!;
    const inScope = (item: WarAccordionItem): boolean =>
      this.printScope === 'selected'
        ? this.selectedIds.includes(item.value)
        : this.printScope === 'matches'
          ? !state.hidden.includes(item.value)
          : this.printScope === 'expanded'
            ? state.expanded.includes(item.value)
            : this.printIncludeFiltered || !state.hidden.includes(item.value);
    const revealed = items.some(
      (item) => state.hidden.includes(item.value) && inScope(item),
    );
    if (revealed) {
      unwrap(this.marks);
      this.marks = [];
    }
    for (const item of items) item.hidden = !inScope(item);
    if (this.printMode === 'expandAll')
      for (const item of items) if (!item.hidden) item.expanded = true;
    if (!this.printNested)
      for (const item of items)
        for (const nested of item.querySelectorAll<WarAccordion>(
          'war-accordion-list',
        )) {
          state.nested.push([nested, nested.printMode]);
          nested.printMode = 'none';
        }
  }
  /** Section counts, table of contents and page breaks of the print view. */
  #applyPrintLayout(
    items: WarAccordionItem[],
    printed: WarAccordionItem[],
  ): void {
    if (this.isGrouped()) this.sectionCounts = this.getSectionCounts(printed);
    this.printTocEntries = this.printToc
      ? printed.map((item) => ({
          section: this.sectionLabels.get(this.sectionOf.get(item.value) ?? ''),
          title: item.header,
        }))
      : [];
    for (const item of items)
      item.toggleAttribute(
        'data-print-break',
        this.printPageBreak === 'item' && printed.indexOf(item) > 0,
      );
    this.renderRoot
      ?.querySelectorAll('.section-block')
      .forEach((block, index) =>
        block.toggleAttribute(
          'data-print-break',
          this.printPageBreak === 'section' && index > 0,
        ),
      );
  }
  #applyPrintRestore(): void {
    const state = this.printState;
    if (!state) return;
    this.printState = undefined;
    this.removeAttribute('data-printing');
    for (const item of this.getItems())
      item.expanded = state.expanded.includes(item.value);
    for (const [nested, mode] of state.nested) nested.printMode = mode;
    for (const item of this.getItems()) {
      item.hidden = state.hidden.includes(item.value);
      item.removeAttribute('data-print-break');
    }
    this.renderRoot
      ?.querySelectorAll('.section-block')
      .forEach((block) => block.removeAttribute('data-print-break'));
    this.printTocEntries = [];
    if (state.restore) Object.assign(this, state.restore);
    if (state.hidden.length > 0 || this.isGrouped()) {
      this.signature = '';
      this.applyFilter();
      for (const item of this.getItems())
        if (state.hidden.includes(item.value)) item.hidden = true;
    }
    this.ownerDocument.defaultView?.scrollTo?.(...state.scroll);
    this.emit('after-print', { mode: this.printMode });
  }
  /** Prepares the print layout, then opens the print dialog. */
  async print(options: Partial<WarAccordionPrintOptions> = {}): Promise<void> {
    if (!this.printState) {
      const previous: Partial<WarAccordionPrintOptions> = {};
      for (const key of Object.keys(options) as Array<
        keyof WarAccordionPrintOptions
      >)
        (previous as Record<string, unknown>)[key] = this[key];
      Object.assign(this, options);
      this.#printOverride = previous;
    }
    await this.#applyPrintState();
    const view = this.ownerDocument.defaultView;
    view?.addEventListener('afterprint', () => this.#applyPrintRestore(), {
      once: true,
    });
    view?.print?.();
  }
  protected handleBeforePrint = (): void => void this.#applyPrintState();
  protected handleAfterPrint = (): void => this.#applyPrintRestore();
}
