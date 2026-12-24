/** What the pointer asks of a wheel. */
interface WheelActions {
  step(column: HTMLElement, by: 1 | -1): void;
  release(column: HTMLElement): void;
  /** True when letting go is the commit, so that a flick does not go on. */
  isReleaseCommit(): boolean;
}

/** Scroll distance that counts as one notch of a mouse wheel or trackpad. */
const NOTCH = 40;
/** Share of the speed a flicked wheel keeps each frame. */
const FRICTION = 0.92;

/**
 * What native scrolling does not give a wheel: one entry for each notch, and
 * dragging with the mouse, with momentum unless less motion is asked for.
 */
export class TimeWheelPointer {
  private readonly held = new WeakSet<HTMLElement>();
  private readonly moved = new WeakSet<HTMLElement>();
  private carried = 0;

  constructor(private readonly actions: WheelActions) {}

  isHeld(column: HTMLElement): boolean {
    return this.held.has(column);
  }

  /** True from the moment a finger or a drag moves a wheel until it is settled. */
  isMoving(column: HTMLElement): boolean {
    return this.moved.has(column);
  }

  handleSettled(column: HTMLElement): void {
    this.moved.delete(column);
    column.removeAttribute('data-dragged');
  }

  handleAdd(column: HTMLElement): void {
    column.addEventListener(
      'wheel',
      (event) => this.handleNotch(column, event),
      { passive: false },
    );
    column.addEventListener('pointerdown', (event) =>
      this.handleDown(column, event),
    );
    column.addEventListener(
      'touchstart',
      () => {
        this.held.add(column);
        this.moved.add(column);
      },
      { passive: true },
    );
    for (const type of ['touchend', 'touchcancel'])
      column.addEventListener(type, () => this.handleUp(column), {
        passive: true,
      });
  }

  private handleNotch(column: HTMLElement, event: WheelEvent): void {
    if (!event.deltaY || event.ctrlKey) return;
    event.preventDefault();
    // Lines and pages arrive whole; pixels add up to a notch.
    this.carried += event.deltaMode
      ? Math.sign(event.deltaY) * NOTCH
      : event.deltaY;
    if (Math.abs(this.carried) < NOTCH) return;
    const by = this.carried > 0 ? 1 : -1;
    this.carried = 0;
    this.actions.step(column, by);
  }

  private handleUp(column: HTMLElement): void {
    this.held.delete(column);
    this.actions.release(column);
  }

  private handleDown(column: HTMLElement, down: PointerEvent): void {
    if (down.pointerType !== 'mouse' || down.button !== 0) return;
    const view = column.ownerDocument.defaultView!;
    const from = column.scrollTop;
    let last = { y: down.clientY, at: down.timeStamp, speed: 0 };
    let isDragged = false;
    const move = (event: PointerEvent): void => {
      if (!isDragged && Math.abs(event.clientY - down.clientY) < 4) return;
      isDragged = true;
      this.held.add(column);
      this.moved.add(column);
      column.toggleAttribute('data-dragged', true);
      column.scrollTop = from + down.clientY - event.clientY;
      const time = event.timeStamp - last.at || 16;
      last = {
        y: event.clientY,
        at: event.timeStamp,
        speed: ((last.y - event.clientY) / time) * 16,
      };
    };
    const up = (event: PointerEvent): void => {
      view.removeEventListener('pointermove', move);
      view.removeEventListener('pointerup', up);
      if (!isDragged) return;
      // The click that ends a drag must not choose the entry under the pointer.
      const swallow = (click: Event) => click.stopPropagation();
      column.addEventListener('click', swallow, true);
      setTimeout(() => column.removeEventListener('click', swallow, true));
      const isStill =
        this.actions.isReleaseCommit() || event.timeStamp - last.at > 80;
      this.held.delete(column);
      if (this.actions.isReleaseCommit()) this.actions.release(column);
      else this.handleGlide(column, isStill ? 0 : last.speed);
    };
    view.addEventListener('pointermove', move);
    view.addEventListener('pointerup', up);
  }

  /** Goes on at the speed of the flick, then lets the column snap again. */
  private handleGlide(column: HTMLElement, speed: number): void {
    const view = column.ownerDocument.defaultView!;
    const isCalm = view.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (isCalm || Math.abs(speed) < 1 || !column.isConnected) {
      // At rest: the wheel hears it as a scroll that stopped.
      column.removeAttribute('data-dragged');
      column.dispatchEvent(new Event('scroll'));
      return;
    }
    column.scrollTop += speed;
    view.requestAnimationFrame(() =>
      this.handleGlide(column, speed * FRICTION),
    );
  }
}
