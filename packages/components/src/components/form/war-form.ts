import { css, html, nothing } from 'lit';
import type { Untyped } from './form-path-types.js';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { defineFeatures, loadFeature } from '../../base/features.js';
import { closestAttribute } from '../../base/locale-watch.js';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { WarFormMessages } from './form-field-rules.js';
import {
  applyPageValidation,
  setNoValidate,
} from './form-native-validation.js';
import { renderStartValues } from './form-first-paint.js';
import { WarFormOptions } from './war-form-options.js';
import type {
  WarFormErrorFocus,
  WarFormLayout,
  WarFormMissingPaths,
  WarFormTouchOn,
  WarFormChangeDetail,
  WarFormSubmitHandler,
  WarFormValidate,
  WarFormValidateOn,
  WarFormValidator,
  WarFormValues,
  WarFormSchema,
} from './form-types.js';

// Only what shows when the form code cannot load; the rest comes with that code.
registerMessages('form', 'en', {
  formLoadError: 'Form checks could not be loaded.',
  formRetry: 'Retry',
});

export type * from './form-types.js';
export type { WarFormMessages };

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
export class WarForm<TValues = Untyped> extends WarFormOptions<TValues> {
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
    errors: {
      props: { errorSummary: false },
      load: () => import('./features/errors.js'),
    },
    layout: {
      props: { layout: 'vertical', columns: 1 },
      load: () => import('./features/layout.js'),
    },
    schema: {
      props: { schema: undefined },
      load: () => import('./features/schema.js'),
    },
  });

  static override properties = {
    initialValues: { attribute: false },
    touchOn: { attribute: 'touch-on' },
    missingPaths: { attribute: 'missing-paths' },
    onValuesChange: { attribute: false },
    onReset: { attribute: false },
    onBlur: { attribute: false },
    onRestore: { attribute: false },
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

  /** `blur` (default) or `change`: when a field becomes touched. */
  declare touchOn: WarFormTouchOn;
  /** `create` (default) or `warn`: what `setValue` does below a missing object. */
  declare missingPaths: WarFormMissingPaths;
  /** Called once for every change of the values. */
  declare onValuesChange:
    ((values: WarFormValues, detail: WarFormChangeDetail) => void) | null;
  /** Called after `reset()` changed something. */
  declare onReset: ((values: WarFormValues) => void) | null;
  /** Called when a field loses focus, with its path. */
  declare onBlur: ((path: string) => void) | null;
  /** Called after `restore()` changed something. */
  declare onRestore: ((values: WarFormValues) => void) | null;
  /** Rules by field path. */
  declare validators: Readonly<
    Record<string, WarFormValidator | readonly WarFormValidator[]>
  >;
  /** Rule over all the values. */
  declare validate: WarFormValidate | null;
  /** A JSON Schema object, or any Standard Schema (Zod, Valibot, ArkType). */
  declare schema: WarFormSchema | undefined;
  declare submitHandler: WarFormSubmitHandler | null;
  /** Texts that replace the built-in messages, by field path. */
  declare messages: WarFormMessages;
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
    this.touchOn = 'blur';
    this.missingPaths = 'create';
    this.onValuesChange = null;
    this.onReset = null;
    this.onBlur = null;
    this.onRestore = null;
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

  /** A new war-form with these properties; `initialValues` is copied. */
  static create(properties: Partial<WarForm> = {}): WarForm {
    const form = document.createElement('war-form');
    const { initialValues } = properties;
    return Object.assign(
      form,
      properties,
      typeof initialValues === 'object' && {
        initialValues: structuredClone(initialValues),
      },
    );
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
    if (!this.loadedEngine) renderStartValues(this);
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

  readonly #handleSubmit = (event: Event): void => {
    const form = event.target as HTMLFormElement;
    if (form !== this.formElement) return;
    const engine = this.loadedEngine;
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
    void this.handleCall(() => undefined).then(
      // A new task: during a submit's own dispatch the browser ignores another.
      () =>
        setTimeout(() =>
          form.requestSubmit(submitter?.isConnected ? submitter : undefined),
        ),
      () => undefined,
    );
  };

  readonly #handleReset = (event: Event): void => {
    const engine = this.loadedEngine;
    if (!engine || event.target !== this.formElement) return;
    event.preventDefault();
    engine.writes.reset();
  };

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed);
    const engine = this.loadedEngine;
    if (!engine) return;
    if (changed.has('initialValues')) engine.scan();
    if (changed.has('errorSummary')) engine.checks.paint();
    if (changed.has('fields')) engine.applyAccess();
  }

  /** The text of a key in the nearest language. */
  #getText(key: string): string {
    const locale = resolveLocale(
      WarUIConfig.get().locale,
      closestAttribute(this, 'lang'),
    );
    return lookupMessage(key, locale);
  }

  override render() {
    return html`${
        this.hasFailed
          ? html`<div part="load-error" role="alert">
              ${this.#getText('formLoadError')}
              <button part="retry" type="button" @click=${this.#loadCode}>
                ${this.#getText('formRetry')}
              </button>
            </div>`
          : nothing
      }${this.notice}${this.renderFeature('errors')}<slot></slot>`;
  }
}

defineWarElement('form', WarForm);

declare global {
  interface HTMLElementTagNameMap {
    'war-form': WarForm;
  }
}
