---
'@warlockcode/warui': patch
'@warlockcode/warui-core': patch
'@warlockcode/warui-react': patch
'@warlockcode/warui-angular': patch
'@warlockcode/warui-vue': patch
---

war-form adds `errorDisplayMode`, `revalidateMode`, `errorPlacement`, `errorContainer`,
`reserveErrorSpace`, `showAllErrors`, `maxErrorsPerField`, `validatorPriority` and
`onMissingMessage`. Messages take `{label}`, `{value}`, `{actualLength}`, plurals and functions.

It also adds `errorSummary.title`, `showOn`, `perField`, `linkItems` and `updateHash`,
`formState.errorCount`, `scrollOffset`, `liveAnnouncements`, `announce()`, `setFieldError()`,
`clearFieldError()`, `hasErrors()` and `war-form-errors-change`. `war-form-invalid` can be cancelled
to leave the focus where it is, and `getErrors()` answers a frozen copy.
