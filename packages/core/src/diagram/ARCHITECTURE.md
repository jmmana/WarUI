# WarDiagram core contract

The `@warlockcode/warui-core/diagram` model is framework-independent and has no DOM, Lit, browser, or renderer dependency. It owns graph data, viewport math, command history, and versioned document persistence. The future `<war-diagram>` element adapts DOM input and rendering to these contracts; it does not own a second graph model.

## Graph model

- `DiagramModel` stores nodes and connectors by stable string IDs and returns defensive JSON copies.
- A node has a type, model-space rectangle, optional node-local ports, and optional JSON data.
- A port has a node-local point and optional input, output, or bidirectional direction.
- A connector refers to source and target node/port IDs; optional routing points use model coordinates.
- Connector endpoints must resolve when the connector is added. Removing a node also removes attached connectors.
- Geometry values must be finite; node dimensions cannot be negative. Zero-size nodes remain valid for import and layout workflows.

## Shapes

- A node names its outline with `shape`; `shapeParams`, `style.cornerRadius` and `path` refine it. All of it is plain JSON and round-trips through the model.
- `DiagramShapeRegistry` maps names (case-insensitive) to `DiagramShapeDefinition` objects. A definition returns SVG path data for a `width` by `height` box and may add stroke-only decoration, a text region, anchors, an outline intersection, a parameter schema and catalogue metadata.
- A missing shape draws `rectangle`. An unknown name also draws it and reports one warning per name through `onWarning`.
- Only the basic set is in the base bundle. `flow.*` and `geo.*` definitions live in their own modules and load through `registry.load()`; `resolve()` reports them as `pending` until then, so renderers can request the set and draw a rectangle meanwhile.
- `getDiagramNodeGeometry` is the single entry point for renderers: it resolves parameters and radii, and caches the result by shape, size and parameters. Geometry must therefore depend only on the context it receives.
- Outline intersection is generic: `path.ts` parses path data into absolute move, line and cubic commands (arcs and quadratic curves are converted), flattens the first subpath and intersects a ray from the node centre. A definition can override it with `intersect`.
- `path.ts` validates untrusted path data without touching the DOM and caps its length.
- Size limits (`minWidth`, `maxWidth`, `minHeight`, `maxHeight`) are applied by `resolveDiagramNodeSize`; when a minimum exceeds its maximum the minimum wins. The model itself stores what it is given.

## Styles

- `style.ts` resolves the node style cascade (theme, shape defaults, named classes, node style, then state styles) and reports the layer each value came from.
- Paint values come from documents and are treated as untrusted: `sanitizeDiagramPaint` rejects anything that could load a resource or leave its declaration.

## Connector routes

- `routeDiagramConnector` turns a connector and its two nodes into a `DiagramRoute`: points, path data and the position and direction of both ends. It is pure and knows nothing about rendering.
- A fixed end uses its port position and the side nearest to it; a floating end uses the outline intersection (straight and polyline routes) or the anchor of the side facing the other node (orthogonal and bezier routes).
- Orthogonal routing joins the two sides with at most four bends and does not avoid obstacles; obstacle avoidance is a separate, later router that can replace `routeDiagramOrthogonal`.
- Connectors that share both nodes are spread by `groupDiagramParallelConnectors`: straight ones become arcs whose middles are exactly `parallelSpacing` apart; self-loops grow with their index.
- End decorators are described by `getDiagramDecorator` with their tip at the origin; the drawn line is shortened by the decorator inset, while the reported route ends stay on the node outline.

## Viewport

- `DiagramViewportState` is `{ x, y, zoom, width, height }`; translation and dimensions use CSS pixels, zoom is screen pixels per model unit.
- Model-to-screen mapping is `screen = model * zoom + translation`; the inverse is used for pointer conversion.
- Pan deltas are screen pixels. Anchored zoom preserves the model point under the supplied screen point and clamps to explicit limits.
- Fit operations accept model-space rectangles. Empty selection is a no-op. Resize preserves the model coordinate at the viewport centre.
- These functions are pure: the input state is never mutated. The visual component remains responsible for reading container geometry.

## Commands

- A `DiagramCommand` has synchronous `execute` and `undo` operations and an optional label.
- `DiagramCommandStack.execute` applies a command, truncates a redo branch, and retains a bounded history (default 100).
- Undo and redo return `false` when no operation is available. Clearing history does not change the model.
- Grouping, asynchronous commands, and change events are not part of this first contract.

## Persistence

- `serializeDiagram` writes JSON with `version: 1`, a model snapshot, and an optional viewport.
- `deserializeDiagram` validates the version and graph references and returns a normalized defensive snapshot.
- Unknown versions, malformed JSON, and invalid graph structures raise `DiagramSerializationError`; persistence never accesses browser storage.
- Future schema changes require an explicit versioned migration path.

## `<war-diagram>` adapter boundary

The element will translate pointer, keyboard, resize, and accessibility events into core calls and render the resulting model and viewport. It may keep transient interaction state, but graph mutations must go through the model/commands. It may persist the returned JSON only when the host requests it. CSS, colors, focus, ARIA, and rendering stay outside `packages/core/src/diagram/`.
