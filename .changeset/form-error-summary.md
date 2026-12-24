---
'@warlockcode/warui': patch
'@warlockcode/warui-core': patch
'@warlockcode/warui-react': patch
'@warlockcode/warui-angular': patch
'@warlockcode/warui-vue': patch
---

war-form's `errorSummary` also takes `{ enabled, position, includeWarnings }`, adds
`<war-form-error-summary>` (with React, Angular, Vue and Blazor wrappers) and `summary`, and lists the
errors in the order of the page.
