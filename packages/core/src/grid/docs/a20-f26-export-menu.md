# GRID-A20-F26 Built-in export and import toolbar menu

Optional menu button that combines export formats, scope, Import and Print. `createExportMenu(grid, options)` is framework-free and returns `{ element, open, close, update, destroy }`. The `toolbar` slot of `dom-root.ts` is not owned by a mount path in core, so the helper is appended to any toolbar by the host.

## API
| Option | Default | Meaning |
| --- | --- | --- |
| `formats` | all registered adapters | Adapter ids, shown in this order; unknown ids are skipped |
| `showScope` / `showImport` / `showPrint` | true | Entry toggles |
| `scope` | `visible` | Initial scope |
| `renderItem(item, el)` | none | Customize each entry |
| `locale`, `messages` | English | Grid i18n bundle plus per-key overrides (`exportMenu.*`) |
| `output` | `download` | `blob` or `string` returns the file in the `export` event |
| `onImport(file)`, `importMode` | parse, map, `commitImport` append | Replace or tune import |
| `onEvent` | none | `export`, `import`, `print`, `error` |

The adapter registry is read every time the menu opens (there is no change event), and again on `update()`.

## Keyboard
| Key | On button | In menu |
| --- | --- | --- |
| Enter, Space, ArrowDown | open, focus first item | activate item |
| ArrowUp | open, focus last item | previous (wraps) |
| Home / End | | first / last |
| Escape | | close, focus button |
| Tab | | close |

Roving tabindex; role=menu, menuitem, and menuitemradio inside a labelled group for scope. Selecting a scope keeps the menu open. "Selected rows" is `aria-disabled` with `aria-describedby` and `title` text when nothing is selected, and stays focusable.

## i18n keys
`exportMenu.button`, `.exportAs`, `.scope`, `.scope.visible|filtered|all|selected`, `.selectedDisabled`, `.import`, `.print`.

## Layout
Only WarUI tokens. Inline-logical offsets mirror in RTL (`dir=rtl` anchors to the inline end); the menu is capped to the viewport width and shifted back inside it.

## Limitations
Not wired into `createGrid` (no core mount path owns the toolbar slot). Import uses the parser registry without the mapping dialog unless `onImport` is given. The scope group is a flat radio group, not a nested popup.
