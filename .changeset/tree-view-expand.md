---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
---

`war-tree-view`: expansion events with refusal (`war-before-expand` and its pairs), methods that open, close and reveal nodes, `expandToDepth`, `expandTrigger`, animation, selection and search that open the way to a node, saved open nodes (`persistExpansion`), a `staleKeyPolicy` for new data and faster long trees. `expandAll` and `collapseAll` now make one `war-expanded-change`; their first call loads their code, so await `updateComplete` before reading the result.
