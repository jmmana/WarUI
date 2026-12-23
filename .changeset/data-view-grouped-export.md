---
'@warlockcode/warui': patch
---

`war-data-view`: new `exportAllGroups(options)` exports every page of server groups; it emits `war-group-export-progress` after each page and stops through `options.signal`. `exportGroupedView` on server groups writes what has been loaded. The group panel, index bar, tree, detail and group checkbox labels can now be translated through `messages` (`group.*` keys).
