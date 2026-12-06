/**
 * Unified, local-only security events for WarGrid (GRID-A29-F19).
 *
 * Events are delivered synchronously to in-process listeners. This module never
 * transmits anything: it has no network, storage or timer code.
 */

export const gridSecurityEventTypes = Object.freeze([
  'html-sanitized',
  'url-blocked',
  'image-blocked',
  'export-guarded',
  'paste-rejected',
  'filter-rejected',
  'import-rejected',
  'expression-rejected',
  'query-rejected',
  'sensitive-reveal',
  'rate-limited',
] as const);

export type GridSecurityEventType = (typeof gridSecurityEventTypes)[number];
export type GridSecuritySeverity = 'info' | 'warning' | 'critical';

export interface GridSecurityEvent {
  readonly type: GridSecurityEventType;
  readonly severity: GridSecuritySeverity;
  readonly detail: Readonly<Record<string, unknown>>;
  /** Milliseconds since the epoch from the `now` option. */
  readonly timestamp: number;
  /** Starts at 1 and increases by one per delivered event. */
  readonly sequence: number;
}

export interface GridSecurityRateLimit {
  /** Default 100. */
  readonly maxEvents?: number;
  /** Default 1000. */
  readonly windowMs?: number;
}

export interface GridSecurityEventsOptions {
  readonly onSecurityEvent?: (event: GridSecurityEvent) => void;
  /** Default true: string values in `detail` become `{ redacted, length, hash }`. */
  readonly redactValues?: boolean;
  /** Include a non-cryptographic FNV-1a hash in placeholders. Default true. */
  readonly hash?: boolean;
  readonly rateLimit?: GridSecurityRateLimit;
  readonly now?: () => number;
  /** Default: console.error with a fixed message that never echoes values. */
  readonly onListenerError?: (error: unknown) => void;
}

export interface GridSecurityBridgeOptions {
  readonly severity?: GridSecuritySeverity;
  /** Return false to skip emitting for this callback argument. */
  readonly when?: (arg: never) => boolean;
}

export interface GridRedactedValue {
  readonly redacted: true;
  readonly length: number;
  readonly hash?: string;
}

export interface GridSecurityEvents {
  emit(
    type: GridSecurityEventType,
    detail?: Readonly<Record<string, unknown>>,
    severity?: GridSecuritySeverity,
  ): GridSecurityEvent | undefined;
  subscribe(listener: (event: GridSecurityEvent) => void): () => void;
  /**
   * Returns a callback for an existing module option. It calls `existing`
   * unchanged first, then emits the unified event.
   */
  bridge<TArg>(
    type: GridSecurityEventType,
    existing?: (arg: TArg) => unknown,
    options?: GridSecurityBridgeOptions,
  ): (arg: TArg) => void;
  /** Emits the pending 'rate-limited' summary, if any events were dropped. */
  flush(): GridSecurityEvent | undefined;
}

/** Detail keys that are never redacted: stable codes and structure, not user data. */
export const gridSecurityEventSafeKeys: ReadonlySet<string> = new Set([
  'code',
  'reason',
  'columnId',
  'rowIndex',
  'columnIndex',
  'format',
  'mode',
  'removedNodes',
  'removedAttributes',
  'suppressed',
  'byType',
  'windowMs',
]);

const knownTypes: ReadonlySet<string> = new Set(gridSecurityEventTypes);
const defaultSeverity: Readonly<
  Record<GridSecurityEventType, GridSecuritySeverity>
> = {
  'html-sanitized': 'info',
  'url-blocked': 'warning',
  'image-blocked': 'warning',
  'export-guarded': 'warning',
  'paste-rejected': 'warning',
  'filter-rejected': 'warning',
  'import-rejected': 'warning',
  'expression-rejected': 'warning',
  'query-rejected': 'warning',
  'sensitive-reveal': 'warning',
  'rate-limited': 'warning',
};

const maxDepth = 4;
const maxEntries = 64;
const maxArrayItems = 32;

function fnv1a(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function deepFreeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value)) deepFreeze(v);
  }
  return value;
}

/** Copies a detail value with a bounded walk, optionally redacting strings. */
function clean(
  value: unknown,
  redact: boolean,
  withHash: boolean,
  depth: number,
  safe: boolean,
): unknown {
  if (typeof value === 'string') {
    if (!redact || safe) return value;
    const placeholder: { redacted: true; length: number; hash?: string } = {
      redacted: true,
      length: value.length,
    };
    if (withHash) placeholder.hash = fnv1a(value);
    return placeholder;
  }
  if (
    value === null ||
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    value === undefined
  )
    return value;
  if (typeof value === 'bigint') return String(value.toString().length);
  if (typeof value !== 'object') return undefined; // functions, symbols
  if (depth >= maxDepth) return '[truncated]';
  if (Array.isArray(value))
    return value
      .slice(0, maxArrayItems)
      .map((item) => clean(item, redact, withHash, depth + 1, safe));
  const proto = Object.getPrototypeOf(value) as unknown;
  if (proto !== Object.prototype && proto !== null) return '[object]';
  const out: Record<string, unknown> = Object.create(null) as Record<
    string,
    unknown
  >;
  let n = 0;
  for (const key of Object.keys(value)) {
    if (++n > maxEntries) break;
    out[key] = clean(
      (value as Record<string, unknown>)[key],
      redact,
      withHash,
      depth + 1,
      safe || gridSecurityEventSafeKeys.has(key),
    );
  }
  return out;
}

export function createGridSecurityEvents(
  options: GridSecurityEventsOptions = {},
): GridSecurityEvents {
  const redact = options.redactValues !== false;
  const withHash = options.hash !== false;
  const now = options.now ?? (() => Date.now());
  const maxEvents = Math.max(
    1,
    Math.floor(options.rateLimit?.maxEvents ?? 100),
  );
  const windowMs = Math.max(1, options.rateLimit?.windowMs ?? 1000);
  const onListenerError =
    options.onListenerError ??
    (() => {
      console.error('WarGrid: a security event listener threw an error.');
    });
  const listeners = new Set<(event: GridSecurityEvent) => void>();
  if (options.onSecurityEvent) listeners.add(options.onSecurityEvent);

  let sequence = 0;
  let windowStart = -Infinity;
  let delivered = 0;
  let suppressed = 0;
  const byType = new Map<string, number>();

  function deliver(
    type: GridSecurityEventType,
    detail: Readonly<Record<string, unknown>>,
    severity: GridSecuritySeverity,
    timestamp: number,
  ): GridSecurityEvent {
    const event: GridSecurityEvent = deepFreeze({
      type,
      severity,
      detail: clean(detail, redact, withHash, 0, false) as Record<
        string,
        unknown
      >,
      timestamp,
      sequence: ++sequence,
    });
    for (const listener of [...listeners]) {
      try {
        listener(event);
      } catch (error) {
        try {
          onListenerError(error);
        } catch {
          // The error handler must never break the caller.
        }
      }
    }
    return event;
  }

  function summary(timestamp: number): GridSecurityEvent | undefined {
    if (suppressed === 0) return undefined;
    const detail = {
      suppressed,
      windowMs,
      byType: Object.fromEntries(byType),
    };
    suppressed = 0;
    byType.clear();
    return deliver('rate-limited', detail, 'warning', timestamp);
  }

  function emit(
    type: GridSecurityEventType,
    detail: Readonly<Record<string, unknown>> = {},
    severity?: GridSecuritySeverity,
  ): GridSecurityEvent | undefined {
    if (!knownTypes.has(type) || type === 'rate-limited')
      throw new TypeError(
        `Unknown WarGrid security event type: ${String(type)}`,
      );
    const timestamp = now();
    if (timestamp - windowStart >= windowMs || timestamp < windowStart) {
      summary(timestamp);
      windowStart = timestamp;
      delivered = 0;
    }
    if (delivered >= maxEvents) {
      suppressed++;
      byType.set(type, (byType.get(type) ?? 0) + 1);
      return undefined;
    }
    delivered++;
    return deliver(type, detail, severity ?? defaultSeverity[type], timestamp);
  }

  function toDetail(type: GridSecurityEventType, arg: unknown) {
    const source: Record<string, unknown> =
      arg !== null && typeof arg === 'object' && !Array.isArray(arg)
        ? { ...(arg as Record<string, unknown>) }
        : { value: arg };
    // The export callback carries the whole row object; it is never forwarded.
    if (type === 'export-guarded') delete source.row;
    return source;
  }

  return {
    emit,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    bridge<TArg>(
      type: GridSecurityEventType,
      existing?: (arg: TArg) => unknown,
      bridgeOptions: GridSecurityBridgeOptions = {},
    ) {
      return (arg: TArg): void => {
        try {
          existing?.(arg);
        } finally {
          const when = bridgeOptions.when as ((a: TArg) => boolean) | undefined;
          if (!when || when(arg))
            emit(type, toDetail(type, arg), bridgeOptions.severity);
        }
      };
    },
    flush() {
      return summary(now());
    },
  };
}
