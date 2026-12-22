import type { CardHost } from './card-host.js';
import { prefersReducedMotion } from './card-layout.js';
import {
  noteMissing,
  cardScheduler,
  type CardMetrics,
} from './card-reliability.js';
import { devWarn } from '../../base/dev-warn.js';
import { groupOf } from './card-interaction.js';
import { syncSize } from './card-resize-print-hover.js';
import { syncView, syncContent, applyTab, syncContentPhase } from './card-content-phase-tabs.js';
import { syncVideos, syncLazy, applyMeasureSchedule } from './card-media-render.js';
import { getLoud, syncValidationHost, syncValidationBinding } from './card-input-events.js';
import { syncHost, syncFocusAfterExpand } from './card-selection-announce.js';
import { emitChangeAnnouncement, applyActionTags } from './card-announce-format-menu.js';

/** Executes updateReliability for WarCard. */
export function updateReliability(
  host: CardHost,
  changed: Map<PropertyKey, unknown>,
): void {
  host.toggleAttribute('data-deterministic', host.isDeterministic);
  if (host.lazyContent) host.setAttribute('data-content', host.contentPhase);
  else host.removeAttribute('data-content');
  syncSize(host);
  syncView(host);
  syncContent(host, changed);
  if (changed.has('expanded') && changed.get('expanded') !== undefined)
    applyRenderedExpand(host);
}
/** Executes canAnimate for WarCard. */
export function canAnimate(host: CardHost): boolean {
  if (!host.animateExpand || host.isDeterministic || prefersReducedMotion())
    return false;
  if (
    typeof Element === 'undefined' ||
    typeof Element.prototype.animate !== 'function'
  ) {
    noteMissing('animate', 'absent', getLoud(host));
    return false;
  }
  return true;
}
/** Applies the expanded state to the already rendered body. */
export function applyRenderedExpand(host: CardHost): void {
  const body = host.testPart('body');
  if (host.work) host.work.rendered = host.time();
  if (body && canAnimate(host)) {
    const expanding = host.expanded;
    cardScheduler.schedule(host, {
      read: () => {
        host.stats.layoutReads += 2;
        return { current: body.offsetHeight, full: body.scrollHeight };
      },
      write: (measured) =>
        applyBodyAnimation(host, 
          body,
          expanding,
          measured as { current: number; full: number },
        ),
      fail: (error) => {
        host.report('animation', error);
        if (host.closing) host.closing = false;
        applyWorkFinish(host, false);
      },
    });
    return;
  }
  if (host.closing) host.closing = false;
  if (host.work && body && host.metricsOn) {
    host.stats.layoutReads += 1;
    host.work.height = body.scrollHeight;
  }
  applyWorkFinish(host, false);
}
/** Animates the body open or closed. */
export function applyBodyAnimation(
  host: CardHost,
  body: HTMLElement,
  expanding: boolean,
  measured: { current: number; full: number },
): void {
  const interrupted = host.animation !== undefined;
  applyAnimationCancel(host);
  const from = expanding
    ? interrupted
      ? measured.current
      : 0
    : measured.current;
  const to = expanding ? measured.full : 0;
  if (host.work) host.work.height = measured.full;
  const finish = (): void => {
    host.animation = undefined;
    if (host.closing) host.closing = false;
    applyWorkFinish(host, true);
  };
  if (from === to || typeof body.animate !== 'function') {
    finish();
    return;
  }
  if (host.work) host.work.animStart = host.time();
  const token = host.animationToken;
  const animation = body.animate(
    [
      { height: `${from}px`, overflow: 'hidden' },
      { height: `${to}px`, overflow: 'hidden' },
    ],
    { duration: 200, easing: 'ease' },
  );
  host.animation = animation;
  const done = (): void => {
    if (token === host.animationToken) finish();
  };
  animation.onfinish = done;
  animation.oncancel = done;
}
/** Cancels the running body animation. */
export function applyAnimationCancel(host: CardHost): void {
  host.animationToken += 1;
  const animation = host.animation;
  host.animation = undefined;
  if (!animation) return;
  animation.onfinish = null;
  animation.oncancel = null;
  try {
    animation.cancel();
  } catch {
    /* already finished */
  }
}
/** Finishes the pending work after an animation. */
export function applyWorkFinish(host: CardHost, animated: boolean): void {
  if (animated) cardScheduler.settle(host);
  else cardScheduler.settleLater(host);
  const work = host.work;
  host.work = undefined;
  if (!work || !host.metricsOn) return;
  const end = host.time();
  const metrics: CardMetrics = {
    type: work.type,
    renderMs: Math.max(0, (work.rendered ?? end) - work.start),
    animationMs:
      animated && work.animStart !== undefined
        ? Math.max(0, end - work.animStart)
        : 0,
    queuedMs: work.queuedMs,
    totalMs: Math.max(0, end - work.start),
    contentHeight: work.height,
    animated,
    reducedMotion: prefersReducedMotion(),
  };
  host.lastMetrics = metrics;
  try {
    host.metricsHandler?.(metrics);
  } catch (error) {
    devWarn('war-card', `metricsHandler threw: ${String(error)}`, getLoud(host));
  }
  host.emit('metrics-report', metrics);
}
/** Runs the reliability work that follows each render. */
export function handleAfterUpdate(
  host: CardHost,
  changed: Map<PropertyKey, unknown>,
): void {
  if (changed.has('validationFor')) syncValidationBinding(host);
  syncValidationHost(host);
  if (!host.hasAttribute('data-hydrated')) {
    host.setAttribute('data-hydrated', '');
    if (host.hydration) {
      host.emit('hydrate', host.hydration);
      host.hydration = undefined;
    }
  }
  syncLazyForAfterUpdate(host, changed);
  if (!host.visible) {
    host.hidden = true;
    host.autoHidden = true;
  } else if (host.autoHidden) {
    host.hidden = false;
    host.autoHidden = false;
  }
  const drag = host.reorderable && !host.disabled && !host.readOnly;
  if (drag) {
    host.setAttribute('draggable', 'true');
    host.autoDrag = true;
  } else if (host.autoDrag) {
    host.removeAttribute('draggable');
    host.autoDrag = false;
  }
  host.initialized = true;
}
/** Syncs lazy for after update for afterUpdate. */
function syncLazyForAfterUpdate(host: CardHost, changed: Map<PropertyKey, unknown>) {
  syncLazy(host);
  syncVideos(host);
  syncHost(host);
  applyActionTags(host);
  if (changed.has('expanded') && changed.get('expanded') !== undefined)
    syncFocusAfterExpand(host);
  emitChangeAnnouncement(host, changed);
  if (changed.has('primaryAction') || changed.has('secondaryActions'))
    host.actions?.resetToggles();
  if (host.actions?.list().length === 0) host.actions.closePopup(false);
  if (changed.has('body') && host.hasUpdated) host.resetBodyScroll();
  applyMeasureSchedule(host);
  // The most recently selected card of a named group wins.
  if (changed.has('selected') && host.selected && host.selectable && host.name)
    for (const peer of groupOf(host))
      if (peer !== host &&
        peer.selectable &&
        peer.selected &&
        peer.selectedAt < host.selectedAt) {
        peer.selected = false;
        if (peer.initialized)
          peer.emit('select-change', { selected: false, name: peer.name });
      }
  if (changed.has('expanded') &&
    host.expanded &&
    host.collapsible &&
    host.name &&
    !host.selectable)
    for (const peer of groupOf(host))
      if (peer !== host &&
        peer.collapsible &&
        !peer.selectable &&
        peer.expanded) {
        peer.expanded = false;
        peer.emit('expand-change', { expanded: false });
      }
  applyTab(host);
  if (host.rovingTabindex) host.refreshGroup();
}

/** Prepares the reliability helpers before render. */
export function applyReliabilityPreparation(
  host: CardHost,
  changed: Map<PropertyKey, unknown>,
): void {
  if (changed.has('expanded') && host.hasUpdated && host.collapsible) {
    if (host.metricsOn) {
      host.work = {
        type: host.expanded ? 'expand' : 'collapse',
        start: host.time(),
        queuedMs: host.queuedMs,
        height: 0,
      };
      host.queuedMs = 0;
    }
    // The body stays visible until the collapse animation has finished.
    if (host.expanded) host.closing = false;
    else if (canAnimate(host)) host.closing = true;
  }
  syncContentPhase(host);
}
