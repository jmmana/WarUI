import { cascadingSelectFormat, cascadingSelectFormatMessage, cascadingSelectParseOne, cascadingSelectPath, cascadingSelectPathText, cascadingSelectResult, type CascadingNode, type CascadingProblem, type CascadingTree } from './cascading-model.js';
import { cascadingSelectResolveMessages, type CascadingMessages } from './cascading-messages.js';
import type { CascadingChangeDetail } from './cascading-select-types.js';
import type { CascadingSelectHost } from './cascading-select-host.js';
import { getCascadingSelectInternals } from './cascading-select-internals.js';
import type { WarCascadingSelect } from './war-cascading-select.js';
import { lang, say } from './cascading-select-theme.js';
import { syncForm } from './cascading-select-form.js';
import { expandTo } from './cascading-select-popup.js';

/** Computes tree for WarCascadingSelect. */
export function tree(host: CascadingSelectHost): CascadingTree {
  const internals = getCascadingSelectInternals(host);
  return internals.tree;
}

/** Computes problems for WarCascadingSelect. */
export function problems(host: CascadingSelectHost): readonly CascadingProblem[] {
  const internals = getCascadingSelectInternals(host);
  return internals.tree.problems;
}

/** Computes activeNode for WarCascadingSelect. */
export function activeNode(host: CascadingSelectHost): CascadingNode | undefined {
  const internals = getCascadingSelectInternals(host);
  return internals.active;
}

/** Computes expandedPath for WarCascadingSelect. */
export function expandedPath(host: CascadingSelectHost): readonly CascadingNode[] {
  const internals = getCascadingSelectInternals(host);
  return internals.path;
}

/** Computes searchText for WarCascadingSelect. */
export function searchText(host: CascadingSelectHost): string {
  const internals = getCascadingSelectInternals(host);
  return internals.query;
}

/** Computes loadedCount for WarCascadingSelect. */
export function loadedCount(host: CascadingSelectHost): number {
  const internals = getCascadingSelectInternals(host);
  return internals.loaded.size;
}

/** Computes live for WarCascadingSelect. */
export function live(host: CascadingSelectHost): string {
  const internals = getCascadingSelectInternals(host);
  return internals.live;
}

/** Computes dirty for WarCascadingSelect. */
export function dirty(host: CascadingSelectHost): boolean {
  const internals = getCascadingSelectInternals(host);
  return internals.dirty;
}

/** Computes valid for WarCascadingSelect. */
export function valid(host: CascadingSelectHost): boolean {
  const internals = getCascadingSelectInternals(host);
  return internals.valid;
}

/** Computes msgs for WarCascadingSelect. */
export function msgs(host: CascadingSelectHost): CascadingMessages {
  return cascadingSelectResolveMessages(lang(host), host.messages);
}

/** Computes selectedNodes for WarCascadingSelect. */
export function selectedNodes(host: CascadingSelectHost): CascadingNode[] {
  const internals = getCascadingSelectInternals(host);
  return cascadingSelectResult(
    internals.tree.roots,
    internals.checked,
    strict(host),
    host.checkStrategy,
  ).concat(extraSelected(host));
}

/** Computes selectionSummary for WarCascadingSelect. */
export function selectionSummary(host: CascadingSelectHost): string {
  return cascadingSelectFormatMessage(
    host.msgs.selectedCount,
    { count: host.selectedNodes.length },
    lang(host),
  );
}

/** Computes selectedKeys for WarCascadingSelect. */
export function selectedKeys(host: CascadingSelectHost): ReadonlySet<string> {
  const internals = getCascadingSelectInternals(host);
  return internals.checked;
}

/** Computes strict for WarCascadingSelect. */
export function strict(host: CascadingSelectHost): boolean {
  return !host.multiple || host.checkStrictly;
}

/** Executes extraSelected for WarCascadingSelect. */
export function extraSelected(host: CascadingSelectHost): CascadingNode[] {
  return [];
}

/** Computes config for WarCascadingSelect. */
export function getConfig(host: CascadingSelectHost) {
  return {
    ...(host.fieldNames ? { fieldNames: host.fieldNames } : {}),
    ...(host.labelField ? { labelField: host.labelField } : {}),
    ...(host.valueField ? { valueField: host.valueField } : {}),
    ...(host.childrenField ? { childrenField: host.childrenField } : {}),
    ...(host.idField ? { idField: host.idField } : {}),
    ...(host.parentField ? { parentField: host.parentField } : {}),
    ...(host.rootValue !== undefined ? { rootValue: host.rootValue } : {}),
    ...(host.groupBy ? { groupBy: host.groupBy } : {}),
    ...(host.isLeaf ? { isLeaf: host.isLeaf } : {}),
    ...(host.visibleWhen ? { visibleWhen: host.visibleWhen } : {}),
    ...(host.selectableLevels
      ? { selectableLevels: host.selectableLevels }
      : {}),
    context: host.context,
    leafOnly: host.leafOnly,
    locale: host.labelLocale ?? lang(host),
    fallbackLocales: host.fallbackLocales,
    sort: host.sort,
    numericSort: host.numericSort,
  };
}

/** Executes syncFromValue for WarCascadingSelect. */
export function syncFromValue(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  const keys = new Set<string>();
  const pending: unknown[] = [];
  const values = host.multiple
    ? Array.isArray(host.value)
      ? (host.value as unknown[])
      : []
    : host.value === undefined || host.value === null
      ? []
      : [host.value];
  for (const item of values) {
    const node = cascadingSelectParseOne(
      internals.tree.roots,
      item,
      host.valueMode,
      host.separator,
    );
    if (node) keys.add(node.key);
    else pending.push(item);
  }
  internals.checked = keys;
  internals.pendingValue = pending.length > 0 ? pending : undefined;
  if (pending.length > 0 && host.resolveValue)
    void resolvePending(host, pending);
  else if (pending.length > 0 && internals.tree.size > 0)
    host.emit('invalidvalue', { values: pending });
}

/** Executes resolvePending for WarCascadingSelect. */
export async function resolvePending(host: CascadingSelectHost, pending: unknown[]): Promise<void> {
  const internals = getCascadingSelectInternals(host);
  for (const item of pending) {
    try {
      const path = await host.resolveValue!(item);
      const node = await host.expandTo(path, false);
      if (node) {
        internals.checked.add(node.key);
        host.emit('valueresolved', { value: item, path });
      }
    } catch (error) {
      host.emit('loaderror', { node: undefined, error });
    }
  }
  host.requestUpdate();
}

/** Executes currentValue for WarCascadingSelect. */
export function currentValue(host: CascadingSelectHost): unknown {
  const nodes = host.selectedNodes;
  const fmt = (n: CascadingNode) =>
    cascadingSelectFormat(n, host.valueMode, host.separator);
  if (host.multiple) return nodes.map(fmt);
  return nodes[0] ? fmt(nodes[0]) : null;
}

/** Executes commit for WarCascadingSelect. */
export function commit(host: CascadingSelectHost, next: Set<string>, source: CascadingChangeDetail['source'] = 'user',): void {
  const internals = getCascadingSelectInternals(host);
  const previous = internals.checked;
  internals.checked = next;
  const value = currentValue(host);
  const nodes = host.selectedNodes;
  if (host.controlled && source === 'user') internals.checked = previous;
  else host.value = value;
  internals.dirty = true;
  afterChange(host, source, true, value, nodes);
}

/** Executes afterChange for WarCascadingSelect. */
export function afterChange(host: CascadingSelectHost, source: CascadingChangeDetail['source'], emit: boolean, value: unknown = host.value, nodes: CascadingNode[] = host.selectedNodes,): void {
  if (emit)
    host.emit('change', {
      value,
      paths: nodes.map((n) => cascadingSelectPath(n).map((p) => p.value)),
      labels: nodes.map((n) => cascadingSelectPath(n).map((p) => p.label)),
      source,
    } satisfies CascadingChangeDetail);
  syncForm(host);
  if (nodes[0] && source === 'user')
    say(host, 
      cascadingSelectFormatMessage(
        host.msgs.selected,
        { path: cascadingSelectPathText(nodes[0], host.spokenSeparator) },
        lang(host),
      ),
    );
  host.requestUpdate();
}

/** Executes serialize for WarCascadingSelect. */
export function serialize(host: CascadingSelectHost, node: CascadingNode): string {
  if (host.serialize) return host.serialize(node);
  const v = cascadingSelectFormat(node, host.valueMode, host.separator);
  return typeof v === 'string' ? v : JSON.stringify(v);
}
