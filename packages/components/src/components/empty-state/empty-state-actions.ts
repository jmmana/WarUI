import { enumOr } from '../../base/variants.js';
import type { WarEmptyStateDataState, WarEmptyStateActionDetail } from './empty-state-types.js';
import { text } from './empty-state-constants.js';
import type { EmptyStateHost } from './empty-state-host.js';

/** Handles onBinding callback for WarEmptyState. */
export function onBinding(host: EmptyStateHost, event: Event): void {
  if (!(event instanceof CustomEvent) || event.target !== host.bindingTarget)
    return;
  const detail: unknown = event.detail;
  if (typeof detail === 'object' && detail !== null) host.boundData = detail;
}

/** Where the data stands: ready, loading, empty, invalid or partial. */
export function dataState(host: EmptyStateHost): WarEmptyStateDataState | undefined {
  const states = [
    'loading',
    'error',
    'empty',
    'no-results',
    'filled',
    'partial',
    'invalid',
  ] as const;
  if (host.loading === true) return 'loading';
  const explicit =
    enumOr(host.state, states, undefined) ??
    enumOr(host.boundData?.state, states, undefined);
  if (explicit) return explicit;
  if (host.invalid || host.boundData?.invalid === true) return 'invalid';
  const items = host.items ?? host.boundData?.items;
  if (
    (host.autoShow || host.bindingTarget) &&
    items != null &&
    !Array.isArray(items)
  )
    return 'invalid';
  if (
    host.filled ||
    ((host.autoShow || host.bindingTarget) &&
      Array.isArray(items) &&
      items.length)
  )
    return 'filled';
  if (host.filtered || host.boundData?.filtered === true) return 'no-results';
  return (host.autoShow || host.bindingTarget) && Array.isArray(items)
    ? 'empty'
    : undefined;
}

/** Executes action for WarEmptyState. */
export function action(host: EmptyStateHost, action: WarEmptyStateActionDetail['action'], source: WarEmptyStateActionDetail['source'], extra: Pick<WarEmptyStateActionDetail, 'value' | 'files'> = {},): void {
  if (action === 'retry' && source === 'user') {
    host.retryTimer?.();
    host.remaining = 0;
  }
  const detail: WarEmptyStateActionDetail = {
    action,
    source,
    ...(host.actionContext === undefined
      ? {}
      : { context: host.actionContext }),
    ...extra,
  };
  host.recordEvent('action');
  host.emit('action', detail);
  host.emit('interaction', { action, source });
}

/** Handles onSlotClick callback for WarEmptyState. */
export function onSlotClick(host: EmptyStateHost, event: MouseEvent): void {
  if (
    host.loading ||
    !event
      .composedPath()
      .some(
        (node) =>
          node instanceof Element &&
          node.parentElement === host &&
          node.getAttribute('slot') === 'actions',
      )
  )
    return;
  const control = event
    .composedPath()
    .find(
      (node): node is Element =>
        node instanceof Element &&
        node.matches('button, a[href], war-button'),
    );
  if (
    control &&
    !event.defaultPrevented &&
    !control.hasAttribute('disabled') &&
    control.getAttribute('aria-disabled') !== 'true'
  )
    host.action('custom', 'user');
}

/** Executes safeUrl for WarEmptyState. */
export function safeUrl(host: EmptyStateHost, input: unknown): string {
  const value = text(input).trim();
  if (!value) return '';
  try {
    const url = new URL(value, host.ownerDocument.baseURI);
    return url.protocol === 'http:' || url.protocol === 'https:'
      ? url.href
      : '';
  } catch {
    return '';
  }
}
