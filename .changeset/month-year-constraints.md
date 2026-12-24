---
'@warlockcode/warui': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

Month and year picker constraints:

- The picker takes part in forms: `name`, `required`, validity flags, reset and disabled fieldsets.
- New properties: `disabledReason`, `errorText`, `inputMode`, `loading`, `onReadOnlyActivate`, `onValidationError`, `onConstraintsChange` and `onAvailabilityError`; new `localeText` keys, with plural forms for the availability summary.
- Every reason of a blocked month is described and shown, and `renderReason` now replaces it.
- Typed month names in the picker's locale are understood, and typed periods wait while availability loads.
- Errors are announced once and politely; a disabled period never reports read-only as its winning reason.
- The shown year moves inside the limits when a change leaves it out of range, and availability loads on first draw.
