---
'@warlockcode/warui': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-vue': minor
'@warlockcode/warui-angular': minor
---

`war-date-time-picker`: `keyboard-pattern="apg"` (Escape stays in the picker when it closes, steps down a view or drops a half range; Ctrl+ArrowUp steps up; `today` only moves the focus; day moves within a month are not announced) and `disabled-focus-policy` (`skip` or `focusable`). Nothing changes without them, except that `war-open-change` now gives the reason `escape`.
