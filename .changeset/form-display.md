---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

war-form adds `errorDisplayMode`, `revalidateMode`, `errorPlacement`, `errorContainer`,
`reserveErrorSpace`, `showAllErrors`, `maxErrorsPerField`, `validatorPriority` and
`onMissingMessage`. Messages take `{label}`, `{value}`, `{actualLength}`, plurals and functions.

It also adds `errorSummary.title`, `showOn`, `perField`, `linkItems` and `updateHash`,
`formState.errorCount`, `scrollOffset`, `liveAnnouncements`, `announce()`, `setFieldError()`,
`clearFieldError()`, `hasErrors()` and `war-form-errors-change`. `war-form-invalid` can be cancelled
to leave the focus where it is, and `getErrors()` answers a frozen copy.
