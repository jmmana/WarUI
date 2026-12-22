import type { Item } from './select-model.js';
import { html, nothing } from 'lit';
import { variableWindow, windowOf } from './select-virtual.js';
import { SelectRenderRows } from './select-render-rows.js';


/** Option items, tools, messages and the list of the select. */
export abstract class SelectRenderList extends SelectRenderRows {
  protected renderItem(item: Item, index: number) {
    if (!this.memoizeOptions) return this.renderRow(item, index);
    const sig = [
      index,
      this.chosen(item.value),
      this.active === index,
      this.appliedQuery,
      this.view.length,
      this.working.length >= this.cap,
      item.label,
      item.disabled,
    ].join('|');
    const hit = this.memo.get(item.key);
    if (hit?.sig === sig && hit.option === item.option) return hit.tpl;
    if (this.memo.size > this.view.length * 2 + 100) this.memo.clear();
    const tpl = this.renderRow(item, index);
    this.memo.set(item.key, { sig, option: item.option, tpl });
    const count = (this.renders.get(item.key) ?? 0) + 1;
    this.renders.set(item.key, count);
    this.emit('option-render', { key: item.key, count });
    return tpl;
  }


  /** Renders the sort menu and the clear-recent button. */
  protected renderTools() {
    const recent =
      this.recentClearable && this.view.some((i) => i.section === 'recent');
    return [
      this.sortMenu.length
        ? html`<div
            part="sort-menu"
            role="group"
            aria-label=${this.text('sortMenu')}
          >
            ${this.sortMenu.map(
              (choice) =>
                html`<button
                  type="button"
                  data-sort=${choice.id}
                  aria-pressed=${this.activeSort === choice.id}
                  @click=${() => this.setActiveSort(choice.id)}
                >
                  ${choice.label}
                </button>`,
            )}
          </div>`
        : nothing,
      recent
        ? html`<button
            part="recent-clear"
            type="button"
            @click=${() => this.clearRecent()}
          >
            ${this.text('clearRecent')}
          </button>`
        : nothing,
      this.checkingAvailability
        ? html`<div part="notice">${this.text('checking')}</div>`
        : nothing,
    ];
  }


  /** Renders the checkbox that shows unavailable options. */
  protected renderUnavailable() {
    if (!this.showUnavailableToggle) return nothing;
    return html`<label part="unavailable">
      <input
        type="checkbox"
        .checked=${this.revealUnavailable}
        @change=${(event: Event) =>
          (this.revealUnavailable = (event.target as HTMLInputElement).checked)}
      />
      ${this.text('showUnavailable')}
      (${this.text('unavailableCount', this.unavailableCount)})
    </label>`;
  }


  /** Renders the token inspector. */
  protected renderInspector() {
    if (!this.devInspector) return nothing;
    const item = this.view[this.active];
    const state = item && this.states.get(item.value);
    return html`<pre part="inspector">
${item ? `${item.label}: ${JSON.stringify(state)}` : ''}</pre>`;
  }


  /** Groups that lost every option still say so, if asked to. */
  protected renderEmptyGroups() {
    if (this.emptyGroupBehavior === 'remove' || this.appliedQuery) return [];
    const listed = new Set(this.view.map((item) => item.group));
    return [...new Set(this.items.map((item) => item.group))]
      .filter(
        (group) =>
          group && !listed.has(group) && !this.groupStates[group]?.hidden,
      )
      .map(
        (group) =>
          html`<div role="group" aria-label=${group}>
            <div part="group-label" role="presentation">${group}</div>
            ${
              this.emptyGroupBehavior === 'placeholder'
                ? html`<div part="group-empty">${this.text('groupEmpty')}</div>`
                : nothing
            }
          </div>`,
      );
  }


  /** Renders the placeholder of an empty selection. */
  protected renderEmptyValue(): unknown {
    return html`<span part="placeholder">${this.placeholder}</span>`;
  }


  protected renderMessage(status: string, busy: boolean): unknown {
    return !busy && !this.loadFailed && this.renderEmpty
      ? this.renderEmpty(this.typedQuery)
      : status;
  }


  protected renderListEnd(): unknown {
    return nothing;
  }


  protected get showRetry(): boolean {
    return true;
  }


  protected retryLoad(): void {
    if (this.optionsFrom) this.retryChildren();
    else this.reload();
  }


  protected get tagLimit(): number {
    return this.maxTags;
  }


  protected decorateTag(_option: unknown, content: unknown): unknown {
    return content;
  }


  /** Renders the option rows, virtualised when the list is long. */
  protected renderList() {
    if (this.lazyTemplates && !this.everOpened && !this.shown) return [];
    if (this.virtualised && this.measureItems) {
      return this.renderMeasuredWindow();
    }
    if (this.virtualised) {
      return this.renderFixedWindow();
    }
    const groups = [...new Set(this.view.map((item) => item.group))];
    const sections = groups.map((group, g) => {
      const rows = this.view.map((item, index) =>
        item.group === group ? this.renderItem(item, index) : nothing,
      );
      if (!group) return rows;
      return this.renderGroupSection(group, `${this.uid}-group-${g}`, rows);
    });
    return [...sections, ...this.renderEmptyGroups()];
  }

  /** Renders the visible rows of a list with measured row heights. */
  private renderMeasuredWindow() {
    const guess = this.estimatedItemHeight || this.rowHeight;
    const heights = this.view.map(
      (item) => this.measured.get(item.key) ?? guess
    );
    const { start, end, before, after } = variableWindow(
      heights,
      this.scrolled,
      this.listHeight,
      this.overscan
    );
    const gap = (size: number) => html`<div role="presentation" style="block-size: ${size}px"></div>`;
    return [
      gap(before),
      ...this.view
        .slice(start, end)
        .map((item, i) => this.renderItem(item, start + i)),
      gap(after),
    ];
  }

  /** Renders the visible rows of a list with a fixed row height. */
  private renderFixedWindow() {
    const { start, end } = windowOf(
      this.view.length,
      this.scrolled,
      this.listHeight,
      this.rowHeight,
      this.overscan
    );
    const space = (rows: number) => html`<div
          role="presentation"
          style="block-size: ${rows * this.rowHeight}px"
        ></div>`;
    return [
      space(start),
      ...this.view
        .slice(start, end)
        .map((item, i) => this.renderItem(item, start + i)),
      space(this.view.length - end),
    ];
  }
}
