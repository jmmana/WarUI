---
'@warlockcode/warui': patch
---

war-data-pager: the list target code (`for`) and the prefetch code (`prefetch`) load only when set. Both apply after `updateComplete`; the `full` entry needs no wait.
