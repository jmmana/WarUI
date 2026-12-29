---
'@warlockcode/warui': minor
---

`war-property-grid`: validation and error reporting through `createPropertyGridApi`. Descriptors take `validation` and `itemValidation` (required, ranges, pattern, length, unique, own and async validators, conditions), and the API takes a `validation` option for triggers, display gating, commit blocking, messages, cross-property and object rules, the error summary, navigation and server errors. The first load does not change.
