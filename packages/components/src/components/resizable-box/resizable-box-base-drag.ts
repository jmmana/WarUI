import { type WarResizableBoxHandle, boxConstrain } from './resizable-box-model.js';
import { getResizableBoxHost } from './resizable-box-host.js';
import { ResizableBoxBaseSizing } from './resizable-box-base-sizing.js';

/** Pointer drag of the resizable box. */
export abstract class ResizableBoxBaseDrag extends ResizableBoxBaseSizing {
  /** Requests a re-render when the window changes. @exception default-path */
  private readonly onWindow = (): void => getResizableBoxHost(this).requestUpdate();


  // ---------------------------------------------------------- pointer

  private direct(
    handle: WarResizableBoxHandle,
    dx: number,
    dy: number,
  ): { dw: number; dh: number } {
    return {
      dw: handle.includes('e') ? dx : handle.includes('w') ? -dx : 0,
      dh: handle.includes('s') ? dy : handle.includes('n') ? -dy : 0,
    };
  }


  private begin(event: PointerEvent, handle: WarResizableBoxHandle): void {
    const host = getResizableBoxHost(this);
    if (host.disabled || event.button > 0) return;
    if (!this.send('resize-start', { handle, ...this.getSize() }, true)) return;
    const target = event.currentTarget as HTMLElement;
    try {
      target.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic pointers cannot be captured.
    }
    host.drag = {
      handle,
      startX: event.clientX,
      startY: event.clientY,
      from: this.getSize(),
      shift: { ...host.shift },
      pointerId: event.pointerId,
      source: event.pointerType === 'touch' ? 'touch' : 'pointer',
    };
    host.resizing = true;
    this.ownerDocument.addEventListener('selectstart', this.noSelect);
    this.ownerDocument.addEventListener('keydown', this.onEscape, true);
    host.requestUpdate();
    event.preventDefault();
  }


  private readonly noSelect = (event: Event): void => event.preventDefault();


  private pendingMove: PointerEvent | undefined;

  private moveFrame = 0;


  /** Pointer moves are applied at most once per frame; the latest position wins. */
  private move(event: PointerEvent): void {
    const host = getResizableBoxHost(this);
    if (!host.drag || event.pointerId !== host.drag.pointerId) return;
    this.pendingMove = event;
    const view = this.ownerDocument.defaultView;
    if (!view?.requestAnimationFrame) {
      this.flushMove();
      return;
    }
    this.moveFrame ||= view.requestAnimationFrame(() => {
      this.moveFrame = 0;
      this.flushMove();
    });
  }


  private flushMove(): void {
    const event = this.pendingMove;
    this.pendingMove = undefined;
    if (this.moveFrame) {
      this.ownerDocument.defaultView?.cancelAnimationFrame(this.moveFrame);
      this.moveFrame = 0;
    }
    if (event) this.applyMove(event);
  }


  private applyMove(event: PointerEvent): void {
    const host = getResizableBoxHost(this);
    const drag = host.drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const rtl = this.direction === 'rtl';
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    const { dw, dh } = this.direct(drag.handle, dx, dy);
    const lead =
      dw && !dh
        ? 'width'
        : dh && !dw
          ? 'height'
          : Math.abs(dw) >= Math.abs(dh)
            ? 'width'
            : 'height';
    const options = {
      ...host.bounds(),
      stepSize: host.step > 1 ? host.step : 0,
    };
    const next = boxConstrain(
      drag.from.width + dw,
      drag.from.height + dh,
      options,
      lead,
    );
    // The edge that does not match the flow anchor has to move the box.
    const moveX = drag.handle.includes(rtl ? 'e' : 'w')
      ? drag.from.width - next.width
      : 0;
    const moveY = drag.handle.includes('n')
      ? drag.from.height - next.height
      : 0;
    host.shift = {
      x: drag.shift.x + moveX * (rtl ? -1 : 1),
      y: drag.shift.y + moveY,
    };
    host.commit(next, drag.source, { x: dx, y: dy }, false, drag.handle);
  }


  private finish(event: PointerEvent): void {
    const host = getResizableBoxHost(this);
    if (!host.drag || event.pointerId !== host.drag.pointerId) return;
    this.flushMove();
    this.endDrag(true);
  }


  /** Ends the current drag, removes its listeners and emits resize-end when asked. @exception default-path */
  private endDrag(emit: boolean): void {
    const host = getResizableBoxHost(this);
    this.pendingMove = undefined;
    const drag = host.drag;
    host.drag = null;
    this.ownerDocument.removeEventListener('selectstart', this.noSelect);
    this.ownerDocument.removeEventListener('keydown', this.onEscape, true);
    if (!drag) return;
    host.resizing = false;
    if (emit) {
      host.persist();
      this.send('resize-end', {
        ...this.getSize(),
        source: drag.source,
        handle: drag.handle,
      });
    }
    host.requestUpdate();
  }


  private readonly onEscape = (event: KeyboardEvent): void => {
    const host = getResizableBoxHost(this);
    if (event.key !== 'Escape' || !host.drag) return;
    const drag = host.drag;
    host.chosen = { ...drag.from };
    host.shift = { ...drag.shift };
    host.sync();
    this.send('resize-cancel', { ...drag.from, handle: drag.handle });
    this.endDrag(false);
    this.send('resize-end', {
      ...drag.from,
      source: drag.source,
      handle: drag.handle,
      cancelled: true,
    });
  };
}
