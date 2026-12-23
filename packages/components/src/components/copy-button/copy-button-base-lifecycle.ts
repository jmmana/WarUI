import {
  handleCopyClick,
  focus,
  handleHostPointerEnter,
  handleHostPointerLeave,
  handleHostFocusIn,
  handleHostFocusOut,
  getResolvedTheme,
} from './copy-host-events.js';
import { getCopyButtonElement, getCopyButtonHost } from './copy-button-host.js';
import type { ResolvedCopyTheme } from './copy-theming.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { WarCopyButton } from './war-copy-button.js';
import { CopyInternalStateBase } from './copy-button-base-internal-state.js';
import { getActiveClock } from './copy-diagnostics-control.js';
import { applyFocusRestore } from './copy-host-events.js';
import { syncObservers } from './copy-feature-diagnostics.js';
import { applyFeedbackClear, syncThemeAndDensity, syncCustomSheet, syncStates } from './copy-feedback-state.js';
import { syncReveal, syncAdornment } from './copy-tooltip-adornment.js';
import { applyPersistedHydration } from './copy-support-persistence.js';
import { syncShortcut, applyClearTimerCancel } from './copy-shortcut-clear.js';
import type * as Confirm from './features/confirm.js';

/** Holds the click, focus, host events, connect, disconnect, diagnostics and update patching of the copy button. */
export class CopyLifecycleBase extends CopyInternalStateBase {
  protected static readonly instances = new Set<WarCopyButton>();

  override click(): void {
    handleCopyClick(getCopyButtonHost(this));
  }

  /**
   * Focuses the underlying interactive button. Safe to call before mount or
   * after removal; if called while connecting, focus applies on first render.
   */
  override focus(options?: FocusOptions): void {
    focus(getCopyButtonHost(this), options);
  }

  protected themeApplied = false;

  protected hovered = false;

  protected focused = false;

  protected stopConfig: (() => void) | undefined;

  protected clearInstanceSheet: (() => void) | undefined;

  protected readonly onHostPointerEnter = (): void =>
    handleHostPointerEnter(getCopyButtonHost(this));

  protected readonly onHostPointerLeave = (): void =>
    handleHostPointerLeave(getCopyButtonHost(this));

  protected readonly onHostFocusIn = (): void =>
    handleHostFocusIn(getCopyButtonHost(this));

  protected readonly onHostFocusOut = (event: FocusEvent): void =>
    handleHostFocusOut(getCopyButtonHost(this), event);

  /** Effective resolved theme (`light | dark | high-contrast`), following nearest region and system preference. */
  get resolvedTheme(): ResolvedCopyTheme {
    return getResolvedTheme(getCopyButtonHost(this));
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disconnectedDuringWork = false;
    CopyLifecycleBase.instances.add(getCopyButtonElement(this));
    if (!this.hasAttribute('data-state'))
      this.setAttribute('data-state', getCopyButtonHost(this).current);
    applyPersistedHydration(getCopyButtonHost(this));
    this.addEventListener('pointerenter', this.onHostPointerEnter);
    this.addEventListener('pointerleave', this.onHostPointerLeave);
    this.addEventListener('focusin', this.onHostFocusIn);
    this.addEventListener('focusout', this.onHostFocusOut);
    this.stopConfig = WarUIConfig.subscribe(() => {
      syncThemeAndDensity(getCopyButtonHost(this));
      this.requestUpdate();
    });
    syncThemeAndDensity(getCopyButtonHost(this));
    syncStates(getCopyButtonHost(this));
    syncReveal(getCopyButtonHost(this));
    syncShortcut(getCopyButtonHost(this));
    syncObservers(getCopyButtonHost(this));
    if (this.hasUpdated) {
      syncAdornment(getCopyButtonHost(this));
      syncCustomSheet(getCopyButtonHost(this));
    }
    if (typeof MutationObserver !== 'undefined' && !this.attrObserver) {
      this.attrObserver = new MutationObserver(() => this.requestUpdate());
      this.attrObserver.observe(this, {
        attributes: true,
        attributeFilter: [
          'aria-label',
          'aria-labelledby',
          'aria-describedby',
          'aria-posinset',
          'aria-setsize',
          'aria-level',
          'role',
        ],
      });
    }
  }

  override disconnectedCallback(): void {
    this.disconnectedDuringWork = true;
    CopyLifecycleBase.instances.delete(getCopyButtonElement(this));
    applyFocusRestore(getCopyButtonHost(this));
    getActiveClock(getCopyButtonHost(this)).clearTimeout(this.announceTimer!);
    clearTimeout(this.burstTimer);
    getActiveClock(getCopyButtonHost(this)).clearTimeout(
      getCopyButtonHost(this).nameTipTimer!,
    );
    this.announceTimer = undefined;
    getCopyButtonHost(this).nameTipTimer = undefined;
    this.attrObserver?.disconnect();
    this.attrObserver = undefined;
    this.removeEventListener('pointerenter', this.onHostPointerEnter);
    this.removeEventListener('pointerleave', this.onHostPointerLeave);
    this.removeEventListener('focusin', this.onHostFocusIn);
    this.removeEventListener('focusout', this.onHostFocusOut);
    this.stopConfig?.();
    this.stopConfig = undefined;
    this.clearInstanceSheet?.();
    this.clearInstanceSheet = undefined;
    getCopyButtonHost(this).stopWatching?.();
    getCopyButtonHost(this).stopAdorning?.();
    this.stopShortcutWatch?.();
    this.stopOutsideConfirm?.();
    this.stopVisibilityWatch?.();
    this.stopResizeWatch?.();
    this.stopIntersectionWatch?.();
    if (this.permissionStatus) {
      this.permissionStatus.onchange = null;
      this.permissionStatus = undefined;
    }
    getCopyButtonHost(this).stopWatching =
      getCopyButtonHost(this).stopAdorning =
      this.stopShortcutWatch =
      this.stopOutsideConfirm =
      this.stopVisibilityWatch =
      this.stopResizeWatch =
      this.stopIntersectionWatch =
        undefined;
    this.resources.disposeAll();
    applyClearTimerCancel(getCopyButtonHost(this));
    for (const timer of this.itemTimers.values()) clearTimeout(timer);
    this.itemTimers.clear();
    getCopyButtonHost(this).feature<typeof Confirm>('confirm')?.handleConfirmDismiss(getCopyButtonHost(this), false);
    applyFeedbackClear(getCopyButtonHost(this));
    this.controller?.abort();
    super.disconnectedCallback();
  }
}
