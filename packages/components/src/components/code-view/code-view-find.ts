import type { CodeViewHost } from './code-view-host.js';
import { applyScrollToLine } from './code-view-navigation.js';
import type * as codeView from '@warlockcode/warui-core/code-view';
import { formatCodeView } from './code-view-messages.js';
import { updateMarks } from './code-view-model.js';

/** Coalesces state changes into one `war-code-view-search-change` event (CODEV-A23-F09). */
export function emitSearchResult(
  host: CodeViewHost,
  source: 'api' | 'ui',
): void {
  host.searchSource = source;
  if (host.isSearchPending) return;
  host.isSearchPending = true;
  queueMicrotask(() => {
    host.isSearchPending = false;
    host.emit('code-view-search-change', {
      query: host._query,
      options: { ...host.findOpts },
      count: host.hits.length,
      current: host.currentMatch,
      source: host.searchSource,
      error: host.searchErr ?? null,
    });
  });
}

/** Highlights every match of `query`; returns how many were found. */
export function applyFindQuery(
  host: CodeViewHost,
  query: string,
  options: codeView.SearchOptions = {},
): number {
  host.findOpts = options;
  host._query = query;
  host._matchIndex = query ? 0 : -1;
  updateMarks(host);
  host.requestUpdate();
  emitSearchResult(host, 'api');
  if (host.hits.length) void applyMatchReveal(host);
  return host.hits.length;
}

/** Find next for the code view. */
export function applyFindNext(host: CodeViewHost): boolean {
  return applyMatchStep(host, 1);
}

/** Find previous for the code view. */
export function applyFindPrevious(host: CodeViewHost): boolean {
  return applyMatchStep(host, -1);
}

/** Clear find for the code view. */
export function applyFindClear(host: CodeViewHost): void {
  host._query = '';
  host._matchIndex = -1;
  updateMarks(host);
  emitSearchResult(host, 'api');
}

/** Open find for the code view. */
export function openFind(host: CodeViewHost): void {
  host._findOpen = true;
  void host.updateComplete.then(() =>
    host.renderRoot.querySelector<HTMLInputElement>('.find-input')?.focus(),
  );
}

/** Close find for the code view. */
export function closeFind(host: CodeViewHost): void {
  host._findOpen = false;
  applyFindClear(host);
  host.live.announce(host.msg.findClose);
}

/** Step match for the code view. */
export function applyMatchStep(host: CodeViewHost, delta: number): boolean {
  const n = host.hits.length;
  if (!n) return false;
  host._matchIndex = (((host._matchIndex + delta) % n) + n) % n;
  updateMarks(host);
  emitSearchResult(host, 'api');
  host.live.announce(
    formatCodeView(host.msg.matchPosition, {
      i: host._matchIndex + 1,
      n,
    }),
  );
  void applyMatchReveal(host);
  return true;
}

/** Reveal match for the code view. */
export async function applyMatchReveal(host: CodeViewHost): Promise<void> {
  const hit = host.hits[host._matchIndex];
  if (hit) await applyScrollToLine(host, hit.line);
}
