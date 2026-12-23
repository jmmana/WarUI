---
'@warlockcode/warui': minor
---

WarUI.Blazor: opt-in element validity for `EditForm`. Add `<WarElementValidator />` inside a form and its WarUI controls add their own messages (required, custom and async checks) to the `EditContext` and take the field CSS classes. Without it nothing changes.
