import { html, nothing } from 'lit';
import { type Chip, type ChipSettings } from './select-chips.js';
import { tokens } from './select-create.js';
import {
  isRecord,
  read,
  str,
  type Item,
  type WarSelectAccessor,
} from './select-model.js';
import { triState } from './select-multi.js';
import { highlight, segments } from './select-search.js';
import { variableWindow, windowOf } from './select-virtual.js';

import { CREATE } from './select-types.js';
import { SelectInput } from './select-input.js';

/** Internal layer of `war-select`. */
export abstract class SelectRender extends SelectInput {
  abstract reload(): void;
  abstract cancel(): void;
  abstract done(): void;

  /** Escape also closes from the header and footer controls. */
  private readonly onPanelKeydown = (event: KeyboardEvent): void => {
    if (event.key !== 'Escape' || !this.shown) return;
    if (event.isComposing || this.composing) return;
    event.preventDefault();
    event.stopPropagation();
    this.hide('escape');
    this.focusTrigger();
  };

  protected renderLabel(item: Item) {
    const ranges =
      this.searching && !this.noHighlight
        ? highlight(item.label, this.appliedQuery, this.settings)
        : [];
    if (this.renderOption)
      return this.renderOption(item.option, {
        option: item.option,
        label: item.label,
        selected: this.chosen(item.value),
        query: this.appliedQuery,
        ranges,
        segments: segments(item.label, ranges),
        active: this.view[this.active] === item,
        disabled: item.disabled,
        index: this.view.indexOf(item),
        group: item.group,
        multiple: this.multiple,
      });
    const parts: unknown[] = [];
    let from = 0;
    for (const [start, end] of ranges) {
      parts.push(
        item.label.slice(from, start),
        html`<mark>${item.label.slice(start, end)}</mark>`,
      );
      from = end;
    }
    parts.push(item.label.slice(from));
    const extra = (accessor: WarSelectAccessor) =>
      isRecord(item.option) ? read(item.option, accessor, 0) : undefined;
    const icon = extra(this.optionIcon);
    const description = extra(this.optionDescription);
    const made = this.createdBadge && this.created.includes(item.option);
    const badge = made ? this.createdBadge : extra(this.optionBadge);
    return html`${
        icon
          ? html`<span part="icon" aria-hidden="true">${icon}</span>`
          : nothing
      }<span class="text" dir="auto"
        >${parts}${
          item.reason &&
          (this.disabledReasonDisplay === 'inline' ||
            this.disabledReasonDisplay === 'both')
            ? html`<span part="reason">${item.reason}</span>`
            : nothing
        }${
          description
            ? html`<span part="description">${description}</span>`
            : nothing
        }</span
      >${
        badge !== undefined && badge !== ''
          ? html`<span part="badge" ?data-created=${made}>${badge}</span>`
          : nothing
      }`;
  }

  private memo = new Map<
    unknown,
    { sig: string; option: unknown; tpl: unknown }
  >();
  private renders = new Map<unknown, number>();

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

  protected renderRow(item: Item, index: number) {
    const selected = this.chosen(item.value);
    const full =
      this.multiple &&
      !selected &&
      this.cap > 0 &&
      this.working.length >= this.cap;
    const virtual = this.virtualised;
    const check = this.multiple || this.checkIndicator;
    return html`<div
      part="option"
      role="option"
      id="${this.uid}-option-${index}"
      aria-label=${
        this.textFor(item) === item.label ? nothing : this.textFor(item)
      }
      aria-selected=${selected ? 'true' : 'false'}
      aria-disabled=${item.disabled || full ? 'true' : nothing}
      aria-setsize=${virtual ? this.view.length : nothing}
      aria-posinset=${virtual ? index + 1 : nothing}
      style=${virtual && !this.measureItems ? `block-size: ${this.rowHeight}px` : nothing}
      title=${
        item.reason &&
        (this.disabledReasonDisplay === 'tooltip' ||
          this.disabledReasonDisplay === 'both')
          ? item.reason
          : nothing
      }
      aria-description=${
        item.reason && this.disabledReasonDisplay !== 'none'
          ? item.reason
          : nothing
      }
      ?data-selected=${selected}
      ?data-disabled=${item.disabled || full}
      ?data-active=${index === this.active}
      ?data-create=${item.value === CREATE}
      data-action=${item.action ?? nothing}
      @pointermove=${() => !item.disabled && (this.active = index)}
      @mousedown=${(event: Event) => event.preventDefault()}
      @pointerdown=${() => (this.pressed = index)}
      @pointerup=${(event: MouseEvent) => {
        const down = this.pressed;
        this.pressed = -1;
        if (this.selectOn === 'pointerup' && down === index)
          this.choose(index, 'pointer', event);
      }}
      @click=${(event: MouseEvent) => {
        if (this.selectOn === 'pointerup' && event.detail > 0) return;
        this.choose(index, 'pointer', event);
      }}
    >
      ${
        check && item.value !== CREATE && !item.action
          ? html`<span class="check" aria-hidden="true"
              >${selected ? '✓' : ''}</span
            >`
          : nothing
      }
      ${this.renderLabel(item)} ${this.renderRowActions(item)}
    </div>`;
  }

  protected rowButton(
    part: string,
    label: string,
    text: string,
    run: () => void,
  ) {
    // Options cannot hold focusable controls; the keyboard has shortcuts.
    return html`<span
      part=${part}
      title=${label}
      aria-hidden="true"
      @mousedown=${(event: Event) => event.preventDefault()}
      @click=${(event: Event) => {
        event.stopPropagation();
        run();
      }}
      >${text}</span
    >`;
  }

  protected renderRowActions(item: Item): unknown {
    if (item.value === CREATE || item.action) return nothing;
    const pinned = this.pinnedValues.some((v) => this.equal(v, item.value));
    return [
      this.allowPinning
        ? this.rowButton(
            'pin',
            this.text(pinned ? 'unpin' : 'pin', item.label),
            pinned ? '★' : '☆',
            () => this.togglePin(item.value),
          )
        : nothing,
      this.recentClearable && item.section === 'recent'
        ? this.rowButton(
            'recent-remove',
            this.text('removeRecent', item.label),
            '×',
            () => this.removeRecent(item.value),
          )
        : nothing,
    ];
  }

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

  protected renderInspector() {
    if (!this.devInspector) return nothing;
    const item = this.view[this.active];
    const state = item && this.states.get(item.value);
    return html`<pre part="inspector">
${item ? `${item.label}: ${JSON.stringify(state)}` : ''}</pre>`;
  }

  /** Groups that lost every option still say so, if asked to. */
  private renderEmptyGroups() {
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

  protected abstract renderGroupSection(
    group: string,
    id: string,
    rows: unknown,
  ): unknown;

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

  protected renderList() {
    if (this.lazyTemplates && !this.everOpened && !this.shown) return [];
    if (this.virtualised && this.measureItems) {
      const guess = this.estimatedItemHeight || this.rowHeight;
      const heights = this.view.map(
        (item) => this.measured.get(item.key) ?? guess,
      );
      const { start, end, before, after } = variableWindow(
        heights,
        this.scrolled,
        this.listHeight,
        this.overscan,
      );
      const gap = (size: number) =>
        html`<div role="presentation" style="block-size: ${size}px"></div>`;
      return [
        gap(before),
        ...this.view
          .slice(start, end)
          .map((item, i) => this.renderItem(item, start + i)),
        gap(after),
      ];
    }
    if (this.virtualised) {
      const { start, end } = windowOf(
        this.view.length,
        this.scrolled,
        this.listHeight,
        this.rowHeight,
        this.overscan,
      );
      const space = (rows: number) =>
        html`<div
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

  private get orphanBadge() {
    return this.orphaned
      ? html` <span part="orphan">(${this.text('unavailable')})</span>`
      : '';
  }

  /** A template is hidden from readers, who get the option's text instead. */
  private renderSingle(selected: Item | undefined, value: unknown) {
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

  override render() {
    const selected = this.selected;
    const value = this.getValue();
    const empty = this.empty;
    const message =
      this.error ||
      (this.reveal || this.validateOn === 'always' ? this.problem : '');
    const invalid =
      this.invalid ||
      Boolean(message) ||
      (this.hostInvalid !== null && this.hostInvalid !== 'false');
    const description = [this.textOf(this.describedBy), this.hint]
      .filter(Boolean)
      .join(' ');
    const name = this.accessibleName;
    const busy = this.pending || this.loading || this.vetoPending;
    const status = this.shown ? this.statusText : '';
    const descendant =
      this.shown && this.active >= 0 && this.view[this.active]
        ? `${this.uid}-option-${this.active}`
        : nothing;
    return html`
      ${
        this.label
          ? html`<span
              part="label"
              ?data-float=${this.shown || !empty}
              @click=${() => this.focusTrigger()}
              >${this.label}</span
            >`
          : nothing
      }
      <div
        class="control"
        @focusin=${this.onFocusIn}
        @focusout=${this.onFocusOut}
      >
        <div class="box">
          ${this.renderTags()}
          <button
            part="trigger"
            type="button"
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded=${this.shown ? 'true' : 'false'}
            aria-controls="${this.uid}-listbox"
            aria-activedescendant=${this.searching ? nothing : descendant}
            ?data-open=${this.shown}
            aria-label=${name || nothing}
            aria-describedby=${description ? `${this.uid}-hint` : nothing}
            aria-invalid=${invalid ? 'true' : nothing}
            aria-errormessage=${message ? `${this.uid}-error` : nothing}
            aria-required=${this.required ? 'true' : nothing}
            aria-readonly=${this.readonly ? 'true' : nothing}
            aria-busy=${busy ? 'true' : nothing}
            ?disabled=${this.disabled || this.formDisabled}
            ?data-empty=${empty}
            ?data-unresolved=${!empty && !selected}
            @click=${() => (this.shown ? this.hide('trigger') : this.show())}
            @keydown=${this.onKeydown}
          >
            <slot name="prefix"></slot>
            ${
              empty
                ? this.renderEmptyValue()
                : this.multiple
                  ? html`<span
                      part="value"
                      class=${this.summarised ? '' : 'announce'}
                      >${this.text('summary', this.list.length)}</span
                    >`
                  : this.renderSingle(selected, value)
            }
            ${this.renderPendingMark()}
            <span aria-hidden="true">${busy ? '…' : '▾'}</span>
          </button>
          ${
            this.clearable && !empty && !this.locked
              ? html`<button
                  part="clear"
                  type="button"
                  aria-label=${this.text('clear')}
                  @click=${() => this.userClear('pointer')}
                >
                  ×
                </button>`
              : nothing
          }
          <slot name="suffix"></slot>
        </div>
        <div
          part="panel"
          @keydown=${this.onPanelKeydown}
          data-align=${this.placement.endsWith('end') ? 'end' : 'start'}
          data-width=${this.panelWidth}
          data-mode=${this.presentation}
          style="--war-select-offset: ${this.panelOffset}px"
          ?hidden=${!this.shown}
        >
          ${this.renderHeaderArea()}
          ${
            this.searching
              ? html`<input
                  part="search"
                  type="text"
                  role="combobox"
                  autocomplete="off"
                  autocapitalize="off"
                  spellcheck="false"
                  inputmode="search"
                  enterkeyhint=${this.creatable ? 'enter' : 'done'}
                  dir="auto"
                  aria-autocomplete="list"
                  aria-expanded="true"
                  aria-controls="${this.uid}-listbox"
                  aria-activedescendant=${descendant}
                  aria-label=${this.text('search')}
                  .value=${this.typedQuery}
                  @keydown=${this.onKeydown}
                  @compositionstart=${() => (this.composing = true)}
                  @compositionend=${(event: Event) => {
                    this.composing = false;
                    this.onType((event.target as HTMLInputElement).value);
                  }}
                  @paste=${(event: ClipboardEvent) => {
                    const text = event.clipboardData?.getData('text') ?? '';
                    if (
                      !this.creatable ||
                      tokens(text, this.tokenSeparators).length < 2
                    )
                      return;
                    event.preventDefault();
                    this.onType(this.typedQuery + text, true);
                  }}
                  @input=${(event: Event) => {
                    if (!this.composing || this.filterDuringComposition)
                      this.onType((event.target as HTMLInputElement).value);
                  }}
                />`
              : nothing
          }
          ${this.renderTools()} ${this.renderSelectAll()}
          ${
            this.notice
              ? html`<div part="notice">${this.notice}</div>`
              : nothing
          }
          ${
            status
              ? html`<div part="message">
                  ${this.renderMessage(status, busy)}
                  ${
                    this.loadFailed && !busy && this.showRetry
                      ? html`<button
                          part="retry"
                          type="button"
                          @click=${() => this.retryLoad()}
                        >
                          ${this.text('retry')}
                        </button>`
                      : nothing
                  }
                </div>`
              : nothing
          }
          <div
            part="listbox"
            role="listbox"
            tabindex="-1"
            id="${this.uid}-listbox"
            aria-label=${name || nothing}
            aria-description=${this.listDescription || nothing}
            aria-busy=${busy ? 'true' : nothing}
            aria-multiselectable=${this.multiple ? 'true' : nothing}
            ?hidden=${!this.shown}
            @scroll=${(event: Event) => {
              this.onListScroll(event.target as HTMLElement);
              if (this.virtualised)
                this.scrolled = (event.target as HTMLElement).scrollTop;
            }}
          >
            ${this.renderList()} ${this.renderListEnd()}
          </div>
          ${this.renderUnavailable()} ${this.renderInspector()}
          ${this.renderFooterArea()} ${this.renderCommitBar()}
        </div>
      </div>
      <div part="hint" id="${this.uid}-hint" ?hidden=${!this.hint}>
        ${description}
      </div>
      <div part="error" id="${this.uid}-error" ?hidden=${!message}>
        ${message}
      </div>
      <div class="announce" role="status">${this.announcement}</div>
    `;
  }
}
