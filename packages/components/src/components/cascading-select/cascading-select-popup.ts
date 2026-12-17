import { cascadingSelectCheckState, cascadingSelectFindByPath, cascadingSelectFormatMessage, cascadingSelectLeaves, cascadingSelectPath, cascadingSelectResult, cascadingSelectToggle, cascadingSelectWalk, type CascadingNode } from './cascading-model.js';
import type { CascadingSelectHost } from './cascading-select-host.js';
import { getCascadingSelectInternals } from './cascading-select-internals.js';
import type { WarCascadingSelect } from './war-cascading-select.js';
import { tree, msgs, selectedNodes, strict, commit } from './cascading-select-state.js';
import { lang, say } from './cascading-select-theme.js';
import { load } from './cascading-select-loading.js';
import { search, setQuery } from './cascading-select-search.js';

/** Executes afterOpenChange for WarCascadingSelect. */
export function afterOpenChange(host: CascadingSelectHost, previous: boolean | undefined): void {
  const internals = getCascadingSelectInternals(host);
  if (previous === undefined) return;
  host.emit('openchange', { open: host.open });
  if (host.open) {
    const selected = host.selectedNodes[0];
    if (selected) {
      internals.path = cascadingSelectPath(selected)
        .slice(0, -1)
        .concat(selected.children.length ? [selected] : []);
      internals.active = selected;
    } else {
      internals.path = [];
      internals.active =
        internals.tree.roots.find((n) => !n.disabled) ?? internals.tree.roots[0];
    }
    say(host, levelText(host, handleColumns(host).length));
    if (host.mode === 'stepped') internals.path = [];
    void host.updateComplete.then(() => {
      if (host.focusOnOpen === 'search' || host.showSearch)
        host.renderRoot.querySelector<HTMLElement>('.search')?.focus();
    });
  } else {
    if (!host.keepSearch) setQuery(host, '');
    if (host.returnFocus)
      host.renderRoot.querySelector<HTMLElement>('.field')?.focus();
  }
}

/** Executes show for WarCascadingSelect. */
export function show(host: CascadingSelectHost): void {
  if (host.disabled || host.readOnly) return;
  host.open = true;
}

/** Executes hide for WarCascadingSelect. */
export function hide(host: CascadingSelectHost): void {
  if (!host.inline) host.open = false;
}

/** Executes toggle for WarCascadingSelect. */
export function toggle(host: CascadingSelectHost): void {
  if (host.open) host.hide();
  else host.show();
}

/** Executes focus for WarCascadingSelect. */
export function focus(host: CascadingSelectHost): void {
  host.renderRoot.querySelector<HTMLElement>('.field')?.focus();
}

/** Executes place for WarCascadingSelect. */
export function place(self: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(self);
  const popup = self.renderRoot.querySelector<HTMLElement>('.popup');
  if (!popup || self.inline) return;
  const [v, a] = self.placement.split('-');
  let vertical = v === 'top' ? 'top' : 'bottom';
  if (self.flip) {
    const host = self.getBoundingClientRect();
    const need = popup.getBoundingClientRect().height + self.offset;
    const room = self.ownerDocument.defaultView?.innerHeight ?? 0;
    const below = room - host.bottom;
    const above = host.top;
    if (vertical === 'bottom' && below < need && above > below)
      vertical = 'top';
    else if (vertical === 'top' && above < need && below > above)
      vertical = 'bottom';
  }
  const align = a === 'end' ? 'end' : 'start';
  if (vertical !== internals.vertical || align !== internals.align) {
    internals.vertical = vertical;
    internals.align = align;
    self.requestUpdate();
  }
}

/** Executes columns for WarCascadingSelect. */
export function handleColumns(host: CascadingSelectHost): CascadingNode[][] {
  const internals = getCascadingSelectInternals(host);
  const cols: CascadingNode[][] = [internals.tree.roots];
  for (const node of internals.path)
    if (
      node.children.length > 0 ||
      internals.loading.has(node.key) ||
      internals.errors.has(node.key)
    )
      cols.push(node.children);
  return cols;
}

/** Executes isChoosable for WarCascadingSelect. */
export function isChoosable(host: CascadingSelectHost, node: CascadingNode): boolean {
  if (node.disabled || !node.selectable) return false;
  if (host.multiple) return true;
  return (
    host.changeOnSelect ||
    host.selectableLevels !== undefined ||
    (node.children.length === 0 && !node.lazy)
  );
}

/** Executes hasChildren for WarCascadingSelect. */
export function hasChildren(host: CascadingSelectHost, node: CascadingNode): boolean {
  return node.children.length > 0 || node.lazy;
}

/** Executes expand for WarCascadingSelect. */
export async function expand(host: CascadingSelectHost, node: CascadingNode, userInitiated = true): Promise<void> {
  const internals = getCascadingSelectInternals(host);
  if (node.disabled && !host.expandDisabled) return;
  internals.path = cascadingSelectPath(node);
  if (!hasChildren(host, node)) internals.path = internals.path.slice(0, -1);
  internals.active = node;
  if (userInitiated)
    host.emit('expand', {
      path: cascadingSelectPath(node).map((n) => n.value),
      node,
      level: node.level,
    });
  if (
    node.lazy ||
    (node.children.length === 0 &&
      host.loadData &&
      node.raw['isLeaf'] === false)
  )
    await load(host, node);
  say(host, levelText(host, handleColumns(host).length));
  host.requestUpdate();
}

/** Executes levelText for WarCascadingSelect. */
export function levelText(host: CascadingSelectHost, count: number): string {
  const last = handleColumns(host)[count - 1] ?? [];
  return cascadingSelectFormatMessage(
    host.msgs.level,
    { level: count, count: last.length },
    lang(host),
  );
}

/** Executes select for WarCascadingSelect. */
export function select(host: CascadingSelectHost, node: CascadingNode): void {
  const internals = getCascadingSelectInternals(host);
  if (node.disabled || host.disabled || host.readOnly) return;
  if (host.multiple) {
    const turningOn =
      cascadingSelectCheckState(node, internals.checked, strict(host)) !==
      'checked';
    const next = cascadingSelectToggle(internals.checked, node, strict(host));
    const count = cascadingSelectResult(
      internals.tree.roots,
      next,
      strict(host),
      host.checkStrategy,
    ).length;
    if (
      turningOn &&
      host.maxSelected !== undefined &&
      count > host.maxSelected
    ) {
      host.emit('limitreached', { max: host.maxSelected });
      say(host, 
        cascadingSelectFormatMessage(
          host.msgs.limit,
          { max: host.maxSelected },
          lang(host),
        ),
      );
      return;
    }
    commit(host, next);
    return;
  }
  if (!isChoosable(host, node)) {
    void host.expand(node);
    return;
  }
  rememberRecent(host, node);
  commit(host, new Set([node.key]));
  if (host.closeOnSelect) host.hide();
  if (host.resetOnChange) internals.path = [];
}

/** Executes rememberRecent for WarCascadingSelect. */
export function rememberRecent(host: CascadingSelectHost, node: CascadingNode): void {
  const internals = getCascadingSelectInternals(host);
  internals.recent = [
    node.key,
    ...internals.recent.filter((k) => k !== node.key),
  ].slice(0, 5);
}

/** Computes recent for WarCascadingSelect. */
export function recent(host: CascadingSelectHost): CascadingNode[] {
  const internals = getCascadingSelectInternals(host);
  return internals.recent
    .map((k) => internals.tree.nodes.get(k))
    .filter((n): n is CascadingNode => Boolean(n));
}

/** Executes clearRecent for WarCascadingSelect. */
export function clearRecent(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  internals.recent = [];
  host.requestUpdate();
}

/** Executes selectBranch for WarCascadingSelect. */
export function selectBranch(host: CascadingSelectHost, path: readonly unknown[]): void {
  const internals = getCascadingSelectInternals(host);
  const node = cascadingSelectFindByPath(internals.tree.roots, path);
  if (!node) return;
  const leaves = cascadingSelectLeaves(node).filter((n) => !n.disabled);
  commit(host, new Set([...internals.checked, ...leaves.map((n) => n.key)]));
}

/** Executes selectAll for WarCascadingSelect. */
export function selectAll(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  const keys = new Set<string>();
  cascadingSelectWalk(internals.tree.roots, (n) => {
    if (!n.disabled && n.children.length === 0) keys.add(n.key);
  });
  commit(host, keys);
}

/** Executes expandTo for WarCascadingSelect. */
export async function expandTo(host: CascadingSelectHost, path: readonly unknown[], emit = true,): Promise<CascadingNode | undefined> {
  const internals = getCascadingSelectInternals(host);
  let node: CascadingNode | undefined;
  let level = internals.tree.roots;
  for (const value of path) {
    node = level.find((n) => String(n.value) === String(value));
    if (!node) return undefined;
    if (node.lazy) await load(host, node);
    level = node.children;
  }
  if (node) await host.expand(node, emit);
  return node;
}

/** Executes scrollToOption for WarCascadingSelect. */
export function scrollToOption(host: CascadingSelectHost, path: readonly unknown[]): void {
  const internals = getCascadingSelectInternals(host);
  const node = cascadingSelectFindByPath(internals.tree.roots, path);
  if (!node) return;
  internals.active = node;
  internals.path = cascadingSelectPath(node).slice(0, -1);
  host.requestUpdate();
}
