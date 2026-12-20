/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { registerDataViewFeatures } from './features.js';

type Key = string | number;
type Host = any;
type Handler = (payload: any, topic: string) => void;
type Responder = (payload: any) => unknown;

export interface WarDataBus {
  publish(topic: string, payload?: unknown): void;
  subscribe(topic: string, handler: Handler): () => void;
  /** Registers the single responder of a request topic. */
  respond(topic: string, responder: Responder): () => void;
  request<T = unknown>(topic: string, payload?: unknown): Promise<T>;
}

export interface WarDataViewAggregatesRequest {
  groupBy: string;
  measures: { field: string; op: 'sum' | 'count' | 'avg' | 'min' | 'max' }[];
}
export interface WarDataViewBusOptions {
  bus: WarDataBus;
  activeItemSource?: 'focus' | 'selection';
  detailSyncDebounceMs?: number;
  quickFilter?: {
    fields?: string[];
    debounceMs?: number;
    highlightMatches?: boolean;
  };
  aggregatesRequest?: WarDataViewAggregatesRequest;
}

/** Topic bus: exact topics plus a '*' wildcard; handler errors never break publishers. */
export function createDataBus(
  options: { onError?: (error: unknown, topic: string) => void } = {},
): WarDataBus {
  const handlers = new Map<string, Set<Handler>>();
  const responders = new Map<string, Responder>();
  return {
    publish(topic, payload) {
      for (const key of [topic, '*'])
        for (const handler of handlers.get(key) ?? [])
          try {
            handler(payload, topic);
          } catch (error) {
            options.onError?.(error, topic);
          }
    },
    subscribe(topic, handler) {
      const set = handlers.get(topic) ?? new Set<Handler>();
      handlers.set(topic, set);
      set.add(handler);
      return () => set.delete(handler);
    },
    respond(topic, responder) {
      responders.set(topic, responder);
      return () => {
        if (responders.get(topic) === responder) responders.delete(topic);
      };
    },
    async request(topic, payload) {
      const responder = responders.get(topic);
      if (!responder) throw new Error(`No responder for "${topic}"`);
      return (await responder(payload)) as never;
    },
  };
}

interface Memory {
  selection: string;
  active?: Key;
  count: number;
  data?: unknown;
  external: Map<string, { field: string; value: unknown }>;
  base?: unknown;
  quick?: ReturnType<typeof setTimeout>;
  detail?: ReturnType<typeof setTimeout>;
  unsubscribe: (() => void)[];
}
const memory = new WeakMap<object, Memory>();

function aggregate(
  host: Host,
  request: WarDataViewAggregatesRequest,
): unknown[] {
  const groups = new Map<string, any[]>();
  for (const [, item] of host.visible() as [Key, any][]) {
    const key = String(item[request.groupBy]);
    (groups.get(key) ?? groups.set(key, []).get(key)!).push(item);
  }
  return [...groups].map(([group, items]) => ({
    group,
    count: items.length,
    ...Object.fromEntries(
      request.measures.map(({ field, op }) => {
        const values = items
          .map((item) => Number(item[field]))
          .filter(Number.isFinite);
        const total = values.reduce((sum, v) => sum + v, 0);
        const result =
          op === 'count'
            ? items.length
            : op === 'sum'
              ? total
              : op === 'avg'
                ? values.length
                  ? total / values.length
                  : 0
                : op === 'min'
                  ? Math.min(...values)
                  : Math.max(...values);
        return [`${op}:${field}`, result];
      }),
    ),
  }));
}

function applyExternal(host: Host, state: Memory): void {
  const base = state.base as ((item: any) => boolean) | undefined;
  host.filter = state.external.size
    ? (item: any) =>
        (base ? base(item) : true) &&
        [...state.external.values()].every(({ field, value }) =>
          Array.isArray(value)
            ? value.includes(item[field])
            : item[field] === value,
        )
    : base;
}

function commandHandlers(
  host: Host,
  state: Memory,
  config: WarDataViewBusOptions,
): void {
  const bus = config.bus;
  state.unsubscribe.push(
    bus.subscribe('cmd:setFilter', (payload) => {
      if (!payload || typeof payload.field !== 'string') return;
      if (state.external.size === 0) state.base = host.filter;
      state.external.set(String(payload.origin ?? payload.field), {
        field: payload.field,
        value: payload.value,
      });
      applyExternal(host, state);
    }),
    bus.subscribe('cmd:clearFilter', (payload) => {
      if (payload?.origin) state.external.delete(String(payload.origin));
      else state.external.clear();
      applyExternal(host, state);
    }),
    bus.subscribe('cmd:setQuickFilter', (payload) => {
      clearTimeout(state.quick);
      const text = String(payload?.text ?? payload ?? '');
      const fields = config.quickFilter?.fields;
      state.quick = setTimeout(() => {
        if (fields?.length === 1) host.setSearchScope?.(fields[0]);
        host.setSearch(text, 'api');
        host.toggleAttribute(
          'data-war-quick-filter',
          !!text && !!config.quickFilter?.highlightMatches,
        );
      }, config.quickFilter?.debounceMs ?? 0);
    }),
    bus.subscribe('cmd:navigate', (payload) => {
      const keys: Key[] = host.visibleKeys();
      const at = state.active === undefined ? -1 : keys.indexOf(state.active);
      const target =
        payload === 'next'
          ? keys[Math.min(keys.length - 1, at + 1)]
          : payload === 'prev'
            ? keys[Math.max(0, at - 1)]
            : keys.find(
                (key) => key === payload || String(key) === String(payload),
              );
      if (target !== undefined) host.focusItem(target);
    }),
  );
}

/** Publishes view topics after each update; binds command topics once. */
export function syncBus(host: Host): void {
  const config: WarDataViewBusOptions | undefined = host.stateOptions?.bus;
  if (!config?.bus) return;
  const { active, state, bus, source }: { active: Key | undefined; state: Memory | undefined; bus: WarDataBus; source: string; } = computeState(host, config);
  if (active !== state.active) {
    state.active = active;
    clearTimeout(state.detail);
    const publish = (): void =>
      bus.publish('view:activeItem', {
        key: active,
        item: active === undefined ? undefined : host.getItemByKey(active),
        source,
      });
    const wait = config.detailSyncDebounceMs ?? 0;
    if (wait > 0) state.detail = setTimeout(publish, wait);
    else publish();
  }
}

registerDataViewFeatures({ syncBus, createDataBus });

/** Computes state for syncBus. */
function computeState(host: any, config: WarDataViewBusOptions) {
  let state = memory.get(host);
  const bus = config.bus;
  if (!state) {
    state = {
      selection: JSON.stringify(host.selectedKeys),
      count: -1,
      external: new Map(),
      unsubscribe: [],
    };
    memory.set(host, state);
    commandHandlers(host, state, config);
    host.addEventListener('war-state-change', (event: CustomEvent) => bus.publish('view:stateChanged', event.detail)
    );
  }
  const selection = JSON.stringify(host.selectedKeys);
  if (selection !== state.selection) {
    state.selection = selection;
    bus.publish('view:selectionChanged', { keys: [...host.selectedKeys] });
  }
  if (state.data !== host.data) {
    state.data = host.data;
    bus.publish('view:dataChanged', { count: host.visible().length });
  }
  const count = host.visible().length;
  if (count !== state.count) {
    state.count = count;
    bus.publish('view:resultCount', { count });
    if (config.aggregatesRequest)
      bus.publish('view:aggregates', {
        groups: aggregate(host, config.aggregatesRequest),
        filters: [...state.external.keys()],
      });
  }
  const source = config.activeItemSource ?? 'focus';
  const active: Key | undefined = source === 'selection' ? host.selectedKeys[0] : host.focusedKey;
  return { active, state, bus, source };
}
