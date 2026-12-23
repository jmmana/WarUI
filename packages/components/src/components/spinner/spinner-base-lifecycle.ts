import { watchLocale } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { SpinnerBaseLayer } from './spinner-base-layer.js';
import { watchSpinnerConfig } from './spinner-config.js';
import { getSpinnerHost } from './spinner-host.js';
import { leaveSyncGroup } from './spinner-shared.js';
import { watchTheme } from './spinner-theme.js';
import { syncButton } from './spinner-button-anchor.js';
import { syncCover, closeCover } from './spinner-cover-diagnostics.js';
import { syncMessageTimer, syncTimer } from './spinner-frames-drawing.js';
import { stopTimer, stopMessageTimer } from './spinner-messages-render-state.js';
import { syncAnchor, releaseAnchor, syncPortalPlacement, teardownPortal, syncService } from './spinner-portal-service.js';
import { syncStallTimer, listenForEscape } from './spinner-stall-cancel-focus.js';
import { applyOutcome, applyTaskTimers } from './spinner-tasks-retry.js';
import { clearTimers, syncSchedule, syncGate, syncSlowHint } from './spinner-timers-escalation.js';
import { watchMotion, unwatchMotion, syncTheme, watchVisibility, unwatchVisibility, promotePreUpgradeProperties } from './spinner-visibility-lifecycle.js';
import { hasWrappedContent } from './spinner-visibility-requests.js';

export class SpinnerBaseLifecycle extends SpinnerBaseLayer {
  override connectedCallback(): void {
    const host = getSpinnerHost(this);
    promotePreUpgradeProperties(host);
    super.connectedCallback();
    host.unwatchTheme?.();
    host.unwatchTheme = watchTheme(this.ownerDocument, () => syncTheme(host));
    syncTheme(host);
    watchMotion(host);
    watchVisibility(host);
    host.unwatchLocale?.();
    host.unwatchLocale = watchLocale(this, host.handleLocaleChange);
    host.unwatchConfig?.();
    host.unwatchConfig = WarUIConfig.subscribe(host.handleLocaleChange);
    host.unwatchSpinnerConfig?.();
    host.unwatchSpinnerConfig = watchSpinnerConfig(
      this.ownerDocument,
      host.handleLocaleChange,
    );
    syncService(host);
    if (typeof MutationObserver === 'function') {
      host.childObserver ??= new MutationObserver(() => {
        const hasSlottedLabel =
          this.querySelector(':scope > [slot="label"]') !== null;
        if (
          hasWrappedContent(host) !== host.wrapped ||
          hasSlottedLabel !== host.slottedLabel
        ) {
          this.requestUpdate();
        }
      });
      host.childObserver.observe(this, { childList: true, characterData: true, subtree: false });
    }
    if (this.hasUpdated) {
      syncGate(host);
      syncCover(host);
      syncAnchor(host);
      syncButton(host);
      syncPortalPlacement(host);
      syncTimer(host);
      syncMessageTimer(host);
      syncSchedule(host);
      applyOutcome(host);
      applyTaskTimers(host);
      syncSlowHint(host);
      listenForEscape(host, host.cancelVisible);
      syncStallTimer(host);
      if (host.syncGroup?.trim()) this.requestUpdate();
    }
  }

  override disconnectedCallback(): void {
    const host = getSpinnerHost(this);
    host.unwatchLocale?.();
    host.unwatchLocale = undefined;
    host.unwatchConfig?.();
    host.unwatchConfig = undefined;
    host.unwatchSpinnerConfig?.();
    host.unwatchSpinnerConfig = undefined;
    host.slowHintShown = false;
    host.slowHintStartedAt = undefined;
    host.slowHintRemainingMs = undefined;
    host.stallStartedAt = undefined;
    host.stallRemainingMs = undefined;
    host.stallFired = false;
    host.lastStallValue = undefined;
    unwatchVisibility(host);
    host.unwatchTheme?.();
    host.unwatchTheme = undefined;
    unwatchMotion(host);
    host.announcer.dispose();
    listenForEscape(host, false);
    stopTimer(host);
    stopMessageTimer(host);
    leaveSyncGroup(this, host.activeSyncGroup);
    host.activeSyncGroup = undefined;
    host.syncOffsetMs = 0;
    clearTimers(host);
    host.gate.dispose();
    host.childObserver?.disconnect();
    host.labelObserver?.disconnect();
    host.observedLabelIds = '';
    closeCover(host, false);
    host.buttonScope.release();
    releaseAnchor(host);
    teardownPortal(host);
    host.unregister?.();
    host.unregister = undefined;
    host.registeredName = undefined;
    super.disconnectedCallback();
  }
}
