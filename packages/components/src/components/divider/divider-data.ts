import { classifyItems } from './reliability.js';
import type { WarDividerItem } from './divider-types.js';
import type { DividerHost } from './divider-host.js';
import type { WarDivider } from './war-divider.js';

/** Computes error for WarDivider. */
export function error(host: DividerHost): Error | undefined {
  const failure = host.failure;
  if (failure === undefined) return undefined;
  return failure instanceof Error
    ? failure
    : new Error(typeof failure === 'string' ? failure : 'Unknown error');
}

/** Computes errorState for WarDivider. */
export function errorState(host: DividerHost): 'none' | 'error' {
  return host.failure === undefined ? 'none' : 'error';
}

/** Executes retry for WarDivider. */
export async function retry(host: DividerHost): Promise<boolean> {
  host.failure = undefined;
  host.pendingFailure = undefined;
  host.providedLoaded = false;
  if (host.itemsProvider) {
    const ok = await host.loadProvided();
    await host.updateComplete;
    return ok && host.failure === undefined;
  }
  host.requestUpdate();
  await host.updateComplete;
  return host.failure === undefined;
}

/** Executes loadProvided for WarDivider. */
export async function loadProvided(host: DividerHost): Promise<boolean> {
  const provider = host.itemsProvider;
  if (!provider || !host.isConnected) return false;
  const attempt = (host.attempt += 1);
  host.providing = true;
  try {
    const value = await provider();
    if (attempt !== host.attempt) return false;
    if (!Array.isArray(value))
      throw new TypeError('The items provider returned an unsupported value');
    host.items = value;
    host.failure = undefined;
    host.providedLoaded = true;
    return true;
  } catch (error) {
    if (attempt !== host.attempt) return false;
    host.fail(error);
    return false;
  } finally {
    if (attempt === host.attempt) host.providing = false;
  }
}

/** Executes fail for WarDivider. */
export function fail(host: DividerHost, error: unknown): void {
  host.failure = error;
  host.emit('divider-error', {
    error,
    message: error instanceof Error ? error.message : 'Unknown error',
  });
  host.announce(host.formatMessage('dividerError'));
}

/** Executes updateItems for WarDivider. */
export function updateItems(host: DividerHost, items: readonly (string | WarDividerItem)[]): void {
  if (host.paused) {
    host.queuedItems = items;
    return;
  }
  host.items = items;
}

/** Executes pause for WarDivider. */
export function pause(host: DividerHost): void {
  host.paused = true;
}

/** Executes resume for WarDivider. */
export function resume(host: DividerHost): void {
  host.paused = false;
  const queued = host.queuedItems;
  host.queuedItems = undefined;
  if (queued) host.items = queued;
}

/** Computes dataState for WarDivider. */
export function dataState(host: DividerHost) {
  if (host.items === undefined && !host.invalid && !host.loading)
    return { state: 'ready' as const, valid: 0, invalid: 0, next: '' };
  return classifyItems(host.items, {
    loading: host.loading === true && host.items !== undefined,
    invalid: host.invalid === true,
  });
}

/** Computes visibleItems for WarDivider. */
export function visibleItems(host: DividerHost): WarDividerItem[] {
  if (host.lazyParts && !host.partsReady) return [];
  const limited = host.limitInfo;
  const shown = limited.items.map((entry, index): WarDividerItem => {
    if ('aggregate' in entry)
      return {
        label: host.formatMessage('dividerAggregate', {
          from: entry.from + 1,
          to: entry.to + 1,
        }),
      };
    if (!host.labelFormatter || !entry.label) return entry;
    try {
      return { ...entry, label: host.labelFormatter(entry.label, index) };
    } catch (error) {
      host.pendingFailure ??= { error };
      return host.lastGood[index] ?? entry;
    }
  });
  if (!host.pendingFailure) host.lastGood = shown;
  return shown;
}

/** Computes cleanItems for WarDivider. */
export function cleanItems(host: DividerHost): WarDividerItem[] {
  const list = Array.isArray(host.items) ? host.items : [];
  const result: WarDividerItem[] = [];
  for (const item of list) {
    if (typeof item === 'string') {
      result.push({ label: item });
    } else if (
      typeof item === 'object' &&
      item !== null &&
      ['undefined', 'string'].includes(
        typeof (item as WarDividerItem).label,
      ) &&
      !(item as WarDividerItem).hidden
    )
      result.push(item as WarDividerItem);
  }
  return result;
}
