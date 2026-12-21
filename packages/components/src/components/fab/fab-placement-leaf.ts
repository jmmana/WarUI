import type { PropertyValues, ReactiveController } from 'lit';
import { computeSnapPoint, FAB_SNAPS } from './fab-placement.js';
import { DRAG_START_PX, MOVE_KEYS, KEY_STEP_LARGE, KEY_STEP } from './fab-placement-base-state.js';
import { FabPlacementStackingBase } from './fab-placement-base-stacking.js';


/**
 * Placement behaviour of a `war-fab`: position, scroll reactions, obstacle avoidance,
 * stacking, route rules, responsive rules, dragging, safe areas and print rules.
 * Results are written to the host as `data-*` attributes and `--war-fab-*` custom properties.
 */
export class FabPlacement extends FabPlacementStackingBase implements ReactiveController {
  hostConnected(): void {
    this.connected = true;
    this.restart();
  }


  hostDisconnected(): void {
    this.connected = false;
    this.stop();
    this.leaveGroup();
  }


  /** Called from `willUpdate` with the changed properties. */
  update(changed: PropertyValues): void {
    const watched = [
      'position',
      'mode',
      'hideOnScroll',
      'collapseOnScroll',
      'scrollTarget',
      'avoid',
      'showIn',
      'route',
      'responsive',
      'movable',
      'safeArea',
      'printHidden',
    ];
    const first = !this.ready;
    if (watched.some((key) => changed.has(key as never)) && this.connected)
      this.restart();
    else this.evaluate();
    if (first) this.ready = true;
  }


  /** Called after each render, once sizes are known. */
  afterRender(): void {
    this.restore();
    this.restack();
  }


  /** Recomputes everything that depends on the page (obstacles, sections, routes, viewport). */
  refresh(): void {
    this.evaluate();
  }


  /** Forgets the dragged position (and the stored one) and returns to `position`. */
  reset(): void {
    this.drag = undefined;
    const key = this.storageKey();
    try {
      if (key) this.view?.localStorage.removeItem(key);
    } catch {
      // Ignored: nothing was stored.
    }
    this.apply();
  }


  protected get canMove(): boolean {
    return (
      this.host.movable &&
      !this.host.disabled &&
      this.effective.position !== undefined &&
      this.view !== null
    );
  }


  protected currentPoint(): { x: number; y: number } {
    if (this.drag) return this.drag;
    const { own, area } = this.bounds();
    return { x: own.left - area.left, y: own.top - area.top };
  }


  protected override readonly onPointerDown = (event: PointerEvent): void => {
    if (!this.canMove || (event.button !== undefined && event.button !== 0))
      return;
    const view = this.view as Window;
    const point = this.currentPoint();
    this.start = {
      id: event.pointerId,
      px: event.clientX,
      py: event.clientY,
      x: point.x,
      y: point.y,
      moved: false,
    };
    const move = (e: Event) => this.onPointerMove(e as PointerEvent);
    const end = (e: Event) => {
      view.removeEventListener('pointermove', move);
      view.removeEventListener('pointerup', end);
      view.removeEventListener('pointercancel', end);
      this.onPointerEnd(e as PointerEvent);
    };
    view.addEventListener('pointermove', move);
    view.addEventListener('pointerup', end);
    view.addEventListener('pointercancel', end);
  };


  protected onPointerMove(event: PointerEvent): void {
    const start = this.start;
    if (!start || event.pointerId !== start.id) return;
    const dx = event.clientX - start.px;
    const dy = event.clientY - start.py;
    if (!start.moved && Math.hypot(dx, dy) < DRAG_START_PX) return;
    start.moved = true;
    const { free } = this.bounds();
    this.drag = computeSnapPoint({ x: start.x + dx, y: start.y + dy }, free, 'none');
    this.apply();
  }


  protected onPointerEnd(event: PointerEvent): void {
    const start = this.start;
    this.start = undefined;
    if (!start || !start.moved || event.type === 'pointercancel') return;
    this.justDragged = true;
    setTimeout(() => (this.justDragged = false), 0);
    this.settle('drag');
  }


  protected settle(reason: 'drag' | 'keyboard'): void {
    if (!this.drag) return;
    const snap = FAB_SNAPS.includes(this.host.snap) ? this.host.snap : 'edge';
    this.drag = computeSnapPoint(this.drag, this.bounds().free, snap);
    this.apply();
    this.persist();
    this.host.emitPlacement('move', { x: this.drag.x, y: this.drag.y, reason });
  }


  protected override readonly onClick = (event: Event): void => {
    if (!this.justDragged) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };


  protected override readonly onKeydown = (event: KeyboardEvent): void => {
    if (!this.canMove || !event.altKey || event.ctrlKey || event.metaKey)
      return;
    if (!MOVE_KEYS.includes(event.key)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
    const point = this.currentPoint();
    const dx =
      event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0;
    const dy =
      event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0;
    this.drag = computeSnapPoint(
      { x: point.x + dx, y: point.y + dy },
      this.bounds().free,
      'none',
    );
    this.apply();
    this.persist();
    this.host.emitPlacement('move', {
      x: this.drag.x,
      y: this.drag.y,
      reason: 'keyboard',
    });
    this.host.announceMoved();
  };
}


