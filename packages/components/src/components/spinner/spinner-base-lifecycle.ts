import { watchLocale } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { SpinnerBaseLayer } from './spinner-base-layer.js';
import { watchSpinnerConfig } from './spinner-config.js';
import { getSpinnerHost } from './spinner-host.js';
import { leaveSyncGroup } from './spinner-shared.js';
import { watchTheme } from './spinner-theme.js';

export class SpinnerBaseLifecycle extends SpinnerBaseLayer {
  override connectedCallback(): void {
    const host = getSpinnerHost(this);
    host.promotePreUpgradeProperties();
    super.connectedCallback();
    host.unwatchTheme?.();
    host.unwatchTheme = watchTheme(this.ownerDocument, () => host.syncTheme());
    host.syncTheme();
    host.watchMotion();
    host.watchVisibility();
    host.unwatchLocale?.();
    host.unwatchLocale = watchLocale(this, host.handleLocaleChange);
    host.unwatchConfig?.();
    host.unwatchConfig = WarUIConfig.subscribe(host.handleLocaleChange);
    host.unwatchSpinnerConfig?.();
    host.unwatchSpinnerConfig = watchSpinnerConfig(
      this.ownerDocument,
      host.handleLocaleChange,
    );
    host.syncService();
    if (typeof MutationObserver === 'function') {
      host.childObserver ??= new MutationObserver(() => {
        const hasSlottedLabel =
          this.querySelector(':scope > [slot="label"]') !== null;
        if (
          host.hasWrappedContent() !== host.wrapped ||
          hasSlottedLabel !== host.slottedLabel
        ) {
          this.requestUpdate();
        }
      });
      host.childObserver.observe(this, { childList: true, characterData: true, subtree: false });
    }
    if (this.hasUpdated) {
      host.syncGate();
      host.syncCover();
      host.syncAnchorTracking();
      host.syncButton();
      host.syncPortal();
      host.syncTimer();
      host.syncMessageTimer();
      host.syncSchedule();
      host.armOutcome();
      host.armTaskTimers();
      host.syncSlowHint();
      host.listenForEscape(host.cancelVisible);
      host.syncStallTimer();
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
    host.unwatchVisibility();
    host.unwatchTheme?.();
    host.unwatchTheme = undefined;
    host.unwatchMotion();
    host.announcer.dispose();
    host.listenForEscape(false);
    host.stopTimer();
    host.stopMessageTimer();
    leaveSyncGroup(this, host.activeSyncGroup);
    host.activeSyncGroup = undefined;
    host.syncOffsetMs = 0;
    host.clearTimers();
    host.gate.dispose();
    host.childObserver?.disconnect();
    host.labelObserver?.disconnect();
    host.observedLabelIds = '';
    host.releaseCover(false);
    host.buttonScope.release();
    host.releaseAnchor();
    host.teardownPortal();
    host.unregister?.();
    host.unregister = undefined;
    host.registeredName = undefined;
    super.disconnectedCallback();
  }
}
