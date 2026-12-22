import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';
import { ComboBoxFilterMethods } from './combo-box-base-filter-methods.js';

/** Validity, dirty state and form participation. */
export abstract class ComboBoxFormMethods extends ComboBoxFilterMethods {
  protected abstract get strayText(): boolean;

  protected baseline: string | undefined;

  protected reportedState = '';

  protected touchedFlag = false;

  protected validation = 0;

  protected validated: string | undefined;

  /** True while rendering on a server: there is no window to read. */
  protected get serving(): boolean {
    return !this.ownerDocument?.defaultView;
  }

  protected override get listMounted(): boolean {
    if (this.serving && !this.ssrRenderPopup) return false;
    return !this.lazy || this.open;
  }

  /** `true` when no validation rule fails. */
  checkValidity(): boolean {
    const valid = this.validationMessage === '';
    if (!valid) this.dispatchEvent(new Event('invalid', { cancelable: true }));
    return valid;
  }

  /** The message of the first failing rule, or an empty string. */
  get validationMessage(): string {
    if (this.disabled || this.readonly) return '';
    const count = this.multiple
      ? this.selectedValues.length
      : this.selectedValue == null
        ? 0
        : 1;
    if (this.errorMessage) return this.errorMessage;
    if (this.required && count === 0) return this.t('required');
    if (this.multiple && this.minSelected > count && (count || this.required))
      return this.t('min', { count: this.minSelected });
    if (this.multiple && this.maxSelected > 0 && count > this.maxSelected)
      return this.t('max', { count: this.maxSelected });
    if (this.strict && this.strayText) return this.t('strict');
    return this.validatorMessage;
  }

  /** Values of a multiple selection. */
  get selectedValues(): readonly unknown[] {
    return this.multi?.values ?? [];
  }

  /** `true` once the value differs from the initial one. */
  get dirty(): boolean {
    return this.baseline !== undefined && this.snapshot() !== this.baseline;
  }

  /** `true` once focus has left the field. */
  get touched(): boolean {
    return this.touchedFlag;
  }

  get pristine(): boolean {
    return !this.dirty;
  }

  /** Makes the current value the new initial one and hides errors. */
  markAsPristine(): void {
    this.baseline = this.snapshot();
    this.touchedFlag = false;
    this.showErrors = false;
    this.requestUpdate();
  }

  protected override syncForm(): void {
    const internals = (this as unknown as { internals?: ElementInternals })
      .internals;
    if (!internals) return;
    if (!this.multiple) super.syncForm();
    else {
      const entries =
        this.disabled || !this.name
          ? []
          : (this.multi?.formEntries(this.name) ?? []);
      if (!entries.length) setInternalsFormValue(internals, null);
      else {
        const data = new FormData();
        for (const [key, value] of entries) data.append(key, value);
        setInternalsFormValue(internals, data, JSON.stringify(this.selectedValues));
      }
    }
    // The base constructor syncs before these fields exist.
    if (this.validateOn === undefined) return;
    const message = this.validationMessage;
    if (message)
      setInternalsValidity(internals, { customError: true }, message, this.input ?? undefined);
    else setInternalsValidity(internals, {});
  }

  protected markState(): void {
    this.toggleAttribute('data-open', this.open);
    this.toggleAttribute(
      'data-has-value',
      this.multiple
        ? this.selectedValues.length > 0
        : this.selectedValue != null,
    );
    this.toggleAttribute('data-has-text', this.inputValue !== '');
    if (!this.testId) return;
    for (const node of this.renderRoot.querySelectorAll('[part]'))
      node.setAttribute(
        'data-testid',
        `${this.testId}-${node.getAttribute('part')!.split(' ')[0]}`,
      );
  }

  protected runValidator(): void {
    if (!this.validator) return;
    const key = this.snapshot();
    if (key === this.validated) return;
    this.validated = key;
    const run = ++this.validation;
    const result = this.validator(
      this.multiple ? this.selectedValues : this.selectedValue,
    );
    const done = (message: string | null) => {
      if (run !== this.validation) return;
      this.pending = false;
      this.validatorMessage = message ?? '';
    };
    if (result instanceof Promise) {
      this.pending = true;
      void result.then(done, () => done('Validation failed'));
    } else done(result);
  }
}
