/** A finger drags an event after resting on it; until then the page scrolls as usual (CALE-A15-F16). */
import { CalendarLongPress } from './drag-rules.js';

const HOLD = { longPressDelay: 500, touchDragTolerance: 8 };

export class CalendarTouchHold {
  private readonly press = new CalendarLongPress(() => HOLD, null);
  private readonly listened = new WeakSet<HTMLElement>();
  private release: (() => void) | undefined;

  /** Keeps the page still once an event is lifted; the listeners exist before the finger lands. */
  apply(root: HTMLElement | undefined): void {
    if (!root || this.listened.has(root)) return;
    this.listened.add(root);
    root.addEventListener(
      'touchmove',
      (e) => {
        if (this.press.suppressScroll && e.cancelable) e.preventDefault();
      },
      { passive: false },
    );
    // The browser's own long-press menu would end the gesture.
    root.addEventListener('contextmenu', (e) => {
      if (this.release) e.preventDefault();
    });
  }

  /**
   * Calls `lift` once a finger has rested on the event; moving first leaves the page to scroll.
   * A mouse, a pen or an event the page set to `touch-action: none` is lifted at once.
   */
  open(e: PointerEvent, element: HTMLElement, lift: () => void): void {
    this.close();
    const doc = element.ownerDocument;
    if (e.pointerType !== 'touch' || doc.defaultView?.getComputedStyle(element).touchAction === 'none') return lift();
    this.press.start(e.clientX, e.clientY, 0);
    const timer = setTimeout(() => {
      this.press.tryLift(HOLD.longPressDelay);
      element.style.outline = '2px solid var(--war-color-primary, Highlight)';
      lift();
    }, HOLD.longPressDelay);
    const move = (event: PointerEvent): void => {
      if (event.pointerId === e.pointerId && !this.press.move(event.clientX, event.clientY)) this.close();
    };
    const end = (event: PointerEvent): void => {
      if (event.pointerId === e.pointerId) this.close();
    };
    doc.addEventListener('pointermove', move);
    doc.addEventListener('pointerup', end);
    doc.addEventListener('pointercancel', end);
    this.release = () => {
      clearTimeout(timer);
      doc.removeEventListener('pointermove', move);
      doc.removeEventListener('pointerup', end);
      doc.removeEventListener('pointercancel', end);
      element.style.outline = '';
      this.press.end();
      this.release = undefined;
    };
  }

  /** Forgets a pending or finished hold. */
  close(): void {
    this.release?.();
  }
}
