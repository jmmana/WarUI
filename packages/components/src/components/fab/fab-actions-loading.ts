import { normalizeActions } from './fab-dial.js';
import type { WarFabActionItem } from './fab-dial.js';
import type { FabHost } from './fab-host.js';

/** Executes buildItems for WarFab. */
export function createItems(host: FabHost): WarFabActionItem[] {
  let source: readonly unknown[] | undefined =
    host.currentContext?.actions ?? host.loaded ?? host.actions;
  if (host.adapter && Array.isArray(source)) {
    const adapted: object[] = [];
    for (const entry of source) {
      try {
        adapted.push(host.adapter(entry));
      } catch (error) {
        host.emit('error', { error, source: 'adapter' });
      }
    }
    source = adapted;
  }
  let items = normalizeActions(source);
  if (host.sortActions) {
    const collator = new Intl.Collator(host.localize.locale, {
      sensitivity: 'base',
      numeric: true,
    });
    items = items.sort((a, b) => collator.compare(a.label, b.label));
  }
  const max = Math.floor(host.maxActions ?? 0);
  if (max > 1 && items.length > max) {
    const rest = items.slice(max - 1);
    const [more] = normalizeActions([
      { id: 'war-more', label: `+${rest.length}`, icon: '…' },
    ]);
    items = [...items.slice(0, max - 1), { ...more!, children: rest }];
  }
  return items;
}

/** Executes fetchActions for WarFab. */
export function loadActions(host: FabHost): void {
  if (!host.loadActions || host.loaded || host.loading_ === 'pending') return;
  const run = ++host.loadRun;
  host.loading_ = 'pending';
  host.requestUpdate();
  const failed = (error: unknown) => {
    if (run !== host.loadRun) return;
    host.loading_ = 'failed';
    host.emit('error', { error, source: 'loadActions' });
    host.announceKey('failed', { label: host.shownLabel });
    host.requestUpdate();
  };
  try {
    host.loadActions().then((actions) => {
      if (run !== host.loadRun || !host.isConnected) return;
      host.loaded = actions;
      host.loading_ = 'idle';
      host.items = createItems(host);
      host.open = host.items.length > 0;
      host.requestUpdate();
    }, failed);
  } catch (error) {
    failed(error);
  }
}

/** Executes undoLast for WarFab. */
export function applyUndo(host: FabHost): boolean {
  return host.work.undo();
}

/** Executes retry for WarFab. */
export function applyRetry(host: FabHost): void {
  if (host.loading_ === 'failed') {
    host.loading_ = 'idle';
    loadActions(host);
  } else host.work.retry();
}

/** Executes refreshPermission for WarFab. */
export function updatePermission(host: FabHost): void {
  host.work.checkPermission();
}
