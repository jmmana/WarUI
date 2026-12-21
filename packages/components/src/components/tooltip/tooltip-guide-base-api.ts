import { WarElement } from '../../base/war-element.js';
import { getTooltipGuideInternals, getTooltipGuideHost } from './tooltip-guide-internals.js';
import { handleShowRequest, closeGuide, handleStepNavigation } from './tooltip-guide-steps.js';
import { setSeen, resetAllowance } from './tooltip-guide-state.js';
import { syncConditionTracking, handleConditionSchedule } from './tooltip-guide-conditions.js';

/** Holds the open, close, step and reset API of the tooltip guide. */
export abstract class TooltipGuideApiBase extends WarElement {
  /** True while the guide is displayed. */
  get open(): boolean {
    const internals = getTooltipGuideInternals(this);
    return internals.visible;
  }


  /** True if an accepted request is waiting for its target. */
  get waiting(): boolean {
    const internals = getTooltipGuideInternals(this);
    return internals.pending;
  }


  /** Queue display for this turn, returning whether a surface was shown. */
  show(): Promise<boolean> {
    const host = getTooltipGuideHost(this);
    return handleShowRequest(host, 'api');
  }


  /** Dismiss the guide and cancel any wait for a target. */
  hide(): void {
    const host = getTooltipGuideHost(this);
    closeGuide(host, 'dismiss');
  }


  /** Advance to the next step or finish. */
  next(): boolean {
    const host = getTooltipGuideHost(this);
    return handleStepNavigation(host, 1);
  }


  /** Go to the previous step. */
  previous(): boolean {
    const host = getTooltipGuideHost(this);
    return handleStepNavigation(host, -1);
  }


  /** End the current sequence or tour. */
  skip(): void {
    const host = getTooltipGuideHost(this);
    closeGuide(host, 'skip');
  }


  /** Clear this guide's remembered state and its selected cap group. */
  reset(): void {
    const host = getTooltipGuideHost(this);
    const internals = getTooltipGuideInternals(this);
    closeGuide(host, 'api');
    internals.seen = internals.beaconDismissed = false;
    internals.conditionLast = -Infinity;
    internals.conditionCount = internals.conditionShows = internals.nudgeShows = 0;
    host.step = 0;
    setSeen(this.ownerDocument, host.persistKey, host.storage, false);
    resetAllowance(this.ownerDocument, host.cap, host.storage);
    syncConditionTracking(host);
    this.requestUpdate();
  }


  /** Report an owner-defined event to a data condition. */
  signal(name: string): void {
    const host = getTooltipGuideHost(this);
    const internals = getTooltipGuideInternals(this);
    if (!host.when?.event || name !== host.when.event) return;
    internals.conditionCount++;
    handleConditionSchedule(host);
  }
}
