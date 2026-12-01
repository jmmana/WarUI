import { GridConfigError } from './create-grid.js';
import { filterOperators, type FilterOp } from './filter-nodes.js';

export type OperationResolution = 'server' | 'client' | 'disabled';
export type UnsupportedOperationPolicy = 'disable' | 'clientOnLoaded' | 'error';
export type CapabilityFilterType =
  'text' | 'number' | 'date' | 'enum' | 'boolean';

export const aggregateFunctions = [
  'sum',
  'avg',
  'min',
  'max',
  'count',
] as const;

/** What the data source performs on the server. Anything omitted is not declared. */
export interface SourceCapabilities {
  readonly sort?: boolean;
  readonly quickSearch?: boolean;
  readonly filter?: Partial<
    Record<CapabilityFilterType, { readonly operators: readonly FilterOp[] }>
  >;
  readonly group?: boolean;
  readonly aggregate?: { readonly functions: readonly string[] };
  readonly pivot?: boolean;
  readonly distinct?: boolean;
}

export interface PlanEntry {
  /** For example `sort`, `group`, `filter.text.contains`, `aggregate.sum`. */
  readonly operation: string;
  readonly resolution: OperationResolution;
}

export interface CapabilityPlanSnapshot {
  readonly policy: UnsupportedOperationPolicy;
  readonly entries: readonly PlanEntry[];
}

export interface CapabilityPlanResolved {
  readonly plan: CapabilityPlanSnapshot;
  readonly reason: 'initial' | 'discovered' | 'changed';
}

export interface CapabilityPlanOptions {
  readonly capabilities?: SourceCapabilities;
  /** Defaults to 'disable'. */
  readonly unsupportedOperationPolicy?: UnsupportedOperationPolicy;
  /** Column level resolutions. The more restrictive of source and column wins. */
  readonly columnOverrides?: Readonly<
    Record<string, Readonly<Record<string, OperationResolution>>>
  >;
  /** Async discovery. The first data request should wait for `ready`. */
  readonly discover?: (signal: AbortSignal) => PromiseLike<SourceCapabilities>;
  /** Falls back to the declared capabilities after this delay. Defaults to 2000. */
  readonly discoveryTimeoutMs?: number;
  readonly onPlanResolved?: (event: CapabilityPlanResolved) => void;
  /** Receives notices such as cleared filters or a failed discovery. */
  readonly onNotice?: (message: string) => void;
}

export class CapabilityUnsupportedError extends Error {
  override name = 'CapabilityUnsupportedError';

  constructor(readonly operation: string) {
    super(`Operation "${operation}" is not supported by the data source.`);
  }
}

export interface CapabilityPlan {
  getPlan(): CapabilityPlanSnapshot;
  /** Resolution of one operation, optionally for a column. Unknown operations are disabled. */
  getOperation(operation: string, columnId?: string): OperationResolution;
  /** Explanation for a disabled operation, otherwise undefined. */
  getTooltip(operation: string, columnId?: string): string | undefined;
  /** Persistent text when the listed (default: all) operations run on loaded rows only. */
  getIndicator(operations?: readonly string[]): string | undefined;
  /** Throws CapabilityUnsupportedError under the 'error' policy when not declared. */
  assertOperation(operation: string, columnId?: string): void;
  setCapabilities(capabilities: SourceCapabilities): void;
  setPolicy(policy: UnsupportedOperationPolicy): void;
  /** Records an active filter by column. Pass undefined to clear it. */
  setFilter(columnId: string, operation: string | undefined): void;
  getActiveFilters(): Readonly<Record<string, string>>;
  /** True while discovery runs. */
  isDiscovering(): boolean;
  /** Resolves when discovery finished, failed or timed out. */
  ready(): Promise<'declared' | 'discovered' | 'fallback'>;
  dispose(): void;
}

const policies: readonly string[] = ['disable', 'clientOnLoaded', 'error'];
const rank: Record<OperationResolution, number> = {
  server: 0,
  client: 1,
  disabled: 2,
};

/** All operations the grid can negotiate. */
export function listOperations(): readonly string[] {
  const ops = ['sort', 'quickSearch', 'group', 'pivot', 'distinct'];
  for (const fn of aggregateFunctions) ops.push(`aggregate.${fn}`);
  const types: CapabilityFilterType[] = [
    'text',
    'number',
    'date',
    'enum',
    'boolean',
  ];
  for (const type of types)
    for (const op of filterOperators[type === 'text' ? 'string' : type])
      ops.push(`filter.${type}.${op}`);
  return ops;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function checkCapabilities(value: unknown): SourceCapabilities {
  if (!isRecord(value))
    throw new GridConfigError('capabilities', 'expected an object');
  for (const key of ['sort', 'quickSearch', 'group', 'pivot', 'distinct'])
    if (value[key] !== undefined && typeof value[key] !== 'boolean')
      throw new GridConfigError(`capabilities.${key}`, 'expected a boolean');
  if (value.filter !== undefined) {
    if (!isRecord(value.filter))
      throw new GridConfigError('capabilities.filter', 'expected an object');
    for (const [type, spec] of Object.entries(value.filter))
      if (!isRecord(spec) || !Array.isArray(spec.operators))
        throw new GridConfigError(
          `capabilities.filter.${type}`,
          'expected { operators: [...] }',
        );
  }
  if (
    value.aggregate !== undefined &&
    (!isRecord(value.aggregate) || !Array.isArray(value.aggregate.functions))
  )
    throw new GridConfigError(
      'capabilities.aggregate',
      'expected { functions: [...] }',
    );
  return value;
}

function declared(caps: SourceCapabilities, op: string): boolean {
  if (op === 'sort') return caps.sort === true;
  if (op === 'quickSearch') return caps.quickSearch === true;
  if (op === 'group') return caps.group === true;
  if (op === 'pivot') return caps.pivot === true;
  if (op === 'distinct') return caps.distinct === true;
  if (op.startsWith('aggregate.'))
    return (caps.aggregate?.functions ?? []).includes(op.slice(10));
  const m = /^filter\.([^.]+)\.(.+)$/.exec(op);
  if (m) {
    const spec = caps.filter?.[m[1] as CapabilityFilterType];
    return (spec?.operators ?? []).includes(m[2] as FilterOp);
  }
  return false;
}

/** Resolves the plan: declared operations run on the server, the rest follow the policy. */
export function createCapabilityPlan(
  options: CapabilityPlanOptions = {},
): CapabilityPlan {
  let policy: UnsupportedOperationPolicy =
    options.unsupportedOperationPolicy ?? 'disable';
  if (!policies.includes(policy))
    throw new GridConfigError(
      'unsupportedOperationPolicy',
      'expected "disable", "clientOnLoaded" or "error"',
    );
  let caps = checkCapabilities(options.capabilities ?? {});
  const overrides = options.columnOverrides ?? {};
  const known = new Set(listOperations());
  const filters = new Map<string, string>();
  let disposed = false;
  let discovering = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const controller = new AbortController();
  const notice = (message: string) => {
    try {
      options.onNotice?.(message);
    } catch (error) {
      console.error(error);
    }
  };

  const base = (op: string): OperationResolution => {
    if (!known.has(op)) return 'disabled';
    if (declared(caps, op)) return 'server';
    return policy === 'clientOnLoaded' ? 'client' : 'disabled';
  };
  const resolve = (op: string, columnId?: string): OperationResolution => {
    const source = base(op);
    const column =
      columnId === undefined ? undefined : overrides[columnId]?.[op];
    return column !== undefined && rank[column] > rank[source]
      ? column
      : source;
  };
  const snapshot = (): CapabilityPlanSnapshot =>
    Object.freeze({
      policy,
      entries: Object.freeze(
        listOperations().map((operation) =>
          Object.freeze({ operation, resolution: resolve(operation) }),
        ),
      ),
    });
  const emit = (reason: CapabilityPlanResolved['reason']) => {
    const cleared: string[] = [];
    for (const [columnId, op] of [...filters]) {
      if (resolve(op, columnId) === 'disabled') {
        filters.delete(columnId);
        cleared.push(`${columnId} (${op})`);
      }
    }
    if (cleared.length)
      notice(
        `Filters cleared because the data source no longer supports them: ${cleared.join(', ')}.`,
      );
    try {
      options.onPlanResolved?.({ plan: snapshot(), reason });
    } catch (error) {
      console.error(error);
    }
  };

  let readyPromise: Promise<'declared' | 'discovered' | 'fallback'>;
  if (options.discover) {
    const discover = options.discover;
    discovering = true;
    readyPromise = new Promise((done) => {
      let settled = false;
      const finish = (result: 'discovered' | 'fallback') => {
        if (settled) return;
        settled = true;
        discovering = false;
        if (timer !== undefined) clearTimeout(timer);
        timer = undefined;
        done(result);
      };
      timer = setTimeout(() => {
        if (settled) return;
        controller.abort();
        notice('Capability discovery timed out. Declared capabilities apply.');
        finish('fallback');
      }, options.discoveryTimeoutMs ?? 2000);
      Promise.resolve()
        .then(() => discover(controller.signal))
        .then(
          (found) => {
            if (settled || disposed) return;
            try {
              caps = checkCapabilities(found);
            } catch (error) {
              notice(
                `Capability discovery returned an invalid document: ${String(error)}`,
              );
              finish('fallback');
              return;
            }
            finish('discovered');
            emit('discovered');
          },
          (error: unknown) => {
            if (settled) return;
            notice(
              `Capability discovery failed: ${error instanceof Error ? error.message : String(error)}. Declared capabilities apply.`,
            );
            finish('fallback');
          },
        );
    });
  } else readyPromise = Promise.resolve('declared');

  const plan: CapabilityPlan = {
    getPlan: snapshot,
    getOperation: resolve,
    getTooltip(op, columnId) {
      return resolve(op, columnId) === 'disabled'
        ? `Not available: the data source does not support "${op}".`
        : undefined;
    },
    getIndicator(ops) {
      const list = ops ?? [...known];
      return list.some((op) => resolve(op) === 'client')
        ? 'Results cover loaded rows only'
        : undefined;
    },
    assertOperation(op, columnId) {
      if (policy === 'error' && resolve(op, columnId) === 'disabled')
        throw new CapabilityUnsupportedError(op);
    },
    setCapabilities(next) {
      caps = checkCapabilities(next);
      emit('changed');
    },
    setPolicy(next) {
      if (!policies.includes(next))
        throw new GridConfigError(
          'unsupportedOperationPolicy',
          'expected "disable", "clientOnLoaded" or "error"',
        );
      policy = next;
      emit('changed');
    },
    setFilter(columnId, op) {
      if (op === undefined) filters.delete(columnId);
      else filters.set(columnId, op);
    },
    getActiveFilters: () => Object.fromEntries(filters),
    isDiscovering: () => discovering,
    ready: () => readyPromise,
    dispose() {
      if (disposed) return;
      disposed = true;
      if (timer !== undefined) clearTimeout(timer);
      timer = undefined;
      controller.abort();
    },
  };
  emit('initial');
  return plan;
}
