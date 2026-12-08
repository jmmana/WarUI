/**
 * Reuses Angular form validators in `<war-grid>` cells (GRID-A15-F11):
 * `validation.validators = WarNgValidationAdapter({ email: { ngValidators: [Validators.email] } })`.
 */
import type { AsyncValidatorFn, ValidatorFn } from '@angular/forms';
import {
  validatorsFromControls,
  type ControlCellValidator,
  type ControlErrorMessages,
} from '@warlockcode/warui-core';

export type NgErrorMessages = ControlErrorMessages;
export type WarNgCellValidator = ControlCellValidator;

export interface WarNgColumnValidators {
  readonly ngValidators?: readonly ValidatorFn[];
  readonly ngAsyncValidators?: readonly AsyncValidatorFn[];
}

/** Turns Angular validators per column id into `<war-grid>` validators. */
export const WarNgValidationAdapter: (
  columns: Readonly<Record<string, WarNgColumnValidators>>,
  ngErrorMessages?: NgErrorMessages,
) => Record<string, WarNgCellValidator[]> = validatorsFromControls;
