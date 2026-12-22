import { getAnnouncement, focusInTip, applyAnnouncementQueue } from './tooltip-announcements.js';
import { DEFAULT_DISMISSAL, DEFAULT_TRIGGERS, getWords } from './tooltip-constants.js';
import { getAnchorReference, handlePanel } from './tooltip-delegation.js';
import { isWarm, milliseconds, warmGroup } from './tooltip-geometry.js';
import type { TooltipHost } from './tooltip-host.js';
import { getTooltipInternals } from './tooltip-internals.js';
import { isTruncationRequired, syncPositioning, isTruncated } from './tooltip-positioning-state.js';
import { syncText } from './tooltip-text-sync.js';
import type { WarTooltipCause, WarTooltipInteractionDetail } from './tooltip-types.js';

/** Emits the cancelable before event; false when a listener cancels it. */
function emitBeforeChange(host: TooltipHost, next: boolean, detail: { open: boolean; cause: WarTooltipCause; target: Element | null }, force: boolean): boolean {
  const internals = getTooltipInternals(host);
  internals.emitting = true;
  let isAllowed = true;
  try {
    if (!force)
      isAllowed = host.emit(
        next ? 'before-show' : 'before-hide',
        { ...detail },
        { cancelable: true },
      );
  } finally {
    internals.emitting = false;
  }
  return isAllowed;
}

/** Moves focus into the content of an interactive tooltip once it is open. */
function applyInteractiveFocus(host: TooltipHost) {
  const internals = getTooltipInternals(host);
  queueMicrotask(() => {
    if (!internals.visible) return;
    const slot = handlePanel(host)?.querySelector<HTMLSlotElement>(
      'slot[name="content"]',
    );
    const assigned = slot?.assignedElements({ flatten: true }) ?? [];
    const focusable =
      assigned
        .flatMap((element) => [
          ...(element.matches(
            'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
          )
            ? [element]
            : []),
          ...Array.from(
            element.querySelectorAll<HTMLElement>(
              'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
            ),
          ),
        ])
        .find(
          (element): element is HTMLElement =>
            element instanceof HTMLElement,
        ) ??
      handlePanel(host)?.querySelector<HTMLElement>(
        'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
      );
    (focusable ?? handlePanel(host))?.focus();
  });
}

/** Returns focus, clears the announcement and stops positioning after a close. */
function applyHideSteps(host: TooltipHost, cause: WarTooltipCause) {
  const internals = getTooltipInternals(host);
  if (cause !== 'focus' && focusInTip(host)) {
    internals.returning = true;
    internals.source?.focus();
    internals.returning = false;
  }
  applyAnnouncementQueue(host, 
    'open',
    host.announceLevel === 'detailed'
      ? host.localize.message('tooltipClosed')
      : '',
  );
  internals.pinned = false;
  internals.releaseGroup?.();
  internals.releaseGroup = undefined;
  internals.position.stop(true, true);
  internals.positionDetail = null;
  if (internals.feedback) {
    internals.rel.clock.clearTimeout(internals.feedbackTimer);
    internals.feedback = '';
    syncText(host);
  }
}

/** Counts the open and emits the show, hide and interaction events. */
function emitStateEvents(host: TooltipHost, next: boolean, cause: WarTooltipCause, detail: { open: boolean; cause: WarTooltipCause; target: Element | null }) {
  const internals = getTooltipInternals(host);
  const revision = internals.stateRevision;
  queueMicrotask(() => {
    if (
      revision === internals.stateRevision &&
      host.isConnected &&
      internals.visible === next
    ) {
      if (next) {
        internals.stats.opens++;
        internals.stats.byCause[cause] = (internals.stats.byCause[cause] ?? 0) + 1;
      }
      host.emit(next ? 'show' : 'hide', detail);
      if (next && host.interaction)
        host.emit<WarTooltipInteractionDetail>('interaction', {
          cause,
          opens: internals.stats.opens,
        });
    }
  });
}

/** Executes apply for WarTooltip. */
export function apply(host: TooltipHost, next: boolean, cause: WarTooltipCause, force = false): boolean {
  const internals = getTooltipInternals(host);
  if (internals.emitting || !host.isConnected || next === internals.visible)
    return false;
  if (
    next &&
    (!getAnchorReference(host) ||
      (isTruncationRequired(host) && !isTruncated(host)) ||
      !hasContent(host))
  ) {
    applyOpenState(host, false);
    return false;
  }
  const detail = { open: next, cause, target: internals.source ?? null };
  const isAllowed = emitBeforeChange(host, next, detail, force);
  if (!isAllowed || !host.isConnected) {
    applyOpenState(host, internals.visible);
    return false;
  }
  applyDelayClear(host);
  internals.visible = next;
  applyOpenState(host, next);
  syncText(host);
  if (next) {
    if (cause === 'hover')
      internals.releaseGroup = warmGroup(
        host.ownerDocument,
        host.group,
        milliseconds(host.warmup, 700),
      );
    syncPositioning(host, true);
    if (host.interactive && cause !== 'hover')
      internals.position.applyWhenStarted(() => applyInteractiveFocus(host));
    applyAnnouncementQueue(host, 'open', getAnnouncement(host));
  } else {
    applyHideSteps(host, cause);
  }
  ++internals.stateRevision;
  emitStateEvents(host, next, cause, detail);
  return true;
}

/** Executes hasContent for WarTooltip. */
export function hasContent(host: TooltipHost): boolean {
  const internals = getTooltipInternals(host);
  return (
    !!internals.description?.textContent ||
    !!handlePanel(host)?.querySelector('[data-text]')?.textContent ||
    !!handlePanel(host)
      ?.querySelector<HTMLSlotElement>('slot[name=content]')
      ?.assignedNodes({ flatten: true }).length ||
    Boolean(host.title || host.image || host.loading || internals.asyncError) ||
    internals.rel.hasStateContent() ||
    internals.theme.hasEmptyContent() ||
    Boolean(handlePanel(host)?.querySelector('[slot="actions"]'))
  );
}

/** Executes writeOpen for WarTooltip. */
export function applyOpenState(host: TooltipHost, value: boolean): void {
  const internals = getTooltipInternals(host);
  if (value === internals.open) return;
  const old = internals.open;
  internals.open = value;
  host.requestUpdate('open', old);
}

/** Executes request for WarTooltip. */
export function applyOpenRequest(host: TooltipHost, next: boolean, cause: WarTooltipCause): boolean {
  const internals = getTooltipInternals(host);
  if (internals.emitting) return false;
  if (!host.isConnected || !host.hasUpdated) {
    host.open = next;
    return true;
  }
  if (next === internals.visible) return false;
  if (host.controlled) {
    host.emit('open-request', {
      open: next,
      cause,
      target: internals.source ?? null,
    });
    return internals.visible === next;
  }
  return apply(host, next, cause);
}

/** Executes triggers for WarTooltip. */
export function hasTrigger(host: TooltipHost, mode: string): boolean {
  const selected = getWords(host.trigger, DEFAULT_TRIGGERS);
  return mode === 'manual'
    ? selected.has(mode)
    : selected.has(mode) && !selected.has('manual');
}

/** Executes dismisses for WarTooltip. */
export function hasDismissal(host: TooltipHost, mode: string): boolean {
  return getWords(host.dismissOn, DEFAULT_DISMISSAL).has(mode);
}

/** Executes clearDelay for WarTooltip. */
export function applyDelayClear(host: TooltipHost): void {
  const internals = getTooltipInternals(host);
  internals.rel.clock.clearTimeout(internals.timer);
  internals.timer = undefined;
}

/** Executes delay for WarTooltip. */
export function handleDelay(host: TooltipHost, next: boolean, duration: number, cause: WarTooltipCause): void {
  const internals = getTooltipInternals(host);
  applyDelayClear(host);
  if (duration)
    internals.timer = internals.rel.clock.setTimeout(
      () => applyOpenRequest(host, next, cause),
      duration,
    );
  else applyOpenRequest(host, next, cause);
}

/** Handles enterTrigger callback for WarTooltip. */
export function handleTriggerEnter(host: TooltipHost, event: PointerEvent): void {
  const internals = getTooltipInternals(host);
  if (event.pointerType === 'touch' || !hasTrigger(host, 'hover')) return;
  void internals.position.preload();
  internals.overTrigger = true;
  if (host.followCursor && !internals.focused) {
    internals.position.pointer(event, true);
    if (internals.visible) syncPositioning(host);
  }
  handleDelay(host, 
    true,
    isWarm(host.ownerDocument, host.group)
      ? 0
      : milliseconds(host.openDelay, 400),
    'hover',
  );
}
