import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { ACTIONS, ALL, CREATE } from './combo-box-actions.js';
import { getFieldValue, formatText } from './combo-box-values.js';
import { ComboBoxGroupMethods } from './combo-box-base-group-methods.js';

/** The field parts: input attributes, prefix, suffix, label and option content. */
export abstract class ComboBoxFieldMethods extends ComboBoxGroupMethods {
  protected abstract renderChips(): unknown;

  protected override get showClear(): boolean {
    if (!this.multiple) return super.showClear;
    return (
      this.clearable &&
      !this.disabled &&
      !this.readonly &&
      this.selectedValues.some((v) => !this.multi?.isLocked(v))
    );
  }

  protected override get listMultiselectable(): boolean {
    return this.multiple;
  }

  protected override get inputReadOnly(): boolean {
    return this.readonly || this.selectOnly;
  }

  protected override get inputInvalid(): boolean {
    return (
      (this.showErrors ||
        this.validateOn === 'change' ||
        !!this.errorMessage) &&
      this.validationMessage !== ''
    );
  }

  protected override get inputDescription(): string {
    return [this.helperText, this.inputInvalid ? this.validationMessage : '']
      .filter(Boolean)
      .join(' ');
  }

  protected override get ariaAutocomplete(): string {
    if (this.selectOnly || this.filterMode === 'none') return 'none';
    return this.inlineComplete ? 'both' : 'list';
  }

  protected override renderPrefix(): unknown {
    return html`${
        this.showLabel && this.label
          ? html`<span part="label" @click=${() => this.focus()}
              >${this.label}${
                this.required
                  ? html`<span part="required" aria-hidden="true"> *</span>`
                  : nothing
              }</span
            >`
          : nothing
      }<slot name="prefix"></slot>${
        this.valueTemplate && !this.multiple && this.selectedOption
          ? html`<span part="value"
              >${this.valueTemplate(this.selectedOption)}</span
            >`
          : nothing
      }${this.multiple ? this.renderChips() : nothing}`;
  }

  protected override renderSuffix(): unknown {
    return html`${
        this.loading || this.pending
          ? html`<span part="busy" role="status"
              ><slot name="loading"
                >${this.pending ? this.t('checking') : this.t('loading')}</slot
              ></span
            >`
          : nothing
      }<slot name="suffix"></slot
      ><button
        part="toggle"
        type="button"
        tabindex="-1"
        aria-label=${this.toggleLabel || this.t('toggle')}
        aria-expanded=${String(this.open)}
        ?disabled=${this.disabled || this.readonly}
        @mousedown=${(e: Event) => e.preventDefault()}
        @click=${() => {
          this.setOpen(!this.open);
          this.input?.focus();
        }}
      >
        <slot name="toggle-icon">${this.toggleIcon}</slot>
      </button>`;
  }

  protected override renderAfter(): unknown {
    return html`${
      this.sheetMode && this.sheetBackdrop && this.open
        ? html`<div
            part="sheet-backdrop"
            role="presentation"
            @click=${() => this.setOpen(false)}
          ></div>`
        : nothing
    }${
      this.statusMessage
        ? html`<span part="status-message">${this.statusMessage}</span>`
        : nothing
    }${
      this.helperText
        ? html`<span part="helper">${this.helperText}</span>`
        : nothing
    }${
      this.inputInvalid
        ? html`<span part="error" role="alert">${this.validationMessage}</span>`
        : nothing
    }`;
  }

  protected override renderLabel(option: OptionItem<unknown>): unknown {
    return html`<bdi>${super.renderLabel(option)}</bdi>`;
  }

  protected override renderOptionContent(option: OptionItem<unknown>): unknown {
    const content = this.renderContent(option);
    const signature = `${option.label}|${this.isSelected(option)}|${this.tracker.active?.id === option.id}`;
    if (this.rowSignature.get(option.id) !== signature) {
      this.rowSignature.set(option.id, signature);
      this.rowRenders.set(option.id, (this.rowRenders.get(option.id) ?? 0) + 1);
      this.commitChanged += 1;
    }
    if (!this.renderCounter) return content;
    return html`${content}<span part="render-count" aria-hidden="true"
        >${this.rowRenders.get(option.id)}</span
      >`;
  }

  protected renderContent(option: OptionItem<unknown>): unknown {
    const box =
      this.multiple && this.checkboxes && option.id !== CREATE
        ? html`<span part="checkbox" aria-hidden="true"
            >${
              (
                option.id === ALL
                  ? option.label === this.t('deselectAll')
                  : this.isSelected(option)
              )
                ? this.checkIcons.split(' ')[0]
                : this.checkIcons.split(' ')[1]
            }</span
          >`
        : nothing;
    const item = option.item;
    if (ACTIONS.includes(option.id))
      return html`${box}${super.renderOptionContent(option)}`;
    if (this.itemTemplate)
      return html`${box}${this.itemTemplate(item, {
        label: option.label,
        selected: this.isSelected(option),
        active: this.tracker.active?.id === option.id,
        query: this.typed ? this.inputValue : '',
      })}`;
    if (this.columns)
      return html`<span part="row"
        >${box}${this.columns.map(
          (c) =>
            html`<span
              style=${styleMap({ flex: c.width ? `0 0 ${c.width}` : '1' })}
              >${formatText(getFieldValue(item, c.field) ?? '')}</span
            >`,
        )}</span
      >`;
    const icon = getFieldValue(item, this.iconField);
    const avatar = getFieldValue(item, this.avatarField);
    const badge = getFieldValue(item, this.badgeField);
    return html`${box}${
      icon
        ? html`<span part="icon" aria-hidden="true">${formatText(icon)}</span>`
        : nothing
    }${
      avatar
        ? html`<span part="avatar" aria-hidden="true">${formatText(avatar)}</span>`
        : nothing
    }${super.renderOptionContent(option)}${
      badge ? html`<span part="badge">${formatText(badge)}</span>` : nothing
    }`;
  }
}
