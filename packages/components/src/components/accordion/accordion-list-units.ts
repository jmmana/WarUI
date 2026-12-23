import { WarAccordionReorder } from './accordion-list-reorder.js';
import { html, nothing } from 'lit';
import {
  groupEntries,
  type WarAccordionSection,
} from './accordion-sections.js';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { WarAccordionItem } from './war-accordion-item.js';
import type {
  WarAccordionSource,
  WarAccordionData,
} from './accordion-list-types.js';
import { formatScalar } from './accordion-list-text.js';
import type { UnitOf } from './accordion-list-types.js';

/** Item and section rows of the list. */
export abstract class WarAccordionUnits extends WarAccordionReorder {
  protected getUnits(
    data: ReadonlyArray<{ entry: WarAccordionData; index: number }>,
  ): Array<
    | {
        kind: 'item';
        entry: WarAccordionData;
        index: number;
        collapsed: boolean;
      }
    | { kind: 'section'; section: WarAccordionSection; collapsed: boolean }
  > {
    if (!this.isGrouped())
      return data.map((unit) => ({ kind: 'item', ...unit, collapsed: false }));
    const sections = groupEntries(data, {
      groups: this.groups,
      groupBy: this.groupBy,
      groupField: this.groupField,
      groupOrder: this.groupOrder,
      otherLabel:
        this.otherSectionLabel === 'Other'
          ? this.localizedMessages.other
          : this.otherSectionLabel,
      locale: this.locale,
    });
    this.sectionIds = sections.map((section) => section.id);
    return sections.flatMap((section) => {
      const found = this.sectionCounts?.[section.id];
      const searching =
        (this.isSearching() || !!this.printState) && found !== undefined;
      const collapsed =
        this.sectionCollapsible &&
        this.collapsedSections.includes(section.id) &&
        !(searching && this.autoExpandSections && found > 0);
      this.sectionLabels.set(section.id, section.label);
      for (const unit of section.items)
        this.sectionOf.set(
          this.getEntryKey(unit.entry, unit.index),
          section.id,
        );
      return [
        { kind: 'section' as const, section, collapsed },
        ...section.items.map((unit) => ({
          kind: 'item' as const,
          ...unit,
          collapsed,
        })),
      ];
    });
  }
  toggleSection(id: string, collapsed?: boolean): void {
    const next = collapsed ?? !this.collapsedSections.includes(id);
    if (next === this.collapsedSections.includes(id)) return;
    this.collapsedSections = next
      ? [...this.collapsedSections, id]
      : this.collapsedSections.filter((entry) => entry !== id);
    this.emit('section-toggle', { id, collapsed: next });
  }
  #renderSectionHeading(section: WarAccordionSection, collapsed: boolean) {
    const level = Math.min(6, Math.max(2, this.sectionHeadingLevel));
    const found =
      this.isSearching() || this.printState
        ? this.sectionCounts?.[section.id]
        : undefined;
    const filtered = found !== undefined && this.sectionMatchCount;
    const label =
      this.showSectionCounts || filtered
        ? `${section.label} (${filtered ? found : section.items.length})`
        : section.label;
    const empty = found === 0;
    if (empty && this.hideEmptySections) return nothing;
    return html`<div
      class="section"
      part="section"
      role="heading"
      aria-level=${level}
      data-section=${section.id}
    >
      ${this.renderSectionCheckbox(section)}
      ${
        this.sectionCollapsible
          ? html`<button
              type="button"
              aria-expanded=${collapsed ? 'false' : 'true'}
              @click=${() => this.toggleSection(section.id)}
            >
              ${label}
            </button>`
          : label
      }
      ${empty ? html`<span class="section-empty" role="note">${this.localizedMessages.empty}</span>` : nothing}
    </div>`;
  }
  #getUnitBlocks(units: UnitOf[], all: ReadonlyArray<WarAccordionData | null>) {
    const blocks: Array<{
      section: WarAccordionSection;
      collapsed: boolean;
      items: UnitOf[];
    }> = [];
    for (const unit of units) {
      if (unit.kind === 'section')
        blocks.push({
          section: unit.section,
          collapsed: unit.collapsed,
          items: [],
        });
      else blocks[blocks.length - 1]?.items.push(unit);
    }
    return repeat(
      blocks,
      (block) => `section:${block.section.id}`,
      (block) =>
        html`<div
          class="section-block"
          part="section-block"
          data-section-block=${block.section.id}
        >
          ${this.#renderSectionHeading(block.section, block.collapsed)}
          ${repeat(
            block.items,
            (unit) => this.getUnitKey(unit),
            (unit) => this.#renderUnit(unit, all),
          )}
        </div>`,
    );
  }
  #renderUnit(unit: UnitOf, all: ReadonlyArray<WarAccordionData | null>) {
    if (unit.kind === 'section')
      return this.#renderSectionHeading(unit.section, unit.collapsed);
    const { entry, index } = unit;
    return html`<war-accordion-item
      ?data-section-collapsed=${unit.collapsed}
      data-index=${index}
      lang=${formatScalar(entry.lang) || this.locale || 'en'}
      dir=${ifDefined(this.itemContentDirMode === 'whole-item' ? formatScalar(entry.dir) || undefined : undefined)}
      .contentDir=${formatScalar(entry.dir)}
      .headerTextOverflow=${this.headerTextOverflow}
      .headerMaxLines=${this.headerMaxLines}
      .countText=${this.showItemCount ? this.formatCount(typeof entry.count === 'number' ? entry.count : Array.isArray(entry[this.childrenField]) ? (entry[this.childrenField] as unknown[]).length : 0) : ''}
      data-orientation=${this.orientation}
      ?data-writing-mode-aware=${this.writingModeAware}
      .idPrefix=${`${this.idPrefix}-${encodeURIComponent(this.getEntryKey(entry, index))}`}
      .position=${index + 1}
      .setSize=${all.length}
      .disabled=${entry.disabled === true || this.disabledItems.includes(this.getEntryKey(entry, index))}
      .expanded=${(this.expandedIds ?? this.expanded ?? this.defaultExpanded).includes(this.getEntryKey(entry, index)) || this.virtualOpen.has(this.getEntryKey(entry, index))}
      .mount=${this.ssrMountStrategy === 'eager-all' ? 'eager' : this.ssrMountStrategy === 'expanded-only' ? 'lazy' : (this.mountStrategy ?? 'eager')}
      value=${this.getEntryKey(entry, this.items?.indexOf(entry) ?? index)}
      .header=${formatScalar(entry[this.headerField])}
      .subtitle=${formatScalar(entry[this.subtitleField])}
      .content=${formatScalar(entry[this.contentField])}
      .footer=${formatScalar(entry[this.footerField])}
      .defaultOpen=${entry[this.expandedField] === true}
    >
      ${this.getHeaderMetadata(entry, index)}
      ${
        Array.isArray(entry[this.childrenField])
          ? html`<war-accordion-list
              slot="panel"
              header-field=${this.headerField}
              content-field=${this.contentField}
              children-field=${this.childrenField}
              .items=${entry[this.childrenField]}
            ></war-accordion-list>`
          : nothing
      }
    </war-accordion-item>`;
  }
  protected override updateTabStops(): void {
    const enabled = this.getItems().filter(
      (item) => !item.disabled && !item.hidden,
    );
    if (!enabled.some((item) => item.value === this.activeItemId))
      this.activeItemId = enabled[0]?.value ?? '';
    for (const item of this.getItems())
      item.headerTabIndex =
        this.focusMode === 'all' || item.value === this.activeItemId ? 0 : -1;
  }
  protected override emitStateAnnouncement(
    item: WarAccordionItem,
    open: boolean,
    source: WarAccordionSource,
  ): void {
    if (
      this.announce === 'off' ||
      (source === 'user' && this.announce !== 'all')
    )
      return;
    this.announcedChanges.set(item.value, { open, label: item.header });
    clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(
      () => {
        const changes = [...this.announcedChanges.values()];
        this.announcedChanges.clear();
        this.stateAnnouncement = [true, false]
          .map((expanded) => {
            const group = changes.filter((change) => change.open === expanded);
            if (!group.length) return '';
            const key =
              group.length === 1
                ? expanded
                  ? 'expanded'
                  : 'collapsed'
                : expanded
                  ? 'expandedMany'
                  : 'collapsedMany';
            return this.formatCount(
              group.length,
              this.announceMessages[key] ?? this.localizedMessages[key],
            ).replaceAll('{label}', group[0]!.label);
          })
          .filter(Boolean)
          .join(' ');
      },
      Math.max(0, this.announceDebounce),
    );
  }
  protected renderList(
    units: UnitOf[],
    all: ReadonlyArray<WarAccordionData | null>,
  ) {
    return html`<div
      class=${this.virtualize ? 'virtual-viewport' : 'items'}
      dir=${ifDefined(this.dir || this.ssrDirHint)}
      role="group"
      aria-orientation=${this.orientation}
      lang=${this.locale || 'en'}
      @scroll=${this.handleVirtualScroll}
    >
      <div class=${this.virtualize ? 'virtual-space' : 'item-list'}>
        ${
          this.isGrouped()
            ? this.#getUnitBlocks(units, all)
            : repeat(
                units,
                (unit) => this.getUnitKey(unit),
                (unit) => this.#renderUnit(unit, all),
              )
        }
      </div>
    </div>`;
  }
  protected renderSkeletons() {
    if (!this.loading) return nothing;
    return html`<div class="skeletons" role="status" aria-busy="true">
      <span class="sr-only" lang=${this.resolveMessage('loading').locale}
        >${this.localizedMessages.loading}</span
      >
      ${Array.from(
        { length: this.skeletonCount },
        () => html`<div class="skeleton" aria-hidden="true"></div>`,
      )}
    </div>`;
  }
}
