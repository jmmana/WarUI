import type { DockLayout } from './layout.js';
import { clone } from './tree.js';
import { group } from './tabs-state.js';

// ---------------------------------------------------------- activation history

export function createActivationHistory(options: { limit?: number } = {}) {
  const limit = options.limit ?? 20;
  let list: string[] = [];
  return {
    activate(id: string): void {
      list = [id, ...list.filter((x) => x !== id)].slice(0, limit);
    },
    remove(id: string): void {
      list = list.filter((x) => x !== id);
    },
    /** Pane to activate after `closedId` closed: last used still open, else a neighbour. */
    nextAfterClose(
      closedId: string,
      open: string[],
      mode: 'history' | 'adjacent' = 'history',
    ): string | null {
      if (mode === 'history') {
        const hit = list.find((x) => x !== closedId && open.includes(x));
        if (hit) return hit;
      }
      const at = open.indexOf(closedId);
      const rest = open.filter((x) => x !== closedId);
      return (at >= 0 ? (rest[at] ?? rest[at - 1]) : rest[0]) ?? null;
    },
    entries: (): string[] => [...list],
    clearHistory(): void {
      list = [];
    },
  };
}


/** Ctrl+Tab style most-recently-used switcher. */
export function createMruSwitcher(initial: string[]) {
  let order = [...initial];
  let cursor = 0;
  let open = false;
  return {
    open(): void {
      open = true;
      cursor = 0;
    },
    next(): string {
      if (!open) this.open();
      cursor = (cursor + 1) % order.length;
      return order[cursor] as string;
    },
    prev(): string {
      if (!open) this.open();
      cursor = (cursor - 1 + order.length) % order.length;
      return order[cursor] as string;
    },
    /** Commits the highlighted tab and moves it to the front. */
    commit(): string {
      const id = order[cursor] as string;
      order = [id, ...order.filter((x) => x !== id)];
      open = false;
      cursor = 0;
      return id;
    },
    cancel(): void {
      open = false;
      cursor = 0;
    },
    order: (): string[] => [...order],
  };
}


export interface ActivationEvent {
  paneId: string;
  previousPaneId: string | null;
  defaultPrevented: boolean;
  preventDefault(): void;
  waitUntil(promise: Promise<void>): void;
}


/** Activation with cancelable before-event and waitUntil. */
export async function activatePaneCancelable(
  layout: DockLayout,
  groupId: string,
  paneId: string,
  before?: (event: ActivationEvent) => void,
): Promise<{ layout: DockLayout; activated: boolean }> {
  const g = group(layout, groupId);
  const waits: Promise<void>[] = [];
  const event: ActivationEvent = {
    paneId,
    previousPaneId: g.activePaneId ?? null,
    defaultPrevented: false,
    preventDefault() {
      this.defaultPrevented = true;
    },
    waitUntil(p) {
      waits.push(p);
    },
  };
  before?.(event);
  await Promise.all(waits);
  if (event.defaultPrevented || !g.panes?.some((p) => p.id === paneId))
    return { layout, activated: false };
  const out = clone(layout);
  group(out, groupId).activePaneId = paneId;
  return { layout: out, activated: true };
}
