import { CardStaticApiBase } from './card-base-static-api.js';
import { nextDeterministicId, cardScheduler } from './card-reliability.js';
import { watchTheme } from '../spinner/spinner-theme.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { syncMutationObserver, syncScan } from './card-resize-print-hover.js';
import { getCardHost, getCardElement } from './card-host.js';
import { applySizeStop } from './card-resize-print-hover.js';
import { CardDragMenuBase } from './card-base-drag-menu.js';
import { closeMenu } from './card-announce-format-menu.js';
import { createListener, syncValidationBinding } from './card-input-events.js';
import { applyTab } from './card-content-phase-tabs.js';
import { syncTheme, syncOwnTokens, setExpanded } from './card-theme-expansion.js';
import { applyAnimationCancel } from './card-reliability-animation.js';

/** Holds the connect, disconnect, scanning, responsive resize and size observing of the card. */
export class CardConnectionBase extends CardDragMenuBase {
  override connectedCallback(): void {
    this.computeHandlers();
    // A card moved in the DOM sets up its observers again (size, viewport) and its content phase.
    this.requestUpdate();
    if (this.requeueExpand) {
      this.requeueExpand = false;
      setExpanded(getCardHost(this), true);
    }
  }

  /** Computes handlers for connectedCallback. */
  private computeHandlers() {
    super.connectedCallback();
    CardStaticApiBase.connectedCards.add(getCardElement(this));
    if (this.isDeterministic && !this.uid.startsWith('war-card-t'))
      this.uid = nextDeterministicId();
    this.unwatchTheme?.();
    this.unwatchTheme = watchTheme(this.ownerDocument, () => syncTheme(getCardHost(this)));
    this.unwatchConfig?.();
    this.unwatchConfig = WarUIConfig.subscribe(() => this.requestUpdate());
    syncTheme(getCardHost(this));
    syncOwnTokens(getCardHost(this));
    for (const type of ['click', 'keydown', 'keyup', 'pointerdown'])
      createListener(getCardHost(this), this, type, this.guard, true);
    const handlers: Array<[string, EventListener]> = [
      ['keydown', this.onKey as EventListener],
      ['keydown', this.onActionKey as EventListener],
      ['click', this.onClick as EventListener],
      ['auxclick', this.onAuxClick as EventListener],
      ['focus', this.onFocus],
      ['pointerdown', this.onPointerDown as EventListener],
      ['pointermove', this.onPointerMove as EventListener],
      ['pointerup', this.cancelPress],
      ['pointercancel', this.cancelPress],
      ['pointerleave', this.cancelPress],
      ['contextmenu', this.onContextMenu as EventListener],
      ['dragstart', this.onDragStart as EventListener],
      ['dragover', this.onDragOver as EventListener],
      ['dragleave', this.onDragLeave],
      ['drop', this.onDrop as EventListener],
      ['dragend', this.onDragEnd],
      ['pointerenter', getCardHost(this).onHoverStart],
      ['pointerleave', getCardHost(this).onHoverEnd],
      ['focusin', getCardHost(this).onFocusStart],
      ['focusout', getCardHost(this).onFocusEnd as EventListener],
    ];
    for (const [type, handler] of handlers) createListener(getCardHost(this), this, type, handler);
    createListener(getCardHost(this), this, 'play', getCardHost(this).onMediaPlay, true);
    createListener(getCardHost(this), this, 'error', this.onContentError, true);
    createListener(getCardHost(this), this, 'load', this.onContentLoad, true);
    createListener(getCardHost(this), window, 'beforeprint', getCardHost(this).onBeforePrint);
    createListener(getCardHost(this), window, 'afterprint', getCardHost(this).onAfterPrint);
    syncScan(getCardHost(this));
    if (this.validationFor) queueMicrotask(() => syncValidationBinding(getCardHost(this)));
    this.nested = !!this.parentElement?.closest('war-card');
    syncMutationObserver(getCardHost(this));
  }

  override disconnectedCallback(): void {
    this.validation.unbind();
    this.unwatchTheme?.();
    const peers = this.computePeers();
    this.peers = [];
    for (const peer of peers) applyTab(getCardHost(peer));
    super.disconnectedCallback();
  }

  /** Computes peers for disconnectedCallback. */
  private computePeers() {
    this.unwatchTheme = undefined;
    this.unwatchConfig?.();
    this.unwatchConfig = undefined;
    this.observer?.disconnect();
    this.observer = undefined;
    this.slotFallback = undefined;
    clearTimeout(this.flashTimer);
    this.flashTimer = undefined;
    clearTimeout(this.announceTimer);
    this.announceTimer = undefined;
    this.pendingAnnouncement = undefined;
    applySizeStop(getCardHost(this));
    this.lazyObserver?.disconnect();
    this.lazyObserver = undefined;
    this.lazyTarget = undefined;
    this.viewObserver?.disconnect();
    this.viewObserver = undefined;
    this.releaseCancel?.();
    this.releaseCancel = undefined;
    this.releaseDue = false;
    applyAnimationCancel(getCardHost(this));
    // A card that waited for an expand slot asks again when it comes back.
    if (cardScheduler.isQueued(this)) this.requeueExpand = true;
    cardScheduler.forget(this);
    this.holding = false;
    this.work = undefined;
    this.near = false;
    // `realised` and `appliedPhase` survive a move: the media stays as it is unless `release-content` gives it up.
    this.pendingSize = undefined;
    this.sizeNow = undefined;
    this.lastWidth = 0;
    this.measureQueued = false;
    this.toggleAttribute('data-queued', false);
    CardStaticApiBase.connectedCards.delete(getCardElement(this));
    if (CardStaticApiBase.playing === getCardElement(this))
      CardStaticApiBase.playing = undefined;
    this.cancelPress();
    if (this.menu) closeMenu(getCardHost(this), false);
    this.actions?.dispose();
    for (const off of [...this.bound]) off();
    this.bound.clear();
    const peers = this.peers.filter(
      (peer) => peer !== getCardElement(this) && peer.isConnected
    );
    return peers;
  }
}
