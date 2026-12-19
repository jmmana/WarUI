import { type Item, isRecord, str } from './select-model.js';
import { html, nothing } from 'lit';
import type { Chip, ChipSettings } from './select-chips.js';
import { triState } from './select-multi.js';
import { SelectRenderList } from './select-render-list.js';


/** Selected value, tags, header and footer areas of the select. */
export abstract class SelectRenderSelected extends SelectRenderList {
  protected get statusText(): string {
    if (this.creating) return this.text('creating');
    if (this.pending || this.loading) return this.text('loading');
    if (this.loadFailed) return this.text('loadError');
    if (this.typedQuery.length < this.minQueryLength)
      return this.text('minQuery', this.minQueryLength);
    if (this.waitingForParent) return this.text('parentEmpty');
    if (this.view.length) return '';
    const bare = !this.items.length && !this.typedQuery && !this.loader;
    return this.text(bare ? 'noOptions' : 'empty');
  }


  protected renderSelected(selected: Item | undefined, value: unknown) {
    if (this.renderValue)
      return this.renderValue(selected?.option ?? null, value);
    // A value without a matching option stays visible instead of being dropped.
    if (!selected) return isRecord(value) ? '' : str(value);
    return this.showGroupInValue && selected.group
      ? `${selected.group} / ${selected.label}`
      : selected.label;
  }


  protected get orphanBadge() {
    return this.orphaned
      ? html` <span part="orphan">(${this.text('unavailable')})</span>`
      : '';
  }


  /** A template is hidden from readers, who get the option's text instead. */
  protected renderSingle(selected: Item | undefined, value: unknown) {
    const content = this.renderSelected(selected, value);
    if (!this.renderValue || !selected)
      return html`<span part="value">${content}</span>${this.orphanBadge}`;
    return html`<span part="value" aria-hidden="true">${content}</span
      ><span class="announce">${this.textFor(selected)}</span
      >${this.orphanBadge}`;
  }


  protected get chips(): Chip[] {
    const values = this.arrangeValues(this.list);
    return values.map((value) => {
      const item = this.itemOf(value);
      const option = item?.option ?? value;
      const label = item?.label ?? str(value);
      return {
        value,
        option,
        label: this.tagLabel?.(option, label) ?? label,
        locked: !this.removable([value]).length,
      };
    });
  }


  protected get summarised(): boolean {
    return (
      this.tagDisplay === 'summary' ||
      (this.summaryThreshold > 0 && this.list.length > this.summaryThreshold)
    );
  }


  declare tagNavigation: 'tab' | 'arrows';

  declare protected armed: unknown;

  declare renderOverflow:
    ((count: number, options: unknown[]) => unknown) | undefined;


  protected renderTags() {
    if (!this.multiple || this.summarised || this.empty) return nothing;
    const settings: ChipSettings = {
      chips: this.chips,
      max: this.tagLimit,
      expanded: this.expandedTags,
      readonly: this.locked,
      tabbable: this.tagNavigation !== 'arrows',
      armed: this.armed,
      rtl: this.direction === 'rtl',
      removeLabel: (label) => this.text('remove', label),
      moreLabel: (count) => this.text('more', count),
      render: (option, label, remove) =>
        this.decorateTag(
          option,
          this.renderTag ? this.renderTag(option, label, remove) : label,
        ),
      overflow: this.renderOverflow,
      overflowLabel: (count) => this.text('moreSelected', count),
      remove: (value, source) => this.removeTag(value, source),
      expand: () => (this.expandedTags = true),
      popover: this.overflowPopover
        ? {
            open: this.overflowOpen,
            toggle: () => (this.overflowOpen = !this.overflowOpen),
            close: () => (this.overflowOpen = false),
          }
        : undefined,
      focusTrigger: () => this.focusTrigger(),
      move:
        this.reorderableValues && !this.locked
          ? (from, to) => this.reorderValues(from, to)
          : undefined,
    };
    return this.renderFeature('multiple', settings);
  }


  protected renderSelectAll() {
    if (!this.multiple || !this.selectAll) return nothing;
    const state = triState(this.working, this.scope(), this.equal);
    return html`<button
      part="select-all"
      type="button"
      role="checkbox"
      aria-checked=${state}
      @mousedown=${(event: Event) => event.preventDefault()}
      @click=${() => this.toggleValues(this.scope(), 'pointer')}
    >
      <span class="check" aria-hidden="true"
        >${state === 'true' ? '✓' : state === 'mixed' ? '–' : '☐'}</span
      >${this.text('selectAll')}
    </button>`;
  }


  protected renderHeaderArea(): unknown {
    return html`<slot name="header"></slot>`;
  }


  protected renderFooterArea(): unknown {
    return html`<slot name="footer"></slot>`;
  }


  protected renderCommitBar(): unknown {
    return nothing;
  }


  protected renderPendingMark(): unknown {
    return nothing;
  }


  protected get listDescription(): string {
    return '';
  }


  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  protected onListScroll(_list: HTMLElement): void {}
}
