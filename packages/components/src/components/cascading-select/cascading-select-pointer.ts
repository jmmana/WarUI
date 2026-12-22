// Pointer work on the options; only the popup renders them.
import { cascadingSelectPath, type CascadingNode } from './cascading-model.js';
import type { CascadingSelectHost } from './cascading-select-host.js';
import { getCascadingSelectInternals } from './cascading-select-internals.js';
import { commit } from './cascading-select-state.js';
import { isChoosable, hasChildren, rememberRecent } from './cascading-select-popup.js';
import { load } from './cascading-select-loading.js';

/** Handles a click on an option. */
export function handleOptionClick(host: CascadingSelectHost, node: CascadingNode, event?: Event): void {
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

/** Handles the pointer entering an option: prefetch and hover expansion. */
export function handleOptionHover(host: CascadingSelectHost, node: CascadingNode): void {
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

export { handleOptionClick as onOptionClick, handleOptionHover as onHover };
