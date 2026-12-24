---
'@warlockcode/warui': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-property-grid` history: undo and redo are announced (`history.announce`, `history.announceFormatter`), `historyIgnore` on a property, `history.ignoreCategories` and `history.filter` keep changes out of the history, `history.revalidateOnUndo`, `history.adapter` and `history.scope` hand the history to the undo manager of the app, `history.collectionStrategy` and the `war-collection-change` event for lists.

Changed: the message after an undo or a redo of one value now says the value ("Undid change Width to 120"). Undo and redo of an added, removed or moved item put the same item back.
