import type { WarPopover } from './war-popover.js';
import { autoUpdate } from '@floating-ui/dom';
import { stackFor } from '../../controllers/overlay/stack.js';
import { lockScroll } from '../../controllers/overlay/scroll-lock.js';
import { GROUP_CLOSED_AT } from './popover-shared.js';
import { getPopoverHost } from './popover-host.js';
import { WarPopoverBasePosition } from './popover-base-position.js';

/** Mounting, activating and unmounting the floating panel. */
export abstract class WarPopoverBaseOverlay extends WarPopoverBasePosition {
  /** @exception default-path */
  private mount(): void {
    const host = getPopoverHost(this);
    clearTimeout(host.phaseTimer);
    if (host.present && host.phase !== 'closing') return;
    this.teardownOpen();
    host.present = true;
    host.phase = host.effectiveDuration() ? 'opening' : 'open';
    host.openedAt = host.now();
    host.stats.opens++;
    host.stats.reasons[host.reason] =
      (host.stats.reasons[host.reason] ?? 0) + 1;
    void this.updateComplete.then(() => this.activate());
  }
  /** @exception default-path */
  private activate(): void {
    const host = getPopoverHost(this);
    const panel = host.panel;
    if (!panel || !host.present || !this.open) return;
    const store = host.openCleanup;
    const doc = this.ownerDocument;
    const view = doc.defaultView!;
    this.showTopLayer(panel);
    host.anchorElement?.setAttribute('aria-expanded', 'true');
    host.describeAnchor();
    this.closeGroupPeers();
    stackFor(doc).push(host.layer);
    store.push(() => stackFor(doc).remove(host.layer));
    this.bindDismissListeners(store, doc, view, panel);
    this.bindOpenPosition(store, view, panel);
    if (this.lockScroll || this.modal) store.push(lockScroll(doc));
    this.settleOpenPhase(view);
    if (this.autoFocus || this.modal || this.pattern !== 'none')
      queueMicrotask(() => this.focusPanel());
    this.startAutoClose();
    if (this.loadContent && (!host.loaded || !this.cache)) void host.refresh();
    host.say(
      this.variant === 'validation'
        ? (this.validationMessages ?? []).join('. ')
        : host.text('popoverOpened', { name: host.accessibleName() }),
    );
  }
  /** @exception default-path */
  private showTopLayer(panel: HTMLElement): void {
    if (this.inline) return;
    try {
      if (!panel.matches(':popover-open')) panel.showPopover?.();
    } catch {
      /* the top layer is optional */
    }
  }
  /** @exception default-path */
  private closeGroupPeers(): void {
    if (!this.group) return;
    for (const other of this.ownerDocument.querySelectorAll<WarPopover>(
      this.localName,
    ))
      if (
        (other as unknown) !== this &&
        other.group === this.group &&
        other.open &&
        !other.contains(this)
      )
        void other.hide('group');
  }
  /** @exception default-path */
  private bindDismissListeners(
    store: (() => void)[],
    doc: Document,
    view: Window,
    panel: HTMLElement,
  ): void {
    const host = getPopoverHost(this);
    host.listen<KeyboardEvent>(store, doc, 'keydown', host.onKey);
    host.listen<PointerEvent>(store, doc, 'pointerdown', host.onOutside, true);
    host.listen<FocusEvent>(store, doc, 'focusin', host.onFocusIn, true);
    if (this.closeOnScroll)
      host.listen(
        store,
        view,
        'scroll',
        (event) => {
          if (!event.composedPath().includes(panel)) void this.hide('scroll');
        },
        true,
      );
  }
  /** @exception default-path */
  private bindOpenPosition(
    store: (() => void)[],
    view: Window,
    panel: HTMLElement,
  ): void {
    const host = getPopoverHost(this);
    const reference = host.reference();
    if (!reference) return;
    if (this.followScroll && !this.inline)
      store.push(
        autoUpdate(reference, panel, () => this.queueReposition(), {
          animationFrame: false,
        }),
      );
    else void this.reposition();
    host.listen(store, view, 'resize', () => this.queueReposition());
  }
  /** @exception default-path */
  private settleOpenPhase(view: Window): void {
    const host = getPopoverHost(this);
    if (host.phase === 'opening')
      view.requestAnimationFrame(() => {
        if (host.phase === 'opening') host.phase = 'open';
      });
    host.phaseTimer = setTimeout(() => {
      if (!this.open) return;
      host.phase = 'open';
      host.fire('after-open', { open: true, reason: host.reason });
    }, host.effectiveDuration());
  }
  /** @exception default-path */
  private startAutoClose(): void {
    const host = getPopoverHost(this);
    clearTimeout(host.autoTimer);
    if (this.autoClose > 0 && this.open)
      host.autoTimer = setTimeout(
        () => void this.hide('timeout'),
        this.autoClose,
      );
  }
  /** Coalesces resize and scroll updates into one position calculation per frame. @exception default-path */
  private queueReposition(): void {
    const host = getPopoverHost(this);
    if (host.frame) return;
    const view = this.ownerDocument.defaultView;
    if (!view?.requestAnimationFrame) {
      void this.reposition();
      return;
    }
    host.frame = view.requestAnimationFrame(() => {
      host.frame = 0;
      host.frames++;
      void this.reposition();
    });
  }
  /** @exception default-path */
  private teardownOpen(): void {
    const host = getPopoverHost(this);
    if (host.frame) {
      this.ownerDocument.defaultView?.cancelAnimationFrame(host.frame);
      host.frame = 0;
    }
    for (const dispose of host.openCleanup.splice(0)) dispose();
    clearTimeout(host.autoTimer);
  }
  /** @exception default-path */
  private unmount(immediate = false): void {
    const host = getPopoverHost(this);
    if (!host.present) return;
    const focusWasInside = host.containsNode(this.deepActive());
    this.teardownOpen();
    host.abort?.abort();
    host.pinned = false;
    host.stats.closes++;
    host.stats.openMs += host.now() - host.openedAt;
    if (this.group) GROUP_CLOSED_AT.set(this.group, Date.now());
    host.anchorElement?.setAttribute('aria-expanded', 'false');
    const reason = host.reason;
    this.rememberDismissal(reason);
    this.restoreAnchorFocus(reason, focusWasInside);
    clearTimeout(host.phaseTimer);
    const duration = immediate ? 0 : host.effectiveDuration();
    if (duration) {
      host.phase = 'closing';
      host.phaseTimer = setTimeout(() => this.finishClose(reason), duration);
    } else this.finishClose(reason);
    if (!immediate)
      host.say(host.text('popoverClosed', { name: host.accessibleName() }));
  }
  /** @exception default-path */
  private rememberDismissal(reason: string): void {
    const host = getPopoverHost(this);
    if (
      this.persistKey &&
      ['close-button', 'escape', 'action', 'confirm', 'cancel'].includes(reason)
    )
      try {
        localStorage.setItem(
          `war-popover:${this.persistKey}`,
          String(host.now()),
        );
      } catch {
        /* storage disabled */
      }
  }
  /** @exception default-path */
  private restoreAnchorFocus(reason: string, focusWasInside: boolean): void {
    const host = getPopoverHost(this);
    if (
      this.returnFocus &&
      focusWasInside &&
      !['outside', 'blur', 'group'].includes(reason)
    ) {
      host.restoring = true;
      (host.anchorElement as HTMLElement | null)?.focus();
      host.restoring = false;
    }
  }
  /** @exception default-path */
  private finishClose(reason: string): void {
    const host = getPopoverHost(this);
    const panel = host.panel;
    try {
      if (panel?.matches(':popover-open')) panel.hidePopover();
    } catch {
      /* no top layer */
    }
    host.present = false;
    host.phase = 'closed';
    host.fire('after-close', { open: false, reason });
  }
  /** @exception default-path */
  protected deepActive(): Element | null {
    let active = this.ownerDocument.activeElement;
    while (active?.shadowRoot?.activeElement)
      active = active.shadowRoot.activeElement;
    return active;
  }
  private isTop(): boolean {
    const host = getPopoverHost(this);
    return stackFor(this.ownerDocument).top === host.layer;
  }
}
