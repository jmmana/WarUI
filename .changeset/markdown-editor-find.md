---
'@warlockcode/warui': minor
'@warlockcode/warui-core': minor
---

Markdown editor: find and replace. `Mod+F` and `Mod+H` open a bar with match case, whole word, ignore accents and regular expression options; `openFind()`, `closeFind()`, `findNext()`, `findPrevious()`, `findMatches()`, `openReplace()`, `replaceCurrent()` and `replaceAll()` (one undo step), with the `war-find-change` and `war-replace` events.

Keys: with `shortcutsEnabled`, focus inside the editor makes `Mod+F` and `Mod+H` open the editor's own bar instead of the browser's find and history; set `keyBindings.find` or `keyBindings.replace` to another key, or to an empty string to leave the browser's. No key of the editor changed its meaning. The texts come in English and Spanish, and the options of a search are `matchCase`, `wholeWord`, `ignoreDiacritics` and `useRegex`.
