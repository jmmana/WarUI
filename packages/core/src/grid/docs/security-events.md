# Security event hooks (A29 F19)

`createGridSecurityEvents` gives apps one local stream of security events to forward to their own logging or SIEM. WarGrid never transmits anything: events go only to listeners you register, synchronously, and the module has no network, storage or timer code.

```ts
const events = createGridSecurityEvents({
  onSecurityEvent: (e) => mySiem.push(e), // your code, your transport
  redactValues: true, // default
  rateLimit: { maxEvents: 100, windowMs: 1000 },
});
const filter = createGridPatternFilter({
  mode: 'regex',
  onFilterRejected: events.bridge('filter-rejected', appHandler),
});
```

`bridge(type, existing?, { severity?, when? })` returns a callback for a module's existing option. It calls your handler unchanged first, then emits the unified event (also if your handler throws). `subscribe(listener)` returns an unsubscribe function; `flush()` emits any pending summary.

## Event shape
`{ type, severity: 'info' | 'warning' | 'critical', detail, timestamp, sequence }`, deep-frozen. `sequence` starts at 1.

## Types and mapping
| Type | Default severity | Bridge it to |
| --- | --- | --- |
| `html-sanitized` | info | `onSanitized` of `createGridHtmlRenderer` (F03). It fires on every render; pass `when` to emit only when something was removed |
| `url-blocked` | warning | `onUrlBlocked` of `renderGridLink` (F07) |
| `image-blocked` | warning | `onImageBlocked` of `renderGridImage` (F09) |
| `export-guarded` | warning | `onExportCellGuarded` of the export options (F10). The `row` object is never forwarded |
| `paste-rejected` | warning | `onPasteRejected` of `createClipboardPaste` (F11) |
| `filter-rejected` | warning | `onFilterRejected` of `createGridPatternFilter` (F12) |
| `import-rejected` | warning | `onImportRejected` of `sanitizeGridImport` (F15) |
| `expression-rejected` | warning | expression engine (F13), via `emit` or `bridge` |
| `query-rejected` | warning | filter AST validation (F14), via `emit` or `bridge` |
| `sensitive-reveal` | warning | sensitive reveal (F17), via `emit` or `bridge` |
| `rate-limited` | warning | emitted by the hub only |

The type strings are stable and listed in the frozen `gridSecurityEventTypes` array. `emit` throws a `TypeError` for an unknown type.

## Redaction
`redactValues` defaults to `true`. Every string in `detail`, including strings inside arrays and nested objects, becomes `{ redacted: true, length, hash }`. The hash is FNV-1a 32-bit: equal values give equal hashes so you can correlate events. It is not cryptographic, and low-entropy values (short codes, common words) can be guessed by hashing candidates. Use `hash: false` to keep only the length. Numbers and booleans are kept.

Values under these keys are never redacted, because they are stable codes or structure: `code`, `reason`, `columnId`, `rowIndex`, `columnIndex`, `format`, `mode`, `removedNodes`, `removedAttributes`, `suppressed`, `byType`, `windowMs` (`gridSecurityEventSafeKeys`). Free-text keys such as `message` and `value` are redacted. Set `redactValues: false` only for local debugging. The detail walk is bounded: depth 4, 64 keys per object, 32 array items; deeper content becomes `'[truncated]'`, class instances `'[object]'`, and functions are dropped.

## Rate limiting
At most `maxEvents` (default 100) per `windowMs` (default 1000). Extra events are dropped and counted. When the window rolls (checked on the next `emit`) or on `flush()`, one `rate-limited` event reports `{ suppressed, byType, windowMs }`. No timers are used, so a quiet grid emits the summary only on the next event or `flush()`.

## Listeners that throw
A throwing listener does not stop other listeners or the caller. The error goes to `onListenerError`; the default logs a fixed message with `console.error` and never echoes event values.

## Limits
Delivery is synchronous: a slow listener slows the caller, so keep listeners cheap and queue work for your own transport. The hub only sees what you bridge to it.
