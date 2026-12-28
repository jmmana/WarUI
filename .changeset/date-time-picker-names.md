---
'@warlockcode/warui': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-vue': minor
'@warlockcode/warui-angular': minor
---

`war-date-time-picker` names and descriptions: the field takes the element's `aria-label` and `aria-describedby` and always has a name; `required` reaches segments and the native input; with a `locale`, day names follow its word order; `dayLabelFormatter` replaces the name of a day.

Changed since 2.0.0:

- An `aria-label` on the element now wins over `label` as the name of the field.
- Day names in a non-English `locale` follow that locale's word order.
