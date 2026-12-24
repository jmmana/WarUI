---
'@warlockcode/warui': minor
---

`war-data-view` long exports (DATA-A12 F21): `exportDataAsync` writes CSV part by part (`writable` streams it without keeping it), takes a `retry` policy and `partialOnError`, emits `war-export-error`, cancels at once even if the source ignores the signal, reports the time left and announces each quarter and a cancellation.
