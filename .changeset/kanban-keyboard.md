---
'@warlockcode/warui': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
'@warlockcode/warui-core': patch
---

`war-kanban` keyboard: navigation options (`keyboard`), lane crossing and range selection, controls inside a card, column headers and locked columns, focus restore, `announce()`, refused moves (`canDrop`, `war-move-blocked`), `moveTimeout`, grid semantics and focus ring tokens.

Changed since 2.1.0-rc.1:

- An interactive board has one tab stop: the first column no longer takes `tabindex="0"` while a card holds it.
- A drop on a full column (or one `canDrop` refuses) keeps the card lifted instead of ending the move.
- A column's accessible name always includes its card count, and says when it is collapsed.
- A change the data adapter cannot store is refused before `war-card-move` and the other change events fire.
