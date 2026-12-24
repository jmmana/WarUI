---
'@warlockcode/warui': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-markdown-editor`: scroll sync follows the preview too, stays on the right content when source lines wrap, and runs once a frame. New: `syncScrollLocked`, `syncScrollDirection="none"`, and the `war-previewscrollsync` and `war-scrollsyncchange` events.

Click to locate: `jumpTrigger` chooses the click, the caret lands on the word, Alt+Enter and `locateElement()` do it without a pointer, and `war-previewactivate` also carries `line` and `column`.

`setSelection()` now works while the source has the focus.
