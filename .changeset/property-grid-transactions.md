---
'@warlockcode/warui': minor
'@warlockcode/warui-react': minor
'@warlockcode/warui-angular': minor
'@warlockcode/warui-vue': minor
---

`war-property-grid` transactions and history control: `beginTransaction`, `commitTransaction`, `rollbackTransaction`, `isInTransaction`, `transaction(label, run)`, `clearHistory`, `history.resetOn`, `history.perObject`, `war-history-branch-discarded`, and `index`, `length` and `reason` in `war-history-change`, which is now sent at each change instead of after the next draw.

Changed since 2.1.0-rc.1: `transaction(run)` with an async `run` used to throw; it now keeps the transaction open until the promise ends. Writes show at once, edits the user makes meanwhile join it, and a rejection or a refused write made by code rolls it back.
