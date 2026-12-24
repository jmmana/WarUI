---
'@warlockcode/warui': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

war-form has its form model: `formState`, `getValue()`, `getInitialValues()`, dirty and touched
tracking, `setTouched()` and `touch-on`, `setValue()` options, `batch()`, `fieldArray()` with stable
keys, `resetField()`, `reset()` options, `setInitialValues()`, `getDirtyValues()`, `snapshot()` and
`restore()`, `subscribe()` with selectors and topics, `missing-paths`, `WarForm.create()` and the
`onValuesChange`, `onReset`, `onBlur` and `onRestore` callbacks. Writes now happen at once when the
form code is already loaded, and a dot inside a key is written `\.`.
