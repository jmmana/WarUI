---
'@warlockcode/warui': minor
---

`war-data-view` untrusted state (DATA-A12 F22): slices of the wrong shape and prototype keys are dropped, facets and the filter expression may only name `validation.allowedColumns`, filter expressions are limited (`maxFilterDepth`, `maxFilterNodes`), `validation.strict` refuses the whole state, and a rejection is announced.

Changed since 2.0.0:

- A page size above `maxPageSize` is lowered to it (it used to drop the page).
- A filter expression deeper than 20 levels or with more than 1,000 parts is refused unless the limits are raised.
- A state from a newer version is reported as such.
