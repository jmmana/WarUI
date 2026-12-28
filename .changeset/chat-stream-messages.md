---
'@warlockcode/warui-core': patch
'@warlockcode/warui-react': patch
'@warlockcode/warui-vue': patch
'@warlockcode/warui-angular': patch
---

`war-chat`: a streamed message is no longer lost when `messages` is also passed, and `useWarChatStream().stream()` resolves with that message again. The React, Vue and Angular wrappers write `messages` only when the app gives a new array, or changes the items of the one it gave. Keep the array in state (or memoize it): an array built again on every render is a new conversation and replaces what the chat holds.
