---
"@warlockcode/warui": minor
"@warlockcode/warui-core": minor
"@warlockcode/warui-react": minor
"@warlockcode/warui-angular": minor
"@warlockcode/warui-vue": minor
---

War property grid: declared defaults and dirty state per property. New: `hasDefault`, `getDefaultValue`, `isNonDefault`, `getNonDefaultPaths`, `highlightNonDefault`, `getOriginalValue`, `isPathDirty`, `trackDirty`, `acceptChanges`, `markDirty`, the descriptor field `hasDefault`, and the events `war-non-default-change`, `war-dirty-paths-change` and `war-changes-accepted`.

Changed since 2.1.0-rc.1:

- `defaultValue: undefined` written in a descriptor is now a declared default: the row counts as changed when it has a value, and reset writes `undefined`. Leave the key out for "no default".
- `getDirtyPaths()` returns the paths sorted; `getDirtyPaths({ format: 'dot' })` returns them as text.
- A screen reader hears "changed" (it was "modified") on a row that differs from what was loaded.
- A row that differs from what was loaded has a dotted underline under its name, on by default. `trackDirty = false` turns it off.
