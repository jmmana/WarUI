---
'@warlockcode/warui': patch
---

`war-chat-message` and `war-chat` with `waiting="skeleton"` load `war-skeleton` themselves, so the placeholder is drawn without importing it.
