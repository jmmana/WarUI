---
"@warlockcode/warui": minor
"@warlockcode/warui-core": minor
"@warlockcode/warui-react": minor
"@warlockcode/warui-vue": minor
"@warlockcode/warui-angular": minor
---

`war-diagram`:

- With `connector-editing`, the ends of a selected connector slide along the
  border of their node with the pointer or the arrow keys. The place is saved as
  `offset` (0 to 1) next to `side`, and `war-connector-route-change` carries
  `source` and `target`. Ends bound to a port keep their port.
- `style.strokeGradient` blends a connector from the source colour to the target
  colour, also in exports.
- Exports keep references that the browser writes quoted, `url("#id")`.
