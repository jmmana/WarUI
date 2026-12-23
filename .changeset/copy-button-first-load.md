---
'@warlockcode/warui': patch
---

war-copy-button: the confirmation, the `beforeCopy` hook and the timed clipboard clearing load when `confirm`, `beforeCopy` or `clearAfter` is set. A copy asked for before that code arrives waits for it; if it cannot load, nothing is copied (`canceled` or `before-copy`), and a clipboard that cannot be cleared is reported with `war-copy-clear`.
