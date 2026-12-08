import { html, nothing } from 'lit';
import { renderChips, type Chip } from './select-chips.js';
import { tokens } from './select-create.js';
import {
  isRecord,
  read,
  str,
  type Item,
  type WarSelectAccessor,
} from './select-model.js';
import { triState } from './select-multi.js';
import { highlight } from './select-search.js';
import { windowOf } from './select-virtual.js';

import { CREATE } from './select-types.js';
import { SelectInput } from './select-input.js';

/** Internal layer of `war-select`. */
export abstract class SelectRender extends SelectInput {
  abstract reload(): void;
  abstract cancel(): void;
  abstract done(): void;

  protected renderLabel(item: Item) {
    const ranges =
      this.searching && !this.noHighlight
        ? highlight(item.label, this.appliedQuery, this.settings)
        : [];
    if (this.renderOption)
      return this.renderOption(item.option, {
        label: item.label,
        selected: this.chosen(item.value),
        query: this.appliedQuery,
        ranges,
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
    const badge = extra(this.optionBadge);
    return html`${
        icon
          ? html`<span part="icon" aria-hidden="true">${icon}</span>`
          : nothing
      }<span class="text" dir="auto"
        >${parts}${
          description
            ? html`<span part="description">${description}</span>`
            : nothing
        }</span
      >${
        badge !== undefined && badge !== ''
          ? html`<span part="badge">${badge}</span>`
          : nothing
      }`;
  }

  protected renderItem(item: Item, index: number) {
    const selected = this.chosen(item.value);
    const full =
      this.multiple &&
      !selected &&
      this.maxSelected > 0 &&
      this.working.length >= this.maxSelected;
    const virtual = this.virtualised;
    const check = this.multiple || this.checkIndicator;
    return html`<div
      part="option"
      role="option"
      id="${this.uid}-option-${index}"
      aria-selected=${selected ? 'true' : 'false'}
      aria-disabled=${item.disabled || full ? 'true' : nothing}
      aria-setsize=${virtual ? this.view.length : nothing}
      aria-posinset=${virtual ? index + 1 : nothing}
      style=${virtual ? `block-size: ${this.rowHeight}px` : nothing}
      ?data-selected=${selected}
      ?data-disabled=${item.disabled || full}
      ?data-active=${index === this.active}
      ?data-create=${item.value === CREATE}
      @pointermove=${() => !item.disabled && (this.active = index)}
      @mousedown=${(event: Event) => event.preventDefault()}
      @click=${(event: MouseEvent) => this.choose(index, 'pointer', event)}
    >
      ${
        check && item.value !== CREATE
          ? html`<span class="check" aria-hidden="true"
              >${selected ? '✓' : ''}</span
            >`
          : nothing
      }
      ${this.renderLabel(item)}
    </div>`;
  }

  protected renderList() {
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
    return groups.map((group, g) => {
      const rows = this.view.map((item, index) =>
        item.group === group ? this.renderItem(item, index) : nothing,
      );
      if (!group) return rows;
      const id = `${this.uid}-group-${g}`;
      const count = this.view.filter((item) => item.group === group).length;
      const title = this.renderGroup?.(group, count) ?? group;
      const state = triState(this.working, this.scope(group), this.equal);
      return html`<div role="group" aria-labelledby=${id}>
        ${
          this.multiple && this.groupSelect
            ? html`<button
                part="group-label"
                type="button"
                id=${id}
                tabindex="-1"
                data-state=${state}
                @mousedown=${(event: Event) => event.preventDefault()}
                @click=${() => this.toggleValues(this.scope(group), 'pointer')}
              >
                <span class="check" aria-hidden="true"
                  >${state === 'true' ? '✓' : state === 'mixed' ? '–' : ''}</span
                >${title}
              </button>`
            : // prettier-ignore
              html`<div part="group-label" role="presentation" id=${id}>${title}</div>`
        }
        ${rows}
      </div>`;
    });
  }

  protected get statusText(): string {
    if (this.creating) return this.text('creating');
    if (this.pending || this.loading) return this.text('loading');
    if (this.loadFailed) return this.text('loadError');
    if (this.typedQuery.length < this.minQueryLength)
      return this.text('minQuery', this.minQueryLength);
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

  protected get chips(): Chip[] {
    let values = this.list;
    if (this.tagOrder === 'list') {
      const at = (v: unknown) =>
        this.items.findIndex((item) => this.equal(item.value, v));
      values = [...values].sort((a, b) => at(a) - at(b));
    }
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

  protected renderTags() {
    if (!this.multiple || this.summarised || this.empty) return nothing;
    return renderChips({
      chips: this.chips,
      max: this.maxTags,
      expanded: this.expandedTags,
      readonly: this.locked,
      rtl: getComputedStyle(this).direction === 'rtl',
      removeLabel: (label) => this.text('remove', label),
      moreLabel: (count) => this.text('more', count),
      render: this.renderTag,
      remove: (value, source) => this.removeTag(value, source),
      expand: () => (this.expandedTags = true),
      focusTrigger: () => this.focusTrigger(),
    });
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
    const busy = this.pending || this.loading;
    const status = this.shown ? this.statusText : '';
    const descendant =
      this.shown && this.active >= 0 && this.view[this.active]
        ? `${this.uid}-option-${this.active}`
        : nothing;
    return html`
      ${
        this.label
          ? html`<span part="label" @click=${() => this.focusTrigger()}
              >${this.label}</span
            >`
          : nothing
      }
      <div class="control" @focusout=${this.onFocusOut}>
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
                ? html`<span part="placeholder">${this.placeholder}</span>`
                : this.multiple
                  ? html`<span
                      part="value"
                      class=${this.summarised ? '' : 'announce'}
                      >${this.text('summary', this.list.length)}</span
                    >`
                  : html`<span part="value"
                      >${this.renderSelected(selected, value)}</span
                    >`
            }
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
          data-align=${this.placement.endsWith('end') ? 'end' : 'start'}
          data-width=${this.panelWidth}
          data-mode=${this.presentation}
          style="--war-select-offset: ${this.panelOffset}px"
          ?hidden=${!this.shown}
        >
          <slot name="header"></slot>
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
                    if (!this.composing)
                      this.onType((event.target as HTMLInputElement).value);
                  }}
                />`
              : nothing
          }
          ${this.renderSelectAll()}
          ${
            this.notice
              ? html`<div part="notice">${this.notice}</div>`
              : nothing
          }
          ${
            status
              ? html`<div part="message">
                  ${
                    !busy && !this.loadFailed && this.renderEmpty
                      ? this.renderEmpty(this.typedQuery)
                      : status
                  }
                  ${
                    this.loadFailed && !busy
                      ? html`<button
                          part="retry"
                          type="button"
                          @click=${() => this.reload()}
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
            aria-busy=${busy ? 'true' : nothing}
            aria-multiselectable=${this.multiple ? 'true' : nothing}
            ?hidden=${!this.shown}
            @scroll=${(event: Event) => {
              if (this.virtualised)
                this.scrolled = (event.target as HTMLElement).scrollTop;
            }}
          >
            ${this.renderList()}
          </div>
          <slot name="footer"></slot>
          ${
            this.multiple && this.confirmSelection
              ? html`<div part="footer">
                  <button type="button" @click=${() => this.cancel()}>
                    ${this.text('cancel')}
                  </button>
                  <button type="button" @click=${() => this.done()}>
                    ${this.text('done')}
                  </button>
                </div>`
              : nothing
          }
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
