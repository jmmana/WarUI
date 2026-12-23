---
'@warlockcode/warui': patch
---

Rich text editor, controlled `value`: a late echo of a change no longer leaves a selection that the next key replaces. With the new `answerWait` property (milliseconds, 0 by default) typed content stays on screen while the app answers, echoes change nothing and a different value wins; our React, Vue and Angular wrappers turn it on, so a change the app refuses by not answering is then undone after that wait, not at once.
