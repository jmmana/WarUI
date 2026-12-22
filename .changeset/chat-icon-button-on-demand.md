---
'@warlockcode/warui': patch
---

`war-chat` alone no longer registers `war-icon-button` until message actions are drawn (the composer still imports it). Code that relied on `war-chat` to register it must import `war-icon-button` itself.
