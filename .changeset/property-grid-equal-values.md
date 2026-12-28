---
'@warlockcode/warui': patch
---

`war-property-grid` lost a change in `getDiff`, `getDirtyPaths`
and `acceptChanges` when an earlier property had changed to the
same number, text or boolean.
