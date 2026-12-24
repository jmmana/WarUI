import type { PropertyDeclarations } from 'lit';
import type { MultiSelectSchemaAdapter } from './ms-schema.js';
import type { MultiSelectIssue } from './ms-validation.js';
import { getMultiSelectHost } from './multi-select-host.js';
import { syncForm } from './multi-select-form.js';
import { handleStateChange } from './multi-select-open-state.js';
import { MultiSelectPropsRuntimeState } from './multi-select-props-runtime-state.js';

/** What `validate()` answers. */
export interface MultiSelectValidationResult {
  valid: boolean;
  /** True while async validators are still running. */
  pending: boolean;
  errors: MultiSelectIssue[];
}

/** Form names and states of WarMultiSelect (A15). */
export class MultiSelectPropsForms extends MultiSelectPropsRuntimeState {
  static override properties: PropertyDeclarations = {
    submitFormat: { attribute: 'submit-format' },
    submitDelimiter: { attribute: 'submit-delimiter' },
    creatable: { type: Boolean },
    createPattern: { attribute: 'create-pattern' },
    createMaxLength: { type: Number, attribute: 'create-max-length' },
    labelField: { attribute: 'label-field' },
    schemaAdapter: { attribute: false },
    dirtyCompare: { attribute: 'dirty-compare' },
    resetValue: { attribute: false },
    showAllErrors: { type: Boolean, attribute: 'show-all-errors' },
    showCounter: { type: Boolean, attribute: 'show-counter' },
    invalid: { type: Boolean },
  };

  /** Returns every schema issue of the selection, at once or as a promise (A15-F25). */
  declare schemaAdapter: MultiSelectSchemaAdapter | undefined;

  /** `order` makes a reordered selection dirty; the default compares as sets. */
  declare dirtyCompare: 'set' | 'order' | undefined;

  /** What a reset returns to, instead of the initial value. */
  declare resetValue: readonly unknown[] | undefined;

  /** Shows every failed rule instead of the first one. */
  declare showAllErrors: boolean | undefined;

  /** Shows the selection count below the field. */
  declare showCounter: boolean | undefined;

  /** Shows the field as invalid from outside; the message goes in the `error` slot. */
  declare invalid: boolean | undefined;

  private format: 'repeat' | 'delimited' | 'json' | undefined;

  /** `repeat`, `delimited` or `json`: the encoding the form receives. */
  get submitFormat(): 'repeat' | 'delimited' | 'json' | undefined {
    return this.format ?? (this.serializeMode === 'multiple' ? 'repeat' : this.serializeMode);
  }

  set submitFormat(value: 'repeat' | 'delimited' | 'json' | undefined) {
    this.format = value;
    this.serializeMode = value === undefined || value === 'repeat' ? 'multiple' : value;
  }

  /** The same separator as `delimiter`. */
  get submitDelimiter(): string {
    return this.delimiter;
  }

  set submitDelimiter(value: string) {
    this.delimiter = value;
  }

  /** The same switch as `allowCreate`. */
  get creatable(): boolean {
    return this.allowCreate;
  }

  set creatable(value: boolean) {
    this.allowCreate = value;
  }

  /** The same rule as `entryPattern`. */
  get createPattern(): string | undefined {
    return this.entryPattern;
  }

  set createPattern(value: string | undefined) {
    this.entryPattern = value;
  }

  /** The same limit as `entryMaxLength`. */
  get createMaxLength(): number | undefined {
    return this.entryMaxLength;
  }

  set createMaxLength(value: number | undefined) {
    this.entryMaxLength = value;
  }

  /** The same key as `textField`. */
  get labelField(): string | undefined {
    return this.textField;
  }

  set labelField(value: string | undefined) {
    this.textField = value;
  }

  /** True while async validators are running. */
  get pending(): boolean {
    return getMultiSelectHost(this).asyncRunner.pending;
  }

  /** Runs the rules now and reports the outcome, without showing errors. */
  validate(): MultiSelectValidationResult {
    const host = getMultiSelectHost(this);
    syncForm(host);
    const errors = host.errors;
    return { valid: errors.length === 0 && !this.pending, pending: this.pending, errors };
  }

  /** Same as a native form reset of this field. */
  reset(): void {
    getMultiSelectHost(this).formResetCallback();
  }

  /** Replaces the baseline of `dirty` and of reset, keeping the selection. */
  setInitialValue(values: readonly unknown[]): void {
    const host = getMultiSelectHost(this);
    this.resetValue = undefined;
    host.initialised = true;
    host.initial = [...values];
    handleStateChange(host);
  }
}
