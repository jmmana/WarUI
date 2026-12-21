import type { PivotGridHost } from './pivot-grid-host.js';
import { decodeState, decodeStateAsync, encodeState, encodeStateAsync, pickSlices } from './pivot-state.js';
import type { WarPivotGridStateEnvelope, WarPivotGridStatePayload, WarPivotGridStateSlice, WarPivotGridUrlOptions, WarPivotGridView } from './pivot-state.js';

/** Executes onTabMessage for WarPivotGrid. */
export function handleTabMessage(host: PivotGridHost, m: { tab: string; rev: number; kind: string; env?: WarPivotGridStateEnvelope; views?: WarPivotGridView[]; }): void {
  if (m.tab === host.tabId) return;
  if ((host.seenRev.get(m.tab) ?? 0) >= m.rev) return;
  host.seenRev.set(m.tab, m.rev);
  const mode = host.stateOptions?.persistence?.onExternalChange ?? 'apply';
  const detail = {
    tab: m.tab,
    revision: m.rev,
    kind: m.kind,
    apply: () => {},
  };
  const apply = () => {
    if (m.kind === 'views' && m.views) {
      host.viewList = m.views;
      host.emit('views-changed', { views: host.listViews(), external: true });
    } else if (m.env) host.setState(m.env, { source: 'external' });
  };
  detail.apply = apply;
  host.emit('external-state-change', detail);
  if (mode === 'apply') apply();
}

/** Executes readUrl for WarPivotGrid. */
export function handleReadUrl(host: PivotGridHost): string | undefined {
  const u = host.stateOptions?.urlSync;
  const name = u?.paramName ?? 'pivot';
  const loc = globalThis.location;
  if (!loc) return undefined;
  const src =
    (u?.mode ?? 'query') === 'hash'
      ? loc.hash.replace(/^#/, '')
      : loc.search.replace(/^\?/, '');
  return new URLSearchParams(src).get(name) ?? undefined;
}

/** Executes toUrlParam for WarPivotGrid. */
export function formatToUrlParam(host: PivotGridHost, options: WarPivotGridUrlOptions & { include?: readonly WarPivotGridStateSlice[]; } = {},): string {
  const o = { ...host.stateOptions?.urlSync, ...options };
  const payload = pickSlices(host.getStatePayload(), options.include);
  const r = encodeState(payload, o);
  if (r.dropped.length)
    host.emit('url-budget-exceeded', {
      dropped: r.dropped,
      maxLength: o.maxLength,
    });
  return r.value;
}

/** Executes fromUrlParam for WarPivotGrid. */
export function parseFromUrlParam(host: PivotGridHost, value: string): WarPivotGridStatePayload {
  return decodeState(value);
}

/** Executes toUrlParamAsync for WarPivotGrid. */
export async function formatToUrlParamAsync(host: PivotGridHost, options: WarPivotGridUrlOptions = {}): Promise<string> {
  return (
    await encodeStateAsync(host.getStatePayload(), {
      ...host.stateOptions?.urlSync,
      ...options,
    })
  ).value;
}

/** Executes fromUrlParamAsync for WarPivotGrid. */
export async function parseFromUrlParamAsync(host: PivotGridHost, value: string): Promise<WarPivotGridStatePayload> {
  return decodeStateAsync(value);
}

/** Executes writeUrl for WarPivotGrid. */
export function handleWriteUrl(host: PivotGridHost): void {
  const u = host.stateOptions?.urlSync;
  const loc = globalThis.location;
  if (!u || !loc || typeof history === 'undefined') return;
  const name = u.paramName ?? 'pivot';
  const value = host.toUrlParam();
  const hash = (u.mode ?? 'query') === 'hash';
  const params = new URLSearchParams(
    hash ? loc.hash.replace(/^#/, '') : loc.search.replace(/^\?/, ''),
  );
  if (params.get(name) === value) return;
  params.set(name, value);
  const url = hash
    ? `${loc.pathname}${loc.search}#${params.toString()}`
    : `${loc.pathname}?${params.toString()}${loc.hash}`;
  if ((u.historyMode ?? 'replace') === 'push')
    history.pushState(null, '', url);
  else history.replaceState(null, '', url);
}

/** Executes setupUrlAndTabs for WarPivotGrid. */
export function syncSetupUrlAndTabs(host: PivotGridHost): void {
  const u = host.stateOptions?.urlSync;
  if (
    u?.enabled &&
    (u.historyMode ?? 'replace') === 'push' &&
    !host.popHandler
  ) {
    host.popHandler = () => {
      const v = host.readUrl();
      if (!v) return;
      host.urlApplying = true;
      try {
        host.setState(decodeState(v), { source: 'url' });
      } catch {
        /* ignore a foreign value */
      } finally {
        host.urlApplying = false;
      }
    };
    globalThis.addEventListener('popstate', host.popHandler);
  }
  const p = host.stateOptions?.persistence;
  if (
    p?.crossTab &&
    p.crossTab !== 'off' &&
    !host.channel &&
    typeof BroadcastChannel !== 'undefined'
  ) {
    host.channel = new BroadcastChannel(`war-pivot:${host.storageKey()}`);
    host.channel.onmessage = (e: MessageEvent) =>
      host.onTabMessage(
        e.data as {
          tab: string;
          rev: number;
          kind: string;
          env?: WarPivotGridStateEnvelope;
          views?: WarPivotGridView[];
        },
      );
  }
}

/** Executes tabPost for WarPivotGrid. */
export function handleTabPost(host: PivotGridHost, msg: { kind: string; env?: WarPivotGridStateEnvelope; views?: WarPivotGridView[]; }): void {
  host.channel?.postMessage({ tab: host.tabId, rev: ++host.tabRev, ...msg });
}
