import { getBackdropInternals } from './backdrop-internals.js';
import type * as Portal from './features/portal.js';
import { handleRequest, applyValue, applyDialog, toggle, getLayerPosition } from './backdrop-visibility.js';
import { getBackdropHost } from './backdrop-host.js';
import { applyTimers, applySettle } from './backdrop-motion.js';
import { leaveStack } from './backdrop-stack.js';
import { updateTracking, applyReleaseContainer, applyRetry, getPending, handleLoading, applyLoading, isSucceed } from './backdrop-status.js';
import { type PropertyValues } from 'lit';
import { willUpdate, updated } from './backdrop-lifecycle.js';
import { setLocale, getDescribe, getDescribeChanges } from './backdrop-locale.js';
import { applyNextStep, applyPrevStep, handleTour } from './backdrop-events.js';
import { render } from './backdrop-render.js';
import { BackdropStateBase } from './backdrop-base-state.js';
import type { WarBackdrop } from './war-backdrop.js';

/** Holds the lifecycle, tour, loading and render methods of the backdrop. */
export class BackdropLifecycleBase extends BackdropStateBase {
  override connectedCallback(): void {
    const internals = getBackdropInternals(this);
    super.connectedCallback();
    if (this.feature<typeof Portal>('portal')?.isMoving(this as unknown as WarBackdrop)) return;
    this.addEventListener('keydown', internals.onLayerKey);
    this.addEventListener('mouseenter', internals.onHover);
    this.addEventListener('mouseleave', internals.onHover);
    this.addEventListener('focusin', internals.onFocusState);
    this.addEventListener('focusout', internals.onFocusState);
    this.ownerDocument.addEventListener('keydown', internals.onKey);
    this.ownerDocument.addEventListener(
      'war-backdrop-register',
      internals.onRegister,
    );
    if (getBackdropHost(this).routeRule === 'close')
      this.feature<typeof Portal>('portal')?.startRouteWatch(this as unknown as WarBackdrop);
    internals.wanted = false;
    if (getBackdropHost(this).open) void handleRequest(getBackdropHost(this), true, 'property');
  }

  override disconnectedCallback(): void {
    const internals = getBackdropInternals(this);
    if (this.feature<typeof Portal>('portal')?.isMoving(this as unknown as WarBackdrop)) {
      super.disconnectedCallback();
      return;
    }
    this.removeEventListener('keydown', internals.onLayerKey);
    this.removeEventListener('mouseenter', internals.onHover);
    this.removeEventListener('mouseleave', internals.onHover);
    this.removeEventListener('focusin', internals.onFocusState);
    this.removeEventListener('focusout', internals.onFocusState);
    this.ownerDocument.removeEventListener('keydown', internals.onKey);
    this.ownerDocument.removeEventListener(
      'war-backdrop-register',
      internals.onRegister,
    );
    this.feature<typeof Portal>('portal')?.stopRouteWatch(this as unknown as WarBackdrop);
    internals.restoreInert?.();
    internals.restoreInert = undefined;
    applyValue(getBackdropHost(this));
    clearTimeout(internals.hoverTimer);
    applyTimers(getBackdropHost(this));
    leaveStack(this);
    updateTracking(getBackdropHost(this));
    applyReleaseContainer(getBackdropHost(this));
    getBackdropHost(this).phase = 'hidden';
    applySettle(getBackdropHost(this), false, true);
    applySettle(getBackdropHost(this), true, false);
    internals.wanted = false;
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getBackdropHost(this), changed); }

  protected override updated(changed: PropertyValues): void { updated(getBackdropHost(this), changed); }

  /** Links a dialog to this backdrop: user dismissals first ask the dialog through `war-dialog-dismiss`. */
  registerDialog(dialog: HTMLElement): () => void { return applyDialog(getBackdropHost(this), dialog); }

  /** Opens or closes depending on the current state. */
  toggle(): Promise<boolean> { return toggle(getBackdropHost(this)); }

  /** 1-based place in the stack of visible layers, or 0 when hidden. */
  get layerPosition(): number { return getLayerPosition(getBackdropHost(this)); }

  /** Switches language and direction at run time; state and focus are kept. */
  setLocale(locale: string, direction?: 'ltr' | 'rtl' | 'auto'): void { setLocale(getBackdropHost(this), locale, direction); }

  /** The layer as readable text: name, state, position, message, progress and step. */
  describe(): string { return getDescribe(getBackdropHost(this)); }

  /** What changed since the last request, in words; clears the record and fires `war-change-summary`. */
  describeChanges(): string { return getDescribeChanges(getBackdropHost(this)); }

  nextStep(): void { applyNextStep(getBackdropHost(this)); }

  prevStep(): void { applyPrevStep(getBackdropHost(this)); }

  /** Ends the tour and hides the backdrop. */
  endTour(): Promise<boolean> { return handleTour(getBackdropHost(this)); }

  /** Retries after a timeout: clears the error, restarts the timer and fires `war-retry`. */
  retry(): void { applyRetry(getBackdropHost(this)); }

  /** Counted loading: the backdrop shows on the first request and hides when every one has ended. */
  get pending(): number { return getPending(getBackdropHost(this)); }

  beginLoading(): number { return handleLoading(getBackdropHost(this)); }

  endLoading(): number { return applyLoading(getBackdropHost(this)); }

  /** Shows a success mark for `success-duration` ms, then hides. */
  succeed(): Promise<boolean> { return isSucceed(getBackdropHost(this)); }

  protected override render() { return render(getBackdropHost(this)); }
}
