# Safe expression engine (A29-F13)

Computed columns and conditional formatting can use expressions such as `price * qty` or `IF(stock < 5, "low", "ok")`. A purpose-built tokenizer and recursive-descent parser produce a frozen AST, and a tree-walking interpreter evaluates it. The engine never calls `eval`, `Function`, `with` or string timers, so it runs under the strict CSP from F05 (no `'unsafe-eval'`).

```ts
createGrid({
  rows,
  columns: [
    { id: 'price', field: 'price' },
    { id: 'qty', field: 'qty' },
    { id: 'total', expression: 'price * qty' },
    { id: 'level', expression: 'IF(stock < 5, "low", "ok")' },
  ],
  expressionEngine: { allowedFunctions: ['IF', 'ROUND'], maxDepth: 32, maxLength: 1000, maxSteps: 10000 },
  onExpressionError: ({ columnId, error }) => showError(columnId, error),
});
```

Standalone: `parseExpression(text, { fields, ...engineOptions })` returns `{ ok: true, expression }` or `{ ok: false, error }`. `expression.evaluate(row, getField?)` returns a value or a `GridExpressionErrorValue`. `createExpressionColumns({ columns, fields, expressionEngine, getFieldValue, onExpressionError })` builds dependent columns on the A03-F14 computed-column graph (`getValue`, `computeRow`, `getDependents`, `getError`).

## Grammar

| Construct | Syntax |
| --- | --- |
| Numbers | `12`, `3.5`, `1e3` |
| Text | `"low"` or `'low'`; double the quote to include it: `"say ""hi"""` |
| Constants | `TRUE`, `FALSE`, `NULL` (any case) |
| Fields | `price`, Unicode names such as `数量`, dot paths such as `customer.city`, or `[Unit price]` for names with spaces or symbols (`]]` is a literal `]`) |
| Calls | `NAME(arg, ...)`; the callee must be a bare allowlisted name |
| Operators (low to high) | `OR` `\|\|` · `AND` `&&` · `NOT` `!` · `=` `==` `<>` `!=` `<` `>` `<=` `>=` (not chainable) · `&` (text join) · `+` `-` · `*` `/` · prefix `-` `+` · `^` (right-associative, so `-2^2` is `-4`) |

There is no member access on values, no indexing, no assignment, no loops and no lambdas. A dot only joins the parts of a declared field name.

## Identifier resolution

- An identifier must match a declared field (in `createGrid`: a column id). Anything else, such as `window`, `globalThis` or `toString`, is `unknown-field` at parse time, even if the row object has such a key.
- Names are compared after NFC normalization, so composed and decomposed spellings match. `TRUE`, `FALSE`, `NULL`, `AND`, `OR` and `NOT` are reserved: quote a field with one of those names, for example `[and]`.
- `__proto__`, `constructor`, `prototype` (any case, including NFKC look-alikes such as full-width letters) and every `__name__` are rejected at parse time with `forbidden-name`, in any position and in every dot-separated part, even when an app declares them.
- Values are read from own properties only (`readOwnExpressionField`); inherited and prototype getters are not read. In `createGrid` the value is the column's normal cell value. Values that are not numbers, text, booleans, `null`, dates (read as epoch milliseconds) or bigints become `#VALUE!`; functions and objects found in rows are never called.

## Allowlist

Built-ins: `IF IFERROR AND OR COALESCE ISBLANK ISERROR ISNUMBER ISTEXT SUM AVERAGE MIN MAX ABS ROUND FLOOR CEILING MOD SQRT LEN UPPER LOWER TRIM LEFT RIGHT MID CONCAT`. `IF`, `IFERROR`, `AND`, `OR` and `COALESCE` evaluate lazily. `expressionEngine.allowedFunctions` narrows the set (case-insensitive); calling anything outside it fails at parse time with `function-not-allowed`, and arity is checked at parse time.

### Adding custom functions safely

```ts
expressionEngine: {
  functions: { TAX: { minArgs: 1, maxArgs: 1, call: ([amount]) => typeof amount === 'number' ? amount * 0.16 : null } },
}
```

- Names are upper-case ASCII (`/^[A-Z][A-Z0-9_]{0,63}$/`) and cannot replace built-ins. A custom function is allowed by default unless `allowedFunctions` is given, in which case list it there too.
- Arguments are evaluated first; an error argument propagates without calling the function. The function receives a frozen array of scalars (number, text, boolean, `null`), never rows, AST nodes or objects.
- Return a scalar. Objects, functions and non-finite numbers become `#ERROR!`/`#NUM!`; a thrown error becomes `#ERROR!` with a generic message (the thrown text is not shown).
- Keep functions pure, fast and free of network access: the step limit counts calls, not the work inside your function, and a JavaScript function cannot be interrupted.

## Limits and error values

| Limit | Default | Hard cap | When exceeded |
| --- | --- | --- | --- |
| `maxLength` | 1000 | 100000 | `max-length` parse error at the first extra character |
| `maxDepth` | 32 | 256 | `max-depth` parse error. Counts AST depth, parentheses and prefix operators, so `a+b+...` uses one level per operator; use `SUM()` or `AND()` for long lists |
| `maxSteps` | 10000 | 10000000 | Evaluation stops and the cell shows `#STEPS!` (`max-steps`). One step per evaluated node, per column and row. `IFERROR`/`ISERROR` do not catch it |

Errors are `GridExpressionDiagnostic` objects: `code`, `message`, `start` and `end` offsets, 1-based `line` and `column`, `limit` for limit errors and `columnId` for columns. Evaluation errors are `GridExpressionErrorValue` cells whose text is a short label: `#DIV/0!` (division or `MOD` by zero), `#VALUE!` (type mismatch, such as text in arithmetic or ordering text against a number), `#NUM!` (non-finite result), `#NAME?` (parse-time name errors), `#CYCLE!`, `#STEPS!` and `#ERROR!`. Errors propagate through operators; `IFERROR(x, fallback)` replaces evaluation errors.

## Cycles

References between expression columns are checked with an iterative depth-first search when the columns are created. Every column in a cycle gets a `cycle` error whose position points at the reference (for example `Circular reference: a -> b -> a`) and evaluates to `#CYCLE!`; columns that read it show `#CYCLE!` too, and the other columns keep working. `onExpressionError` receives parse, cycle and step-limit errors once per column and code.

## Accessibility of an expression editor

Label the textbox, link the error message with `aria-describedby` and set `aria-invalid` while it is invalid. Use `error.start`/`error.end` to select or highlight the offending text. The AST viewer in the live example is a `role="tree"` with arrow-key navigation.

## Limitations

- Comparison of text is case-sensitive and uses code-unit order, not locale collation.
- `maxSteps` bounds the interpreter, not the time a custom function takes.
- Expressions are not evaluated on the server; when a server computes the same column it must use its own evaluator and its own limits.
