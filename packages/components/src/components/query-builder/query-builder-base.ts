import type {
  ComplexAttributeConverter,
  PropertyDeclarations,
  PropertyValues,
} from 'lit';
import type { QueryGroup } from '@warlockcode/warui-core/query-builder/api';
import { WarElement } from '../../base/war-element.js';
import { handleInternalsReport } from '../../functions/form/handle-internals-report.js';
import { isInternalsValid } from '../../functions/form/is-internals-valid.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

const EMPTY: QueryGroup = Object.freeze({ join: 'and', items: [] });

/** Reads a query from the `value` attribute; anything else is no value. */
const queryConverter: ComplexAttributeConverter<QueryGroup | undefined> = {
  fromAttribute(text) {
    try {
      const value = JSON.parse(text ?? '') as QueryGroup;
      return Array.isArray(value?.items) ? value : undefined;
    } catch {
      return undefined;
    }
  },
};

/** The value and form side of the query builder: a JSON value submitted as text. */
export abstract class QueryBuilderBase extends WarElement {
  static readonly formAssociated = true;
  static override shadowRootOptions = {
    ...WarElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override properties: PropertyDeclarations = {
    value: { attribute: false },
    defaultValue: { attribute: 'value', converter: queryConverter },
    name: { reflect: true },
    disabled: { type: Boolean, reflect: true },
    required: { type: Boolean, reflect: true },
    isFormDisabled: { state: true },
  };

  /** The `value` attribute: the query to start from and to reset to. */
  declare defaultValue: QueryGroup | undefined;
  declare name: string;
  declare disabled: boolean;
  declare required: boolean;
  declare protected isFormDisabled: boolean;

  // Optional call: DOM test environments may lack ElementInternals.
  protected readonly internals = this.attachInternals?.();
  #value: QueryGroup | undefined;

  constructor() {
    super();
    this.defaultValue = undefined;
    this.name = '';
    this.disabled = false;
    this.required = false;
    this.isFormDisabled = false;
  }

  /** The current query, plain JSON. Treated as immutable: assign a new object to change it. */
  get value(): QueryGroup {
    return this.#value ?? this.defaultValue ?? EMPTY;
  }

  set value(value: QueryGroup | null | undefined) {
    const previous = this.#value;
    this.#value = value ?? EMPTY;
    this.requestUpdate('value', previous);
    this.syncForm();
  }

  get form(): HTMLFormElement | null {
    return this.internals?.form ?? null;
  }

  protected get isDisabled(): boolean {
    return this.disabled || this.isFormDisabled;
  }

  /** Why the value cannot be submitted, or an empty string. */
  protected abstract getValidationMessage(): string;

  /** Puts the value and its validity into the form. */
  protected syncForm(): void {
    const value = this.isDisabled ? null : JSON.stringify(this.value);
    setInternalsFormValue(this.internals, value);
    const message = this.getValidationMessage();
    setInternalsValidity(
      this.internals,
      message ? { customError: true } : {},
      message,
    );
  }

  checkValidity(): boolean {
    this.syncForm();
    return isInternalsValid(this.internals) ?? !this.getValidationMessage();
  }

  reportValidity(): boolean {
    this.syncForm();
    return (
      handleInternalsReport(this.internals) ?? !this.getValidationMessage()
    );
  }

  formResetCallback(): void {
    const previous = this.#value;
    this.#value = undefined;
    this.requestUpdate('value', previous);
    this.syncForm();
  }

  formDisabledCallback(disabled: boolean): void {
    this.isFormDisabled = disabled;
  }

  formStateRestoreCallback(state: unknown): void {
    if (typeof state !== 'string') return;
    this.value = queryConverter.fromAttribute!(state);
  }

  protected override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    this.syncForm();
  }
}
