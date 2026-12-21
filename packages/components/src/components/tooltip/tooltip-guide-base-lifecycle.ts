import { getTooltipGuideInternals, getTooltipGuideHost } from './tooltip-guide-internals.js';
import { joinHelpGroup, trackCondition } from './tooltip-guide-conditions.js';
import { stopPositioning, syncPosition } from './tooltip-guide-position.js';
import type { PropertyValues } from 'lit';
import { reconcileTarget } from './tooltip-guide-target.js';
import { TooltipGuideApiBase } from './tooltip-guide-base-api.js';

/** Holds the lifecycle behavior of the tooltip guide. */
export abstract class TooltipGuideLifecycleBase extends TooltipGuideApiBase {
  override connectedCallback(): void {
    const host = getTooltipGuideHost(this);
    const internals = getTooltipGuideInternals(this);
    super.connectedCallback();
    internals.documentListening = new AbortController();
    this.ownerDocument.addEventListener('keydown', internals.onKey, {
      signal: internals.documentListening.signal,
    });
    joinHelpGroup(host);
    trackCondition(host);
    this.requestUpdate();
  }


  override disconnectedCallback(): void {
    const host = getTooltipGuideHost(this);
    const internals = getTooltipGuideInternals(this);
    internals.configuration++;
    internals.visible = internals.pending = internals.fading = false;
    internals.waitingCause = undefined;
    clearTimeout(internals.idleTimer);
    clearTimeout(internals.fadeTimer);
    internals.reconcileObserver?.disconnect();
    internals.reconcileObserver = undefined;
    internals.anchorListening?.abort();
    internals.anchorListening = undefined;
    internals.conditions?.abort();
    internals.documentListening?.abort();
    internals.help?.leave();
    internals.help = undefined;
    internals.joinedGroup = undefined;
    internals.resume = false;
    internals.focusOrigin = undefined;
    internals.target = undefined;
    stopPositioning(host);
    super.disconnectedCallback();
  }


  protected override updated(changes: PropertyValues): void {
    const host = getTooltipGuideHost(this);
    const internals = getTooltipGuideInternals(this);
    if (changes.has('helpGroup')) joinHelpGroup(host);
    if (changes.has('helpMode')) internals.help?.set(host.helpMode);
    if (changes.has('when')) trackCondition(host);
    if (changes.has('spotlight') || changes.has('beacon'))
      stopPositioning(host);
    reconcileTarget(host);
    syncPosition(host);
  }
}
