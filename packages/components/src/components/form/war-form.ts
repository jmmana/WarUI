import type { WarFormErrorSummaryOptions } from './form-option-types.js';
import { css, html, nothing } from 'lit';
import type { Untyped } from './form-path-types.js';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { defineFeatures, loadFeature } from '../../base/features.js';
import { closestAttribute } from '../../base/locale-watch.js';
import { registeredMessage } from '@warlockcode/warui-core/i18n/registry';
import { registerMessages } from '../../base/messages.js';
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

/** A property without an attribute. */
const OWN = { attribute: false };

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
 * @cssprop --war-form-error-size - Text size of messages, 0.8125rem.
 * @cssprop --war-form-error-ring - Ring around an invalid control, 1px.
 * The order of an error flow is fixed. A submit stopped by the rules:
 * `war-form-invalid`, `war-form-errors-change`, the focus move, then the
 * announcement. One refused by `submitHandler`: `war-form-errors-change`,
 * `war-form-server-errors-applied`, `war-form-error`, the focus move, then the
 * announcement. One that goes through: `war-form-success`.
 *
 * @fires {CustomEvent<WarFormChangeDetail>} war-form-change - A value changed. Detail: `{ path, value, values, isDirty }`.
 * @fires {CustomEvent<WarFormState>} war-form-state-change - Dirty, invalid, validating or submitting changed.
 * @fires {CustomEvent<WarFormSubmitDetail>} war-form-submit - Valid submit without `submitHandler`; cancel it to stop the browser from sending.
 * @fires {CustomEvent<WarFormInvalidDetail>} war-form-invalid - A submit was stopped by errors; cancel it to keep the focus.
 * @fires {CustomEvent<{ errors: WarFormErrors; errorsBySection?: Record<string, string[]> }>} war-form-errors-change - The messages changed, once per batch.
 * @fires {CustomEvent<{values: WarFormValues, result: unknown}>} war-form-success - `submitHandler` succeeded.
 * @fires {CustomEvent<{values: WarFormValues, error: unknown, errors: WarFormErrors}>} war-form-error - `submitHandler` failed.
 * @fires {CustomEvent<{ errors: WarFormErrors }>} war-form-server-errors-applied - Messages of `setExternalErrors()` or `submitHandler` are in place.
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
    initialValues: OWN,
    touchOn: { attribute: 'touch-on' },
    missingPaths: { attribute: 'missing-paths' },
    onValuesChange: OWN,
    onBlur: OWN,
    validators: OWN,
    schema: OWN,
    submitHandler: OWN,
    messages: OWN,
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
  declare onReset?: ((values: WarFormValues) => void) | null;
  /** Called when a field loses focus, with its path. */
  declare onBlur: ((path: string) => void) | null;
  /** Called after `restore()` changed something. */
  declare onRestore?: ((values: WarFormValues) => void) | null;
  /** Rules by field path. */
  declare validators: Readonly<
    Record<string, WarFormValidator | readonly WarFormValidator[]>
  >;
  /** Rule over all the values. */
  /** A JSON Schema object, or any Standard Schema (Zod, Valibot, ArkType). */
  declare schema: WarFormSchema | undefined;
  declare submitHandler: WarFormSubmitHandler | null;
  /** Texts that replace the built-in messages, by field path. */
  declare messages: WarFormMessages;
  /**
   * When a field is checked; `fields[path].validateOn` wins. Not set: at submit,
   * and after that again on each change.
   */
  declare validateOn: WarFormValidateOn | undefined;
  declare layout: WarFormLayout;
  /** Columns of the grid, 1 to 4; narrow forms use fewer. */
  declare columns: number;
  declare errorSummary: boolean | WarFormErrorSummaryOptions;
  declare errorFocus: WarFormErrorFocus;
  declare protected hasFailed: boolean;

  #outer: HTMLFormElement | null = null;

  constructor() {
    super();
    this.touchOn = 'blur';
    this.missingPaths = 'create';
    this.onValuesChange = null;
    this.onBlur = null;
    this.validators = {};
    this.submitHandler = null;
    this.messages = {};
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
    return this.querySelector('form') ?? this.closest('form');
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof MutationObserver === 'undefined') return;
    this.#outer = this.querySelector('form') ? null : this.closest('form');
    this.#setListening('addEventListener');
    if (!this.loadedEngine) renderStartValues(this);
    void this.#loadCode();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#setListening('removeEventListener');
    applyPageValidation(this);
  }

  /** Listens on the element and on a form around it, or stops. */
  #setListening(change: 'addEventListener' | 'removeEventListener'): void {
    for (const target of [this, this.#outer]) {
      target?.[change]('submit', this.#handleSubmit, true);
      target?.[change]('reset', this.#handleReset, true);
    }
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
    // A handler means the page sends the values itself: do not navigate.
    if (this.hasFailed && !(this.onSubmit ?? this.submitHandler)) return;
    event.preventDefault();
    if (this.hasFailed) return;
    // Held until the code arrives, then raised again.
    event.stopImmediatePropagation();
    const { submitter } = event as SubmitEvent;
    void this.handleCall((code) =>
      code.submission.replay(form, submitter),
    ).catch(() => undefined);
  };

  readonly #handleReset = (event: Event): void => {
    this.loadedEngine?.submission.handleReset(event);
  };

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed);
    const engine = this.loadedEngine;
    if (!engine) return;
    if (changed.has('initialValues')) engine.scan();
    if (changed.has('errorSummary')) engine.checks.paint();
    if (!changed.has('fields')) return;
    engine.applyAccess();
    engine.checks.handleRulesChange();
  }

  /** The text of a key in the nearest language. */
  #getText(key: string): string {
    const locale = resolveLocale(
      WarUIConfig.get().locale,
      closestAttribute(this, 'lang'),
    );
    // Plain strings: the plural engine stays out of the first load.
    return (registeredMessage(key, locale) ??
      registeredMessage(key, 'en')) as string;
  }

  override render() {
    const failure = this.hasFailed
      ? // prettier-ignore
        html`<div part="load-error" role="alert">${this.#getText('formLoadError')} <button part="retry" type="button" @click=${this.#loadCode}>${this.#getText('formRetry')}</button></div>`
      : nothing;
    // prettier-ignore
    return html`${failure}${this.notice}${this.renderFeature('errors')}<slot></slot>`;
  }
}

defineWarElement('form', WarForm);

declare global {
  interface HTMLElementTagNameMap {
    'war-form': WarForm;
  }
}
