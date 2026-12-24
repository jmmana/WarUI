---
'@warlockcode/warui': minor
---

`war-data-view` long exports (DATA-A12 F21): `exportDataAsync` writes CSV part by part (`writable` streams it without keeping it), takes a `retry` policy and `partialOnError`, emits `war-export-error`, takes `useWorker` (CSV written in a worker, main thread as fallback), cancels at once even if the source ignores the signal, reports the time left and announces each quarter and a cancellation.
