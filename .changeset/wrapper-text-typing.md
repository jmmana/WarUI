---
'@warlockcode/warui': patch
'@warlockcode/warui-react': patch
'@warlockcode/warui-vue': patch
'@warlockcode/warui-angular': patch
---

Typing in a controlled text box, masked input or markdown editor no longer loses or reorders characters in the React, Vue and Angular wrappers. The React wrappers no longer report their own write of the old value as a new choice. New `answerWait` property (milliseconds, default 0) for apps that answer later without a wrapper.
