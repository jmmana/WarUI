---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-vue': minor
'@warlockcode/warui-angular': minor
---

`war-workflow-designer` moves the whole selection with a drag or `moveSelection()` and reports it with `war-move-start`, `war-move` and `war-move-end`; `options.draggable`, `dragThreshold` and `liveRerouting` adjust it. Alt and an arrow now nudge 1 unit, 10 with Shift (`nudgeStep`, `nudgeStepLarge`, `nudgeUsesGrid`, `nudge()`). `WorkflowStep.locked` keeps a step in place.
