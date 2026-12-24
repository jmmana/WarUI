---
"@warlockcode/warui": patch
---

War data view: `virtualization.columns` draws only the columns of a table that are in view, with `columnOverscan` around them, and reports them in a `visible-column-range-change` event. A column with `pinned: true` is always drawn and stays at the start edge. Give columns a width in px or rem; any other counts as 150 px.
