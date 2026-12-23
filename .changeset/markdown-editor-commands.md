---
'@warlockcode/warui': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-vue': minor
---

war-markdown-editor: command API, downloaded when a command first runs, with the built-in formatting commands.

New methods: `execute`, `canExecute`, `getCommand`, `listCommands`, `registerCommand`, `unregisterCommand`, `wrapCommand`, `resetCommand`, `queryState`, `getActiveStates`, `transaction`, `beginUndoGroup`, `endUndoGroup`.

New events: `war-beforecommand`, `war-aftercommand`, `war-commanderror`, `war-activestatechange`.

Undo and redo now restore the selection.
