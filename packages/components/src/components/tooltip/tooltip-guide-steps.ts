import { activeElement, canFocus } from '../../controllers/focus-utils.js';
import { enqueueGuide, numberOr, setSeen, takeAllowance, wasSeen, type WarTooltipGuideStep } from './tooltip-guide-state.js';
import { type TooltipGuideHost, getTooltipGuideInternals, type Cause } from './tooltip-guide-internals.js';
import { getPanel, resolveAnchor } from './tooltip-guide-target.js';

/** Runs the data step of the guide. */
export function getData(host: TooltipGuideHost): readonly WarTooltipGuideStep[] {
    const source =
      Array.isArray(host.steps) && host.steps.length
        ? host.steps
        : host.sequence;
    if (!Array.isArray(source)) return [];
    return (source as readonly WarTooltipGuideStep[]).filter(
      (item) => typeof item?.text === 'string' && item.text.trim(),
    );
  }

/** Runs the activeIndex step of the guide. */
export function getActiveIndex(host: TooltipGuideHost, data = getData(host)): number {
    return Math.min(Math.max(0, data.length - 1), numberOr(host.step, 0));
  }

/** Runs the select step of the guide. */
export function resolveStepIndex(host: TooltipGuideHost, direction: number, start: number): number | undefined {
    const data = getData(host);
    if (!data.length) return 0;
    for (
      let index = start;
      index >= 0 && index < data.length;
      index += direction
    ) {
      if (host.waitForTarget || resolveAnchor(host, index)) return index;
    }
    return undefined;
  }

/** Runs the navigate step of the guide. */
export function handleStepNavigation(host: TooltipGuideHost, direction: number): boolean {
  const internals = getTooltipGuideInternals(host);
    const data = getData(host);
    if (!data.length || !internals.visible) return false;
    const next = resolveStepIndex(host, direction, getActiveIndex(host, data) + direction);
    if (next === undefined) {
      if (direction > 0) closeGuide(host, 'finish');
      return false;
    }
    host.step = next;
    internals.response = false;
    const text = getProgress(host, data);
    internals.announce = text;
    host.emit('guide-step', { step: next, total: data.length });
    host.requestUpdate();
    return true;
  }

/** Runs the request step of the guide. */
export function handleShowRequest(host: TooltipGuideHost, cause: Cause): Promise<boolean> {
  const internals = getTooltipGuideInternals(host);
    const revision = internals.configuration;
    return enqueueGuide(
      host.ownerDocument,
      host.priority,
      () =>
        host.isConnected &&
        revision === internals.configuration &&
        handleShowAccept(host, cause),
    );
  }

/** Runs the accept step of the guide. */
export function handleShowAccept(host: TooltipGuideHost, cause: Cause): boolean {
  if (isShowRejected(host, cause)) return false;
  const resuming = getTooltipGuideInternals(host).resume;
  const plan = computeShowPlan(host, cause, resuming);
  if (!plan) return false;
  setVisible(host, cause, plan, resuming);
  host.emit('guide-show', { cause, step: host.step });
  host.requestUpdate();
  focusAfterShow(host, cause, plan.anchor);
  return true;
}

/** The step, anchor and text chosen for a show request. */
export interface ShowPlan {
  selected: number | undefined;
  anchor: HTMLElement;
  text: string;
}

/** Tells whether a show request is refused by state, limits or the show-once rules. */
export function isShowRejected(host: TooltipGuideHost, cause: Cause): boolean {
  const internals = getTooltipGuideInternals(host);
    if (internals.visible || (cause === 'help' && !host.helpMode)) return true;
    const resuming = internals.resume;
    if (
      !resuming &&
      cause === 'condition' &&
      (!host.when || internals.conditionShows >= numberOr(host.when.limit, 1))
    )
      return true;
    const key = typeof host.persistKey === 'string' ? host.persistKey : '';
    if (
      !resuming &&
      ((host.once &&
        (internals.seen || wasSeen(host.ownerDocument, key, host.storage))) ||
        (host.nudge &&
          internals.nudgeShows >=
            numberOr(typeof host.nudge === 'object' ? host.nudge.limit : 1, 1)))
    ) {
      internals.pending = false;
      internals.waitingCause = undefined;
      host.requestUpdate();
      return true;
    }
  return false;
}

/** Resolves the step, anchor and text of a show request, or waits for the anchor. */
export function computeShowPlan(host: TooltipGuideHost, cause: Cause, resuming: boolean): ShowPlan | undefined {
  const internals = getTooltipGuideInternals(host);
    const selected = resolveStepIndex(host, 1, getActiveIndex(host));
    const anchor = selected === undefined ? undefined : resolveAnchor(host, selected);
    if (!anchor) {
      internals.pending = host.waitForTarget;
      internals.waitingCause = internals.pending ? cause : undefined;
      host.requestUpdate();
      return undefined;
    }
    const text = getData(host)[selected ?? 0]?.text ?? host.content;
    if (
      typeof text !== 'string' ||
      !text.trim() ||
      (!resuming && !takeAllowance(host.ownerDocument, host.cap, host.storage))
    ) {
      internals.pending = false;
      internals.waitingCause = undefined;
      host.requestUpdate();
      return undefined;
    }
  return { selected, anchor, text };
}

/** Marks the guide visible and updates the counters, focus origin and announcement. */
export function setVisible(host: TooltipGuideHost, cause: Cause, plan: ShowPlan, resuming: boolean): void {
  const internals = getTooltipGuideInternals(host);
    const key = typeof host.persistKey === 'string' ? host.persistKey : '';
    clearTimeout(internals.fadeTimer);
    host.step = plan.selected ?? 0;
    internals.pending = internals.fading = internals.resume = false;
    internals.waitingCause = undefined;
    internals.cause = cause;
    internals.visible = true;
    internals.response = false;
    if (host.once) {
      internals.seen = true;
      setSeen(host.ownerDocument, key, host.storage, true);
    }
    if (host.nudge && !resuming) internals.nudgeShows++;
    if (cause === 'condition' && !resuming) {
      internals.conditionCount = 0;
      internals.conditionShows++;
      internals.conditionLast = Date.now();
    }
    const focus = activeElement(host.ownerDocument);
    if (focus instanceof HTMLElement) internals.focusOrigin = focus;
    internals.announce = getProgress(host, getData(host)) || plan.text;
}

/** Moves focus to the anchor or the panel once the guide has rendered. */
export function focusAfterShow(host: TooltipGuideHost, cause: Cause, anchor: HTMLElement): void {
  const internals = getTooltipGuideInternals(host);
    if (host.spotlight || cause === 'beacon' || !!getData(host).length) {
      void host.updateComplete.then(() => {
        if (!internals.visible || host.nudge) return;
        if (host.spotlight && anchor.tabIndex >= 0)
          anchor.focus({ preventScroll: true });
        else getPanel(host)?.focus({ preventScroll: true });
      });
    }
}

/** Runs the close step of the guide. */
export function closeGuide(host: TooltipGuideHost, cause: Cause, keepWaiting = false): void {
  const internals = getTooltipGuideInternals(host);
    internals.configuration++;
    clearTimeout(internals.fadeTimer);
    internals.fading = false;
    if (!keepWaiting) {
      internals.resume = false;
      internals.pending = false;
      internals.waitingCause = undefined;
    }
    if (!internals.visible) {
      host.requestUpdate();
      return;
    }
    internals.visible = false;
    if (cause === 'dismiss' || cause === 'escape') {
      internals.beaconDismissed = true;
      internals.announce = internals.localize.message('tooltipGuideDismissed');
    }
    const initial = internals.focusOrigin;
    const current = activeElement(host.ownerDocument);
    const ownsFocus =
      current === internals.target || getPanel(host)?.contains(current);
    if (ownsFocus && initial?.isConnected && canFocus(initial))
      initial.focus({ preventScroll: true });
    internals.focusOrigin = undefined;
    host.emit('guide-hide', { cause, step: host.step });
    host.requestUpdate();
  }

/** Runs the onKey step of the guide. */
export function handleKey(host: TooltipGuideHost, event: KeyboardEvent): void {
  const internals = getTooltipGuideInternals(host);
    if (!event.defaultPrevented && event.key === 'Escape' && internals.visible) {
      event.preventDefault();
      closeGuide(host, 'escape');
    }
  }

/** Runs the input step of the guide. */
export function handleInput(host: TooltipGuideHost): void {
  const internals = getTooltipGuideInternals(host);
    if (!host.nudge || !internals.visible || internals.fading) return;
    const reduce = host.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reduce) closeGuide(host, 'nudge');
    else {
      internals.fading = true;
      host.requestUpdate();
      internals.fadeTimer = setTimeout(() => {
        internals.fading = false;
        closeGuide(host, 'nudge');
      }, 140);
    }
  }

/** Runs the progress step of the guide. */
export function getProgress(host: TooltipGuideHost, data: readonly WarTooltipGuideStep[]): string {
  const internals = getTooltipGuideInternals(host);
    return data.length
      ? internals.localize.message('tooltipGuideProgress', {
          step: getActiveIndex(host, data) + 1,
          total: data.length,
        })
      : '';
  }

/** Runs the feedback step of the guide. */
export function renderFeedback(host: TooltipGuideHost, helpful: boolean): void {
  const internals = getTooltipGuideInternals(host);
    if (internals.response || !internals.visible) return;
    internals.response = true;
    internals.announce = internals.localize.message('tooltipGuideFeedback');
    const item = getData(host)[getActiveIndex(host)];
    host.emit('guide-feedback', {
      helpful,
      step: host.step,
      id: item?.id ?? '',
    });
    host.requestUpdate();
  }
