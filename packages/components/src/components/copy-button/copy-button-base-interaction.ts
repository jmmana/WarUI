import {
  formatCountDisplay,
  updateLocalizedFeedback,
  computeSuccessTip,
  syncLocale,
} from './copy-locale-formatting.js';
import {
  syncReveal,
  syncAdornment,
  handleBasePointerEnter,
  handleBasePointerLeave,
  handlePopPointerEnter,
  handlePopPointerLeave,
  handleBaseFocus,
  handleBaseBlur,
  hideNameTip,
  setTooltipOpen,
  showTooltip,
  hideTooltip,
} from './copy-tooltip-adornment.js';
import { getCopyButtonHost, getCopyButtonElement } from './copy-button-host.js';
import { resolveKeyAction, type WarCopyKeyboardAlternative, type WarCopyItemState, type WarCopyA11ySnapshot } from './copy-a11y.js';
import { directionStep } from './copy-i18n.js';
import {
  getKeyboardAlternatives,
  getVisibleSlottedText,
  hasVisibleContent,
  resolveComputedLabel,
  getAccessibleName,
  getPreviewSourceText,
  getDescribe,
  getItemState,
  createA11ySnapshot,
  updateSummary,
  getDescribeChanges,
  emitAnnouncement,
  getBlocked,
  isEmpty,
} from './copy-accessibility-announce.js';
import type { WarCopyButton } from './war-copy-button.js';
import { CopyPersistenceBase } from './copy-button-base-persistence.js';

/** Holds the tooltip, adornment, pointer, keyboard and accessibility handling of the copy button. */
export class CopyInteractionBase extends CopyPersistenceBase {
  protected formatCountDisplay(value: number): string {
    return formatCountDisplay(getCopyButtonHost(this), value);
  }

  protected refreshLocalizedFeedback(): void {
    updateLocalizedFeedback(getCopyButtonHost(this));
  }

  protected computeSuccessTip(): string {
    return computeSuccessTip(getCopyButtonHost(this));
  }

  protected syncLocale(): void {
    syncLocale(getCopyButtonHost(this));
  }

  protected stopWatching: (() => void) | undefined;

  protected stopAdorning: (() => void) | undefined;

  protected nameTipTimer: ReturnType<typeof setTimeout> | undefined;

  protected syncReveal(): void {
    syncReveal(getCopyButtonHost(this));
  }

  /** Grows the end padding of the `for` field so its text clears the adornment. */
  protected syncAdornment(): void {
    syncAdornment(getCopyButtonHost(this));
  }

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
    hideNameTip(getCopyButtonHost(this));

  protected setTooltipOpen(open: boolean): void {
    setTooltipOpen(getCopyButtonHost(this), open);
  }

  /** Programmatically open the `tooltip` (when `tooltip` text is set). */
  showTooltip(): void {
    showTooltip(getCopyButtonHost(this));
  }

  /** Programmatically dismiss the `tooltip` or icon-only name tip. */
  hideTooltip(): void {
    hideTooltip(getCopyButtonHost(this));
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
      if (this.tooltipOpen) this.setTooltipOpen(false);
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

  protected visibleSlottedText(): string {
    return getVisibleSlottedText(getCopyButtonHost(this));
  }

  protected hasVisibleContent(): boolean {
    return hasVisibleContent(getCopyButtonHost(this));
  }

  protected resolveComputedLabel(defaultText: string): {
    ariaLabel: string | undefined;
    accessibleName: string;
  } {
    return resolveComputedLabel(getCopyButtonHost(this), defaultText);
  }

  /** Computed accessible name of the button. */
  get accessibleName(): string {
    return getAccessibleName(getCopyButtonHost(this));
  }

  protected previewSourceText(): string {
    return getPreviewSourceText(getCopyButtonHost(this));
  }

  /** Full text alternative describing the button, target content and current status. */
  describe(): string {
    return getDescribe(getCopyButtonHost(this));
  }

  /** Name, value, state and set position for item-level semantics. */
  getItemState(): WarCopyItemState {
    return getItemState(getCopyButtonHost(this));
  }

  protected takeSnapshot(): WarCopyA11ySnapshot {
    return createA11ySnapshot(getCopyButtonHost(this));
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

  /** Re-reads the source for `disable-when-empty` (also done on every update). */
  protected checkEmpty(): void {
    isEmpty(getCopyButtonHost(this));
  }
}
