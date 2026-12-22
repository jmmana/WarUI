import { type PropertyValues } from 'lit';
import { WarElement } from './war-element.js';
import { setInternalsFormValue } from '../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../functions/form/set-internals-validity.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- TypeScript requires this constructor signature for mixins.
type WarElementConstructor = abstract new (...args: any[]) => WarElement;

export interface FormAssociatedControl {
  readonly internals: ElementInternals;
  readonly form: HTMLFormElement | null;
  readonly labels: NodeList;
  readonly effectivelyDisabled: boolean;
  defaultValue: string;
  value: string;
  name: string;
  disabled: boolean;
  required: boolean;
  setValidity(
    flags: ValidityStateFlags,
    message?: string,
    anchor?: HTMLElement,
  ): void;
  formResetCallback(): void;
  formDisabledCallback(disabled: boolean): void;
  formStateRestoreCallback(
    state: string | File | FormData | null,
    mode: 'restore' | 'autocomplete',
  ): void;
}

type FormAssociatedConstructor<Base extends WarElementConstructor> = Omit<
  Base,
  'prototype'
> &
  (abstract new (
    ...args: ConstructorParameters<Base>
  ) => InstanceType<Base> & FormAssociatedControl) & {
    readonly formAssociated: true;
  };

/** Adds native form association to a WarElement subclass. */
export function FormAssociatedMixin<Base extends WarElementConstructor>(
  BaseElement: Base,
): FormAssociatedConstructor<Base> {
  abstract class FormAssociated
    extends BaseElement
    implements FormAssociatedControl
  {
    static readonly formAssociated = true;

    // Optional call: DOM test environments without ElementInternals can still construct the class.
    readonly internals = this.attachInternals?.();

    static properties = {
      defaultValue: { attribute: 'value' },
      name: { reflect: true },
      disabled: { type: Boolean, reflect: true },
      required: { type: Boolean, reflect: true },
      formDisabled: { state: true },
    };

    declare defaultValue: string;
    declare name: string;
    declare disabled: boolean;
    declare required: boolean;
    declare private formDisabled: boolean;

    constructor(...args: ConstructorParameters<WarElementConstructor>) {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- Forward the original subclass constructor arguments unchanged.
      super(...args);
      this.defaultValue = '';
      this.name = '';
      this.disabled = false;
      this.required = false;
      this.formDisabled = false;
    }

    #value = '';
    #dirty = false;

    get value(): string {
      return this.#value;
    }

    set value(value: string) {
      const previous = this.#value;
      this.#dirty = true;
      this.#value = value;
      this.requestUpdate('value', previous);
      this.updateFormValue();
    }

    get form(): HTMLFormElement | null {
      return this.internals.form;
    }

    get labels(): NodeList {
      return this.internals.labels;
    }

    get effectivelyDisabled(): boolean {
      return this.disabled || this.formDisabled;
    }

    protected override willUpdate(changed: PropertyValues): void {
      super.willUpdate(changed);
      if (changed.has('defaultValue') && !this.#dirty) this.applyDefaultValue();
      this.updateFormValue();
    }

    setValidity(
      flags: ValidityStateFlags,
      message?: string,
      anchor?: HTMLElement,
    ): void {
      setInternalsValidity(this.internals, flags, message, anchor);
    }

    formResetCallback(): void {
      this.#dirty = false;
      this.applyDefaultValue();
    }

    formDisabledCallback(disabled: boolean): void {
      this.formDisabled = disabled;
      this.updateFormValue();
    }

    formStateRestoreCallback(value: string | File | FormData | null): void {
      if (typeof value === 'string') this.value = value;
    }

    private applyDefaultValue(): void {
      const previous = this.#value;
      this.#value = this.defaultValue;
      this.requestUpdate('value', previous);
      this.updateFormValue();
    }

    private updateFormValue(): void {
      setInternalsFormValue(this.internals,
        this.effectivelyDisabled ? null : this.#value,
      );
    }
  }

  return FormAssociated as unknown as FormAssociatedConstructor<Base>;
}
