# WarDiagram core contract

The `@warlockcode/warui-core/diagram` model is framework-independent and has no DOM, Lit, browser, or renderer dependency. It owns graph data, viewport math, command history, and versioned document persistence. The future `<war-diagram>` element adapts DOM input and rendering to these contracts; it does not own a second graph model.

## Graph model

- `DiagramModel` stores nodes and connectors by stable string IDs and returns defensive JSON copies.
- A node has a type, model-space rectangle, optional node-local ports, and optional JSON data.
- A port has a node-local point and optional input, output, or bidirectional direction.
- A connector refers to source and target node/port IDs; optional routing points use model coordinates.
- Connector endpoints must resolve when the connector is added. Removing a node also removes attached connectors.
- Geometry values must be finite; node dimensions cannot be negative. Zero-size nodes remain valid for import and layout workflows.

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
