---
'@warlockcode/warui': minor
---

war-multi-select: forms integration and validation.

- New properties: `maxBehavior`, `errorTemplate`, `errorPlacement="tooltip"`, `asyncDebounce`, `serverErrorClearOn`, `errorSummaryId`, `scrollIntoViewOnInvalid`, `submitValue`, `allowOrphans`, `restoreState`.
- New methods and getters: `setCustomValidity()`, `willValidate`, `getSelectedItems()`.
- New events: `war-validationstart`, `war-validationend`.
- Built-in error texts follow a Spanish locale.
- Fixed: a field disabled by its fieldset no longer stays disabled afterwards.
- Fixed: a rejected async check, or a validator that throws, is now an error instead of passing.
- Fixed: the form-library adapter now hears `war-change`.
- Fixed: the browser's validation bubble no longer repeats the message the field already shows.
- Fixed: a form reset restores `defaultValue`, and only the first invalid field of a form takes focus.
