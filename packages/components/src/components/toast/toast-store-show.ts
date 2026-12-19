import { getNextToastSequence } from './toast-registry.js';
import { applyCompat } from './toast-deprecations.js';
import { warnToast } from './toast-warnings.js';
import type { WarToastContent } from './toast-store-types.js';
import type { WarToastClose, WarToastHandle, WarToastOptions, WarToastPatch, WarToastSnapshot } from './toast-store-options.js';
import type { Item } from './toast-store-config.js';
import { clampProgress, cleanToastText, customTypes, groupsOf, normalizeType, tokenStyle } from './toast-registry.js';
import type { ToasterStoreHost } from './toast-store-host.js';
import type { ToasterStore } from './toast-store-class.js';

/** Executes show for ToasterStore. */
import { createInitialToastSnapshot, createPatchedToastSnapshot } from './toast-store-snapshot.js';

/** Normalizes compat flags, audits, vets actions, and prepares toast message/description. */
function prepareShowInput(host: ToasterStoreHost, message: WarToastContent, options: WarToastOptions): { message: WarToastContent; options: WarToastOptions } {
  if (host.config.compat) {
    const result = applyCompat(options as object, (entry) => {
      warnToast(
        entry.code,
        `"${entry.old}" is deprecated since ${entry.since}; use "${entry.replacement}".`,
      );
      host.secure('deprecated', entry.old, options.id);
    });
    options = result.options;
  }
  if (host.config.devWarnings) host.auditOptions(options);
  options = host.vetActions(options);
  message = host.prepare(cleanToastText(message, host.config), options);
  if (options.description !== undefined)
    options = {
      ...options,
      description: host.prepare(
        cleanToastText(options.description, host.config),
        options,
      ),
    };
  return { message, options };
}

/** Handles updates to an existing toast id or duplicate toast if present. */
function handleExistingOrDuplicate(host: ToasterStoreHost, message: WarToastContent, options: WarToastOptions): WarToastHandle | undefined {
  const existing = options.id ? host.items.get(options.id) : undefined;
  if (existing) {
    host.upsert(existing, { ...options, message });
    return existing.handle;
  }
  const duplicate = options.id ? undefined : host.duplicateOf(options);
  if (duplicate) {
    const strategy = options.dedupeStrategy ?? 'ignore';
    if (strategy === 'replace')
      host.upsert(duplicate, { ...options, message });
    if (strategy === 'count') {
      duplicate.snapshot = Object.freeze({
        ...duplicate.snapshot,
        count: duplicate.snapshot.count + 1,
      });
      host.restart(duplicate);
      host.changed();
    }
    host.fire('deduplicated', duplicate, duplicate.snapshot.state, {
      dedupeKey: options.dedupeKey,
      strategy,
    });
    return duplicate.handle;
  }

  return undefined;
}

/** Trims overflow queue items, bridges native notifications, and wires abort/dismiss hooks. */
function finalizeShownToast(host: ToasterStoreHost, id: string, item: Item, snapshot: WarToastSnapshot, options: WarToastOptions, closed: Promise<WarToastClose>): void {
  const waiting = [...host.items.values()].filter(
    (other) => other.snapshot.state === 'queued',
  );
  for (const old of waiting.slice(
    0,
    Math.max(0, waiting.length - host.config.maxQueued),
  ))
    host.remove(old.snapshot.id, { reason: 'overflow' });
  host.nativeBridge(snapshot, options, id);
  host.saveRestorable();
  const { signal } = options;
  if (signal) {
    const abort = () => item.handle.dismiss({ reason: 'aborted' });
    if (signal.aborted) abort();
    else {
      signal.addEventListener('abort', abort, { once: true });
      void closed.then(() => signal.removeEventListener('abort', abort));
    }
  }
  if (
    host.config.timerStart === 'enqueued' &&
    item.snapshot.state === 'queued' &&
    Number.isFinite(item.remaining)
  )
    item.expiry = host.clock.setTimeout(() => {
      if (item.snapshot.state === 'queued')
        host.remove(id, { reason: 'timeout' });
    }, item.remaining);
}

/** Shows a toast and returns its imperative handle. */
export function show(host: ToasterStoreHost, message: WarToastContent, options: WarToastOptions = {}): WarToastHandle {
  ({ message, options } = prepareShowInput(host, message, options));
  const reused = handleExistingOrDuplicate(host, message, options);
  if (reused) return reused;
  let id = options.id;
  while (!id) {
    const candidate = `toast-${getNextToastSequence()}`;
    if (!host.items.has(candidate)) id = candidate;
  }
  const type = normalizeType(options.type);
  const definition = customTypes.get(type);
  let resolve!: (close: WarToastClose) => void;
  const closed = new Promise<WarToastClose>((done) => (resolve = done));
  const snapshot = createInitialToastSnapshot(host, id, message, options, type, definition, closed);
  if (host.config.debugTiming) host.traces.set(id, host.lastTrace);
  const item: Item = {
    snapshot,
    options,
    resolve,
    order: ++host.order,
    createdAt: host.clock.now(),
    startedAt: 0,
    remaining: snapshot.duration,
    paused: new Set(host.pausedAll),
    handle: undefined as unknown as WarToastHandle,
  };
  const key = id;
  const current = () => (host.items.get(key) === item ? item : undefined);
  item.handle = {
    id,
    closed,
    get state() {
      return item.snapshot.state;
    },
    get count() {
      return item.snapshot.count;
    },
    update: (patch) => (current() ? host.update(key, patch) : false),
    dismiss: (close) => (current() ? host.dismiss(key, close) : false),
    isActive: () => current() !== undefined,
  };
  host.items.set(id, item);
  host.fire('queued', item, 'queued');
  host.changed();
  host.promote();
  finalizeShownToast(host, id, item, snapshot, options, closed);
  return item.handle;
}

/** Updates an active or queued toast snapshot in place. */
export function update(host: ToasterStoreHost, id: string, patch: WarToastPatch): boolean {
  const item = host.items.get(id);
  if (!item) return false;
  patch = host.vetActions({ ...patch, id });
  delete patch.id;
  const mode = { ...item.options, ...patch };
  if (typeof patch.message === 'string')
    patch = { ...patch, message: host.prepare(patch.message, mode) };
  if (typeof patch.description === 'string')
    patch = { ...patch, description: host.prepare(patch.description, mode) };
  const previous = item.snapshot;
  const type = patch.type ? normalizeType(patch.type) : previous.type;
  const retime = patch.duration !== undefined || type !== previous.type;
  item.options = { ...item.options, ...patch };
  const next: WarToastSnapshot = createPatchedToastSnapshot(host, item, previous, patch, mode, type, retime);
  item.snapshot = Object.freeze(next);
  if (patch.timer === 'reset' || (retime && patch.timer !== 'keep'))
    host.restart(item);
  host.fire('updated', item, next.state, { previous });
  host.changed();
  return true;
}
