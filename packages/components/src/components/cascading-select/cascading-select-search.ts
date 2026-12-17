import { cascadingSelectBuildTree, cascadingSelectFormatMessage, cascadingSelectMatches, cascadingSelectNormalize, cascadingSelectPath, cascadingSelectSearch, cascadingSelectToggle, cascadingSelectWalk, type CascadingNode, type CascadingSearchOptions } from './cascading-model.js';
import type { CascadingSelectHost } from './cascading-select-host.js';
import { getCascadingSelectInternals } from './cascading-select-internals.js';
import type { WarCascadingSelect } from './war-cascading-select.js';
import { tree, msgs, strict, getConfig, commit } from './cascading-select-state.js';
import { lang, say } from './cascading-select-theme.js';
import { hide, select, rememberRecent } from './cascading-select-popup.js';

/** Executes searchAsync for WarCascadingSelect. */
export async function searchAsync(host: CascadingSelectHost, text: string, options: { onProgress?: (done: number, total: number) => void } = {},): Promise<CascadingNode[]> {
  const internals = getCascadingSelectInternals(host);
  internals.searchRun?.abort();
  const run = new AbortController();
  internals.searchRun = run;
  const all: CascadingNode[] = [];
  cascadingSelectWalk(internals.tree.roots, (n) => all.push(n));
  const found: CascadingNode[] = [];
  const size = 500;
  for (let at = 0; at < all.length; at += size) {
    if (run.signal.aborted) return [];
    for (const node of all.slice(at, at + size))
      if (cascadingSelectMatches(node, text, searchOptions(host)))
        found.push(node);
    options.onProgress?.(Math.min(at + size, all.length), all.length);
    await new Promise((resolve) => setTimeout(resolve));
  }
  return found;
}

/** Executes cancel for WarCascadingSelect. */
export function cancel(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  internals.searchRun?.abort();
}

/** Computes searchOptions for WarCascadingSelect. */
export function searchOptions(host: CascadingSelectHost): CascadingSearchOptions {
  return {
    ...(host.searchFields ? { fields: host.searchFields } : {}),
    leavesOnly: host.searchLeavesOnly,
    ignoreCase: host.ignoreCase,
    ignoreAccents: host.ignoreAccents,
    ...(host.filter ? { filter: host.filter } : {}),
    fuzzy: host.fuzzy,
    ...(host.resultLimit !== undefined ? { limit: host.resultLimit } : {}),
    sort: host.sortResults,
    locale: host.searchLocale ?? lang(host),
    ...(host.searchNormalize ? { normalize: host.searchNormalize } : {}),
  };
}

/** Executes results for WarCascadingSelect. */
export function handleResults(host: CascadingSelectHost): { node: CascadingNode; path: CascadingNode[] }[] {
  const internals = getCascadingSelectInternals(host);
  if (!internals.query.trim()) return [];
  if (internals.remote)
    return internals.remote.map((node) => ({
      node,
      path: cascadingSelectPath(node),
    }));
  const options = searchOptions(host);
  if (
    internals.index &&
    !host.filter &&
    !host.fuzzy &&
    !host.searchFields &&
    !host.searchLeavesOnly &&
    !host.sortResults
  ) {
    const needle = cascadingSelectNormalize(internals.query.trim(), options);
    const out = internals.index
      .filter((entry) => entry.hay.includes(needle))
      .map((entry) => ({
        node: entry.node,
        path: cascadingSelectPath(entry.node),
      }));
    return host.resultLimit === undefined
      ? out
      : out.slice(0, host.resultLimit);
  }
  return cascadingSelectSearch(internals.tree.roots, internals.query, options);
}

/** Executes search for WarCascadingSelect. */
export function search(host: CascadingSelectHost, text: string): void {
  setQuery(host, text);
}

/** Executes setQuery for WarCascadingSelect. */
export function setQuery(host: CascadingSelectHost, text: string): void {
  const internals = getCascadingSelectInternals(host);
  if (text === internals.query) return;
  internals.query = text;
  internals.remote = undefined;
  host.emit('searchtext', { text });
  const first = handleResults(host)[0];
  internals.active = first?.node;
  if (host.remoteSearch && text.trim()) {
    clearTimeout(internals.searchTimer);
    internals.searchTimer = setTimeout(
      () => void runRemote(host, text),
      host.searchDelay,
    );
  }
  if (text.trim())
    say(host, 
      cascadingSelectFormatMessage(
        host.msgs.results,
        { count: handleResults(host).length },
        lang(host),
      ),
    );
  host.requestUpdate();
}

/** Executes runRemote for WarCascadingSelect. */
export async function runRemote(host: CascadingSelectHost, text: string): Promise<void> {
  const internals = getCascadingSelectInternals(host);
  host.emit('searchrequest', { text });
  for (const c of internals.controllers) c.abort();
  const controller = new AbortController();
  internals.controllers.add(controller);
  internals.remoteLoading = true;
  host.requestUpdate();
  try {
    const raw = await Promise.resolve(
      host.remoteSearch!(text, controller.signal),
    );
    if (controller.signal.aborted || text !== internals.query) return;
    const found = cascadingSelectBuildTree(raw, getConfig(host));
    const leaves: CascadingNode[] = [];
    cascadingSelectWalk(found.roots, (n) => {
      if (n.children.length === 0) leaves.push(n);
    });
    internals.remote = leaves;
    internals.active = leaves[0];
  } catch (error) {
    if (!controller.signal.aborted)
      host.emit('loaderror', { node: undefined, error });
  } finally {
    internals.controllers.delete(controller);
    internals.remoteLoading = false;
    host.requestUpdate();
  }
}

/** Executes chooseResult for WarCascadingSelect. */
export function chooseResult(host: CascadingSelectHost, node: CascadingNode): void {
  const internals = getCascadingSelectInternals(host);
  if (internals.remote) {
    // merge the remote path into the main tree so the value resolves
    let level = internals.tree.roots;
    let parent: CascadingNode | null = null;
    for (const step of cascadingSelectPath(node)) {
      let existing = level.find(
        (n) => String(n.value) === String(step.value),
      );
      if (!existing) {
        existing = { ...step, parent, children: [] };
        level.push(existing);
        internals.tree.nodes.set(existing.key, existing);
      }
      parent = existing;
      level = existing.children;
    }
    node = parent!;
    internals.remote = undefined;
  }
  if (host.multiple) {
    host.select(node);
    if (!host.keepSearch) setQuery(host, '');
    return;
  }
  internals.path = cascadingSelectPath(node).slice(0, -1);
  commit(host, new Set([node.key]));
  rememberRecent(host, node);
  setQuery(host, '');
  if (host.closeOnSelect) host.hide();
}

/** Executes selectAllMatches for WarCascadingSelect. */
export function selectAllMatches(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  const next = new Set(internals.checked);
  for (const { node } of handleResults(host))
    if (!node.disabled)
      cascadingSelectToggle(next, node, strict(host), true).forEach((k) =>
        next.add(k),
      );
  commit(host, next);
}
