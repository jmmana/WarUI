import { type Item, type WarSelectAccessor, isRecord, read } from './select-model.js';
import { highlight, segments } from './select-search.js';
import { html, nothing, type TemplateResult } from 'lit';
import { CREATE } from './select-types.js';
import { SelectInput } from './select-input.js';


/** Option labels, rows and row actions of the select list. */
export abstract class SelectRenderRows extends SelectInput {
  abstract reload(): void;

  abstract cancel(): void;

  abstract done(): void;


  /** Escape also closes from the header and footer controls. @exception default-path */
  protected readonly onPanelKeydown = (event: KeyboardEvent): void => {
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
    const parts: unknown[] = getLabelParts(ranges, item);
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


  protected memo = new Map<
    unknown,
    { sig: string; option: unknown; tpl: unknown }
  >();

  protected renders = new Map<unknown, number>();


  protected renderRow(item: Item, index: number) {
    const selected = this.chosen(item.value);
    const full =
      this.isOptionFull(selected);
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
        this.getReasonTooltip(item)
      }
      aria-description=${
        this.getReasonDescription(item)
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
        renderCheckMark(check, item, selected)
      }
      ${this.renderLabel(item)} ${this.renderRowActions(item)}
    </div>`;
  }


  /** Tells whether an unselected option cannot be chosen because the cap is reached. */
  private isOptionFull(selected: boolean) {
    return this.multiple &&
      !selected &&
      this.cap > 0 &&
      this.working.length >= this.cap;
  }

  /** Returns the disabled reason shown as the option tooltip. */
  private getReasonTooltip(item: Item): string | typeof nothing {
    return item.reason &&
      (this.disabledReasonDisplay === 'tooltip' ||
        this.disabledReasonDisplay === 'both')
      ? item.reason
      : nothing;
  }

  /** Returns the disabled reason exposed as the option description. */
  private getReasonDescription(item: Item): string | typeof nothing {
    return item.reason && this.disabledReasonDisplay !== 'none'
      ? item.reason
      : nothing;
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


  protected abstract renderGroupSection(
    group: string,
    id: string,
    rows: unknown,
  ): unknown;
}

/** Renders the check mark of a selectable option. */
function renderCheckMark(check: boolean, item: Item, selected: boolean): TemplateResult | typeof nothing {
  return check && item.value !== CREATE && !item.action
    ? html`<span class="check" aria-hidden="true"
              >${selected ? '✓' : ''}</span
            >`
    : nothing;
}

/** Splits the label into plain text and highlighted marks. */
function getLabelParts(ranges: [number, number][], item: Item) {
  const parts: unknown[] = [];
  let from = 0;
  for (const [start, end] of ranges) {
    parts.push(
      item.label.slice(from, start),
      html`<mark>${item.label.slice(start, end)}</mark>`
    );
    from = end;
  }
  parts.push(item.label.slice(from));
  return parts;
}
