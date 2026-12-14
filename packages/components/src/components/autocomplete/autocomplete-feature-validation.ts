import type { WarAutocomplete } from './war-autocomplete.js';
import { registerAutoCompleteFeature } from './autocomplete-features.js';

import {
  AutoCompleteAsyncValidation,
  autoCompleteSchemaValidator,
  autoCompleteValidate,
} from './autocomplete-validation.js';
import type { AutoCompleteValidationError } from './autocomplete-validation.js';
export function errors(
  h: WarAutocomplete,
): readonly AutoCompleteValidationError[] {
  const values = h.multiple
    ? h.selection
    : h['model'].value === null
      ? []
      : [h['model'].value];
  return [
    ...autoCompleteValidate(
      {
        required: h.required,
        ...(h.pattern ? { pattern: h.pattern } : {}),
        ...(h.patternMessage ? { patternMessage: h.patternMessage } : {}),
        mustMatch: h.mustMatch,
        optionMatch: h['optionMatches'](),
        ...((h.minItems ?? h.minSelected) !== undefined
          ? { minItems: h.minItems ?? h.minSelected }
          : {}),
        ...((h.maxItems ?? h.maxSelected) !== undefined
          ? { maxItems: h.maxItems ?? h.maxSelected }
          : {}),
        ...(h.validators || h.schema
          ? {
              validators: [
                ...(h.validators ?? []),
                ...(h.schema
                  ? [
                      autoCompleteSchemaValidator(
                        h.schema,
                        h.schemaIssueMapper,
                        h.multiple,
                      ),
                    ]
                  : []),
              ],
            }
          : {}),
        ...(h.validationMessages ? { messages: h.validationMessages } : {}),
        ...(h.externalErrors ? { externalErrors: h.externalErrors } : {}),
      },
      {
        text: h['model'].inputValue,
        values,
        ...(h.validationContext ? { form: h.validationContext } : {}),
      },
    ),
    ...h['asyncErrors'],
  ];
}

export function revalidate(
  h: WarAutocomplete,
): readonly AutoCompleteValidationError[] {
  if (h.asyncValidators?.length) {
    h['asyncRun']?.cancel();
    h['asyncRun'] = new AutoCompleteAsyncValidation(
      h.asyncValidators,
      h.asyncDebounce,
      { ...(h.validationMessages ?? {}) },
    );
    h['asyncPending'] = true;
    void h['asyncRun']
      .run({
        text: h['model'].inputValue,
        values: h.multiple
          ? h.selection
          : h['model'].value === null
            ? []
            : [h['model'].value],
      })
      .then((res) => {
        if (res === undefined) return;
        h['asyncPending'] = false;
        h['asyncErrors'] = res;
        h['emit']('validity-change', { errors: h.errors });
        h.requestUpdate();
      });
  }
  h['emit']('validity-change', { errors: h.errors });
  h.requestUpdate();
  return h.errors;
}

registerAutoCompleteFeature('validation', { errors, revalidate });
