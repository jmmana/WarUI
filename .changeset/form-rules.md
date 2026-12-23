---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

war-form has built-in rules in `fields[path].rules` (`required`, `minLength`, `maxLength`,
`pattern`, `min`, `max`, `email`, `url`, `match`). `getFieldState()` gives `errors` with their keys
and `invalid`, and `war-form-field-validated` tells each check. Validators may return results or
lists of them, get `context.field` and `context.getValue()`, read frozen values, and a throw fires
`war-form-validator-error`.

`validateOn` may be set per field (`fields[path].validateOn`), `setValue` takes `validate: false`, and
the event says why it checked. `validateOn` has no default: without it fields are checked at submit and
again as they change; `'submit'` now checks only at submit.
