---
'@warlockcode/warui': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

MultiSelect forms (#407): `submitFormat`, `submitDelimiter`, `dirtyCompare`, `resetValue`, `reset()`, `setInitialValue()`, `validate()`, `pending`, `showCounter`, `showAllErrors`, `invalid`, `schemaAdapter` with `getMultiSelectSchemaAdapter()`, `getMultiSelectRhfProps()`, `creatable`, `createPattern`, `createMaxLength` and `labelField`. `errorTemplate` receives the rule's numbers, `errorMessages` words the entry errors, a form reset also clears the typed text and closes the list, and orphan values are marked on their chips.

`getMultiSelectRhfProps()` keeps a change that a controlled wrapper would write back over.
