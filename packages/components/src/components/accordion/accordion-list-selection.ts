import { WarAccordionBulk } from './accordion-list-bulk.js';
import { accordionTemplate } from './accordion-messages.js';
import { html, nothing } from 'lit';
import { type WarAccordionSection } from './accordion-sections.js';
import { formatScalar } from './accordion-list-text.js';

/** Item selection and its controls. */
export abstract class WarAccordionSelection extends WarAccordionBulk {
  protected renderSectionCheckbox(section: WarAccordionSection) {
    const selectable = this.#getSelectableIds(section.id);
    const chosen = selectable.filter((id) => this.selectedIds.includes(id));
    return this.sectionSelection &&
      this.selectionMode === 'multiple' &&
      selectable.length > 0
      ? html`<input
          type="checkbox"
          class="section-select"
          part="section-select"
          .checked=${chosen.length === selectable.length}
          .indeterminate=${chosen.length > 0 && chosen.length < selectable.length}
          aria-label=${accordionTemplate(this.localizedMessages.selectSection, { title: section.label })}
          @change=${(event: Event) =>
            (event.target as HTMLInputElement).checked
              ? this.selectSection(section.id)
              : this.deselectSection(section.id)}
        />`
      : nothing;
  }
  #isItemSelectable(id: string): boolean {
    const item = this.getItems().find((candidate) => candidate.value === id);
    return !!item && item.selectable && !item.disabled;
  }
  protected setSelectionIds(next: string[]): void {
    const before = this.selectedIds;
    const added = next.filter((id) => !before.includes(id));
    const removed = before.filter((id) => !next.includes(id));
    if (added.length === 0 && removed.length === 0) return;
    this.selectedIds = next;
    this.emit('selection-change', { selectedIds: next, added, removed });
  }
  /** Selectable item ids of a section (all sections when omitted). */
  #getSelectableIds(section?: string): string[] {
    return (this.items ?? []).flatMap((entry, index) => {
      if (!entry || entry.selectable === false || entry.disabled === true)
        return [];
      const id = formatScalar(entry.value) || `item-${index}`;
      if (
        this.selectAllScope === 'visible' &&
        this.isSearchActive() &&
        this.getItems().find((item) => item.value === id)?.hidden
      )
        return [];
      return section === undefined || this.sectionOf.get(id) === section
        ? [id]
        : [];
    });
  }
  #getHiddenSelected(): number {
    return this.getItems().filter(
      (item) => item.hidden && this.selectedIds.includes(item.value),
    ).length;
  }
  protected renderPrintToc() {
    if (this.printTocEntries.length === 0) return nothing;
    return html`<nav class="print-toc" part="print-toc" aria-label=${this.localizedMessages.contents}>
      <ol>
        ${this.printTocEntries.map(
          (entry) =>
            html`<li>
              ${entry.section ? html`<span>${entry.section}: </span>` : nothing}${entry.title}
            </li>`,
        )}
      </ol>
    </nav>`;
  }
  protected renderBulkBar() {
    if (this.selectedIds.length === 0 || this.bulkActions.length === 0)
      return nothing;
    const hidden = this.#getHiddenSelected();
    const summary = accordionTemplate(
      this.bulkSummary ??
        (hidden > 0
          ? this.localizedMessages.bulkHidden
          : this.localizedMessages.bulkSelected),
      { count: this.selectedIds.length, hidden },
    );
    return html`<div
      class="bulk-bar"
      part="bulk-bar"
      role="toolbar"
      aria-label=${this.localizedMessages.bulkActions}
    >
      <span role="status">${summary}</span>
      ${this.bulkActions.map(
        (action) =>
          html`<button
            type="button"
            @click=${() =>
              this.emit('bulk-action', {
                actionId: action.id,
                ids: [...this.selectedIds],
              })}
          >
            ${action.label}
          </button>`,
      )}
    </div>`;
  }
  selectSection(section: string): void {
    if (this.selectionMode !== 'multiple') return;
    const ids = this.#getSelectableIds(section);
    this.setSelectionIds([
      ...this.selectedIds,
      ...ids.filter((id) => !this.selectedIds.includes(id)),
    ]);
  }
  deselectSection(section: string): void {
    const ids = this.#getSelectableIds(section);
    this.setSelectionIds(this.selectedIds.filter((id) => !ids.includes(id)));
  }
  selectAll(): void {
    if (this.selectionMode !== 'multiple') return;
    const ids = this.#getSelectableIds();
    this.setSelectionIds(
      this.selectAllScope === 'visible' && this.isSearchActive()
        ? [
            ...this.selectedIds,
            ...ids.filter((id) => !this.selectedIds.includes(id)),
          ]
        : ids,
    );
  }
  selectItem(id: string): void {
    if (this.selectionMode === 'none' || !this.#isItemSelectable(id)) return;
    this.setSelectionIds(
      this.selectionMode === 'single'
        ? [id]
        : this.selectedIds.includes(id)
          ? this.selectedIds
          : [...this.selectedIds, id],
    );
  }
  deselectItem(id: string): void {
    this.setSelectionIds(this.selectedIds.filter((entry) => entry !== id));
  }
  clearSelection(): void {
    this.setSelectionIds([]);
  }
  protected renderBulkControls() {
    if (!this.showBulkControls && !this.toolbar) return nothing;
    const enabled = this.getItems().filter((item) => !item.disabled);
    const label =
      this.getAttribute('aria-label') ?? this.localizedMessages.sections;
    return html`<div part="bulk-controls">
      ${
        this.expandMode === 'multiple'
          ? html`<button
              type="button"
              lang=${this.resolveMessage('expand').locale}
              aria-label=${`${this.bulkLabels.expand ?? this.localizedMessages.expand}: ${label}`}
              aria-disabled=${String(enabled.every((item) => item.expanded))}
              @click=${() => this.expandAll()}
            >
              ${this.bulkLabels.expand ?? this.localizedMessages.expand}
            </button>`
          : nothing
      }
      <button
        type="button"
        lang=${this.resolveMessage('collapse').locale}
        aria-label=${`${this.bulkLabels.collapse ?? this.localizedMessages.collapse}: ${label}`}
        aria-disabled=${String(enabled.every((item) => !item.expanded))}
        @click=${() => this.collapseAll()}
      >
        ${this.bulkLabels.collapse ?? this.localizedMessages.collapse}
      </button>
    </div>`;
  }
}
