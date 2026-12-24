---
'@warlockcode/warui': patch
---

The data view sets `part="row"`, `"cell"` and `"header-cell"` in every list, not only when a theme option is used. The cell that holds an item's content is also `content`.

`facet-range-max`, `facet-date-from`, `facet-date-to`, `group-error`, `group-skeleton` and `group-more-row` join the documented part names, and the group totals the server sends have the `aggregates` part.
