---
"@warlockcode/warui": minor
"@warlockcode/warui-react": minor
"@warlockcode/warui-vue": minor
"@warlockcode/warui-angular": minor
---

`war-diagram`:

- Every built-in text (names read by screen readers, announcements, the default
  export title and description, scrollbars, the table editor) now goes through
  the messages dictionary and is translated to Spanish. In English nothing
  changes, except that counts of one are singular ("1 node").
- `resetPathButton` (`reset-path-button="false"`) hides the "Reset path" button;
  the R key on the focused connector still resets. The label has the part
  `reset-path-label`.
- New event `war-node-drag` `{ id, node, ids }`, at most once per frame while
  nodes are dragged with the pointer.
- The minimap draws each node in its own `style.fill` when it has one.
- The wheel zooms or pans over interactive HTML inside a node; a scrollable
  element inside the node still scrolls by itself.
