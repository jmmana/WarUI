import { afterEach, describe, expect, it, vi } from 'vitest';
import { createToaster } from './toast-store.js';
import { createVirtualClock } from './toast-testing.js';
import type {
  WarToastHistoryEntry,
  WarToastStorageAdapter,
} from './toast-history.js';

let n = 0;
const make = (config: Record<string, unknown> = {}) => {
  const clock = createVirtualClock(1000);
  const store = createToaster({
    id: `hist${++n}`,
    bufferBeforeMount: false,
    enterDuration: 0,
    exitDuration: 0,
    clock,
    history: true,
    ...config,
  });
  return { store, clock };
};

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe('history', () => {
  it('records nothing until enabled, then logs reasons', () => {
    const off = make({ history: false });
    off.store.show('a');
    off.store.dismissAll();
    expect(off.store.getHistory()).toHaveLength(0);

    const { store, clock } = make();
    store.show('timeout', { duration: 100 });
    clock.advance(100);
    const user = store.show('user');
    user.dismiss({ reason: 'user' });
    store.show('api').dismiss();
    store.show('click').dismiss({ reason: 'click' });
    const reasons = store.getHistory().map((e) => e.reason);
    expect(reasons).toEqual(['user', 'programmatic', 'user', 'timeout']);
    const first = store.getHistory().at(-1)!;
    expect(first).toMatchObject({
      message: 'timeout',
      schemaVersion: 1,
      read: false,
    });
  });

  it('keeps node content as text and honours per-toast opt-out and redaction', () => {
    const { store } = make();
    const node = document.createElement('b');
    node.textContent = 'rich';
    store.show(node).dismiss();
    store.show('secret', { history: false }).dismiss();
    store
      .show('card 4242', {
        historyRedact: (e) => ({
          ...e,
          message: 'card ****',
          description: undefined,
        }),
      })
      .dismiss();
    expect(store.getHistory().map((e) => e.message)).toEqual([
      'card ****',
      'rich',
    ]);
  });

  it('evicts the oldest entry past maxEntries and reports it', () => {
    const onEvict = vi.fn();
    const { store } = make({ history: { maxEntries: 2, onEvict } });
    for (const text of ['1', '2', '3']) store.show(text).dismiss();
    expect(store.getHistory().map((e) => e.message)).toEqual(['3', '2']);
    expect(JSON.stringify(onEvict.mock.calls[0]?.[0])).toContain(
      '"message":"1"',
    );
  });

  it('filters, subscribes and tracks read state', () => {
    const { store } = make();
    const changes: string[] = [];
    store.subscribeHistory((c) => changes.push(c.type));
    store.show('a', { type: 'error' }).dismiss();
    store.show('b', { type: 'info' }).dismiss();
    expect(store.getHistory({ type: 'error' })).toHaveLength(1);
    expect(store.getUnreadCount()).toBe(2);
    const [b] = store.getHistory();
    expect(store.markRead(b!.id)).toBe(1);
    expect(store.getUnreadCount()).toBe(1);
    expect(store.markUnread(b!.id)).toBe(1);
    expect(store.markAllRead()).toBe(2);
    expect(store.getHistory({ read: false })).toHaveLength(0);
    expect(store.removeEntry(b!.id)).toBe(true);
    expect(store.clearHistory()).toBe(1);
    expect(changes).toEqual([
      'add',
      'add',
      'update',
      'update',
      'update',
      'remove',
      'clear',
    ]);
  });

  it('expires entries after the ttl', () => {
    const onEvict = vi.fn();
    const { store, clock } = make({ history: { ttlMs: 1000, onEvict } });
    store.show('old').dismiss();
    clock.advance(1500);
    expect(store.getHistory()).toHaveLength(0);
    expect(onEvict.mock.calls[0]?.[1]).toBe('ttl');
  });

  it('persists to localStorage with a schema version and never stores sensitive entries', () => {
    const { store, clock } = make({
      history: { storage: 'local', storageKey: 'k', writeDebounceMs: 10 },
    });
    store.show('keep').dismiss();
    store.show('token 123', { sensitive: true }).dismiss();
    clock.advance(20);
    const saved = JSON.parse(localStorage.getItem('k')!) as {
      schemaVersion: number;
      entries: WarToastHistoryEntry[];
    };
    expect(saved.schemaVersion).toBe(1);
    expect(saved.entries.map((e) => e.message)).toEqual(['keep']);
    expect(store.getHistory()).toHaveLength(2);
    const again = make({ history: { storage: 'local', storageKey: 'k' } });
    expect(again.store.getHistory().map((e) => e.message)).toEqual(['keep']);
  });

  it('migrates an older schema and reports unknown ones', () => {
    localStorage.setItem(
      'old',
      JSON.stringify({
        schemaVersion: 0,
        entries: [{ id: 'x', text: 'legacy' }],
      }),
    );
    const onStorageError = vi.fn();
    const { store } = make({
      history: {
        storage: 'local',
        storageKey: 'old',
        onStorageError,
        migrate: (entries: unknown[]) =>
          (entries as { id: string; text: string }[]).map((e) => ({
            schemaVersion: 1,
            id: e.id,
            message: e.text,
            type: 'neutral',
            reason: 'timeout',
            shownAt: 0,
            dismissedAt: 1,
            read: true,
            count: 1,
            groups: [],
          })),
      },
    });
    expect(store.getHistory()[0]?.message).toBe('legacy');
    localStorage.setItem(
      'bad',
      JSON.stringify({ schemaVersion: 9, entries: [] }),
    );
    make({ history: { storage: 'local', storageKey: 'bad', onStorageError } });
    expect(onStorageError).toHaveBeenCalledOnce();
  });

  it('loads from a custom async adapter, saves to it and reports failures', async () => {
    let saved: WarToastHistoryEntry[] = [];
    const adapter: WarToastStorageAdapter = {
      load: () => Promise.resolve([]),
      save: (entries) => {
        saved = entries;
        return Promise.reject(new Error('disk full'));
      },
      clear: () => undefined,
    };
    const onStorageError = vi.fn();
    const { store, clock } = make({
      history: { storage: adapter, writeDebounceMs: 0, onStorageError },
    });
    store.show('x').dismiss();
    clock.advance(1);
    await Promise.resolve();
    await Promise.resolve();
    expect(saved).toHaveLength(1);
    expect(onStorageError).toHaveBeenCalled();
  });

  it('syncs history and dismissals between two toasters over a channel', () => {
    const channels = new Map<
      string,
      Set<{ onmessage: ((e: MessageEvent) => void) | null }>
    >();
    class FakeChannel {
      onmessage: ((e: MessageEvent) => void) | null = null;
      constructor(private name: string) {
        const group = channels.get(name) ?? new Set();
        group.add(this);
        channels.set(name, group);
      }
      postMessage(data: unknown) {
        for (const other of channels.get(this.name) ?? [])
          if (other !== this) other.onmessage?.({ data } as MessageEvent);
      }
      close() {
        channels.get(this.name)?.delete(this);
      }
    }
    vi.stubGlobal('BroadcastChannel', FakeChannel);
    const sync = { enabled: true, channelName: 'c' };
    const a = make({ history: { sync } }).store;
    const b = make({ history: { sync } }).store;
    a.show('shared').dismiss();
    expect(b.getHistory().map((e) => e.message)).toEqual(['shared']);
    const id = b.getHistory()[0]!.id;
    b.markRead(id);
    expect(a.getEntry(id)?.read).toBe(true);
    b.show('live', { id: 'live', syncDismiss: true });
    const mirrored = a.show('live', { id: 'live', syncDismiss: true });
    b.dismiss('live');
    expect(mirrored.isActive()).toBe(false);
    a.clearHistory();
    expect(b.getHistory()).toHaveLength(0);
  });
});

describe('restore and native bridge', () => {
  it('restores persistent toasts with the time they had left', () => {
    const clock = createVirtualClock(1000);
    const config = {
      bufferBeforeMount: false,
      enterDuration: 0,
      exitDuration: 0,
      clock,
      restore: { storage: 'memory' as const, storageKey: 'r1', maxAgeMs: 60000 },
    };
    const first = createToaster({ id: `restore${++n}`, ...config });
    first.show('Saved', { restore: true, duration: 10000 });
    first.show('Not saved', { duration: 10000 });
    first.show('Pinned', { persistent: true });
    clock.advance(4000);
    first.destroy();
    clock.advance(1000);
    const restored: string[] = [];
    const second = createToaster({
      id: `restore${++n}`,
      ...config,
      restore: {
        ...config.restore,
        onToastRestore: (r: { message: string }) => restored.push(r.message),
      },
    });
    expect(restored).toEqual(['Saved', 'Pinned']);
    expect(second.getSnapshot().map((t) => t.message)).toEqual([
      'Saved',
      'Pinned',
    ]);
    expect(second.getSnapshot()[0]?.duration).toBe(5000);
    expect(second.getSnapshot()[1]?.duration).toBe(Infinity);
  });

  it('drops saved toasts older than maxAgeMs', () => {
    const clock = createVirtualClock(0);
    const make2 = (extra = {}) =>
      createToaster({
        id: `age${++n}`,
        bufferBeforeMount: false,
        clock,
        restore: {
          storage: 'memory',
          storageKey: 'r2',
          maxAgeMs: 1000,
          ...extra,
        },
      });
    make2().show('old', { persistent: true, restore: true });
    clock.advance(5000);
    expect(make2().getSnapshot()).toHaveLength(0);
  });

  it('sends native notifications only when allowed and falls back otherwise', () => {
    const sent: string[] = [];
    class FakeNotification {
      static permission = 'granted';
      onclick: (() => void) | null = null;
      constructor(title: string) {
        sent.push(title);
      }
      close() {
        sent.push('closed');
      }
    }
    vi.stubGlobal('Notification', FakeNotification);
    Object.defineProperty(document, 'hidden', {
      value: true,
      configurable: true,
    });
    const { store } = make({
      notificationBridge: {
        enabled: true,
        when: 'hidden',
        dedupeAcrossTabs: false,
      },
    });
    store.show('Build done', { native: true });
    store.show('Plain');
    expect(sent).toEqual(['Build done']);
    FakeNotification.permission = 'denied';
    const only = make({
      notificationBridge: {
        enabled: true,
        when: 'always',
        fallback: 'history-only',
        dedupeAcrossTabs: false,
      },
    }).store;
    only.show('Quiet', { native: true });
    expect(only.getSnapshot()).toHaveLength(0);
    expect(only.getHistory()[0]?.reason).toBe('native-fallback');
    Object.defineProperty(document, 'hidden', {
      value: false,
      configurable: true,
    });
    store.show('Visible page', { native: true });
    expect(sent).toEqual(['Build done']);
  });
});
