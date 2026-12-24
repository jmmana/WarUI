---
"@warlockcode/warui": patch
---

War data view: `virtualization` (item heights and sizes, overscan, the visible range and its event) and `applyTransaction()` now work when only the component is imported. Their code arrives when first used; the first `applyTransaction()` call made without it is applied on arrival and reports zero counts.
