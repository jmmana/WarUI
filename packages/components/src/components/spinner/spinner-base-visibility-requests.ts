import { SpinnerBaseVisibilityLifecycle } from './spinner-base-visibility-lifecycle.js';
import { getSpinnerHost } from './spinner-host.js';
import { type WarSpinnerHandle,type WarSpinnerPlacement } from './spinner-overlay.js';
import type { LayerMode,WarSpinnerOutcome,WarSpinnerSettled } from './spinner-types.js';
import { acquire,clearOutcomeState,count,dismissOutcome,finishTracked,hasAnchor,hasWrappedContent,hide,layerMode,pause,pending,release,requested,resolvedMode,resolvedPlacement,resume,running,settled,show,showOutcome,trackPromise,visible } from './spinner-visibility-requests.js';

export class SpinnerBaseVisibilityRequests extends SpinnerBaseVisibilityLifecycle {
  /** True while the animation runs: visible, spinning and not paused. */
  get running(): boolean { return running(getSpinnerHost(this)); }

  private hasWrappedContent(): boolean { return hasWrappedContent(getSpinnerHost(this)); }

  /** Normalized display mode: `inline | overlay | fullscreen`. */
  private get resolvedMode(): 'inline' | 'overlay' | 'fullscreen' { return resolvedMode(getSpinnerHost(this)); }

  /** Which layer the element draws, if any: `fullscreen`, `wrap` (it has child content) or `overlay`. */
  private get layerMode(): LayerMode | undefined { return layerMode(getSpinnerHost(this)); }

  private get hasAnchor(): boolean { return hasAnchor(getSpinnerHost(this)); }

  private get resolvedPlacement(): WarSpinnerPlacement { return resolvedPlacement(getSpinnerHost(this)); }

  /** True while the spinner is visible (after `delay`, until `minDuration` has passed). */
  get visible(): boolean { return visible(getSpinnerHost(this)); }

  /** Whether the spinner is asked to be visible, before `delay` and `minDuration` apply. */
  get requested(): boolean { return requested(getSpinnerHost(this)); }

  /** Number of open holds from `acquire()`. */
  get count(): number { return count(getSpinnerHost(this)); }

  /** Asks for the loader and returns the handle that gives it back; the spinner stays visible until every handle is released. */
  acquire(): WarSpinnerHandle { return acquire(getSpinnerHost(this)); }

  /** Releases the handle (or the oldest hold when none is given). A second release and a release without a hold are ignored and return false. */
  release(handle?: WarSpinnerHandle): boolean { return release(getSpinnerHost(this), handle); }

  /** Shows the spinner; resolves once the change is rendered and its event has fired. */
  show(reason = 'api'): Promise<void> { return show(getSpinnerHost(this), reason); }

  /** Hides the spinner and clears any outcome; resolves once the change is rendered. */
  hide(reason = 'api'): Promise<void> { return hide(getSpinnerHost(this), reason); }

  /** Freezes the animation in place. */
  pause(): void { pause(getSpinnerHost(this)); }

  /** Continues the animation from where it stopped. */
  resume(): void { resume(getSpinnerHost(this)); }

  /** Result of the last tracked promise. */
  get settled(): WarSpinnerSettled | undefined { return settled(getSpinnerHost(this)); }

  /** Number of tracked promises still pending. */
  get pending(): number { return pending(getSpinnerHost(this)); }

  /**
   * Shows the spinner until the promise settles; the promise is returned unchanged,
   * so a rejection still reaches the caller. Several promises keep it visible until all settle.
   * Named `trackPromise` because `track` is the ring track attribute.
   */
  trackPromise<T>(promise: PromiseLike<T>): Promise<T> { return trackPromise<T>(getSpinnerHost(this), promise); }

  private finishTracked(result: WarSpinnerSettled): void { finishTracked(getSpinnerHost(this), result); }

  /** Morphs the spinner into a check or a cross with an optional message, then hides it after `outcomeDuration`. */
  showOutcome(outcome: WarSpinnerOutcome, message?: string): Promise<void> { return showOutcome(getSpinnerHost(this), outcome, message); }

  /** Ends the outcome early and hides the spinner. */
  dismissOutcome(): Promise<void> { return dismissOutcome(getSpinnerHost(this)); }

  private clearOutcomeState(): void { clearOutcomeState(getSpinnerHost(this)); }
}
