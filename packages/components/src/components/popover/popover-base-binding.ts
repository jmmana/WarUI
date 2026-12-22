import { type VirtualElement } from '@floating-ui/dom';
import { getPopoverHost } from './popover-host.js';
import { WarPopoverBaseAnchor } from './popover-base-anchor.js';

/** Pointer flags shared by the trigger listeners of one anchor. */
interface AnchorPointerState {
  touch: boolean;
  pointer: boolean;
  pressed: boolean;
}

/** Binding the popover to its anchor or to the text selection. */
export abstract class WarPopoverBaseBinding extends WarPopoverBaseAnchor {
  /** @exception default-path */
  private bindAnchor(): void {
    const host = getPopoverHost(this);
    host.unbindAnchor();
    const store = host.anchorCleanup;
    if (this.anchor === 'selection') {
      this.bindSelection(store);
      return;
    }
    const el = host.resolveAnchor() as HTMLElement | null;
    host.anchorElement = el;
    if (!el) return;
    if (this.variant !== 'tooltip' && !host.has('manual'))
      el.setAttribute(
        'aria-haspopup',
        this.pattern === 'none' ? 'dialog' : this.pattern,
      );
    const state: AnchorPointerState = {
      touch: false,
      pointer: false,
      pressed: false,
    };
    this.bindPressTrigger(store, el, state);
    this.bindClickTrigger(store, el, state);
    this.bindKeyTrigger(store, el);
    this.bindHoverTrigger(store, el);
    this.bindFocusTrigger(store, el, state);
  }
  private bindPressTrigger(
    store: (() => void)[],
    el: HTMLElement,
    state: AnchorPointerState,
  ): void {
    const host = getPopoverHost(this);
    let pressTimer: ReturnType<typeof setTimeout> | undefined;
    let origin = { x: 0, y: 0 };
    host.listen<PointerEvent>(store, el, 'pointerdown', (event) => {
      state.touch = event.pointerType === 'touch';
      state.pointer = true;
      state.pressed = false;
      origin = { x: event.clientX, y: event.clientY };
      if (host.has('longpress'))
        pressTimer = setTimeout(() => {
          state.pressed = true;
          navigator.vibrate?.(10);
          void this.show('longpress');
        }, this.pressDelay);
    });
    const cancelPress = () => clearTimeout(pressTimer);
    host.listen<PointerEvent>(store, el, 'pointermove', (event) => {
      if (Math.hypot(event.clientX - origin.x, event.clientY - origin.y) > 10)
        cancelPress();
    });
    host.listen(store, el, 'pointerup', () => {
      cancelPress();
      setTimeout(() => (state.pointer = false));
    });
    host.listen(store, el, 'pointercancel', cancelPress);
    store.push(cancelPress);
  }
  private bindClickTrigger(
    store: (() => void)[],
    el: HTMLElement,
    state: AnchorPointerState,
  ): void {
    const host = getPopoverHost(this);
    host.listen<MouseEvent>(store, el, 'click', (event) => {
      state.pointer = false;
      if (state.pressed) {
        state.pressed = false;
        return;
      }
      const tapFallback = host.has('hover') && state.touch;
      if (!host.has('click') && !tapFallback) return;
      event.preventDefault();
      clearTimeout(host.openTimer);
      if (this.open && host.has('hover') && host.has('click') && !host.pinned) {
        host.pinned = true;
        return;
      }
      if (this.open) void this.hide('click');
      else {
        host.pinned = host.has('click');
        void this.show('click');
      }
    });
  }
  private bindKeyTrigger(store: (() => void)[], el: HTMLElement): void {
    const host = getPopoverHost(this);
    host.listen<KeyboardEvent>(store, el, 'keydown', (event) => {
      const native = el.matches('button, a[href], input, select, summary');
      if (
        !native &&
        host.has('click') &&
        (event.key === 'Enter' || event.key === ' ')
      ) {
        event.preventDefault();
        void this.toggle('keyboard');
      }
      if (
        (host.has('contextmenu') || host.has('longpress')) &&
        (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'))
      ) {
        event.preventDefault();
        void this.show('keyboard');
      }
      if (event.key === 'Tab' && !event.shiftKey && this.tabInto && this.open) {
        const first = host.focusables()[0];
        if (first) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    host.listen<MouseEvent>(store, el, 'contextmenu', (event) => {
      if (!host.has('contextmenu')) return;
      event.preventDefault();
      void this.show('contextmenu');
    });
  }
  private bindHoverTrigger(store: (() => void)[], el: HTMLElement): void {
    const host = getPopoverHost(this);
    host.listen<PointerEvent>(store, el, 'pointerenter', (event) => {
      if (host.has('hover') && event.pointerType !== 'touch')
        host.later(true, 'hover');
    });
    host.listen<PointerEvent>(store, el, 'pointerleave', (event) => {
      if (host.has('hover') && event.pointerType !== 'touch')
        host.later(false, 'hover');
    });
  }
  private bindFocusTrigger(
    store: (() => void)[],
    el: HTMLElement,
    state: AnchorPointerState,
  ): void {
    const host = getPopoverHost(this);
    host.listen(store, el, 'focusin', () => {
      if (!host.has('focus') || host.restoring) return;
      // Mouse focus is ignored when a click trigger already handles the pointer.
      if (state.pointer && host.has('click')) return;
      void this.show('focus');
    });
    host.listen<FocusEvent>(store, el, 'focusout', (event) => {
      if (!host.has('focus') || host.pinned) return;
      if (this.containsNode(event.relatedTarget as Node | null)) return;
      void this.hide('blur');
    });
  }
  private bindSelection(store: (() => void)[]): void {
    const host = getPopoverHost(this);
    const doc = this.ownerDocument;
    let timer: ReturnType<typeof setTimeout> | undefined;
    host.listen(store, doc, 'selectionchange', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const selection = doc.getSelection();
        const scope = this.parentElement;
        if (
          selection &&
          !selection.isCollapsed &&
          scope?.contains(selection.anchorNode)
        ) {
          host.selectionRect = selection.getRangeAt(0).getBoundingClientRect();
          if (this.open) void host.reposition();
          else void this.show('selection');
        } else if (this.open && !this.containsNode(doc.activeElement)) {
          void this.hide('blur');
        }
      }, 100);
    });
    store.push(() => clearTimeout(timer));
  }
  /** @exception default-path */
  protected containsNode(node: Node | null): boolean {
    if (!node) return false;
    return this.contains(node) || !!this.shadowRoot?.contains(node);
  }
  /** @exception default-path */
  private reference(): Element | VirtualElement | null {
    const host = getPopoverHost(this);
    const rect =
      this.anchor === 'selection'
        ? host.selectionRect
        : (this.anchorRect ??
          (this.anchorPoint && { ...this.anchorPoint, width: 0, height: 0 }));
    if (rect) {
      const { x, y, width, height } = rect;
      return {
        getBoundingClientRect: () => new DOMRect(x, y, width, height),
      };
    }
    return host.anchorElement ?? host.resolveAnchor() ?? this;
  }
}
