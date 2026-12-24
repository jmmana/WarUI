---
'@warlockcode/warui': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-form`: `duplicateSubmitStrategy` says what a submit does while one is on its way (`ignore`, the
default and what it did before; `queueLatest`; `allow`), `onSubmitIgnored` tells of the ones that will
not be sent, and `formState.acceptedSubmitCount` counts the ones that were.
