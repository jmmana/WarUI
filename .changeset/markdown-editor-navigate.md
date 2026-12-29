---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
---

Markdown editor: outline, go to line and footnote jumps. `show-outline` lists the headings; `scrollToHeading()`, `activeHeadingId`, `insertTableOfContents()`, `goToLine()`, `openGoToLine()`, `getLineCount()`, `goToFootnoteDefinition()`, `goToFootnoteReference()` and `jumpFootnote()` are new, and `getOutline()` entries carry `slug` and `offset`. Footnote and table of contents links work in the preview. Texts in English and Spanish.

Keys: with `shortcutsEnabled`, `Mod+G` opens the go to line bar, and `F12` or `Alt+Enter` jump only while the caret is on a footnote.
