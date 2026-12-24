import { getAutocompleteHost } from './autocomplete-host.js';
import { isOptionMatches } from './autocomplete-values-validation.js';
import type { WarAutocomplete } from './war-autocomplete.js';
import { registerAutoCompleteFeature } from './autocomplete-features.js';

import {
  AutoCompleteAsyncValidation,
  autoCompleteSchemaValidator,
  getAutoCompleteValidate,
} from './autocomplete-validation.js';
import type { AutoCompleteValidationError } from './autocomplete-validation.js';
/** Returns errors for the autocomplete. */
export function getErrors(
  h: WarAutocomplete,
): readonly AutoCompleteValidationError[] {
  const values = h.multiple
    ? h.selection
    : h['model'].value === null
      ? []
      : [h['model'].value];
  return [
    ...getAutoCompleteValidate(
      {
        required: h.required,
        ...(h.pattern ? { pattern: h.pattern } : {}),
        ...(h.patternMessage ? { patternMessage: h.patternMessage } : {}),
        mustMatch: h.mustMatch,
        optionMatch: isOptionMatches(getAutocompleteHost(h)),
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

/** Applies revalidation for the autocomplete. */
export function applyRevalidation(
  h: WarAutocomplete,
): readonly AutoCompleteValidationError[] {
  if (h.asyncValidators?.length) {
    h['asyncRun']?.cancel();
    h['asyncRun'] = new AutoCompleteAsyncValidation(
      h.asyncValidators,
      h.asyncDebounce,
      { ...(h.validationMessages ?? {}) },
    );
    h['isAsyncPending'] = true;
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
        h['isAsyncPending'] = false;
        h['asyncErrors'] = res;
        h['emit']('validity-change', { errors: h.errors });
        h.requestUpdate();
      });
  }
  h['emit']('validity-change', { errors: h.errors });
  h.requestUpdate();
  return h.errors;
}

registerAutoCompleteFeature('validation', { getErrors, applyRevalidation });

// Names published in 2.0.0.
export { getErrors as errors, applyRevalidation as revalidate };
