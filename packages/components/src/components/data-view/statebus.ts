/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { registerDataViewFeatures } from './features.js';
import { handleBusCommands, handleClear, type WarDataViewBusMemory } from './statebuscommands.js';
import { getBusActive, getBusGroups, getBusRows, type WarDataViewRows } from './statebusrows.js';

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
  /** Puts `channel/` before every topic, so two views can share one bus. */
  busChannel?: string;
  /** `cmd:navigate` leaves the focus where it is when it is outside the view. */
  keepFocus?: boolean;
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

interface Memory extends WarDataViewBusMemory {
  selection: string;
  /** What was last said on each topic, to say only changes. */
  said: Map<string, string>;
  data?: unknown;
  linked?: Key;
  detail?: ReturnType<typeof setTimeout>;
  unsubscribe: (() => void)[];
  /** The options the subscriptions were made with. */
  config?: WarDataViewBusOptions;
}
const memory = new WeakMap<object, Memory>();

const getTopic = (config: WarDataViewBusOptions) => (topic: string): string =>
  config.busChannel ? `${config.busChannel}/${topic}` : topic;

/** Subscribes to the commands and to the view; all of it is undone on disconnect. */
function handleBusConnect(host: Host, state: Memory, config: WarDataViewBusOptions): void {
  const onState = (event: Event): void =>
    config.bus.publish(getTopic(config)('view:stateChanged'), (event as CustomEvent).detail);
  // The row has noted its key by the time the event leaves the view.
  const onFocus = (): void => {
    const key = host.focusedKey as Key | undefined;
    if (key === undefined || key === state.activeKey) return;
    state.activeKey = key;
    host.requestUpdate();
  };
  host.addEventListener('war-state-change', onState);
  host.addEventListener('focusin', onFocus);
  state.unsubscribe = [
    ...handleBusCommands(host, state, config, getTopic(config)),
    () => { host.removeEventListener('war-state-change', onState); },
    () => { host.removeEventListener('focusin', onFocus); },
  ];
}

/** The state of one view on the bus; a new one also watches for the view to leave. */
function getMemory(host: Host): Memory {
  const state = memory.get(host);
  if (state) return state;
  const created: Memory = {
    selection: JSON.stringify(host.selectedKeys),
    said: new Map(),
    external: new Map(),
    unsubscribe: [],
  };
  memory.set(host, created);
  host.addController?.({
    hostDisconnected: () => {
      clearTimeout(created.detail);
      clearTimeout(created.quick);
      for (const stop of created.unsubscribe.splice(0)) stop();
      created.said.clear();
    },
    hostConnected: () => { host.requestUpdate(); },
  });
  return created;
}

/** True while filters set over the bus are on the view. */
export function hasBusFilters(host: Host): boolean {
  return !!memory.get(host)?.external.size;
}

/** Takes off every filter the bus set and forgets it, so the same command works again. */
export function handleBusFiltersClear(host: Host): void {
  const state = memory.get(host);
  if (state) handleClear(host, state, undefined);
}

/** True when `value` differs from what was last said under `topic`. */
function isNews(state: Memory, topic: string, value: unknown): boolean {
  const text = JSON.stringify(value) ?? '';
  if (state.said.get(topic) === text) return false;
  state.said.set(topic, text);
  return true;
}

/** The number of rows and the sums by group, over every page. */
function syncBusTotals(host: Host, state: Memory, config: WarDataViewBusOptions, rows: WarDataViewRows): void {
  const say = (topic: string, payload: unknown): void => config.bus.publish(getTopic(config)(topic), payload);
  if (state.data !== host.data) {
    state.data = host.data;
    say('view:dataChanged', { count: rows.total });
  }
  if (isNews(state, 'count', rows.total)) say('view:resultCount', { count: rows.total });
  if (!config.aggregatesRequest) return;
  const groups = getBusGroups(rows.entries, config.aggregatesRequest);
  const filters = [...state.external.keys()];
  if (!isNews(state, 'aggregates', [groups, filters, rows.isPartial])) return;
  say('view:aggregates', { groups, filters, filterOrigin: state.origin, partial: rows.isPartial, total: rows.total });
  state.origin = undefined;
}

/** `view:activeItem`, after the quiet time, and the deep link that names it. */
function syncBusActive(host: Host, state: Memory, config: WarDataViewBusOptions, rows: WarDataViewRows): void {
  const source = config.activeItemSource ?? 'focus';
  const focused = state.activeKey ?? (host.focusedKey as Key | undefined);
  const wanted: Key[] = source === 'selection' ? host.selectedKeys : focused === undefined ? [] : [focused];
  const active = getBusActive(host, rows, wanted, source);
  // Nothing was ever active: there is nothing to say yet.
  if (active.key === undefined && !state.said.has('active')) return;
  if (!isNews(state, 'active', [active.key, active.position, active.total, active.hasNext, wanted.length])) return;
  if (source === 'selection') state.activeKey = active.key;
  syncItemLink(host, state, active.key);
  clearTimeout(state.detail);
  const publish = (): void => config.bus.publish(getTopic(config)('view:activeItem'), active);
  const wait = config.detailSyncDebounceMs ?? 0;
  if (wait > 0) state.detail = setTimeout(publish, wait);
  else publish();
}

/** With deep linking on, the address names the active item. */
function syncItemLink(host: Host, state: Memory, key: Key | undefined): void {
  const config = host.stateOptions?.deepLink;
  if (!config || (key === undefined && state.linked === undefined)) return;
  const url = new URL(location.href);
  const param = config.param ?? 'item';
  if (key === undefined) url.searchParams.delete(param);
  else url.searchParams.set(param, String(key));
  state.linked = key;
  history.replaceState(history.state, '', url);
}

/** Publishes view topics after each update; binds command topics once. */
export function syncBus(host: Host): void {
  const config: WarDataViewBusOptions | undefined = host.stateOptions?.bus;
  if (!config?.bus || host.isConnected === false) return;
  const state = getMemory(host);
  if (!state.unsubscribe.length || state.config !== config) {
    for (const stop of state.unsubscribe.splice(0)) stop();
    state.config = config;
    handleBusConnect(host, state, config);
  }
  const selection = JSON.stringify(host.selectedKeys);
  if (selection !== state.selection) {
    state.selection = selection;
    config.bus.publish(getTopic(config)('view:selectionChanged'), { keys: [...host.selectedKeys] });
  }
  const rows = getBusRows(host);
  syncBusTotals(host, state, config, rows);
  syncBusActive(host, state, config, rows);
}

registerDataViewFeatures({ syncBus, createDataBus });
