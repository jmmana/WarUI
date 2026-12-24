/**
 * `<war-form-error-summary for="form-id">`: the summary of a war-form, placed
 * where the page wants it. Defined with the first message of any form.
 */
import { LitElement, type PropertyDeclarations } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { styles } from './form-error-styles.js';
import type { WarForm } from './war-form.js';

export const SUMMARY_CHANGE = 'war-form-summary-change';

/**
 * The error summary of a war-form, placed by the page.
 * @tag war-form-error-summary
 *
 * @csspart summary - The summary.
 * @csspart summary-title - Its heading.
 * @csspart summary-list - Its list.
 * @csspart summary-link - Link that focuses a field.
 */
export class WarFormErrorSummary extends LitElement {
  static override styles = styles;
  static override properties: PropertyDeclarations = {
    for: {},
    includeWarnings: { type: Boolean, attribute: 'include-warnings' },
  };

  /** The id of the war-form; the one around this element when absent. */
  declare for: string;
  declare includeWarnings: boolean;
  /** Set by the form code: what to draw for a form. */
  static draw: (form: WarForm, hasWarnings: boolean, place: object) => unknown =
    () => '';
  #form: WarForm | null = null;

  readonly #update = () => this.requestUpdate();

  get form(): WarForm | null {
    return this.for
      ? ((this.getRootNode() as Document).getElementById(
          this.for,
        ) as WarForm | null)
      : this.closest('war-form');
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.#form = this.form;
    this.#form?.addEventListener(SUMMARY_CHANGE, this.#update);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#form?.removeEventListener(SUMMARY_CHANGE, this.#update);
  }

  /** Focuses the list; false when there is nothing in it. */
  async focusList(): Promise<boolean> {
    await this.updateComplete;
    const list = this.renderRoot.querySelector<HTMLElement>('.summary');
    list?.focus();
    return !!list;
  }

  override render() {
    return (
      this.#form &&
      WarFormErrorSummary.draw(this.#form, this.includeWarnings, this)
    );
  }
}

defineWarElement('form-error-summary', WarFormErrorSummary);
