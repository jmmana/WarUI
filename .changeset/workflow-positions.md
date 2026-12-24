---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-vue': minor
'@warlockcode/warui-angular': minor
---

`war-workflow-designer` keeps where the user puts a step: drag it, press Alt and an arrow, or call `moveStep()`. Undo and redo cover moves and can be turned off with `options.history.enabled`; `canUndo()` and `canRedo()` say what is left. Paste lands beside what was copied, under `options.clipboard`, and `war-copy` and `war-paste` report the ids.
