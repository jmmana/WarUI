/** Optional public API of WarAutocomplete (recent searches, theme tokens, state machine, diagnostics); loaded on first use. */
import type { WarAutocomplete } from './war-autocomplete.js';
import {
  autoCompleteDefaultKeys,
} from './autocomplete-keys.js';
import { autoCompleteResolvePlugins } from './autocomplete-extend.js';
import { autoCompleteFeature, registerAutoCompleteFeature } from './autocomplete-features.js';
import type { AutoCompleteMetrics } from './autocomplete-perf.js';

export function getRecent(h: WarAutocomplete): readonly string[] {
  return h['history']?.recents().map((e) => e.text) ?? [];
}

export function removeRecent(h: WarAutocomplete, text: string): boolean {
  const done = h['history']?.remove(text) ?? false;
  if (done) h['refreshSections']();
  return done;
}

export function addRecent(h: WarAutocomplete, text: string): boolean {
  const done = h['history']?.record(text, 'select') ?? false;
  if (done) h['refreshSections']();
  return done;
}

export function setRecent(h: WarAutocomplete, list: readonly string[]): void {
  h['history']?.clear();
  for (const text of [...list].reverse())
    h['history']?.record(text, 'select');
  h['refreshSections']();
}

export function exportRecent(h: WarAutocomplete): string {
  return h['history']?.export() ?? '[]';
}

export function importRecent(h: WarAutocomplete, json: string, options: { mode?: 'replace' | 'merge' } = {}): boolean {
  const ok = h['history']?.import(json, options.mode ?? 'merge') ?? false;
  if (ok) h['refreshSections']();
  return ok;
}

export function clearRecent(h: WarAutocomplete, options: { includePins?: boolean } = {}): void {
  h['history']?.clear(options.includePins === false);
  h['refreshSections']();
}

export function pinRecent(h: WarAutocomplete, text: string, pinned = true): boolean {
  return h['history']?.pin(text, pinned) ?? false;
}

export function setConsent(h: WarAutocomplete, granted: boolean): void {
  h['consentGranted'] = granted;
  h['history']?.reload();
  h['refreshSections']();
}

export function setTokens(h: WarAutocomplete, tokens: Readonly<Record<string, string>>): void {
  for (const [k, v] of Object.entries(tokens)) {
    const name = k.startsWith('--') ? k : `--${k}`;
    h['themeTokens'][name] = v;
    h.style.setProperty(name, v);
  }
  h['emit']('theme-change', { tokens: { ...h['themeTokens'] } });
}

export function getThemeTokens(h: WarAutocomplete): Readonly<Record<string, string>> {
  return { ...h['themeTokens'] };
}

export function setTheme(h: WarAutocomplete, name: string): void {
  h.setAttribute('data-war-theme', name);
  const tokens = autoCompleteFeature('theme').autoCompleteResolveTheme(name);
  if (tokens) setTokens(h, tokens);
  h['emit']('theme-change', { theme: name });
}

export function exportTokens(h: WarAutocomplete, format: 'css' | 'json' | 'snippet' = 'json'): string {
  return autoCompleteFeature('theme').autoCompleteExportTokens(
    h['themeTokens'],
    format,
  );
}

export function importTokens(h: WarAutocomplete, json: string): boolean {
  const tokens = autoCompleteFeature('theme').autoCompleteImportTokens(json);
  if (!tokens) return false;
  setTokens(h, tokens);
  return true;
}

export function getMachineState(h: WarAutocomplete): 'closed' | 'open' | 'loading' | 'empty' | 'error' {
  if (h.requestError) return 'error';
  if (!h['open']) return 'closed';
  if (h.requestPending) return 'loading';
  return h['results'].length === 0 ? 'empty' : 'open';
}

export function canSend(h: WarAutocomplete, event: 'open' | 'close' | 'clear' | 'select'): boolean {
  const state = getMachineState(h);
  switch (event) {
    case 'open':
      return state === 'closed' || state === 'error';
    case 'close':
      return state !== 'closed';
    case 'clear':
      return h['model'].inputValue !== '' || h.value !== '';
    case 'select':
      return state === 'open' && h['tracker'].index >= 0;
  }
}

export function send(h: WarAutocomplete, event: 'open' | 'close' | 'clear' | 'select'): boolean {
  if (!canSend(h, event)) return false;
  if (event === 'open') h['setOpen'](true);
  else if (event === 'close') h['setOpen'](false);
  else if (event === 'clear') h.clear();
  else if (h['tracker'].active) h['choose'](h['tracker'].active);
  return true;
}

export function getDebugTimeline(h: WarAutocomplete): { phase: string; query: string; at: number }[] {
  return h['eventLog']
    .filter((e) => e.name === 'request')
    .map((e) => {
      const d = e.detail as { phase: string; query: string };
      return { phase: d.phase, query: d.query, at: e.timestamp };
    });
}

export function getKeyboardMap(h: WarAutocomplete): {
    keys: Record<string, readonly string[]>;
    aria: ReturnType<WarAutocomplete['getA11yState']>;
    emptyPanel: Record<string, string>;
  } {
  return {
    keys: { ...autoCompleteDefaultKeys, ...(h.keyBindings ?? {}) },
    aria: h.getA11yState(),
    emptyPanel: {
      ArrowDown: 'Next suggestion',
      ArrowUp: 'Previous suggestion',
      Enter: 'Search for the suggestion',
      Delete: 'Remove the highlighted recent search',
      Escape: 'Close the panel',
    },
  };
}

export function getEmptyPanelSummary(h: WarAutocomplete): string {
  const counts = h['sectionRows']
    .filter((section) => section.items.length > 0)
    .map((section) => ({
      id: section.id,
      label: section.label,
      count: section.items.length,
    }));
  if (counts.length === 0) return '';
  if (h.emptyPanelSummary) return h.emptyPanelSummary(counts);
  return `${counts.map((c) => `${c.count} ${c.label.toLowerCase()}`).join(', ')} suggestions available`;
}

export function announceEmptyPanel(h: WarAutocomplete): string {
  const text = getEmptyPanelSummary(h);
  if (text) h['announce'](text);
  return text;
}

export function getEventLog(h: WarAutocomplete): readonly {
  name: string;
  sequence: number;
  timestamp: number;
}[] {
  return [...h['eventLog']];
}

export function getMetricsSnapshot(h: WarAutocomplete): ReturnType<AutoCompleteMetrics['snapshot']> {
  return h['metrics'].snapshot();
}

export function getFilterCacheStats(h: WarAutocomplete): { hits: number; misses: number; size: number } {
  return {
    hits: h['memoStats'].hits,
    misses: h['memoStats'].misses,
    size: h['memoStore']?.size ?? 0,
  };
}

export function getPortalContext(h: WarAutocomplete): {
    kind: 'document' | 'shadow-root' | 'iframe';
    root: Node;
  } {
  const root = h.getRootNode();
  if (root instanceof ShadowRoot) return { kind: 'shadow-root', root };
  const win = h.ownerDocument.defaultView;
  const inFrame = Boolean(win && win.frameElement);
  return { kind: inFrame ? 'iframe' : 'document', root };
}

export function securityReport(h: WarAutocomplete): string[] {
  return autoCompleteFeature('extras').securityReport(h);
}

export function getPluginErrors(h: WarAutocomplete): readonly string[] {
  return autoCompleteResolvePlugins(h.plugins ?? []).errors;
}

registerAutoCompleteFeature('api', {
  getRecent, removeRecent, addRecent, setRecent, exportRecent, importRecent, clearRecent, pinRecent, setConsent,
  setTokens, getThemeTokens, setTheme, exportTokens, importTokens,
  getMachineState, canSend, send, getDebugTimeline, getKeyboardMap, getEmptyPanelSummary, announceEmptyPanel,
  getEventLog, getMetricsSnapshot, getFilterCacheStats, getPortalContext, securityReport, getPluginErrors,
});
