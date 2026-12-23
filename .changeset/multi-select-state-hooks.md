---
'@warlockcode/warui': patch
---

`war-multi-select`: `data-invalid`, `data-user-invalid` and `data-pending` follow the state from the first draw; `data-invalid` keeps meaning that an error is shown (use `:invalid` for a failing rule). A check no longer stays pending after its validators are removed, and an invalid field shows a sign beside the colour.
