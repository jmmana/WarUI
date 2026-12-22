import { css, html, nothing } from 'lit';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { en } from '@warlockcode/warui-core/i18n/messages/form';
import { defineFeatures, getFeatureController, loadFeature } from '../../base/features.js';
import { closestAttribute } from '../../base/locale-watch.js';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { FormMessages } from './form-field-rules.js';
import type { FormController } from './form-controller.js';
import { applyPageValidation, setNoValidate } from './form-native-validation.js';
import type {
  WarFormErrorFocus,
  WarFormErrorInput,
  WarFormErrors,
  WarFormLayout,
  WarFormState,
  WarFormSubmitHandler,
  WarFormValidate,
  WarFormValidateOn,
  WarFormValidator,
  WarFormValues,
  WarStandardSchema,
} from './form-types.js';

registerMessages('form', 'en', en);

export type * from './form-types.js';
export type { FormMessages as WarFormMessages } from './form-field-rules.js';

/**
 * Values, validation, errors, submit and layout for the fields the page puts
 * inside it: native inputs and WarUI fields, matched by `name` (`address.city`,
 * `items[0].price`). Put a `<form>` inside (or around) for Enter to submit,
 * `FormData` and submitting without JavaScript. Spanish texts:
 * `@warlockcode/warui/locales/es`.
 * @tag war-form
 *
 * @slot - A `<form>` with the fields, or the fields themselves.
 * @csspart summary - Error summary (`error-summary`).
 * @csspart summary-title - Heading of the summary.
 * @csspart summary-list - List of the summary.
 * @csspart summary-link - Link that focuses a field.
 * @csspart form-error - Messages of the whole form when there is no summary.
 * @csspart load-error - Message shown when the form code could not load.
 * @csspart retry - Retry button of that message.
 * @cssprop --war-form-gap - Space between fields.
 * @cssprop --war-form-label-width - Label column of the horizontal layout.
 * @cssprop --war-form-error-color - Color of messages and invalid borders.
 * @cssprop --war-form-error-size - Text size of the messages.
 * @fires {CustomEvent<WarFormChangeDetail>} war-form-change - A value changed. Detail: `{ path, value, values, isDirty }`.
 * @fires {CustomEvent<WarFormState>} war-form-state-change - Dirty, invalid, validating or submitting changed.
 * @fires {CustomEvent<WarFormSubmitDetail>} war-form-submit - Valid submit without `submitHandler`; cancel it to stop the browser from sending.
 * @fires {CustomEvent<WarFormInvalidDetail>} war-form-invalid - A submit was stopped by errors.
 * @fires {CustomEvent<{values: WarFormValues, result: unknown}>} war-form-success - `submitHandler` succeeded.
 * @fires {CustomEvent<{values: WarFormValues, error: unknown, errors: WarFormErrors}>} war-form-error - `submitHandler` failed.
 * @fires {CustomEvent<{values: WarFormValues}>} war-form-reset - The values went back to the start.
 */
export class WarForm extends WarElement {
  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      :host([hidden]) {
        display: none;
      }
    `,
  ];

  static override features = defineFeatures({
    engine: { props: [], load: () => import('./features/engine.js') },
    errors: { props: { errorSummary: false }, load: () => import('./features/errors.js') },
    layout: { props: { layout: 'vertical', columns: 1 }, load: () => import('./features/layout.js') },
    schema: { props: { schema: undefined }, load: () => import('./features/schema.js') },
  });

  static override properties = {
    initialValues: { attribute: false },
    validators: { attribute: false },
    validate: { attribute: false },
    schema: { attribute: false },
    submitHandler: { attribute: false },
    messages: { attribute: false },
    validateOn: { attribute: 'validate-on', reflect: true },
    layout: { reflect: true },
    columns: { type: Number, reflect: true },
    errorSummary: { type: Boolean, attribute: 'error-summary', reflect: true },
    errorFocus: { attribute: 'error-focus' },
    hasFailed: { state: true },
  };

  /** Starting values; dirty state and `reset()` compare with them. */
  declare initialValues: WarFormValues | undefined;
  /** Rules by field path. */
  declare validators: Readonly<Record<string, WarFormValidator | readonly WarFormValidator[]>>;
  /** Rule over all the values. */
  declare validate: WarFormValidate | null;
  /** A JSON Schema object, or any Standard Schema (Zod, Valibot, ArkType). */
  declare schema: WarStandardSchema | object | undefined;
  declare submitHandler: WarFormSubmitHandler | null;
  /** Texts that replace the built-in messages, by field path. */
  declare messages: FormMessages;
  declare validateOn: WarFormValidateOn;
  declare layout: WarFormLayout;
  /** Columns of the grid, 1 to 4; narrow forms use fewer. */
  declare columns: number;
  declare errorSummary: boolean;
  declare errorFocus: WarFormErrorFocus;
  declare protected hasFailed: boolean;

  #outer: HTMLFormElement | null = null;

  constructor() {
    super();
    this.initialValues = undefined;
    this.validators = {};
    this.validate = null;
    this.schema = undefined;
    this.submitHandler = null;
    this.messages = {};
    this.validateOn = 'submit';
    this.layout = 'vertical';
    this.columns = 1;
    this.errorSummary = false;
    this.errorFocus = 'field';
    this.hasFailed = false;
  }

  /** The `<form>` inside the war-form, else the one around it. */
  get formElement(): HTMLFormElement | null {
    const inner = this.querySelector('form');
    return inner ?? this.closest('form');
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof MutationObserver === 'undefined') return;
    this.#outer = this.querySelector('form') ? null : this.closest('form');
    for (const target of [this, this.#outer]) {
      target?.addEventListener('submit', this.#handleSubmit, true);
      target?.addEventListener('reset', this.#handleReset, true);
    }
    void this.#loadCode();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    for (const target of [this, this.#outer]) {
      target?.removeEventListener('submit', this.#handleSubmit, true);
      target?.removeEventListener('reset', this.#handleReset, true);
    }
    applyPageValidation(this);
  }

  /** Takes over validation from the browser, then loads the form code. */
  async #loadCode(): Promise<void> {
    const form = this.formElement;
    if (form) setNoValidate(this, form);
    this.hasFailed = false;
    void loadFeature(this, 'layout');
    if (await loadFeature(this, 'engine')) return;
    this.hasFailed = true;
    // Without the code, the browser's own checks are better than none.
    applyPageValidation(this);
  }

  /** The controller, once loaded; throws when the form is not on the page. */
  async #getEngine(): Promise<FormController> {
    await loadFeature(this, 'engine');
    if (this.isConnected) await this.updateComplete;
    const engine = getFeatureController<FormController>(this, 'engine');
    if (!engine) throw new Error('war-form is not connected or did not load');
    engine.scan();
    return engine;
  }

  readonly #handleSubmit = (event: Event): void => {
    const form = event.target as HTMLFormElement;
    if (form !== this.formElement) return;
    const engine = getFeatureController<FormController>(this, 'engine');
    if (engine) return engine.submission.handleSubmit(event as SubmitEvent);
    if (this.hasFailed) {
      // A handler means the page sends the values itself: do not navigate.
      if (this.submitHandler) event.preventDefault();
      return;
    }
    // Held until the code arrives, then raised again.
    event.preventDefault();
    event.stopImmediatePropagation();
    const { submitter } = event as SubmitEvent;
    void this.#getEngine().then(
      // A new task: during a submit's own dispatch the browser ignores another.
      () => setTimeout(() => form.requestSubmit(submitter?.isConnected ? submitter : undefined)),
      () => undefined,
    );
  };

  readonly #handleReset = (event: Event): void => {
    const engine = getFeatureController<FormController>(this, 'engine');
    if (!engine || event.target !== this.formElement) return;
    event.preventDefault();
    engine.reset();
  };

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed);
    const engine = getFeatureController<FormController>(this, 'engine');
    if (!engine) return;
    if (changed.has('initialValues')) engine.scan();
    if (changed.has('errorSummary')) engine.checks.paint();
  }

  /** A copy of the values. */
  async getValues(): Promise<WarFormValues> {
    const engine = await this.#getEngine();
    engine.readAll();
    return engine.getValues();
  }

  /** Writes one value by path; `shouldTouch` also marks the field touched. */
  async setValue(path: string, value: unknown, shouldTouch = false): Promise<void> {
    (await this.#getEngine()).setValue(path, value, shouldTouch);
  }

  /** Writes many values at once; objects merge key by key, lists are replaced. */
  async setValues(values: WarFormValues): Promise<void> {
    (await this.#getEngine()).setValues(values);
  }

  /** Values, errors, dirty and touched flags. */
  async getState(): Promise<WarFormState> {
    const engine = await this.#getEngine();
    engine.readAll();
    return engine.getState();
  }

  /** Goes back to the initial values, or starts again from `values`. */
  async reset(values?: WarFormValues): Promise<void> {
    (await this.#getEngine()).reset(values);
  }

  /** Checks everything and shows the errors; true when there are none. */
  async checkValidity(): Promise<boolean> {
    const engine = await this.#getEngine();
    engine.readAll();
    return engine.checks.run();
  }

  /** Shows messages from a server by field path; they clear as fields change. */
  async setErrors(errors: WarFormErrorInput): Promise<void> {
    const engine = await this.#getEngine();
    await engine.checks.setServerErrors(errors);
    engine.syncState();
  }

  /** The messages shown now, by path. */
  async getErrors(): Promise<WarFormErrors> {
    return (await this.#getEngine()).checks.errors;
  }

  /** Removes every message. */
  async clearErrors(): Promise<void> {
    const engine = await this.#getEngine();
    engine.checks.clear();
    engine.syncState();
  }

  /** Submits as a submit button would; true when the values were accepted. */
  async submit(): Promise<boolean> {
    return (await this.#getEngine()).submission.submit();
  }

  /** The text of a key in the nearest language. */
  #getText(key: string): string {
    const locale = resolveLocale(WarUIConfig.get().locale, closestAttribute(this, 'lang'));
    return lookupMessage(key, locale);
  }

  override render() {
    return html`${this.hasFailed
        ? html`<div part="load-error" role="alert">
            ${this.#getText('formLoadError')}
            <button part="retry" type="button" @click=${this.#loadCode}>
              ${this.#getText('formRetry')}
            </button>
          </div>`
        : nothing}${this.renderFeature('errors')}<slot></slot>`;
  }
}

defineWarElement('form', WarForm);

declare global {
  interface HTMLElementTagNameMap {
    'war-form': WarForm;
  }
}
