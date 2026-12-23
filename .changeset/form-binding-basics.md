---
'@warlockcode/warui': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

war-form binds fields by path: `register()`, `mode` and `defaultFieldMode`, `defaultValues`,
`defaultValue` and `defaultPrecedence` with `getDefaultValue()`, `getValues(path)`, quoted bracket
keys, `normalizePath()`, `checkboxMode`, `subscribeField()`, `getFieldState()`, `WarFieldController`
and `createFieldBinding()`, and the React hooks `useFieldState`, `useFieldValue` and `useWarField`.

Native number and range fields now give text unless they start as a number or use `valueAsNumber`, a
file input gives its `FileList`, and `formatOn: 'input'` is now `'change'`.
