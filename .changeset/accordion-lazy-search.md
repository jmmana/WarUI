---
'@warlockcode/warui': patch
---

`war-accordion-list` downloads the matching and highlighting code only when search is used (`searchable`, `searchQuery`, `filterPredicate`, `matchNavigation` or `highlightMatches`). Text typed while it loads is kept and applied when it arrives. `accordion/full` still includes it.
