---
'@warlockcode/warui': patch
'@warlockcode/warui-react': patch
'@warlockcode/warui-vue': patch
'@warlockcode/warui-angular': patch
---

Typing in a controlled text box, masked input or markdown editor in the React, Vue and Angular wrappers, and in the React text area, no longer loses or reorders characters. In React, a refused edit goes back after about 100 ms instead of at once. The React wrappers no longer report their own write of a value as a new choice. New `answerWait` property (milliseconds, default 0) on the text box, masked input and markdown editor, for apps that answer later without a wrapper.
