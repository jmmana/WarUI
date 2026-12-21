import { handleBasePointerEnter, handleBasePointerLeave, handlePopPointerEnter, handlePopPointerLeave, handleBaseFocus, handleBaseBlur, closeNameTip, setTooltipOpen, openTooltip, closeTooltip } from './copy-tooltip-adornment.js';
import { getCopyButtonHost, getCopyButtonElement } from './copy-button-host.js';
import { resolveKeyAction, type WarCopyKeyboardAlternative, type WarCopyItemState } from './copy-a11y.js';
import { directionStep } from './copy-i18n.js';
import { getKeyboardAlternatives, getAccessibleName, getDescribe, getItemState, updateSummary, getDescribeChanges, emitAnnouncement, getBlocked } from './copy-accessibility-announce.js';
import type { WarCopyButton } from './war-copy-button.js';
import { CopyPersistenceBase } from './copy-button-base-persistence.js';

/** Holds the tooltip, adornment, pointer, keyboard and accessibility handling of the copy button. */
export class CopyInteractionBase extends CopyPersistenceBase {

  protected stopWatching: (() => void) | undefined;

  protected stopAdorning: (() => void) | undefined;

  protected nameTipTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly handleBasePointerEnter = (event: Event): void =>
    handleBasePointerEnter(getCopyButtonHost(this), event);

  protected readonly handleBasePointerLeave = (event: Event): void =>
    handleBasePointerLeave(getCopyButtonHost(this), event);

  protected readonly handlePopPointerEnter = (): void =>
    handlePopPointerEnter(getCopyButtonHost(this));

  protected readonly handlePopPointerLeave = (event: Event): void =>
    handlePopPointerLeave(getCopyButtonHost(this), event);

  protected readonly handleBaseFocus = (event: Event): void =>
    handleBaseFocus(getCopyButtonHost(this), event);

  protected readonly handleBaseBlur = (): void =>
    handleBaseBlur(getCopyButtonHost(this));

  protected readonly hideNameTip = (): void =>
    closeNameTip(getCopyButtonHost(this));

  /** Programmatically open the `tooltip` (when `tooltip` text is set). */
  showTooltip(): void {
    openTooltip(getCopyButtonHost(this));
  }

  /** Programmatically dismiss the `tooltip` or icon-only name tip. */
  hideTooltip(): void {
    closeTooltip(getCopyButtonHost(this));
  }

  protected readonly handleBaseKey = (event: KeyboardEvent): void => {
    const action = resolveKeyAction(event);
    if (action) {
      if (action === 'copy') {
        event.preventDefault();
        this.emit('copy-button-key', { key: event.key, action });
        if (!this.blocked) {
          getCopyButtonHost(this).userInitiated = true;
          void getCopyButtonHost(this).copy();
        }
        return;
      }
      this.emit('copy-button-key', { key: event.key, action });
      if (this.nameTip) this.hideNameTip();
      if (this.tooltipOpen) setTooltipOpen(getCopyButtonHost(this), false);
      if (getCopyButtonHost(this).state !== 'idle' || this.manualText)
        getCopyButtonHost(this).reset();
      return;
    }
    const step = directionStep(event.key, this.resolvedDirection);
    if (!step) return;
    const container = this.parentElement?.closest(
      '[role="toolbar"],[role="group"]',
    );
    if (!container) return;
    const peers = [
      ...container.querySelectorAll<WarCopyButton>('war-copy-button'),
    ].filter((item) => !item.disabled);
    const index = peers.indexOf(getCopyButtonElement(this));
    if (index === -1 || peers.length < 2) return;
    event.preventDefault();
    const next = peers[(index + step + peers.length) % peers.length];
    next?.renderRoot.querySelector<HTMLElement>('[part=base]')?.focus();
  };

  /** Pointer actions and their keyboard alternatives. */
  get keyboardAlternatives(): readonly WarCopyKeyboardAlternative[] {
    return getKeyboardAlternatives(getCopyButtonHost(this));
  }

  /** Computed accessible name of the button. */
  get accessibleName(): string {
    return getAccessibleName(getCopyButtonHost(this));
  }

  /** Full text alternative describing the button, target content and current status. */
  describe(): string {
    return getDescribe(getCopyButtonHost(this));
  }

  /** Name, value, state and set position for item-level semantics. */
  getItemState(): WarCopyItemState {
    return getItemState(getCopyButtonHost(this));
  }

  /** Last summary produced by `describeChanges()`. */
  get changeSummary(): string {
    return updateSummary(getCopyButtonHost(this));
  }

  /** Summarise what changed since the last summary (or initial render) and announce it politely. */
  describeChanges(): string {
    return getDescribeChanges(getCopyButtonHost(this));
  }

  /** Queue a polite live-region announcement; bursts sharing the timer are grouped into one message. */
  announce(message: string, key = message): void {
    emitAnnouncement(getCopyButtonHost(this), message, key);
  }

  protected get blocked(): boolean {
    return getBlocked(getCopyButtonHost(this));
  }
}
