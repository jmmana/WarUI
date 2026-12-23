---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

war-form: per-field `isEqual`, `parse` and `format` (`fields`), undo and redo (`history`), `keepValuesOnUnmount` and `unregister()`, `initialValues` as a function that loads them, `idKey`, `arrayDirtyMode` and `getArrayChanges()`, `exportState()` and `importState()`, opt-in drafts (`persist`), the React hook `useFormSelector`, the headless `createFormStore()` (`components/form/form-store`) and the local `devtools.renderInspector()` (`components/form/form-devtools`). Native fields show `initialValues` as the form connects. The message catalog now loads with the form code, so the first load is smaller. `getValues()` and `getErrors()` answer at once instead of returning a promise.
