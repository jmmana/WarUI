/** The common fields of every event delivered through `on()`. */
export interface WarDateTimeEventBase<T = unknown> {
  type: string;
  detail: T;
  /** `user` for input from a person, `api` for a method call or property change. */
  source: 'user' | 'api';
  reason: string | undefined;
  timestamp: number;
  /** How many handlers were already running when this event was raised. */
  depth: number;
}

export type WarDateTimeHandler = (event: WarDateTimeEventBase) => void;

export interface WarDateTimeSubscribeOptions {
  signal?: AbortSignal;
  once?: boolean;
}

/** Subscriptions by name, with a `'*'` wildcard, `once` and abort support. */
export class EventHub {
  private readonly handlers = new Map<string, Set<WarDateTimeHandler>>();
  private depth = 0;
  /** Names in the order they were raised; tests and docs read it. */
  readonly order: string[] = [];

  on(
    name: string,
    handler: WarDateTimeHandler,
    options: WarDateTimeSubscribeOptions = {},
  ): () => void {
    const wrapped: WarDateTimeHandler = options.once
      ? (event) => {
          off();
          handler(event);
        }
      : handler;
    const set = this.handlers.get(name) ?? new Set();
    set.add(wrapped);
    this.handlers.set(name, set);
    const off = (): void => {
      set.delete(wrapped);
    };
    (wrapped as { original?: WarDateTimeHandler }).original = handler;
    options.signal?.addEventListener('abort', off, { once: true });
    return off;
  }

  once(name: string, handler: WarDateTimeHandler): () => void {
    return this.on(name, handler, { once: true });
  }

  off(name: string, handler: WarDateTimeHandler): void {
    const set = this.handlers.get(name);
    if (!set) return;
    for (const h of set)
      if (h === handler || (h as { original?: unknown }).original === handler)
        set.delete(h);
  }

  get listenerCount(): number {
    let n = 0;
    for (const set of this.handlers.values()) n += set.size;
    return n;
  }

  dispatch(
    type: string,
    detail: unknown,
    source: 'user' | 'api',
    reason?: string,
  ): void {
    this.order.push(type);
    if (this.order.length > 100) this.order.shift();
    const event: WarDateTimeEventBase = {
      type,
      detail,
      source,
      reason,
      timestamp: Date.now(),
      depth: this.depth,
    };
    this.depth++;
    try {
      for (const name of [type, '*'])
        for (const handler of [...(this.handlers.get(name) ?? [])])
          handler(event);
    } finally {
      this.depth--;
    }
  }
}

export interface ValidationResult {
  valid: boolean;
  error: string | null;
  details: Record<string, boolean>;
}

/** Summarises a `ValidityState` for `validate()`. */
export function summarizeValidity(
  validity: Partial<Record<keyof ValidityState, boolean>> | undefined,
  message: string,
): ValidationResult {
  const details: Record<string, boolean> = {};
  if (validity)
    for (const key of [
      'valueMissing',
      'badInput',
      'rangeUnderflow',
      'rangeOverflow',
      'customError',
    ] as const)
      if (validity[key] === true) details[key] = true;
  const valid = validity ? validity.valid !== false : true;
  return { valid, error: valid ? null : message || 'invalid', details };
}

export type WarDateTimeFocusTarget = 'input' | 'calendar' | 'today' | 'clear';

/** Every event name the picker raises through `subscribe()`, without the `war-` prefix. */
export const warDateTimeEventNames = [
  'value-input',
  'value-change',
  'invalid',
  'range-change',
  'range-invalid',
  'view-change',
  'navigation',
  'open-change',
  'before-open',
  'before-close',
  'before-selection-change',
  'validation',
  'cleared',
  'announce',
] as const;

export type WarDateTimeEventName = (typeof warDateTimeEventNames)[number];
