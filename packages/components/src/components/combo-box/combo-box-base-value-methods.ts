import { type PropertyValues } from 'lit';
import { MultiValueModel, type MultiChange, type MultiChangeReason } from '@warlockcode/warui-core/listbox/multi-value-model';
import { type OptionModelConfig } from '@warlockcode/warui-core/listbox/options';
import { type ValueChangeDetail, type ValueModelProps } from '@warlockcode/warui-core/listbox/value-model';
import { ComboBoxFormMethods } from './combo-box-base-form-methods.js';
import { applyEarlyEnter } from './combo-box-early-enter.js';
import { hasAutoCompleteFeature } from '../autocomplete/autocomplete-features.js';
import type { WarComboBox } from './war-combo-box.js';

/** Committed values, the multiple-value model and form reset. */
export abstract class ComboBoxValueMethods extends ComboBoxFormMethods {
  protected abstract resetText(): void;
  protected abstract resolved: Map<unknown, unknown>;

  protected multi: MultiValueModel<unknown> | undefined;

  protected syncingValues = false;

  protected silent = false;

  /** The tags module adds to the combo box's own values, where a 0 limit means none. */
  protected override get multiModel(): MultiValueModel<unknown> {
    return this.multi ?? super.multiModel;
  }

  protected override handleMultiKeydown(event: KeyboardEvent): boolean {
    return hasAutoCompleteFeature('tags')
      ? super.handleMultiKeydown(event)
      : applyEarlyEnter(this as unknown as WarComboBox, event);
  }

  override clear(): void {
    if (!this.multiple) {
      super.clear();
      return;
    }
    this.multi?.clear();
    this.resetText();
  }

  /** Adds a value to a multiple selection. */
  addValue(value: unknown): boolean {
    return this.multi?.select(value, 'api') ?? false;
  }

  /** Removes a value from a multiple selection. */
  removeValue(value: unknown): boolean {
    return this.multi?.deselect(value, 'api') ?? false;
  }

  override formResetCallback(): void {
    super.formResetCallback();
    this.touchedFlag = false;
    this.showErrors = false;
    if (this.multiple) {
      this.multi?.reset();
      this.resetText();
      return;
    }
    this.value = this.defaultValue;
    const option = this.optionModel.options.find(
      (o) => String(o.value) === this.defaultValue,
    );
    this.model.setValue(
      option ? this.optionModel.committedOf(option) : this.defaultValue || null,
      { emitEvent: false },
    );
  }

  override formStateRestoreCallback(
    state: string | File | FormData | null,
  ): void {
    if (this.multiple && typeof state === 'string')
      this.multi?.setValue(JSON.parse(state) as unknown[]);
    else super.formStateRestoreCallback(state);
  }

  protected override optionConfig(): OptionModelConfig<unknown> {
    return {
      ...super.optionConfig(),
      ...(this.textAccessor ? { textAccessor: this.textAccessor } : {}),
      ...(this.valueAccessor ? { valueAccessor: this.valueAccessor } : {}),
      ...(this.disabledAccessor
        ? { disabledAccessor: this.disabledAccessor }
        : {}),
      ...(this.descriptionAccessor
        ? { descriptionAccessor: this.descriptionAccessor }
        : {}),
      ...(this.compareWith ? { compareWith: this.compareWith } : {}),
    };
  }

  // Also called by the base constructor, before the fields here exist.
  protected override modelProps(): ValueModelProps<unknown> {
    return {
      ...super.modelProps(),
      blurBehavior: this.blurBehavior ?? 'revert',
      escapeBehavior: this.escapeBehavior ?? 'revert',
      ...(this.compareWith ? { compareWith: this.compareWith } : {}),
      ...(this.inputText === undefined ? {} : { inputValue: this.inputText }),
      ...(this.creatable ? { allowCustomValue: !this.multiple } : {}),
      ...(this.createValue ? { createCustomValue: this.createValue } : {}),
    };
  }

  protected override handleValueChange(
    value: unknown,
    detail: ValueChangeDetail<unknown>,
  ): void {
    super.handleValueChange(value, detail);
    this.say(
      value == null
        ? this.t('cleared')
        : this.t('selected', { label: this.labelOf(value) }),
    );
  }

  protected readMarkup(): void {
    const nodes = [...this.querySelectorAll('option')];
    if (!nodes.length) return;
    this.textField = 'label';
    this.valueField = 'value';
    this.disabledField = 'disabled';
    this.options = nodes.map((o) => ({
      label: o.textContent.trim(),
      value: o.value,
      disabled: o.disabled,
    }));
    const chosen = nodes.find((o) => o.hasAttribute('selected'));
    if (chosen && !this.value) this.value = chosen.value;
  }

  /** Label of a selected value; unknown values show themselves. */
  labelOf(value: unknown): string {
    return (
      this.optionModel?.find(value)?.label ??
      String(this.resolved?.get(value) ?? value)
    );
  }

  protected syncMulti(changed: PropertyValues<this>): void {
    if (!this.multiple) return;
    this.multi ??= new MultiValueModel<unknown>({
      defaultValue: this.values ?? this.defaultValues ?? [],
      onChange: (change) => this.multiChanged(change),
      onLimitReached: (detail) => {
        this.say(this.t('max', { count: detail.limit }));
        this.emit('limit', { kind: detail.kind, limit: detail.limit });
      },
      onWarn: (message) => console.warn(message),
    });
    this.multi.update({
      ...(this.maxSelected > 0 ? { maxSelected: this.maxSelected } : {}),
      ...(this.lockedValues ? { locked: this.lockedValues } : {}),
      ...(this.compareWith ? { compareWith: this.compareWith } : {}),
      reorderable: this.reorderable,
      serializeMode: this.serializeMode,
    });
    if (changed.has('values') && this.values && !this.syncingValues) {
      this.silent = true;
      this.multi.setValue(this.values);
      this.silent = false;
    }
  }

  protected multiChanged(change: MultiChange<unknown>): void {
    const reason: MultiChangeReason = change.reason;
    this.syncingValues = true;
    this.values = [...change.value];
    this.syncingValues = false;
    if (this.silent) return;
    if (reason !== 'api')
      this.say(
        change.added.length
          ? this.t('selected', {
              label: change.added.map((v) => this.labelOf(v)).join(', '),
            })
          : change.removed.length
            ? this.t('removed', {
                label: change.removed.map((v) => this.labelOf(v)).join(', '),
              })
            : this.t('reordered'),
      );
    for (const value of change.added)
      if (reason === 'create') this.emit('created', { value });
    for (const value of change.removed) this.emit('removed', { value });
    this.emit('change', {
      value: [...change.value],
      added: [...change.added],
      removed: [...change.removed],
      reason,
    });
    this.syncForm();
    this.requestUpdate();
  }
}
