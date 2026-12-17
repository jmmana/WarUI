import { cascadingSelectPath, type CascadingNode } from './cascading-model.js';
import { DEFAULT_KEYMAP } from './cascading-select-constants.js';
import type { CascadingSelectHost } from './cascading-select-host.js';
import { getCascadingSelectInternals } from './cascading-select-internals.js';
import type { WarCascadingSelect } from './war-cascading-select.js';
import { tree, commit } from './cascading-select-state.js';
import { lang } from './cascading-select-theme.js';
import { show, hide, toggle, handleColumns, isChoosable, hasChildren, expand, select, rememberRecent } from './cascading-select-popup.js';
import { load } from './cascading-select-loading.js';
import { handleResults, setQuery, chooseResult, selectAllMatches } from './cascading-select-search.js';

/** Computes keys for WarCascadingSelect. */
export function getKeys(host: CascadingSelectHost): Record<string, string> {
  return { ...DEFAULT_KEYMAP, ...host.keymap };
}

/** Executes keymapHelp for WarCascadingSelect. */
export function keymapHelp(host: CascadingSelectHost): { action: string; key: string }[] {
  return Object.entries(getKeys(host)).map(([action, key]) => ({
    action,
    key: key === ' ' ? 'Space' : key,
  }));
}

/** Executes rtl for WarCascadingSelect. */
export function rtl(host: CascadingSelectHost): boolean {
  return (host.dir || host.direction) === 'rtl';
}

/** Handles onKeydown callback for WarCascadingSelect. */
export function onKeydown(host: CascadingSelectHost, event: KeyboardEvent): void {
  const internals = getCascadingSelectInternals(host);
  if (host.disabled) return;
  const keys = getKeys(host);
  const seen = new Map<string, string>();
  for (const [action, key] of Object.entries(keys)) {
    const other = seen.get(key);
    if (other) host.emit('keyconflict', { key, actions: [other, action] });
    seen.set(key, action);
  }
  const key = event.key;
  const is = (action: string) => keys[action] === key;
  if (!host.open) {
    if (
      is('next') ||
      is('previous') ||
      is('select') ||
      is('toggle') ||
      key === 'ArrowDown'
    ) {
      event.preventDefault();
      host.show();
    }
    return;
  }
  if (is('close')) {
    event.preventDefault();
    if (internals.query) setQuery(host, '');
    else if (host.escapeBehavior === 'back' && internals.path.length > 0)
      goBack(host);
    else host.hide();
    return;
  }
  if (key === 'Tab') {
    host.hide();
    return;
  }
  if (internals.query.trim()) return onResultKey(host, event);
  const columns = handleColumns(host);
  const active = internals.active ?? internals.tree.roots[0];
  if (!active) return;
  const siblings = (active.parent?.children ?? internals.tree.roots).filter(
    (n) => !n.disabled || true,
  );
  const at = siblings.indexOf(active);
  const move = (to: number) => {
    event.preventDefault();
    const target = siblings[Math.max(0, Math.min(siblings.length - 1, to))];
    if (target) focusNode(host, target);
  };
  const forward = rtl(host) ? 'ArrowLeft' : 'ArrowRight';
  const backward = rtl(host) ? 'ArrowRight' : 'ArrowLeft';
  const mapped = (action: string, fallbackKey: string) =>
    keys[action] !== DEFAULT_KEYMAP[action]
      ? is(action)
      : key === fallbackKey;
  if (is('next')) return move(at + 1);
  if (is('previous')) return move(at - 1);
  if (is('first')) return move(0);
  if (is('last')) return move(siblings.length - 1);
  if (is('pageDown')) return move(at + host.pageSize);
  if (is('pageUp')) return move(at - host.pageSize);
  if (mapped('expand', forward)) {
    event.preventDefault();
    if (hasChildren(host, active)) {
      void host.expand(active).then(() => {
        const first =
          active.children.find((n) => !n.disabled) ?? active.children[0];
        if (first) focusNode(host, first);
      });
    }
    return;
  }
  if (mapped('collapse', backward)) {
    event.preventDefault();
    goBack(host);
    return;
  }
  if (is('select') || is('toggle')) {
    event.preventDefault();
    if (is('toggle') && internals.query) return;
    if (
      is('select') &&
      host.enterBehavior === 'expand' &&
      hasChildren(host, active)
    )
      void host.expand(active);
    else host.select(active);
    return;
  }
  if (
    host.typeAhead &&
    key.length === 1 &&
    !event.ctrlKey &&
    !event.metaKey &&
    !host.showSearch
  ) {
    const now = Date.now();
    internals.typed =
      now - internals.typedAt > host.typeAheadDelay ? key : internals.typed + key;
    internals.typedAt = now;
    const norm = (s: string) => s.toLocaleLowerCase(lang(host));
    const hit = siblings.find(
      (n) => norm(n.label).startsWith(norm(internals.typed)) && !n.disabled,
    );
    if (hit) focusNode(host, hit);
  }
  void columns;
}

/** Executes onResultKey for WarCascadingSelect. */
export function onResultKey(host: CascadingSelectHost, event: KeyboardEvent): void {
  const internals = getCascadingSelectInternals(host);
  const results = handleResults(host);
  const at = results.findIndex((r) => r.node === internals.active);
  const to = (i: number) => {
    event.preventDefault();
    const r = results[Math.max(0, Math.min(results.length - 1, i))];
    if (r) internals.active = r.node;
    host.requestUpdate();
  };
  if (event.key === 'ArrowDown') return to(at + 1);
  if (event.key === 'ArrowUp') return to(at - 1);
  if (event.key === 'Home') return to(0);
  if (event.key === 'End') return to(results.length - 1);
  if (event.key === 'Enter') {
    event.preventDefault();
    if (host.multiple && host.selectAllMatches && event.shiftKey)
      selectAllMatches(host);
    else if (internals.active) chooseResult(host, internals.active);
  }
}

/** Executes goBack for WarCascadingSelect. */
export function goBack(host: CascadingSelectHost): void {
  const internals = getCascadingSelectInternals(host);
  const last = internals.path.at(-1);
  if (!last) return;
  internals.path = internals.path.slice(0, -1);
  internals.active = last;
  host.requestUpdate();
}

/** Executes focusNode for WarCascadingSelect. */
export function focusNode(host: CascadingSelectHost, node: CascadingNode): void {
  const internals = getCascadingSelectInternals(host);
  internals.active = node;
  // keep the path in step with the active column
  internals.path = cascadingSelectPath(node).slice(0, -1);
  if (host.expandTrigger === 'hover' && hasChildren(host, node))
    void host.expand(node, false);
  host.requestUpdate();
}

/** Executes onOptionClick for WarCascadingSelect. */
export function onOptionClick(host: CascadingSelectHost, node: CascadingNode, event?: Event): void {
  const internals = getCascadingSelectInternals(host);
  internals.active = node;
  if (node.disabled) {
    if (host.expandDisabled) void host.expand(node);
    return;
  }
  if (host.multiple) {
    const onBox = (event?.target as HTMLElement | null)?.tagName === 'INPUT';
    if (onBox || !hasChildren(host, node)) host.select(node);
    else void host.expand(node);
    return;
  }
  if (hasChildren(host, node)) {
    void host.expand(node);
    if (isChoosable(host, node)) {
      commit(host, new Set([node.key]));
      rememberRecent(host, node);
    }
    return;
  }
  host.select(node);
}

/** Executes onHover for WarCascadingSelect. */
export function onHover(host: CascadingSelectHost, node: CascadingNode): void {
  const internals = getCascadingSelectInternals(host);
  if (
    host.prefetch &&
    node.lazy &&
    !internals.prefetched.has(node.key) &&
    internals.prefetched.size < host.prefetchLimit
  ) {
    clearTimeout(internals.prefetchTimer);
    internals.prefetchTimer = setTimeout(() => {
      internals.prefetched.add(node.key);
      void load(host, node);
    }, host.prefetchDelay);
  }
  if (host.expandTrigger !== 'hover' || node.disabled) return;
  clearTimeout(internals.hover);
  internals.hover = setTimeout(() => {
    internals.active = node;
    if (hasChildren(host, node)) void host.expand(node);
    else {
      internals.path = cascadingSelectPath(node).slice(0, -1);
      host.requestUpdate();
    }
  }, host.hoverDelay);
}
