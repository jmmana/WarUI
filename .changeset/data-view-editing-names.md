---
'@warlockcode/warui': minor
---

`war-data-view` editing takes the names of the specification as well: `editMode: 'popup'` and `'form'`, `popupTitle`, `popupEditorOptions`, `formEditorPosition`, `formLayout`, `openEditor()`, `closeEditor()`, `resetItem()`, `trackChanges`, `dirtyIndicator`, `validationMessages`, `asyncValidator`, `dataAdapter`, `optimisticUpdates` and the `war-editor-open`, `war-validation-change`, `war-item-hidden` and `war-item-transfer` events. An item being created now stays visible under a filter or search until its editor closes, and `war-item-hidden` says when they then hide it. The `popup` editor is modal: focus goes in and stays in, Escape cancels and focus returns to where it was.
