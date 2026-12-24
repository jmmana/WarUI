/** The types of the validation state of a form. */

/** What is true of the form, of one field or of one group. */
export interface WarFormStateFlags {
  readonly valid: boolean;
  readonly invalid: boolean;
  readonly pending: boolean;
  readonly touched: boolean;
  readonly dirty: boolean;
  /** True once it has been checked. */
  readonly validated: boolean;
}

/** `form.state`; `war-form-validation-state-change` carries two of them. */
export interface WarFormValidationState extends WarFormStateFlags {
  readonly fields: Readonly<Record<string, WarFormStateFlags>>;
  readonly groups: Readonly<Record<string, WarFormStateFlags>>;
}
