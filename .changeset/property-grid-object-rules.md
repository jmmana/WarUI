---
'@warlockcode/warui': minor
'@warlockcode/warui-core': patch
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-property-grid` rules: `setSchema`, `schemaMessageOverrides` and `aria-required` on required cells. With several objects the rules run against each one: `multiObjectAggregation`, `multiObjectCommitPolicy`, `war-partial-apply`, `objectIndexes` in `war-validation-change` and `getErrorsByObject`.

Behaviour change: with several objects, a row whose values differ shows no error until a value is written, and the message says how many objects fail.
