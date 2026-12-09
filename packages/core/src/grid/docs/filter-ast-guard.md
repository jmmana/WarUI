# Filter and query AST validation (GRID-A29-F14)

Server-side row models send filters, sorts and row ranges as a typed, versioned AST, never as a raw query string. The AST has no SQL or NoSQL fragments: every value is a typed literal.

**Server-side authorization is mandatory. Client checks are never trusted.** Hiding a column, disabling a filter or running `validateFilterAst` in the browser only improves the user experience. Anyone can send a hand-made request, so the server must validate every request against the current user's permissions.

## Envelope (`filterAstSchemaVersion = 1`)
```json
{
  "schemaVersion": 1,
  "startRow": 0,
  "endRow": 100,
  "filterModel": {
    "type": "group", "op": "and",
    "children": [
      { "type": "condition", "field": "name", "operator": "contains", "value": "an" },
      { "type": "condition", "field": "age", "operator": "in", "value": [30, 40] }
    ]
  },
  "sortModel": [{ "field": "name", "direction": "asc" }]
}
```
`createServerRowRequest({ filterModel, sortModel, startRow, endRow })` builds a deep-frozen, JSON-safe copy. `filterAstJsonSchema` is the reference JSON Schema (structure only). Operators: `eq neq lt lte gt gte contains startsWith in isNull`.

## Validator rules
`validateFilterAst(request, { fieldAllowlist, ... })` returns `{ ok, issues: [{ code, path, message }] }`.

- `fieldAllowlist` maps a field to the operators allowed for the current user (plain object or `Map`; own properties only, so `__proto__` is an unknown field). Sort fields default to the same list; `sortableFields` narrows it.
- Rejects unknown node types (`unknown-node-type`), unknown keys, unknown or disallowed operators, unknown fields, schema version mismatch, invalid ranges and non-literal values (objects, functions, `NaN`, `Infinity`, over-long strings).
- Limits: `maxDepth` (8), `maxNodes` (100), `maxInListSize` (100), `maxSorts` (5), `maxRows` (1000), `maxStringLength` (256). The walk is iterative, so a deeply nested OR group cannot overflow the stack, and group and IN sizes are checked before their contents are visited.
- Codes: `invalid-request schema-version-mismatch invalid-range unknown-node-type unknown-key unknown-field unknown-operator operator-not-allowed invalid-value in-list-too-large max-depth-exceeded max-nodes-exceeded sort-not-allowed too-many-sorts invalid-sort`.

Respond with 400 for malformed requests and 403 when a field, operator or sort is not permitted for the user. `describeFilterAstResponse(status, serverText?)` turns a status into fixed plain text; raw server text is only appended on request, cleaned and length-bounded. Render it with `textContent` in an element with `role="alert"`.

## Parameterized query mapping
Map AST nodes through an allowlisted column map. Field names come from the map, never from the request; values are always bound parameters.
```
columns = { name: 'u.name', age: 'u.age' }          // built on the server, per role
ops     = { eq: '=', neq: '<>', lt: '<', lte: '<=', gt: '>', gte: '>=' }

toSql(node, params):
  group:     '(' + node.children.map(c => toSql(c, params)).join(node.op === 'or' ? ' OR ' : ' AND ') + ')'
  condition: col = columns[node.field]               // validated already; still look it up
    in:         col + ' IN (' + node.value.map(v => push(params, v)) + ')'     // push returns '?'
    isNull:     col + ' IS NULL'
    contains:   col + ' LIKE ? ESCAPE \'\\\''  with param '%' + escapeLike(v) + '%'
    startsWith: same with escapeLike(v) + '%'
    else:       col + ' ' + ops[node.operator] + ' ' + push(params, v)
orderBy = sortModel.map(s => columns[s.field] + (s.direction === 'desc' ? ' DESC' : ' ASC'))
db.query(sql, params)                                // never concatenate values or field names
```
NoSQL: build an object from the same maps, for example `{ $and: [{ [columns.name]: { $regex: escapeRegex(v) } }] }` using only operators from a fixed table, and never pass a client object through (`{ $ne: ... }` is rejected because values are literals). Apply row-level security (tenant, owner) on the server in addition to the AST filter.
