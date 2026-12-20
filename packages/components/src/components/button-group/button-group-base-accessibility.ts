import { accessibleName, keymap, keyboardAlternatives, changeSummary, describe, describeChanges, announce, flushAnnouncements, prefersReducedMotion, a11yMessages, captureA11ySnapshot } from './button-group-accessibility.js';
import { getButtonGroupHost } from './button-group-host.js';
import type {
  ButtonGroupKeyBinding,
  ButtonGroupPointerAlternative,
  ButtonGroupTextFormat,
  ButtonGroupA11yMessages,
  ButtonGroupA11ySnapshot,
} from './button-group-a11y.js';
import { focusableTargets, recoverFocusIfLost, announceMembershipDelta, onTipLeave, onGroupKey } from './button-group-focus-recovery.js';
import { buttons } from './button-group-layout-state.js';
import { ButtonGroupDiagnosticsBase } from './button-group-base-diagnostics.js';

/** Holds the accessible name, keyboard help, change summary and announcements of the button group. */
export class ButtonGroupAccessibilityBase extends ButtonGroupDiagnosticsBase {
  /** Computed accessible name from `label`, `aria-label`, `aria-labelledby`, or `title`. */
  get accessibleName(): string {
    return accessibleName(getButtonGroupHost(this));
  }

  /** Documented keyboard shortcuts for the group's current configuration. */
  get keymap(): readonly ButtonGroupKeyBinding[] {
    return keymap(getButtonGroupHost(this));
  }

  /** Documented pointer-free alternatives for all interactions. */
  get keyboardAlternatives(): readonly ButtonGroupPointerAlternative[] {
    return keyboardAlternatives(getButtonGroupHost(this));
  }

  /** Concise summary of changes since the baseline or last `describeChanges()` call. */
  get changeSummary(): string {
    return changeSummary(getButtonGroupHost(this));
  }

  /** Returns a readable text description of all buttons and the current selection state. */
  describe(format: ButtonGroupTextFormat = 'summary'): string {
    return describe(getButtonGroupHost(this), format);
  }

  /** Computes and returns what changed since the last summary, optionally announcing it politely. */
  describeChanges(announce = true): string {
    return describeChanges(getButtonGroupHost(this), announce);
  }

  /** Queues a polite screen-reader announcement, grouping rapid bursts into one message. */
  announce(
    message: string,
    options: {
      immediate?: boolean;
      level?: 'minimal' | 'normal' | 'verbose';
    } = {},
  ): void {
    announce(getButtonGroupHost(this), message, options);
  }

  protected flushAnnouncements(): void {
    flushAnnouncements(getButtonGroupHost(this));
  }

  protected prefersReducedMotion(
    view: (Window & typeof globalThis) | null,
  ): boolean {
    return prefersReducedMotion(getButtonGroupHost(this), view);
  }

  protected a11yMessages(): Partial<ButtonGroupA11yMessages> {
    return a11yMessages(getButtonGroupHost(this));
  }

  protected captureA11ySnapshot(): ButtonGroupA11ySnapshot {
    return captureA11ySnapshot(getButtonGroupHost(this));
  }

  protected focusableTargets(): HTMLElement[] {
    return focusableTargets(getButtonGroupHost(this));
  }

  protected recoverFocusIfLost(
    buttons: HTMLElement[],
    visible: HTMLElement[],
  ): void {
    recoverFocusIfLost(getButtonGroupHost(this), buttons, visible);
  }

  protected announceMembershipDelta(buttons: HTMLElement[]): void {
    announceMembershipDelta(getButtonGroupHost(this), buttons);
  }

  protected readonly onTipLeave = (event: PointerEvent): void =>
    onTipLeave(getButtonGroupHost(this), event);

  protected readonly onGroupKey = (event: KeyboardEvent): void =>
    onGroupKey(getButtonGroupHost(this), event);
}
