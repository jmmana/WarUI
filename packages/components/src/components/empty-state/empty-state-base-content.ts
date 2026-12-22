import { type WarEmptyStatePerf, type WarEmptyStateContent, type WarEmptyStateProducer, type WarEmptyStateEventName } from './reliability.js';
import { diagnostics, perf, eventLog, getState, recordEvent, connectVisibility, connectResize } from './empty-state-diagnostics.js';
import { getEmptyStateHost } from './empty-state-host.js';
import { openTutorial } from './empty-state-actions.js';
import { updateContent, pause, clearFeedAnimations, loadContent, retry, destroy } from './empty-state-content.js';
import { onFocusIn, onFocusOut } from './empty-state-accessibility.js';
import { EmptyStateBaseAccessibility } from './empty-state-base-accessibility.js';

/** Content feed, diagnostics and recovery behavior of the empty state. */
export class EmptyStateBaseContent extends EmptyStateBaseAccessibility {
  protected latestPerf?: WarEmptyStatePerf;

  protected updateStarted?: number;

  protected stopVisibility?: () => void;

  protected stopResize?: () => void;

  protected pendingContent: WarEmptyStateContent = {};

  protected paused = false;

  protected feedAnimations = new Map<Element, Animation>();

  protected producer?: WarEmptyStateProducer;

  protected recovery?: AbortController;

  protected producerFailed = false;

  protected recordedEvents: WarEmptyStateEventName[] = [];

  protected tutorialGeneration = 0;

  protected renderTutorial?: typeof import('./tutorial.js').renderTutorial;

  /** Return strictly local measurements and event names when enabled. */
  diagnostics() { return diagnostics(getEmptyStateHost(this)); }

  protected readonly openTutorial = async (): Promise<void> => openTutorial(getEmptyStateHost(this));

  /** Optional connected element to focus after removal while focus was inside. */
  restoreFocusTo?: HTMLElement;

  protected hadFocus = false;

  /** Latest measured update. Reporting is opt-in through renderBudget. */
  get perf(): WarEmptyStatePerf | undefined { return perf(getEmptyStateHost(this)); }

  get eventLog(): readonly WarEmptyStateEventName[] { return eventLog(getEmptyStateHost(this)); }

  /** Resolved view flags for host tests, without caller-supplied content or data. */
  getState() { return getState(getEmptyStateHost(this)); }

  /** Apply only supplied fields. Lit coalesces synchronous writes into one update. */
  updateContent(content: WarEmptyStateContent): void { updateContent(getEmptyStateHost(this), content); }

  /** Pause feed updates. The newest value per field is applied on resume. */
  pause(paused = true): void { pause(getEmptyStateHost(this), paused); }

  /** Cancels the running feed animations. */
  protected clearFeedAnimations(): void { clearFeedAnimations(getEmptyStateHost(this)); }

  /** Apply an optional host producer atomically and retain existing copy if it fails. */
  async loadContent(producer: WarEmptyStateProducer): Promise<boolean> { return loadContent(getEmptyStateHost(this), producer); }

  /** Retry the most recent failed producer. */
  retry(): Promise<boolean> { return retry(getEmptyStateHost(this)); }

  /** Detach this instance and release pending work. It can be reattached. */
  destroy(): void { destroy(getEmptyStateHost(this)); }

  /** Keeps the last 32 events while test hooks are on. */
  protected recordEvent(event: WarEmptyStateEventName): void { recordEvent(getEmptyStateHost(this), event); }

  protected readonly onFocusIn = (): void => onFocusIn(getEmptyStateHost(this));

  protected readonly onFocusOut = (event: FocusEvent): void => onFocusOut(getEmptyStateHost(this), event);

  /** Starts watching visibility so lazy parts render once the host is on screen. */
  protected connectVisibility(): void { connectVisibility(getEmptyStateHost(this)); }

  protected connectResize(): void { connectResize(getEmptyStateHost(this)); }
}
