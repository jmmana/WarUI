---
'@warlockcode/warui': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

React, Angular, Vue and Blazor wrappers for `war-avatar-group`, `war-chip-group` and `war-chip-input`.

Fixed: the value binding of several wrappers never received the user's choice. It does now:
Angular forms and Vue `v-model` for chip group, color picker, date-time picker and tree view;
Blazor `ValueChanged` for those four and for dropdown, dropdown button, split button and context
menu; a controlled React chip group, date-time picker and tree view keep their value. The tree
view's value is now the list of selected keys (checked keys with `checkboxes`): the Blazor `Value`
of `WarTreeView` changes type from `string?` to `JsonElement?`, and in Angular and Vue it is
`string[]`.

Changed: the Angular form value of `war-checkbox`, `war-switch` and `war-toggle-button` is now a
boolean, and of `war-tri-state-checkbox` its state. Before, `ngModel` and `formControl` read the
constant submit value (`"on"`) and writing `true` did not check the box; code that reads `"on"`
must change. Writing the form value sets `checked`, `pressed` or `state` on the element, so the
element follows the form (it raises its `change` event for those writes too). `value` stays a
plain input with the submit value. Vue adds `v-model:checked`, `v-model:pressed` and
`v-model:state`, and a boolean `v-model`; a text `v-model` still carries the submit value.
Blazor adds `@bind-Checked`, `@bind-Pressed` (both `bool?`) and `@bind-State`.

