import { emitAnnounce } from './autocomplete-tags-values.js';
import type { AutoCompleteListener,AutoCompletePlugin,AutoCompleteQueryMiddleware,AutoCompleteSelectionMiddleware } from './autocomplete-extend.js';
import { autoCompleteResolvePlugins } from './autocomplete-extend.js';
import type { AutocompleteHost } from './autocomplete-host.js';
import { autoCompleteDefaultKeys } from './autocomplete-keys.js';
import type { WarAutocomplete } from './war-autocomplete.js';
import { isOverlay } from './autocomplete-overlay-portal.js';

/** Executes getEmptyPanelSummary for WarAutocomplete. */
export function getEmptyPanelSummary(host: AutocompleteHost): string {
  const counts = host.sectionRows
    .filter((section) => section.items.length > 0)
    .map((section) => ({
      id: section.id,
      label: section.label,
      count: section.items.length,
    }));
  if (counts.length === 0) return '';
  if (host.emptyPanelSummary) return host.emptyPanelSummary(counts);
  return `${counts.map((c) => `${c.count} ${c.label.toLowerCase()}`).join(', ')} suggestions available`;
}

/** Executes emitEmptyPanelAnnouncement for WarAutocomplete. */
export function emitEmptyPanelAnnouncement(host: AutocompleteHost): string {
  const text = host.getEmptyPanelSummary();
  if (text) emitAnnounce(host, text);
  return text;
}

/** Executes getEventLog for WarAutocomplete. */
export function getEventLog(host: AutocompleteHost): readonly { name: string; sequence: number; timestamp: number; }[] {
  return [...host.eventLog];
}

/** Executes createBusSubscription for WarAutocomplete. */
export function createBusSubscription(host: AutocompleteHost, name: string, listener: AutoCompleteListener): () => void {
  return host.bus.on(name, listener);
}

/** Executes applyBusUnsubscription for WarAutocomplete. */
export function applyBusUnsubscription(host: AutocompleteHost, name: string, listener: AutoCompleteListener): void {
  host.bus.off(name, listener);
}

/** Executes updatePluginList for WarAutocomplete. */
export function updatePluginList(host: AutocompleteHost, plugin: AutoCompletePlugin): WarAutocomplete {
  host.plugins = [...(host.plugins ?? []), plugin];
  return host as unknown as WarAutocomplete;
}

/** Computes getPluginErrors for WarAutocomplete. */
export function getPluginErrors(host: AutocompleteHost): readonly string[] {
  return autoCompleteResolvePlugins(host.plugins ?? []).errors;
}

/** Executes syncPlugins for WarAutocomplete. */
export function syncPlugins(host: AutocompleteHost): void {
  for (const p of host.installedPlugins) p.destroy?.();
  const { order, errors } = autoCompleteResolvePlugins(host.plugins ?? []);
  host.installedPlugins = order;
  for (const p of order) p.install?.(host);
  for (const e of errors) host.emit('plugin-error', { message: e });
}

/** Executes getAllQuery for WarAutocomplete. */
export function getAllQuery(host: AutocompleteHost): readonly AutoCompleteQueryMiddleware[] {
  return [
    ...(host.queryMiddleware ?? []),
    ...host.installedPlugins.flatMap((p) =>
      p.queryMiddleware ? [p.queryMiddleware] : [],
    ),
  ];
}

/** Executes getAllSelection for WarAutocomplete. */
export function getAllSelection(host: AutocompleteHost): readonly AutoCompleteSelectionMiddleware<unknown>[] {
  return [
    ...(host.selectionMiddleware ?? []),
    ...host.installedPlugins.flatMap((p) =>
      p.selectionMiddleware ? [p.selectionMiddleware] : [],
    ),
  ];
}

/** Executes setHighlight for WarAutocomplete. */
export function setHighlight(host: AutocompleteHost, keyOrIndex: number | string): boolean {
  const index =
    typeof keyOrIndex === 'number'
      ? keyOrIndex
      : host.results.findIndex(
          (o) => String(o.value) === keyOrIndex || o.label === keyOrIndex,
        );
  if (index < 0 || index >= host.results.length) return false;
  host.tracker.setActiveIndex(index);
  host.revealActive();
  host.requestUpdate();
  return true;
}

/** Executes applyScrollToOption for WarAutocomplete. */
export function applyScrollToOption(host: AutocompleteHost, key: number | string): boolean {
  const ok = host.setHighlight(key);
  if (ok)
    void host.updateComplete.then(() =>
      host.shadowRoot
        ?.querySelector('[part~=option-active]')
        ?.scrollIntoView?.({ block: 'nearest' }),
    );
  return ok;
}

/** Executes getOverlayAncestor for WarAutocomplete. */
export function getOverlayAncestor(host: AutocompleteHost): Element | undefined {
  return getOverlayFrom(host, host);
}

/** Executes getOverlayFrom for WarAutocomplete. */
export function getOverlayFrom(host: AutocompleteHost, start: Node): Element | undefined {
  let node: Node | null = start;
  while (node) {
    const el: Element | null =
      node instanceof Element
        ? node.parentElement
        : ((node as ShadowRoot).host ?? null);
    if (!el) {
      const root = node.getRootNode();
      node = root instanceof ShadowRoot ? root.host : null;
      if (node && node.nodeType === 1 && isOverlay(host, node as Element))
        return node as Element;
      continue;
    }
    if (isOverlay(host, el)) return el;
    node = el;
  }
  return undefined;
}

/** Executes getMachineState for WarAutocomplete. */
export function getMachineState(host: AutocompleteHost): 'closed' | 'open' | 'loading' | 'empty' | 'error' {
  if (host.requestError) return 'error';
  if (!host.open) return 'closed';
  if (host.requestPending) return 'loading';
  return host.results.length === 0 ? 'empty' : 'open';
}

/** Executes canSend for WarAutocomplete. */
export function canSend(host: AutocompleteHost, event: 'open' | 'close' | 'clear' | 'select'): boolean {
  const state = host.getMachineState();
  switch (event) {
    case 'open':
      return state === 'closed' || state === 'error';
    case 'close':
      return state !== 'closed';
    case 'clear':
      return host.model.inputValue !== '' || host.value !== '';
    case 'select':
      return state === 'open' && host.tracker.index >= 0;
  }
}

/** Executes emitSend for WarAutocomplete. */
export function emitSend(host: AutocompleteHost, event: 'open' | 'close' | 'clear' | 'select'): boolean {
  if (!host.canSend(event)) return false;
  if (event === 'open') host.setOpen(true);
  else if (event === 'close') host.setOpen(false);
  else if (event === 'clear') host.clear();
  else if (host.tracker.active) host.choose(host.tracker.active);
  return true;
}

/** Executes getDebugTimeline for WarAutocomplete. */
export function getDebugTimeline(host: AutocompleteHost): { phase: string; query: string; at: number }[] {
  return host.eventLog
    .filter((e) => e.name === 'request')
    .map((e) => {
      const d = e.detail as { phase: string; query: string };
      return { phase: d.phase, query: d.query, at: e.timestamp };
    });
}

/** Executes getKeyboardMap for WarAutocomplete. */
export function getKeyboardMap(host: AutocompleteHost): { keys: Record<string, readonly string[]>; aria: ReturnType<WarAutocomplete['getA11yState']>; emptyPanel: Record<string, string>; } {
  return {
    keys: { ...autoCompleteDefaultKeys, ...(host.keyBindings ?? {}) },
    aria: host.getA11yState(),
    emptyPanel: {
      ArrowDown: 'Next suggestion',
      ArrowUp: 'Previous suggestion',
      Enter: 'Search for the suggestion',
      Delete: 'Remove the highlighted recent search',
      Escape: 'Close the panel',
    },
  };
}
