import { loadLayoutSurface } from './pivot-layout-surface-loader.js';
import { type WarPivotGridArea, PIVOT_AREAS } from './pivot-layout.js';
import { type TemplateResult, html, nothing } from 'lit';
import { PivotLayoutOverlaysBase } from './pivot-layout-ui-base-overlays.js';

/** Downloads the popup code when the pointer or focus reaches a chip. */
function loadSurfaceOnUse(): void {
  void loadLayoutSurface();
}

/** Renders the chips, zones and grouping bar of the field list controller. */
export abstract class PivotLayoutChipBase extends PivotLayoutOverlaysBase {
  // ------------------------------------------------------------ rendering

  protected chip(
    id: string,
    area: WarPivotGridArea,
    draggable: boolean,
    bar: boolean,
  ): TemplateResult {
    const w = this.model.working;
    const value = w.values.find((v) => v.id === id);
    const field = value?.field ?? id;
    const label = this.chipLabel(id);
    const grabbed = this.grab?.id === id;
    const filtered = this.host.fieldFilters.has(field);
    return html`<li
      class="chip"
      part="chip"
      @focusin=${loadSurfaceOnUse}
      @pointerover=${loadSurfaceOnUse}
      role="listitem"
      tabindex="0"
      draggable=${draggable ? 'true' : 'false'}
      data-id=${id}
      data-area=${area}
      ?data-grabbed=${grabbed}
      aria-description=${filtered ? 'Filtered' : nothing}
      aria-grabbed=${grabbed ? 'true' : nothing}
      @dragstart=${(e: DragEvent) => {
        if (!draggable) return e.preventDefault();
        this.dragStart(id);
      }}
      @dragend=${() => this.cancelDrag()}
      @keydown=${(e: KeyboardEvent) => this.onChipKey(e, id, area)}
      @click=${() => {
        if (bar)
          this.host.dispatchEvent(
            new CustomEvent('war-chip-click', {
              detail: { id, field, area },
              bubbles: true,
              composed: true,
            }),
          );
      }}
      @pointerdown=${(e: PointerEvent) => this.pointerDown(e, id, draggable)}
    >
      ${this.renderChipLabel(field, label)}
      ${filtered ? html`<span class="filtered" aria-hidden="true" data-filtered>●</span>` : nothing}
      ${this.renderFilterButton(area, field, bar)}
      ${this.renderSettingsButton(id, area, label)}
      ${this.renderRemoveButton(id, field, label)}
    </li>`;
  }


  protected renderChipLabel(field: string, label: string): TemplateResult {
    const fl = this.host.fieldList;
        return this.editing === field
          ? html`<input
              class="caption-input"
              aria-label=${this.t('caption.edit', { field: this.captionOf(field) })}
              .value=${this.captionOf(field)}
              @keydown=${(e: KeyboardEvent) => {
                e.stopPropagation();
                const input = e.target as HTMLInputElement;
                if (e.key === 'Enter') {
                  this.setCaption(field, input.value);
                  this.editing = undefined;
                  this.host.requestUpdate();
                } else if (e.key === 'Escape') {
                  this.editing = undefined;
                  this.host.requestUpdate();
                }
              }}
            />`
          : html`<span
              class="chip-label"
              @dblclick=${() => {
                if (fl?.allowCaptionEdit) {
                  this.editing = field;
                  this.host.requestUpdate();
                }
              }}
              >${label}</span
            >`;
  }


  protected renderFilterButton(area: WarPivotGridArea, field: string, bar: boolean): TemplateResult | typeof nothing {
        return (area === 'filters' || area === 'rows' || area === 'columns') &&
        (!bar || this.host.groupingBar?.showFilterButton !== false)
          ? html`<button
              type="button"
              class="chip-button"
              data-action="filter"
              aria-label=${this.t('chip.filter', { field: this.captionOf(field) })}
              @click=${(e: Event) => {
                e.stopPropagation();
                this.openFilter(field);
              }}
            >
              ▾
            </button>`
          : nothing;
  }


  protected renderSettingsButton(id: string, area: WarPivotGridArea, label: string): TemplateResult | typeof nothing {
        return area === 'values'
          ? html`<button
              type="button"
              class="chip-button"
              data-action="settings"
              aria-label=${this.t('chip.settings', { field: label })}
              @click=${(e: Event) => {
                e.stopPropagation();
                this.openValueSettings(id);
              }}
            >
              ⚙
            </button>`
          : nothing;
  }


  protected renderRemoveButton(id: string, field: string, label: string): TemplateResult | typeof nothing {
    const rule = this.host.fieldDefMap.get(field);
        return rule?.allowRemove === false
          ? nothing
          : html`<button
              type="button"
              class="chip-button"
              data-action="remove"
              aria-label=${this.t('chip.remove', { field: label })}
              @click=${(e: Event) => {
                e.stopPropagation();
                this.model.removeField(id, 'api');
              }}
            >
              ×
            </button>`;
  }


  protected pointerDown(e: PointerEvent, id: string, draggable: boolean): void {
    if (e.pointerType !== 'touch' || !draggable) return;
    clearTimeout(this.touchTimer);
    this.touchTimer = setTimeout(() => this.dragStart(id, true), 300);
  }


  protected zone(
    area: WarPivotGridArea,
    bar: boolean,
    drops: boolean,
    draggable: boolean,
  ): TemplateResult {
    const ids = this.model.areaIds(area);
    const grabTarget = this.grab?.area === area ? this.grab.index : undefined;
    return html`<section
      class=${bar ? 'bar-zone' : 'zone'}
      part=${bar ? 'bar' : 'zone'}
      data-zone=${area}
      role="group"
      aria-label=${this.areaLabel(area)}
      ?data-grab-target=${grabTarget !== undefined}
      @dragover=${(e: DragEvent) => {
        if (drops && this.dragging) e.preventDefault();
      }}
      @drop=${(e: DragEvent) => {
        if (!drops) return;
        e.preventDefault();
        const chip = (e.target as HTMLElement | null)?.closest<HTMLElement>(
          '[data-id]',
        );
        const index = chip ? ids.indexOf(chip.dataset['id'] ?? '') : ids.length;
        this.drop(area, index < 0 ? ids.length : index);
      }}
      @pointerup=${(e: PointerEvent) => {
        clearTimeout(this.touchTimer);
        if (drops && this.dragging?.touch) {
          const chip = (e.target as HTMLElement | null)?.closest<HTMLElement>(
            '[data-id]',
          );
          const index = chip
            ? ids.indexOf(chip.dataset['id'] ?? '')
            : ids.length;
          this.drop(area, index < 0 ? ids.length : index);
        }
      }}
    >
      ${bar ? nothing : html`<h4 class="zone-title">${this.areaLabel(area)}</h4>`}
      <ul class="chips" role="list" aria-label=${this.areaLabel(area)}>
        ${ids.map((id) => this.chip(id, area, draggable, bar))}
      </ul>
    </section>`;
  }


  /** The grouping bar above the grid. */
  renderGroupingBar(): TemplateResult | typeof nothing {
    const gb = this.host.groupingBar;
    if (!gb?.enabled) return nothing;
    const areas = gb.areas ?? PIVOT_AREAS;
    const drops =
      gb.allowDragDrop !== false && gb.acceptExternalDrops !== false;
    return html`<div
      class="grouping-bar"
      part="grouping-bar"
      role="toolbar"
      aria-label="Grouping bar"
    >
      ${areas.map((a) => this.zone(a, true, drops, gb.allowDragDrop !== false))}
    </div>`;
  }
}
