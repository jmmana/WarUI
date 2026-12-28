---
"@warlockcode/warui": minor
"@warlockcode/warui-react": minor
"@warlockcode/warui-vue": minor
"@warlockcode/warui-angular": minor
---

`war-diagram`: `exportNode` draws your own content of a node, such as the HTML
slotted over it, in SVG and PNG exports. It receives `{ node, width, height,
element }` and returns SVG with `0 0` at the node's top left corner, or nothing
to keep the default drawing. The result is cleaned like the rest of the file:
no scripts, handlers or outside links.

The drawing replaces the label of a shape, and the title and rows of a table.
