---
'@warlockcode/warui-angular': patch
'@warlockcode/warui-vue': patch
---

Form binding fixes for the toggle wrappers.

- Angular: `[required]` on the switch, checkbox and tri-state checkbox wrappers now makes a form
  control invalid while it is off, with the same `required` error as Angular's own validator.
  The tri-state is satisfied by `checked` (and `indeterminate` with `allowIndeterminateAsValid`).
- Vue: a text `v-model` on the tri-state checkbox now takes the new value on every click; it was one
  click behind.
