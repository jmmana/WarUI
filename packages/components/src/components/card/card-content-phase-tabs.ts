import type { CardHost } from './card-host.js';
import {
  cardScheduler,
  tryObserver,
  tryObserve,
  swapLazy,
  cardClock,
} from './card-reliability.js';
import { type TemplateResult, html, nothing } from 'lit';
import { renderName } from './card-announce-format-menu.js';
import { getLoud } from './card-input-events.js';
import { applyUserSelect } from './card-selection-announce.js';

/** Executes syncContentPhase for WarCard. */
export function syncContentPhase(host: CardHost): void {
  const wanted =
    !host.lazyContent ||
    host.printing ||
    host.near ||
    (host.collapsible && host.expanded);
  if (wanted) {
    host.releaseCancel?.();
    host.releaseCancel = undefined;
    host.releaseDue = false;
    if (host.lazyContent) host.realised = true;
    setPhase(host, 'ready');
  } else if (!host.realised) setPhase(host, 'deferred');
  else if (!host.releaseContent) setPhase(host, 'ready');
  else if (host.releaseDue) {
    host.releaseDue = false;
    host.realised = false;
    setPhase(host, 'deferred');
  } else {
    // Release one frame later, so a quick collapse and expand does not reload.
    setPhase(host, 'ready');
    host.releaseCancel ??= cardScheduler.frame(() => {
      host.releaseCancel = undefined;
      host.releaseDue = true;
      host.requestUpdate();
    });
  }
}
/** Executes setPhase for WarCard. */
export function setPhase(host: CardHost, phase: 'ready' | 'deferred'): void {
  if (host.contentPhase !== phase) host.contentPhase = phase;
}
/** Executes syncView for WarCard. */
export function syncView(host: CardHost): void {
  const watch =
    host.lazyContent &&
    (host.contentPhase === 'deferred' || host.releaseContent);
  if (!watch) {
    host.viewObserver?.disconnect();
    host.viewObserver = undefined;
    return;
  }
  if (host.viewObserver || (host.near && !host.releaseContent)) return;
  const observer = tryObserver(
    'intersectionObserver',
    typeof IntersectionObserver === 'function',
    () =>
      new IntersectionObserver(
        (entries) => {
          const next = !!entries[entries.length - 1]?.isIntersecting;
          if (next === host.near) return;
          host.near = next;
          if (next && !host.releaseContent) {
            host.viewObserver?.disconnect();
            host.viewObserver = undefined;
          }
          host.requestUpdate();
        },
        { rootMargin: '200px' },
      ),
    ['observe', 'disconnect'],
    getLoud(host),
  );
  if (
    observer &&
    tryObserve(
      'intersectionObserver',
      observer,
      () => observer.observe(host),
      getLoud(host),
    )
  ) {
    host.viewObserver = observer;
    return;
  }
  // Without an observer the content is simply realised: it stays available to everyone.
  if (!host.near) {
    host.near = true;
    host.requestUpdate();
  }
}
/** Executes syncContent for WarCard. */
export function syncContent(
  host: CardHost,
  changed: Map<PropertyKey, unknown>,
): void {
  if (host.appliedPhase === host.contentPhase) return;
  const previous = host.appliedPhase;
  host.appliedPhase = host.contentPhase;
  swapLazy(host, host.contentPhase === 'ready');
  if (previous === undefined && host.contentPhase === 'ready') return;
  host.emit('content-state-change', { state: host.contentPhase });
  if (
    previous === 'deferred' &&
    host.contentPhase === 'ready' &&
    !changed.has('expanded') &&
    (!host.collapsible || host.expanded)
  )
    host.announce(
      host.i18n.message('cardContentReady', { title: renderName(host) }),
    );
}
/** Handles onContentLoad callback for WarCard. */
export function handleContentLoad(host: CardHost, event: Event): void {
  const target = event.target;
  if (target instanceof Element && target.hasAttribute('data-lazy-state'))
    target.setAttribute('data-lazy-state', 'loaded');
}
/** Handles onContentError callback for WarCard. */
export function handleContentError(host: CardHost, event: Event): void {
  const target = event.target;
  if (target === host || !(target instanceof Element)) return;
  if (typeof ErrorEvent === 'function' && event instanceof ErrorEvent) {
    handleFailure(host, 'content', event.error ?? event.message);
    return;
  }
  if (target.hasAttribute('data-lazy-state')) {
    target.setAttribute('data-lazy-state', 'failed');
    host.report(
      'media',
      new Error(`Media failed to load: ${target.localName}`),
    );
  }
}
/** Executes retriesFor for WarCard. */
export function getRetriesFor(host: CardHost, error: unknown): number {
  return host.retriesByError.get(getMessageOf(host, error)) ?? 0;
}
/** Executes messageOf for WarCard. */
export function getMessageOf(host: CardHost, error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
/** Records a content failure and shows the fallback. */
export function handleFailure(
  host: CardHost,
  source: 'render' | 'content',
  error: unknown,
): void {
  if (host.fault) {
    host.faultCount += 1;
    return;
  }
  host.report(source, error);
  host.fault = {
    source,
    message: getMessageOf(host, error),
    recoverable: getRetriesFor(host, error) < 3,
  };
}
/** Retries loading the card content. */
export function handleRetry(host: CardHost): void {
  if (!host.fault?.recoverable) return;
  const key = host.fault.message;
  host.retriesByError.set(key, (host.retriesByError.get(key) ?? 0) + 1);
  host.fault = undefined;
}
/** Emits the content error event. */
export function emitContentError(host: CardHost, error: unknown): void {
  handleFailure(host, 'content', error);
}
/** Computes failed for WarCard. */
export function getFailed(host: CardHost): boolean {
  return host.fault !== undefined;
}
/** Executes fallbackRegion for WarCard. */
export function getFallbackRegion(host: CardHost): TemplateResult {
  let text = '';
  try {
    text = host.fallbackText.trim() || host.i18n.message('cardContentError');
  } catch {
    text = 'Content unavailable';
  }
  const recoverable = host.fault?.recoverable === true;
  return html`<div part="fallback" role="alert">
    <span>${text}</span>${
      recoverable
        ? html`<button type="button" part="retry" @click=${() => host.retry()}>
            ${host.i18n.message('cardContentRetry')}
          </button>`
        : nothing
    }
  </div>`;
}
/** Executes applyTab for WarCard. */
export function applyTab(host: CardHost): void {
  if (host.disabled && host.ownerDocument.activeElement === host) host.blur();
  if (!host.actionable || host.disabled) {
    if (host.autoTab) {
      host.removeAttribute('tabindex');
      host.autoTab = false;
    }
    return;
  }
  if (host.hasAttribute('tabindex') && !host.autoTab) return;
  const value = host.rovingTabindex && !host.isTabStop() ? '-1' : '0';
  if (host.getAttribute('tabindex') !== value)
    host.setAttribute('tabindex', value);
  host.autoTab = true;
}
/** Handles activation of the card by click or keyboard. */
export function handleCardActivate(
  host: CardHost,
  source: 'pointer' | 'keyboard',
  newTab: boolean,
): void {
  const now = host.isDeterministic ? cardClock.fixed() : Date.now();
  if (
    host.doubleActivateDelay > 0 &&
    now - host.lastActivate <= host.doubleActivateDelay
  ) {
    host.lastActivate = -Infinity;
    host.emit('double-activate', { source });
    return;
  }
  host.lastActivate = now;
  if (!host.emit('activate', { source, href: host.href }, { cancelable: true }))
    return;
  if (host.selectable && !(host.name && host.selected))
    applyUserSelect(host, !host.selected);
  const url = host.linkTarget;
  if (url) host.navigate(url, newTab || host.target === '_blank');
}
/** Opens the card link in the same or a new tab. */
export function handleNavigate(host: CardHost, url: string, newTab: boolean): void {
  const view = host.ownerDocument.defaultView;
  if (!view) return;
  if (newTab) view.open(url, '_blank', 'noopener,noreferrer');
  else view.location.assign(url);
}
