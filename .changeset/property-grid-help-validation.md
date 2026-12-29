---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-property-grid` description panel: `descriptionPanel.showValidation`, off by
default, lists the errors and warnings of the focused value, with
`validationPlacement` and `validationSeverity`. `validate` may also return
results with a `severity`; a warning does not reject the value. The splitter
takes a finger, and a size that is not a number falls back to the default.

Fixed, as the browser proof found: a panel size over 10rem was capped, a single
long word overflowed the panel and a drag whose release was lost kept following
the pointer.
