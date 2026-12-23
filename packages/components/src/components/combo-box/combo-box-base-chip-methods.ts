import { html, nothing } from 'lit';
import { hasAutoCompleteFeature } from '../autocomplete/autocomplete-features.js';
import { ComboBoxFieldMethods } from './combo-box-base-field-methods.js';

/** Selected-value chips and the component content. */
export abstract class ComboBoxChipMethods extends ComboBoxFieldMethods {
  protected override groupingReady(): boolean {
    return hasAutoCompleteFeature('groups');
  }

  protected dragged = -1;

  protected renderChip(value: unknown, index: number): unknown {
    const label = this.labelOf(value);
    const locked =
      this.disabled || this.readonly || !!this.multi?.isLocked(value);
    return html`<span
      part="chip"
      role="listitem"
      tabindex="-1"
      title=${label}
      data-index=${index}
      data-color=${this.chipColor?.(value) ?? nothing}
      ?data-locked=${locked}
      ?data-unresolved=${!this.optionModel.find(value)}
      draggable=${this.reorderable && !locked ? 'true' : 'false'}
      @keydown=${(e: KeyboardEvent) => this.chipKey(e, index)}
      @dragstart=${(e: DragEvent) => {
        this.dragged = index;
        e.dataTransfer?.setData('text/plain', label);
      }}
      @dragover=${(e: Event) => this.reorderable && e.preventDefault()}
      @drop=${(e: Event) => {
        e.preventDefault();
        if (this.reorderable && this.dragged >= 0)
          this.multi?.reorder(this.dragged, index);
        this.dragged = -1;
      }}
    >
      <span part="chip-label"
        >${this.chipTemplate?.(value, label) ?? label}</span
      >
      ${
        locked
          ? html`<span aria-label="locked">🔒</span>`
          : html`<button
              part="chip-remove"
              type="button"
              tabindex="-1"
              aria-label=${this.t('remove', { label })}
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => {
                this.multi?.deselect(value);
                this.input?.focus();
              }}
            >
              ×
            </button>`
      }
    </span>`;
  }

  protected renderChips(): unknown {
    const values = this.selectedValues;
    if (!values.length) return nothing;
    const summary =
      this.chipLayout === 'summary' || (this.collapseOnBlur && !this.focused);
    if (summary)
      return html`<span part="summary"
        >${
          this.summaryText
            ? this.summaryText.replace('{count}', String(values.length))
            : this.t('summary', { count: values.length })
        }</span
      >`;
    const max =
      this.maxChips > 0
        ? this.maxChips
        : this.chipLayout === 'single-line'
          ? 2
          : values.length;
    const hidden = values.length - max;
    return html`<span
        part="chips"
        role="list"
        aria-label=${this.t('selectedList')}
        >${values.slice(0, max).map((v, i) => this.renderChip(v, i))}</span
      >${
        hidden > 0
          ? html`<button
              part="more"
              type="button"
              aria-expanded=${String(this.expanded)}
              @click=${() => (this.expanded = !this.expanded)}
            >
              ${this.t('more', { count: hidden })}
            </button>`
          : nothing
      }${
        hidden > 0 && this.expanded
          ? html`<span part="overflow" role="list"
              >${values.slice(max).map((v, i) => this.renderChip(v, max + i))}</span
            >`
          : nothing
      }`;
  }

  protected chips(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>('[part~=chip]')];
  }

  protected chipKey(event: KeyboardEvent, index: number): void {
    const forward = this.direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const back = this.direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
    const step = event.key === forward ? 1 : event.key === back ? -1 : 0;
    let next: number | undefined;
    if (step && event.altKey && this.reorderable) {
      if (this.multi?.reorder(index, index + step)) next = index + step;
    } else if (step) next = index + step;
    else if (event.key === 'Delete' || event.key === 'Backspace') {
      const value = this.selectedValues[index];
      if (this.multi?.deselect(value, 'backspace'))
        next = Math.max(0, index - (event.key === 'Backspace' ? 1 : 0));
    } else if (event.key === 'Escape') next = Infinity;
    else return;
    event.preventDefault();
    if (next === undefined) return;
    void this.updateComplete.then(() => {
      const chip = this.chips()[Math.max(0, next)];
      if (chip) chip.focus();
      else this.input?.focus();
    });
  }
}
