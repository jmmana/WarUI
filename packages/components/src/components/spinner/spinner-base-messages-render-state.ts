import { SpinnerBaseLifecycle } from './spinner-base-lifecycle.js';
import { getSpinnerHost } from './spinner-host.js';
import { currentAngle,currentMessage,hasLiveRegions,labelText,progressName,reducedMotion,renderMark,resolvedCycleMs,resolvedMessages,settle,statusMessages,stopMessageTimer,stopTimer,syncGroupClock } from './spinner-messages-render-state.js';

export class SpinnerBaseMessagesRenderState extends SpinnerBaseLifecycle {
  /** Label with the paused state spelled out; the English default `Loading` is localized. */
  private get labelText(): string { return labelText(getSpinnerHost(this)); }

  /** Accessible name of a progress bar; the default `Loading` becomes the localized progress label. */
  private get progressName(): string { return progressName(getSpinnerHost(this)); }

  private get statusMessages(): { polite: string; assertive: string } { return statusMessages(getSpinnerHost(this)); }

  private get hasLiveRegions(): boolean { return hasLiveRegions(getSpinnerHost(this)); }

  private renderMark() { return renderMark(getSpinnerHost(this)); }

  /** True when the user asked for less motion and `respect-reduced-motion` has not been turned off. */
  private get reducedMotion(): boolean { return reducedMotion(getSpinnerHost(this)); }

  /** Current rotation in degrees of the turning ring, in `[-90, 270)`. */
  private currentAngle(): number | undefined { return currentAngle(getSpinnerHost(this)); }

  /** Eases the ring from where it was turning to the start of the filled arc. */
  private settle(from: number): void { settle(getSpinnerHost(this), from); }

  private stopTimer(): void { stopTimer(getSpinnerHost(this)); }

  private get resolvedCycleMs(): number { return resolvedCycleMs(getSpinnerHost(this)); }

  private syncGroupClock(): void { syncGroupClock(getSpinnerHost(this)); }

  private get resolvedMessages(): string[] { return resolvedMessages(getSpinnerHost(this)); }

  /** Currently displayed rotating tip message, or `undefined` when empty or hidden. */
  get currentMessage(): string | undefined { return currentMessage(getSpinnerHost(this)); }

  private stopMessageTimer(): void { stopMessageTimer(getSpinnerHost(this)); }
}
