---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

Add `war-workflow-designer`: a step-by-step workflow editor drawn on `war-diagram`, with an outline view, a read-only run view and wrappers for React, Angular, Vue and Blazor. Editing, validation, the properties panel and the canvas tools download when first used.

The `war-diagram` minimap now stays a frame when the visible area is larger than the diagram.

It deletes with a choice of what happens to the connections (`cascade`, `bridge`, `block` or `detach`), cuts, renames steps in place and keeps several changes as one with `transaction()`. `getHistory()` reads the edits.
