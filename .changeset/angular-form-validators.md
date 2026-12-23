---
'@warlockcode/warui-angular': minor
---

Opt-in element validity for Angular forms: add `provideWarFormValidators()` (or the `WAR_FORM_VALIDATORS` token) and every form wrapper reports `{ war: message }` while its element is invalid, and `PENDING` while the element is still checking. Without the provider nothing changes. It may become the default in the next major version.
