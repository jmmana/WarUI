import { html, nothing, ReactiveElement, type TemplateResult } from 'lit';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { enField } from '@warlockcode/warui-core/i18n/messages/parts/date-pickers-field';
import { loadFeature } from '../base/features.js';
import { closestAttribute, watchLocale } from '../base/locale-watch.js';
import { lookupMessage, registerMessages } from '../base/messages.js';
import { WarElement } from '../base/war-element.js';
import { WarUIConfig } from '../base/war-ui-config.js';
import { fieldStyles } from './field-styles.js';
import { WarDateFieldValidity } from './field-validity.js';
import type { DateFieldInput, DateFieldProblem } from './field-types.js';

registerMessages('datePickers', 'en', enField);

/**
 * What the date, date range and time pickers share: the closed field, typing,
 * form participation, validation and the popup that loads on the first opening.
 * @csspart label - The visible label.
 * @csspart control - Box around the inputs and buttons.
 * @csspart input - Text input.
 * @csspart toggle - Button that opens the popup.
 * @csspart message - Validation or loading message.
 * @fires {CustomEvent<{value: string}>} war-before-change - Cancelable; the user is about to change the value. Canceling keeps the old one (controlled use).
 * @fires {CustomEvent<{value: string}>} war-change - The user changed the value.
 * @fires {CustomEvent<{open: boolean}>} war-open-change - The user opened or closed the popup.
 */
export abstract class WarDateField extends WarDateFieldValidity {
  static override shadowRootOptions: ShadowRootInit = {
    ...WarElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override styles = [WarElement.styles, fieldStyles];

  static override properties = {
    ...WarDateFieldValidity.properties,
    label: { type: String },
    placeholder: { type: String },
    open: { type: Boolean, reflect: true },
    isTouched: { state: true },
    hasLoadFailed: { state: true },
  };

  /** Visible label and accessible name. */
  declare label: string;
  /** Hint inside an empty input; by default an example of the locale's format. */
  declare placeholder: string;
  /** Whether the popup is shown. */
  declare open: boolean;
  declare protected isTouched: boolean;
  declare protected hasLoadFailed: boolean;

  constructor() {
    super();
    this.label = '';
    this.placeholder = '';
    this.open = false;
    this.isTouched = false;
    this.hasLoadFailed = false;
    this.addEventListener('invalid', () => {
      this.isTouched = true;
    });
  }

  /** The language of texts, formats and typed input. */
  get locale(): string {
    // The own attribute first: server rendering has no ancestors to look at.
    return resolveLocale(
      this.getAttribute('lang') || closestAttribute(this, 'lang'),
      WarUIConfig.get().locale,
    );
  }

  /** A text of the pickers in the element's language. */
  text(key: string, values: Record<string, string | number> = {}): string {
    return lookupMessage(`datePickers${key}`, this.locale, values);
  }

  /** The inputs of the closed field. */
  protected abstract get fields(): DateFieldInput[];
  /** Accessible name of the popup button and the popup. */
  protected abstract get popupLabel(): string;
  /** Reads typed text into a new whole value, or undefined when it cannot be read. */
  protected abstract readText(
    key: DateFieldInput['key'],
    text: string,
  ): string | undefined;
  /** The icon of the popup button. */
  protected abstract renderIcon(): TemplateResult;

  /** Opens the popup. Does nothing when the value cannot be changed. */
  async show(): Promise<void> {
    if (!this.isEditable) return;
    this.open = true;
    await this.handlePopupLoad();
  }

  /** Closes the popup. */
  hide(): void {
    this.open = false;
  }

  /** Empties the value, as the user would. */
  clear(): void {
    if (this.isEditable) this.commit('');
  }

  /** Opens or closes for the user, and says so. */
  setUserOpen(open: boolean): void {
    if (open === this.open || (open && !this.isEditable)) return;
    if (open) void this.show();
    else this.hide();
    this.emit('open-change', { open });
  }

  /** Runs after a commit changed the value and before `war-change`. */
  protected handleValueSet(previous: string): void {void previous;} // prettier-ignore

  /** Applies a value the user chose; false when `war-before-change` was canceled. */
  commit(value: string): boolean {
    this.isTouched = true;
    if (value === this.value) {
      this.draft = null;
      return true;
    }
    if (!this.emit('before-change', { value }, { cancelable: true })) {
      this.draft = null;
      this.requestUpdate();
      return false;
    }
    this.draft = null;
    const previous = this.value;
    this.value = value;
    this.validate();
    this.handleValueSet(previous);
    this.emit('change', { value });
    return true;
  }

  /** The next render, without waiting for code that is still loading. */
  getRenderComplete(): Promise<boolean> {
    const base = ReactiveElement.prototype as unknown as {
      getUpdateComplete(): Promise<boolean>;
    };
    return base.getUpdateComplete.call(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.open = false;
  }

  override formResetCallback(): void {
    super.formResetCallback();
    this.draft = null;
    this.isTouched = false;
    this.open = false;
  }

  /** Loads what the popup needs; a failure shows the retry message. */
  protected async handlePopupLoad(): Promise<void> {
    this.hasLoadFailed = false;
    this.hasLoadFailed = !(await loadFeature(this, 'popup'));
  }

  #handleTyped(input: HTMLInputElement, key: DateFieldInput['key']): void {
    if (!this.isEditable) return;
    const field = this.fields.find((item) => item.key === key)!;
    const typed = input.value.trim();
    if (typed === field.text && !this.badDraft) return;
    const value =
      typed === '' ? this.readText(key, '') : this.readText(key, typed);
    if (value === undefined) {
      this.isTouched = true;
      // The text stays; the value of this input is dropped, as native date inputs do.
      this.commit(this.readText(key, '') ?? '');
      this.draft = { key, text: input.value, value: this.value };
      return;
    }
    if (this.commit(value))
      input.value = this.fields.find((item) => item.key === key)!.text;
    else input.value = field.text;
  }

  #handleKeydown(event: KeyboardEvent, key: DateFieldInput['key']): void {
    const input = event.target as HTMLInputElement;
    if (event.key === 'Enter') this.#handleTyped(input, key);
    else if (event.key === 'ArrowDown' && event.altKey) {
      event.preventDefault();
      this.#handleTyped(input, key);
      this.setUserOpen(true);
    }
  }

  /** One input of the closed field. */
  protected renderInput(
    field: DateFieldInput,
    invalid: boolean,
  ): TemplateResult {
    const draft = this.badDraft;
    const name =
      this.fields.length > 1 || !this.label ? field.label : this.label;
    return html`<input
      part="input"
      id=${`input-${field.key}`}
      type="text"
      autocomplete="off"
      spellcheck="false"
      aria-label=${name}
      aria-invalid=${invalid ? 'true' : 'false'}
      aria-describedby=${invalid ? 'message' : nothing}
      placeholder=${field.placeholder}
      .value=${draft?.key === field.key ? draft.text : field.text}
      ?disabled=${this.effectivelyDisabled}
      ?readonly=${this.readonly}
      ?required=${this.required}
      @change=${(event: Event) => this.#handleTyped(event.target as HTMLInputElement, field.key)}
      @keydown=${(event: KeyboardEvent) => this.#handleKeydown(event, field.key)}
    />`;
  }

  #renderMessage(
    problem: DateFieldProblem | undefined,
  ): TemplateResult | typeof nothing {
    if (this.hasLoadFailed && this.open)
      return html`<p part="message" role="alert">
        ${this.text('LoadError')}
        <button
          part="retry"
          type="button"
          @click=${() => void this.handlePopupLoad()}
        >
          ${this.text('Retry')}
        </button>
      </p>`;
    return problem
      ? html`<p part="message" id="message" role="alert">${problem.message}</p>`
      : nothing;
  }

  override render(): TemplateResult {
    const problem = this.isTouched ? this.problem() : undefined;
    const fields = this.fields;
    const classes = [
      problem ? 'is-invalid' : '',
      this.effectivelyDisabled ? 'is-disabled' : '',
    ].join(' ');
    return html`<div class=${classes} @focusout=${this.#handleFocusOut}>
        ${
          this.label
            ? html`<label
                part="label"
                class="label"
                for=${`input-${fields[0]!.key}`}
                >${this.label}</label
              >`
            : nothing
        }
        <div
          part="control"
          role=${fields.length > 1 ? 'group' : nothing}
          aria-label=${fields.length > 1 ? this.label || this.popupLabel : nothing}
        >
          ${fields.map((field, index) => [
            index ? html`<span aria-hidden="true">–</span>` : nothing,
            this.renderInput(field, Boolean(problem)),
          ])}
          <button
            part="toggle"
            type="button"
            aria-label=${this.popupLabel}
            aria-haspopup="dialog"
            aria-expanded=${this.open ? 'true' : 'false'}
            ?disabled=${!this.isEditable}
            @click=${() => this.setUserOpen(!this.open)}
          >
            ${this.renderIcon()}
          </button>
        </div>
        ${this.#renderMessage(problem)}
      </div>
      ${this.renderFeature('popup')}`;
  }

  /** Leaving the whole element marks it as visited, so problems show. */
  #handleFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (
      !this.open &&
      !(next && this.renderRoot.contains(next)) &&
      (this.value || this.draft)
    )
      this.isTouched = true;
  }
}
