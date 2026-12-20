import { CardStaticApiBase } from './card-base-static-api.js';
import { nextDeterministicId, cardScheduler } from './card-reliability.js';
import { watchTheme } from '../spinner/spinner-theme.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { syncMutationObserver, syncApiChecks, syncScan, getResponsive, handleResize, applySizeNote, applySize, getWantsSize } from './card-resize-print-hover.js';
import { getCardHost, getCardElement } from './card-host.js';
import { syncSize, applySizeStop } from './card-resize-print-hover.js';
import { CardDragMenuBase } from './card-base-drag-menu.js';

/** Holds the connect, disconnect, scanning, responsive resize and size observing of the card. */
export class CardConnectionBase extends CardDragMenuBase {
  override connectedCallback(): void {
    this.computeHandlers();
    // A card moved in the DOM sets up its observers again (size, viewport) and its content phase.
    this.requestUpdate();
    if (this.requeueExpand) {
      this.requeueExpand = false;
      this.setExpanded(true);
    }
  }

  /** Computes handlers for connectedCallback. */
  private computeHandlers() {
    super.connectedCallback();
    CardStaticApiBase.connectedCards.add(getCardElement(this));
    if (this.isDeterministic && !this.uid.startsWith('war-card-t'))
      this.uid = nextDeterministicId();
    this.unwatchTheme?.();
    this.unwatchTheme = watchTheme(this.ownerDocument, () => this.syncTheme());
    this.unwatchConfig?.();
    this.unwatchConfig = WarUIConfig.subscribe(() => this.requestUpdate());
    this.syncTheme();
    this.syncOwnTokens();
    for (const type of ['click', 'keydown', 'keyup', 'pointerdown'])
      this.listen(this, type, this.guard, true);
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
    for (const [type, handler] of handlers) this.listen(this, type, handler);
    this.listen(this, 'play', getCardHost(this).onMediaPlay, true);
    this.listen(this, 'error', this.onContentError, true);
    this.listen(this, 'load', this.onContentLoad, true);
    this.listen(window, 'beforeprint', getCardHost(this).onBeforePrint);
    this.listen(window, 'afterprint', getCardHost(this).onAfterPrint);
    this.scan();
    if (this.validationFor) queueMicrotask(() => this.syncValidationBinding());
    this.nested = !!this.parentElement?.closest('war-card');
    this.bindMutations();
  }

  /** Watches children and the authored accessibility attributes; falls back to `slotchange` without MutationObserver. */
  protected bindMutations(): void {
    syncMutationObserver(getCardHost(this));
  }

  /** Looks at the browser APIs again (see `WarCard.refreshCapabilities`). */
  protected recheckApis(): void {
    syncApiChecks(getCardHost(this));
  }

  override disconnectedCallback(): void {
    this.validation.unbind();
    this.unwatchTheme?.();
    const peers = this.computePeers();
    this.peers = [];
    for (const peer of peers) peer.applyTab();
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
    this.stopSize();
    this.lazyObserver?.disconnect();
    this.lazyObserver = undefined;
    this.lazyTarget = undefined;
    this.viewObserver?.disconnect();
    this.viewObserver = undefined;
    this.releaseCancel?.();
    this.releaseCancel = undefined;
    this.releaseDue = false;
    this.cancelAnimation();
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
    if (this.menu) this.closeMenu(false);
    this.actions.dispose();
    for (const off of [...this.bound]) off();
    this.bound.clear();
    const peers = this.peers.filter(
      (peer) => peer !== getCardElement(this) && peer.isConnected
    );
    return peers;
  }

  protected scan(): void {
    syncScan(getCardHost(this));
  }

  /** Width-driven switches of the media region, read from the observed card width. */
  protected responsive(): { hide: boolean; replace: boolean; stack: boolean } {
    return getResponsive(getCardHost(this));
  }

  protected onResize(entries: ResizeObserverEntry[]): void {
    handleResize(getCardHost(this), entries);
  }

  /**
   * The first notification of a turn is applied at once; the rest of the turn
   * is collapsed into one trailing pass with the latest size.
   */
  protected noteSize(width: number, height: number): void {
    applySizeNote(getCardHost(this), width, height);
  }

  protected applySize(): void {
    applySize(getCardHost(this));
  }

  /** Whether anything of the card depends on its size right now. A collapsed card does not observe. */
  protected wantsSize(): boolean {
    return getWantsSize(getCardHost(this));
  }

  /** Starts or stops size observation: a ResizeObserver, or a window `resize` listener without one. */
  protected syncSize(): void {
    syncSize(getCardHost(this));
  }

  protected stopSize(): void {
    applySizeStop(getCardHost(this));
  }
}
