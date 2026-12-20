import { SpinnerBaseRender } from './spinner-base-render.js';
import { getSpinnerHost } from './spinner-host.js';
import { applyRoleMode,cancelText,completionMessage,syncRoleDescription,writeSemantics } from './spinner-role-semantics.js';

export class SpinnerBaseRoleSemantics extends SpinnerBaseRender {
  /** Applies `role` (progressbar, status or none), the label and `aria-valuetext` template on top of the automatic semantics. */
  private applyRoleMode(): void { applyRoleMode(getSpinnerHost(this)); }

  /** Sets `aria-roledescription` from `i18n` without touching the role itself. */
  private syncRoleDescription(): void { syncRoleDescription(getSpinnerHost(this)); }

  private writeSemantics(): void { writeSemantics(getSpinnerHost(this)); }

  /** `completion-text` with its English default localized. */
  private get completionMessage(): string { return completionMessage(getSpinnerHost(this)); }

  /** Cancel button text with its English default localized. */
  private get cancelText(): string { return cancelText(getSpinnerHost(this)); }
}
