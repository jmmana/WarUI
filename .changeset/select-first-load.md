---
'@warlockcode/warui': patch
---

war-select: the code that requests options from `loader` (retries, timeouts, cache, streaming) loads when `loader` is set. If it cannot be loaded, the list shows the load error with its retry button and `war-load-error` is sent.
