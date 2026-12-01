# TreeView data model: adjacency source, validation and sibling order

Live examples for TREE-A01-F07, F08 and F09 (parent epic #323, issue #324). Each file exports
`mount(container)` and uses `TreeData` from `@warlockcode/warui-core`.

| Feature | Example | API |
| --- | --- | --- |
| F07 Adjacency-list source | `adjacency-source.ts` | `dataShape: 'adjacency'`, `edges`, `edgeSource`, `edgeTarget`, `edgeOrder`, `rootKeys` |
| F08 Structural validation | `validation-diagnostics.ts` | `validate`, `cyclePolicy`, `orphanPolicy`, `duplicateKeyPolicy`, `onDataError`, `getDiagnostics()` |
| F09 Sibling order | `sibling-order.ts` | `nodeOrder`, `nodeOrderDirection` |

## Adjacency source (F07)

- `edgeSource` and `edgeTarget` default to the fields `from` and `to`; both also accept a function.
- Nodes with no incoming edge are roots. `rootKeys` shows only the listed nodes as roots; an empty
  or missing list means auto-detect.
- Sibling order follows `edgeOrder` (a field or function) and falls back to edge array order.
- An edge that references an unknown node is ignored and reported as `DANGLING_EDGE`. Repeated
  edges are reported as `DUPLICATE_EDGE`. A self-loop is reported as `CYCLE`.
- When a node has several incoming edges the last one wins (`MULTIPLE_PARENTS` warning), so adding
  an edge reparents its target. Deleting an edge turns the target into a root.

## Validation (F08)

Diagnostics have the shape `{ code, severity, keys, message }`.

| Code | Severity | Meaning |
| --- | --- | --- |
| `CYCLE` | error | Parent loop, including self-references. |
| `ORPHAN` | error | Flat node whose parent key is unknown. |
| `DUPLICATE_KEY` | error | Two nodes share a key. |
| `DANGLING_EDGE` | error | Edge points to an unknown node. |
| `DUPLICATE_EDGE` | warning | The same edge appears twice. |
| `MULTIPLE_PARENTS` | warning | A node has several incoming edges. |

Policies: `cyclePolicy` is `breakAtEntry` (default; the first node of the cycle found becomes a
root and the rest stays below it) or `reject`. `orphanPolicy` is `root` (default), `drop` or
`reject`. `duplicateKeyPolicy` is `first` (default), `last` or `reject`. With `reject`, the previous
valid tree stays in place and the matching `dataError` has `fatal: true`. Cycle detection visits
each node once, so it terminates on any input.

**Warning:** `validate: false` skips every check. Invalid input then has undefined behaviour; the
tree still terminates, but affected nodes can silently disappear.

## Sibling order (F09)

`nodeOrder` is a field name or a comparator `(a, b) => number`. Ordering applies within each
parent and is stable, so ties keep source order. Missing values sort last in both directions;
numbers sort before text. `nodeOrderDirection: 'desc'` also negates a comparator. Nodes expose
`posInSet` and `setSize` for `aria-posinset` and `aria-setsize`, and keep their `key`, so a
keyed renderer does not remount them after a reorder.