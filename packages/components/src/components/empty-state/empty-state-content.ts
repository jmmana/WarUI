import { clamp } from '../../base/variants.js';
import { defaultEmptyStateClock, type WarEmptyStateContent, type WarEmptyStateProducer } from './reliability.js';
import { resolveScopedTheme } from './theming.js';
import type { WarEmptyStatePreset } from './empty-state-types.js';
import { text } from './empty-state-constants.js';
import type { EmptyStateHost } from './empty-state-host.js';

/** Computes resolvedTheme for WarEmptyState. @exception default-path */
export function resolvedTheme(host: EmptyStateHost): string | undefined {
  return resolveScopedTheme(host);
}

/** Executes updateContent for WarEmptyState. */
export function updateContent(host: EmptyStateHost, content: WarEmptyStateContent): void {
  if (host.paused) {
    Object.assign(host.pendingContent, content);
    return;
  }
  if (content.title !== undefined) host.title = content.title;
  if (content.description !== undefined)
    host.description = content.description;
}

/** Executes pause for WarEmptyState. */
export function pause(host: EmptyStateHost, paused = true): void {
  host.paused = paused;
  if (paused) {
    host.clearFeedAnimations();
  } else {
    const pending = host.pendingContent;
    host.pendingContent = {};
    host.updateContent(pending);
  }
}

/** Executes clearFeedAnimations for WarEmptyState. @exception default-path */
export function clearFeedAnimations(host: EmptyStateHost): void {
  for (const animation of host.feedAnimations.values()) animation.cancel();
  host.feedAnimations.clear();
}

/** Executes loadContent for WarEmptyState. */
export async function loadContent(host: EmptyStateHost, producer: WarEmptyStateProducer): Promise<boolean> {
  host.recovery?.abort();
  const recovery = new AbortController();
  host.recovery = recovery;
  host.producer = producer;
  try {
    const content = await producer(recovery.signal);
    if (recovery.signal.aborted) return false;
    if (
      !content ||
      typeof content !== 'object' ||
      (content.title !== undefined && typeof content.title !== 'string') ||
      (content.description !== undefined &&
        typeof content.description !== 'string')
    ) {
      throw new TypeError('Invalid empty-state content');
    }
    host.updateContent(content);
    host.errorState = false;
    host.producerFailed = false;
    return true;
  } catch (error) {
    if (!recovery.signal.aborted) {
      host.errorState = true;
      host.producerFailed = true;
      host.recordEvent('error');
      host.emit('error', { error });
    }
    return false;
  } finally {
    if (host.recovery === recovery) host.recovery = undefined;
  }
}

/** Executes retry for WarEmptyState. */
export function retry(host: EmptyStateHost): Promise<boolean> {
  return host.producer && host.producerFailed
    ? host.loadContent(host.producer)
    : Promise.resolve(false);
}

/** Executes destroy for WarEmptyState. */
export function destroy(host: EmptyStateHost): void {
  host.remove();
  host.recovery?.abort();
  host.pendingContent = {};
}

/** Handles readConnection callback for WarEmptyState. @exception default-path */
export function readConnection(host: EmptyStateHost): void {
  host.connectionOnline =
    host.ownerDocument.defaultView?.navigator.onLine ?? true;
}

/** Computes resolvedOnline for WarEmptyState. */
export function resolvedOnline(host: EmptyStateHost): boolean {
  return typeof host.online === 'boolean'
    ? host.online
    : host.connectionOnline;
}

/** Executes updateSkeleton for WarEmptyState. @exception default-path */
export function updateSkeleton(host: EmptyStateHost): void {
  host.loadingTimer?.();
  const delay = clamp(host.delay, 0, 5000);
  host.showSkeleton = host.dataState === 'loading' && delay === 0;
  if (host.dataState === 'loading' && delay > 0 && host.isConnected) {
    host.loadingTimer = (host.clock ?? defaultEmptyStateClock).schedule(
      () => {
        host.showSkeleton = true;
      },
      delay,
    );
  }
}

/** Executes clearFilters for WarEmptyState. */
export function clearFilters(host: EmptyStateHost): void {
  host.action('clear-filters', 'user');
}

/** Executes resetDismissal for WarEmptyState. */
export function resetDismissal(host: EmptyStateHost): void {
  host.dismissed = false;
  host.saveDismissal(false);
}

/** Executes registerPreset for WarEmptyState. */
export function registerPreset(host: EmptyStateHost, key: string, preset: WarEmptyStatePreset): void {
  if (text(key).trim() && preset && typeof preset === 'object') {
    host.presetsByContext.set(key, { ...preset });
    host.registryVersion++;
  }
}

/** Executes show for WarEmptyState. */
export function show(host: EmptyStateHost): void {
  host.shown = true;
}

/** Executes hide for WarEmptyState. */
export function hide(host: EmptyStateHost): void {
  host.shown = false;
}

/** Computes canRender for WarEmptyState. @exception default-path */
export function canRender(host: EmptyStateHost): boolean {
  return (
    !host.hidden &&
    host.shown &&
    !(host.dismissed && host.dismissible) &&
    !(host.dataState === 'filled' && host.filled !== true)
  );
}
