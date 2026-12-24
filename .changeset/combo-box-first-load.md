---
'@warlockcode/warui': patch
---

`war-combo-box` loads a little less code on first paint: the reference plugins are no longer part of the element's first load.

Fix: text typed in `war-combo-box` while the code of its data source is still loading is now requested when the code arrives, with a loading row meanwhile and the load error if it cannot be downloaded. Before, it took another keystroke.
