/** The commands a view takes from the bus, each checked against its topic. */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { html } from 'lit';
import { dataViewFeatures } from './features.js';
import { getBusRows } from './statebusrows.js';
import type { WarDataViewBusOptions } from './statebus.js';

type Key = string | number;
type Host = any;

export interface WarDataViewBusMemory {
  external: Map<string, { field: string; value: unknown }>;
  base?: unknown;
  /** Who sent the last filter command; said once with the next aggregates. */
  origin?: string;
  activeKey?: Key;
  quick?: ReturnType<typeof setTimeout>;
  /** What `highlightMatches` was before a quick filter set it. */
  marked?: boolean;
  /** The searchable fields the bus gave the view, to tell them from the app's. */
  fields?: string[];
}

const isKey = (value: unknown): boolean => typeof value === 'string' || typeof value === 'number';
const isObject = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === 'object' && !Array.isArray(value);
const getKeys = (payload: any): unknown => (Array.isArray(payload) ? payload : payload?.keys);

/** What each command must look like. */
const FITS: Record<string, (payload: any) => boolean> = {
  'cmd:setFilter': (p) => isObject(p) && typeof p.field === 'string' && !!p.field && 'value' in p,
  'cmd:clearFilter': (p) => p === undefined || (isObject(p) && (p.origin === undefined || isKey(p.origin))),
  'cmd:setQuickFilter': (p) => typeof p === 'string' || typeof p?.text === 'string',
  'cmd:navigate': isKey,
  'cmd:reveal': (p) => isKey(p) || isKey(p?.key),
  'cmd:select': (p) => {
    const keys = getKeys(p);
    return Array.isArray(keys) && keys.every(isKey);
  },
};

/**
 * Table cells do not mark matches by themselves, so while a bus query asks for
 * it the plain text cells of this view get `<mark>`; an empty query undoes it.
 */
function applyCellMarks(host: Host, isOn: boolean): void {
  delete host.cellValue;
  if (isOn) {
    const base = host.cellValue;
    host.cellValue = (item: any, column: { field: string }) => {
      const value: unknown = base.call(host, item, column);
      const ranges: [number, number][] =
        typeof value === 'string' && value === String(item[column.field]) && (host.searchFields?.includes(column.field) ?? true)
          ? host.getMatchRanges(item, column.field)
          : [];
      if (!ranges.length) return value;
      const text = value as string;
      return html`${ranges.map(([from, to], at) => html`${text.slice(ranges[at - 1]?.[1] ?? 0, from)}<mark>${text.slice(from, to)}</mark>`)}${text.slice(ranges.at(-1)![1])}`;
    };
  }
  host.rowCache?.clear();
  host.requestUpdate();
}

/** Puts the filters of the commands on top of the app's own. */
function applyExternal(host: Host, state: WarDataViewBusMemory): void {
  const base = state.base as ((item: any) => boolean) | undefined;
  host.filter = state.external.size
    ? (item: any) =>
        (base ? base(item) : true) &&
        [...state.external.values()].every(({ field, value }) =>
          // `null` is the group of the rows without a value, however they lack it.
          Array.isArray(value) ? value.includes(item[field]) : item[field] === value || (value === null && item[field] === undefined),
        )
    : base;
}

function handleFilter(host: Host, state: WarDataViewBusMemory, payload: any): void {
  const name = String(payload.origin ?? payload.field);
  const old = state.external.get(name);
  // The same filter again changes nothing, so two widgets cannot feed each other.
  if (old?.field === payload.field && JSON.stringify(old!.value) === JSON.stringify(payload.value)) return;
  if (state.external.size === 0) state.base = host.filter;
  state.external.set(name, { field: payload.field, value: payload.value });
  state.origin = name;
  applyExternal(host, state);
}

/** `cmd:clearFilter`: takes off one filter of the bus, or all of them. */
export function handleClear(host: Host, state: WarDataViewBusMemory, payload: any): void {
  const name = payload?.origin === undefined ? undefined : String(payload.origin);
  if (name === undefined ? !state.external.size : !state.external.has(name)) return;
  if (name === undefined) state.external.clear();
  else state.external.delete(name);
  state.origin = name;
  applyExternal(host, state);
}

function handleQuickFilter(
  host: Host,
  state: WarDataViewBusMemory,
  config: WarDataViewBusOptions,
  payload: any,
): void {
  clearTimeout(state.quick);
  const text: string = typeof payload === 'string' ? payload : payload.text;
  const { fields, debounceMs, highlightMatches } = config.quickFilter ?? {};
  const run = (): void => {
    if (fields?.length && (host.searchFields === undefined || host.searchFields === state.fields))
      host.searchFields = state.fields = [...fields];
    if (highlightMatches) {
      state.marked ??= host.highlightMatches;
      host.highlightMatches = text ? true : state.marked;
    }
    host.setSearch(text, 'api');
    if (highlightMatches) applyCellMarks(host, !!text);
    host.toggleAttribute('data-war-quick-filter', !!text && !!highlightMatches);
  };
  // Without a wait the query applies at once, as it did before.
  state.quick = setTimeout(run, debounceMs ?? 0);
}

/** `cmd:navigate`: the next, the previous or a named item becomes the active one. */
function handleNavigate(
  host: Host,
  state: WarDataViewBusMemory,
  config: WarDataViewBusOptions,
  payload: Key,
): void {
  const keys = getBusRows(host).entries.map(([key]) => key);
  const at = state.activeKey === undefined ? -1 : keys.indexOf(state.activeKey);
  const target =
    payload === 'next'
      ? keys[Math.min(keys.length - 1, at + 1)]
      : payload === 'prev'
        ? keys[Math.max(0, at - 1)]
        : keys.find((key) => String(key) === String(payload));
  if (target === undefined) return;
  state.activeKey = target;
  // The focused element as the view's own tree sees it, which may be a shadow root.
  const focused = (host.getRootNode() as Document | ShadowRoot).activeElement;
  const isInside = focused === host || host.contains(focused);
  if (config.keepFocus && !isInside) void host.scrollToItemKey?.(target);
  else if (host.visibleKeys().includes(target)) host.focusItem(target);
  else void Promise.resolve(host.scrollToItemKey?.(target)).then(() => { host.focusItem(target); });
  host.requestUpdate();
}

function handleCommand(
  host: Host,
  state: WarDataViewBusMemory,
  config: WarDataViewBusOptions,
  topic: string,
  payload: any,
): void {
  if (topic === 'cmd:setFilter') handleFilter(host, state, payload);
  else if (topic === 'cmd:clearFilter') handleClear(host, state, payload);
  else if (topic === 'cmd:setQuickFilter') handleQuickFilter(host, state, config, payload);
  else if (topic === 'cmd:navigate') handleNavigate(host, state, config, payload);
  else if (topic === 'cmd:reveal') {
    const request = isKey(payload) ? { key: payload } : payload;
    void dataViewFeatures.revealItem?.(host, request.key, request);
  } else {
    const keys = getKeys(payload) as Key[];
    if (JSON.stringify(keys) !== JSON.stringify(host.selectedKeys)) host.selectedKeys = [...keys];
  }
}

/** Takes the commands; answers the functions that stop taking them. */
export function handleBusCommands(
  host: Host,
  state: WarDataViewBusMemory,
  config: WarDataViewBusOptions,
  getTopic: (topic: string) => string,
): (() => void)[] {
  return Object.entries(FITS).map(([topic, isFitting]) =>
    config.bus.subscribe(getTopic(topic), (payload) => {
      if (isFitting(payload)) return handleCommand(host, state, config, topic, payload);
      const error = { topic, message: `the payload does not fit ${topic}` };
      config.bus.publish(getTopic('view:error'), error);
      host.emit('bus-error', error);
    }),
  );
}
