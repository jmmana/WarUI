import { getAccessibleName, getButtonGroupKeymap, getButtonGroupKeyboardAlternatives, getChangeSummary, getDescribe, computeDescribeChanges, emitAnnounce, emitAnnouncements, isReducedMotionPreferred, getA11yMessages, computeCaptureA11ySnapshot } from './button-group-accessibility.js';
import { getButtonGroupHost } from './button-group-host.js';
import type {
  ButtonGroupKeyBinding,
  ButtonGroupPointerAlternative,
  ButtonGroupTextFormat,
  ButtonGroupA11yMessages,
  ButtonGroupA11ySnapshot,
} from './button-group-a11y.js';
import { getFocusableTargets, applyRecoverFocusIfLost, emitMembershipDelta, handleTipLeave, handleGroupKey } from './button-group-focus-recovery.js';
import { ButtonGroupDiagnosticsBase } from './button-group-base-diagnostics.js';

/** Holds the accessible name, keyboard help, change summary and announcements of the button group. */
export class ButtonGroupAccessibilityBase extends ButtonGroupDiagnosticsBase {
  /** Computed accessible name from `label`, `aria-label`, `aria-labelledby`, or `title`. */
  get accessibleName(): string {
    return getAccessibleName(getButtonGroupHost(this));
  }

  /** Documented keyboard shortcuts for the group's current configuration. */
  get keymap(): readonly ButtonGroupKeyBinding[] {
    return getButtonGroupKeymap(getButtonGroupHost(this));
  }

  /** Documented pointer-free alternatives for all interactions. */
  get keyboardAlternatives(): readonly ButtonGroupPointerAlternative[] {
    return getButtonGroupKeyboardAlternatives(getButtonGroupHost(this));
  }

  /** Concise summary of changes since the baseline or last `describeChanges()` call. */
  get changeSummary(): string {
    return getChangeSummary(getButtonGroupHost(this));
  }

  /** Returns a readable text description of all buttons and the current selection state. */
  describe(format: ButtonGroupTextFormat = 'summary'): string {
    return getDescribe(getButtonGroupHost(this), format);
  }

  /** Computes and returns what changed since the last summary, optionally announcing it politely. */
  describeChanges(announce = true): string {
    return computeDescribeChanges(getButtonGroupHost(this), announce);
  }

  /** Queues a polite screen-reader announcement, grouping rapid bursts into one message. */
  announce(
    message: string,
    options: {
      immediate?: boolean;
      level?: 'minimal' | 'normal' | 'verbose';
    } = {},
  ): void {
    emitAnnounce(getButtonGroupHost(this), message, options);
  }

  protected flushAnnouncements(): void {
    emitAnnouncements(getButtonGroupHost(this));
  }

  protected prefersReducedMotion(
    view: (Window & typeof globalThis) | null,
  ): boolean {
    return isReducedMotionPreferred(getButtonGroupHost(this), view);
  }

  protected a11yMessages(): Partial<ButtonGroupA11yMessages> {
    return getA11yMessages(getButtonGroupHost(this));
  }

  protected captureA11ySnapshot(): ButtonGroupA11ySnapshot {
    return computeCaptureA11ySnapshot(getButtonGroupHost(this));
  }

  protected focusableTargets(): HTMLElement[] {
    return getFocusableTargets(getButtonGroupHost(this));
  }

  protected recoverFocusIfLost(
    buttons: HTMLElement[],
    visible: HTMLElement[],
  ): void {
    applyRecoverFocusIfLost(getButtonGroupHost(this), buttons, visible);
  }

  protected announceMembershipDelta(buttons: HTMLElement[]): void {
    emitMembershipDelta(getButtonGroupHost(this), buttons);
  }

  protected readonly onTipLeave = (event: PointerEvent): void =>
    handleTipLeave(getButtonGroupHost(this), event);

  protected readonly onGroupKey = (event: KeyboardEvent): void =>
    handleGroupKey(getButtonGroupHost(this), event);
}
