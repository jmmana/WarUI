import { DestroyRef, InjectionToken, inject, type Provider } from '@angular/core';
import type { AbstractControl, ValidationErrors } from '@angular/forms';

/** True where the wrappers report the element's own validity to Angular forms. */
export const WAR_FORM_VALIDATORS = new InjectionToken<boolean>('WAR_FORM_VALIDATORS');

/**
 * Turns on element validity in Angular forms, for the whole app or one component:
 * `providers: [provideWarFormValidators()]`.
 */
export function provideWarFormValidators(enabled = true): Provider {
  return { provide: WAR_FORM_VALIDATORS, useValue: enabled };
}

/** True when both hold the same value; arrays match item by item. */
export function isSameFormValue(first: unknown, second: unknown): boolean {
  if (!Array.isArray(first) || !Array.isArray(second)) return first === second;
  return first.length === second.length && first.every((item, index) => item === second[index]);
}

/** What a form-associated element can say about itself. */
interface ElementValidity {
  readonly validity?: ValidityState;
  readonly validationMessage?: string;
  readonly willValidate?: boolean;
}

type FormElement = HTMLElement &
  ElementValidity & {
    readonly internals?: ElementValidity;
    readonly updateComplete?: Promise<unknown>;
  };

/** The validator of one wrapper (not a method of it: some have a `validate` input). Inert unless turned on. */
export interface WarFormValidity {
  validate(control: AbstractControl): ValidationErrors | null;
  registerOnValidatorChange(callback: () => void): void;
  /** Looks at the element again once it has finished its own update. */
  refresh(): void;
}

const PENDING = ['data-pending', 'data-validating'];

const isPending = (element: FormElement): boolean =>
  PENDING.some((name) => element.hasAttribute(name));

/** The element's own message while it is invalid, else an empty string. */
function getElementError(element: FormElement | undefined): string {
  const source = element?.validity ? element : element?.internals;
  if (!source?.validity || source.willValidate === false) return '';
  if (source.validity.valid) return '';
  return source.validationMessage || 'invalid';
}

/** `pending`, or the message of an invalid element, or an empty string. */
const getState = (element: FormElement | undefined): string =>
  element && isPending(element) ? 'pending' : getElementError(element);

class Validity implements WarFormValidity {
  private control: AbstractControl | undefined;
  private onChange: () => void = () => undefined;
  private reported = '';
  private observer: MutationObserver | undefined;
  private destroyed = false;

  constructor(private readonly element: () => FormElement | undefined) {}

  validate(control: AbstractControl): ValidationErrors | null {
    this.control = control;
    this.reported = getState(this.element());
    // A running check is not an error: the control is marked pending instead,
    // again after any validation the app asks for while it runs.
    if (this.reported === 'pending') {
      this.refresh();
      return null;
    }
    return this.reported ? { war: this.reported } : null;
  }

  registerOnValidatorChange(callback: () => void): void {
    this.onChange = callback;
  }

  refresh(): void {
    void this.update();
  }

  destroy(): void {
    this.destroyed = true;
    this.observer?.disconnect();
  }

  private async update(): Promise<void> {
    // One turn first, so inputs written just now have reached the element.
    await Promise.resolve();
    if (this.destroyed) return;
    const element = this.element();
    if (!element) return;
    this.observe(element);
    await element.updateComplete;
    if (this.destroyed) return;
    const state = getState(element);
    if (state === 'pending') {
      this.reported = state;
      // markAsPending would replace DISABLED.
      if (!this.control?.disabled) this.control?.markAsPending();
    } else if (state !== this.reported) {
      // validate() records what it saw, so this cannot call itself for ever.
      this.reported = state;
      this.onChange();
    }
  }

  /** Follows checks that finish on their own, such as async validators. */
  private observe(element: FormElement): void {
    if (this.observer || typeof MutationObserver === 'undefined') return;
    this.observer = new MutationObserver(() => this.refresh());
    this.observer.observe(element, { attributeFilter: [...PENDING, 'data-invalid'] });
  }
}

const OFF: WarFormValidity = {
  validate: () => null,
  registerOnValidatorChange: () => undefined,
  refresh: () => undefined,
};

/**
 * Adds Angular's `required` error to a validator, turned on or not: Angular's own
 * validator takes `false` and `'unchecked'` as filled in.
 */
function createRequiredValidity(
  validity: WarFormValidity,
  isMissing: (value: unknown) => boolean,
): WarFormValidity {
  return {
    validate: (control) => {
      const errors = validity.validate(control);
      return isMissing(control.value) ? { ...errors, required: true } : errors;
    },
    registerOnValidatorChange: (callback) => validity.registerOnValidatorChange(callback),
    refresh: () => validity.refresh(),
  };
}

/** Creates the validator side of an element; call it where `inject()` works. */
function createElementValidity(element: () => Element | undefined): WarFormValidity {
  if (!inject(WAR_FORM_VALIDATORS, { optional: true })) return OFF;
  const validity = new Validity(element as () => FormElement | undefined);
  inject(DestroyRef).onDestroy(() => validity.destroy());
  return validity;
}

/** Creates the validator side of a wrapper; call it where `inject()` works. */
export function createWarFormValidity(
  element: () => Element | undefined,
  isMissing?: (value: unknown) => boolean,
): WarFormValidity {
  const validity = createElementValidity(element);
  return isMissing ? createRequiredValidity(validity, isMissing) : validity;
}
