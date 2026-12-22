import { clamp, enumOr } from '../../base/variants.js';
import { defaultEmptyStateClock } from './reliability.js';
import type { WarEmptyStateDataState, WarEmptyStateActionDetail } from './empty-state-types.js';
import { text } from './empty-state-constants.js';
import type { EmptyStateHost } from './empty-state-host.js';

/** Handles openTutorial callback for WarEmptyState. */
export async function openTutorial(host: EmptyStateHost): Promise<void> {
  const request = ++host.tutorialGeneration;
  host.tutorialStatus = 'loading';
  host.action('tutorial', 'user');
  try {
    const { renderTutorial } = await import('./tutorial.js');
    if (request !== host.tutorialGeneration || !host.isConnected) return;
    host.renderTutorial = renderTutorial;
    host.mediaOpen = true;
    host.tutorialStatus = 'open';
  } catch {
    if (request === host.tutorialGeneration && host.isConnected) {
      host.tutorialStatus = 'failed';
    }
  }
}

/** Executes startActionTimers for WarEmptyState. @exception default-path */
export function startActionTimers(host: EmptyStateHost): void {
  host.retryTimer?.();
  host.undoTimer?.();
  const retry = clamp(host.retryIn, 0, 3_600_000);
  const undo = clamp(host.undo, 0, 3_600_000);
  host.remaining =
    host.type === 'error' && !host.loading ? Math.ceil(retry / 1000) : 0;
  host.undoActive = undo > 0 && !host.loading;
  if (!host.isConnected) return;
  const clock = host.clock ?? defaultEmptyStateClock;
  if (host.remaining) {
    const deadline = clock.now() + retry;
    const tick = () => {
      const timeLeft = deadline - clock.now();
      host.remaining = Math.max(0, Math.ceil(timeLeft / 1000));
      if (timeLeft > 0) {
        host.retryTimer = clock.schedule(tick, Math.min(timeLeft, 1000));
      } else if (!host.hidden && !host.dismissed) {
        host.action('retry', 'timer');
      }
    };
    host.retryTimer = clock.schedule(tick, Math.min(retry, 1000));
  }
  if (host.undoActive)
    host.undoTimer = clock.schedule(() => {
      host.undoActive = false;
    }, undo);
}

/** Handles onDrop callback for WarEmptyState. */
export function onDrop(host: EmptyStateHost, event: DragEvent): void {
  event.preventDefault();
  host.importFiles(event.dataTransfer?.files);
}

/** Executes importFiles for WarEmptyState. */
export function importFiles(host: EmptyStateHost, files: FileList | null | undefined): void {
  if (!files?.length) return;
  host.announce(
    host.message(files.length === 1 ? 'fileSelected' : 'filesSelected', {
      count: files.length,
    }),
  );
  host.action('import', 'user', { files: Array.from(files) });
}

/** Handles onBinding callback for WarEmptyState. */
export function onBinding(host: EmptyStateHost, event: Event): void {
  if (!(event instanceof CustomEvent) || event.target !== host.bindingTarget)
    return;
  const detail: unknown = event.detail;
  if (typeof detail === 'object' && detail !== null) host.boundData = detail;
}

/** Executes bindTarget for WarEmptyState. */
export function bindTarget(host: EmptyStateHost): void {
  host.bindingTarget?.removeEventListener(
    'war-empty-state-data',
    host.onBinding,
  );
  host.boundData = undefined;
  const root = host.getRootNode();
  const id = text(host.for).trim();
  host.bindingTarget =
    id && id !== 'table'
      ? root === host.ownerDocument
        ? host.ownerDocument.getElementById(id)
        : root instanceof ShadowRoot
          ? root.getElementById(id)
          : null
      : null;
  host.bindingTarget?.addEventListener(
    'war-empty-state-data',
    host.onBinding,
  );
}

/** Computes dataState for WarEmptyState. @exception default-path */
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

/** Executes safeUrl for WarEmptyState. @exception default-path */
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
