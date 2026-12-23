---
'@warlockcode/warui': patch
'@warlockcode/warui-react': patch
'@warlockcode/warui-angular': patch
'@warlockcode/warui-vue': patch
---

war-form rules run in the order they are declared, `order` moves one, and `validationStrategy`
(`firstError` or `all`) says whether a check stops at the first broken rule. `getFieldState()` adds
`firstError`.
