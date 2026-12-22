import type { PropertyValues } from 'lit';
import { FormAssociatedMixin } from '../base/form-associated.js';
import { WarElement } from '../base/war-element.js';
import { handleInternalsReport } from '../functions/form/handle-internals-report.js';
import { isInternalsValid } from '../functions/form/is-internals-valid.js';
import type { DateFieldDraft, DateFieldProblem } from './field-types.js';

/** Form validation of the date and time pickers. */
export abstract class WarDateFieldValidity extends FormAssociatedMixin(WarElement) {
  static override properties = {
    // Declared so that a value set before the element is defined is kept.
    value: { attribute: false, noAccessor: true },
    readonly: { type: Boolean, reflect: true },
    draft: { state: true },
  };

  /** Shows the value and lets it be copied, but not changed. */
  declare readonly: boolean;
  declare protected draft: DateFieldDraft | null;

  constructor() {
    super();
    this.readonly = false;
    this.draft = null;
  }

  /** Whether the user can change the value. */
  get isEditable(): boolean {
    return !this.effectivelyDisabled && !this.readonly;
  }

  /** A text of the pickers in the element's language. */
  abstract text(key: string, values?: Record<string, string | number>): string;
  /** What is wrong with the current value, if anything. */
  protected abstract findProblem(): DateFieldProblem | undefined;
  /** What is wrong with text that could not be read. */
  protected abstract describeBadText(): string;

  // Each getter also answers where ElementInternals is missing (old engines, test DOMs).
  get validity(): ValidityState {
    this.validate();
    const problem = this.#getActiveProblem();
    return (
      this.internals?.validity ??
      ({ valid: !problem, ...problem?.flags } as ValidityState)
    );
  }

  get validationMessage(): string {
    this.validate();
    return this.internals?.validationMessage ?? this.#getActiveProblem()?.message ?? '';
  }

  get willValidate(): boolean {
    return this.internals?.willValidate ?? this.isEditable;
  }

  checkValidity(): boolean {
    this.validate();
    return isInternalsValid(this.internals) ?? !this.#getActiveProblem();
  }

  reportValidity(): boolean {
    this.validate();
    return handleInternalsReport(this.internals) ?? !this.#getActiveProblem();
  }

  /** The problem the form sees: none while the value cannot be changed. */
  #getActiveProblem(): DateFieldProblem | undefined {
    return this.isEditable ? this.problem() : undefined;
  }

  /** The typed text that could not be read, while it still applies. */
  protected get badDraft(): DateFieldDraft | null {
    return this.draft && this.draft.value === this.value ? this.draft : null;
  }

  protected problem(): DateFieldProblem | undefined {
    if (this.badDraft)
      return { flags: { badInput: true }, message: this.describeBadText() };
    if (this.value === '' && this.required)
      return { flags: { valueMissing: true }, message: this.text('Required') };
    return this.value === '' ? undefined : this.findProblem();
  }

  /** Tells the form whether the value is valid. */
  protected validate(): void {
    const problem = this.#getActiveProblem();
    const anchor = this.renderRoot?.querySelector('input') ?? undefined;
    this.setValidity(problem?.flags ?? {}, problem?.message ?? '', anchor);
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    this.validate();
  }
}
