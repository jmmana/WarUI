import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { handleCommit, syncSelection } from './virtual-scroller-selection.js';

/** Executes setInteractionState for WarVirtualScroller. */
export async function setInteractionState(host: VirtualScrollerHost, state: unknown, options: { restoreFocus?: boolean; timeout?: number } = {},): Promise<{ status: 'complete' | 'partial' | 'failed'; missing: unknown[]; }> {
  const raw = state as Record<string, unknown> | null;
  if (!raw || typeof raw !== 'object')
    return { status: 'failed', missing: [] };
  const version = (raw.version as number | undefined) ?? 0;
  if (version > 1) return { status: 'failed', missing: [] };
  const selection = (
    version === 0
      ? { mode: 'keys', keys: raw.keys ?? [], exclusions: [] }
      : raw.selection
  ) as { mode: 'keys' | 'all'; keys: unknown[]; exclusions: unknown[] };
  const wanted = selection.mode === 'all' ? [] : selection.keys;
  const deadline = host.now() + (options.timeout ?? 1000);
  let missing = wanted.filter((k) => host.getIndexForKey(k) < 0);
  while (missing.length && host.now() < deadline) {
    await new Promise((done) => setTimeout(done, 20));
    missing = wanted.filter((k) => host.getIndexForKey(k) < 0);
  }
  const present = wanted.filter((k) => !missing.includes(k));
  syncSelection(host);
  if (selection.mode === 'all')
    handleCommit(host, { all: true, excluded: new Set(selection.exclusions) }, 'restore', []);
  else handleCommit(host, { picked: new Set(present) }, 'restore', present);
  host.anchorKey = raw.anchorKey;
  const focused = raw.focusedKey;
  const at = focused === undefined ? -1 : host.getIndexForKey(focused);
  if (at >= 0) {
    host.focusKey = focused;
    host.focusAt = at;
    host.activeIndex = at;
    if (options.restoreFocus) await host.focusItem(focused);
  }
  return { status: missing.length ? 'partial' : 'complete', missing };
}

/** Executes getInteractionState for WarVirtualScroller. */
export function getInteractionState(host: VirtualScrollerHost): { version: 1; selection: { mode: 'keys' | 'all'; keys: unknown[]; exclusions: unknown[] }; focusedKey: unknown; anchorKey: unknown; } {
  return {
    version: 1,
    selection: host.getSelection(),
    focusedKey: host.focusKey,
    anchorKey: host.anchorKey,
  };
}
