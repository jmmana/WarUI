import {
  pointAngle,
  angleHour,
  angleMinute,
  getSplitHour,
  type ClockUnit,
} from './time-panel.js';
import { TimePanelColumnKeys } from './time-panel-column-keys.js';

/** Pointer and keyboard handling of the clock dial. */
export class TimePanelDial extends TimePanelColumnKeys {
  protected fromPointer(event: PointerEvent): number | undefined {
    const svg = event.currentTarget as SVGElement;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0) return undefined;
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    // At the centre there is no direction to read.
    if (Math.hypot(dx, dy) < rect.width * 0.05) return undefined;
    const angle = pointAngle(dx, dy);
    const o = this.host.options();
    if (this.unit === 'hour') {
      const dist = Math.hypot(dx, dy) / (rect.width / 2);
      const isNear = dist < 0.62;
      const inner =
        this.host.hourCycle() === 'h23' && o.clockInnerRing && isNear !== (o.innerRingPosition === 'outer');
      const pm = (this.host.parts()?.hour ?? 0) >= 12;
      return this.splitHours()
        ? getSplitHour(angle, inner)
        : angleHour(angle, inner, pm);
    }
    const steps = this.host.steps();
    const step =
      o.dragSnap === 'label'
        ? 5
        : this.unit === 'minute'
          ? steps.minute
          : steps.second;
    return angleMinute(angle, step);
  }

  private dropClick: (() => void) | undefined;

  protected readonly down = (): void => {
    this.dropClick?.();
    const o = this.host.options();
    if (!o.clockDrag || this.host.locked()) return;
    this.dragging = true;
    this.moved = false;
    this.host.emit('drag-start', { unit: this.unit });
  };

  protected readonly move = (event: PointerEvent): void => {
    if (!this.dragging) return;
    const value = this.fromPointer(event);
    if (value === undefined) return;
    // Captured only once it moves: a captured tap would send its click to the dial, not to the mark.
    if (!this.moved)
      (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    this.moved = true;
    if (this.host.blocked(this.unit, value)) return;
    this.preview = value;
    this.host.update();
  };

  /** A press that leaves the dial before moving on it is still this drag: keep hearing it. */
  protected readonly leave = (event: PointerEvent): void => {
    if (this.dragging && !this.moved)
      (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
  };

  /** True when a pointer event ended outside the dial or was cancelled by the system. */
  protected outside(event: PointerEvent): boolean {
    if (event.type === 'pointercancel') return true;
    const rect = (event.currentTarget as Element).getBoundingClientRect();
    if (rect.width === 0) return false;
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  }

  protected readonly up = (event: PointerEvent): void => {
    if (!this.dragging) return;
    this.dragging = false;
    const value = this.preview;
    this.preview = undefined;
    (event.currentTarget as Element).releasePointerCapture?.(event.pointerId);
    const o0 = this.host.options();
    if (o0.pointerCancel && this.outside(event)) {
      // Released away from the dial: nothing is committed.
      this.host.emit('drag-cancel', { unit: this.unit });
      this.host.update();
      return;
    }
    this.host.emit('drag-end', { unit: this.unit, value: value ?? null });
    if (this.moved && value !== undefined) {
      if (o0.commitOn === 'click')
        this.handleClickPick(event.currentTarget!, value);
      else this.handleDraggedPick(value);
    }
    this.host.update();
  };

  /** With `pointerCommit="click"` the dragged value waits for the click that follows the release. */
  private handleClickPick(dial: EventTarget, value: number): void {
    const take = (): void => {
      this.dropClick?.();
      this.handleDraggedPick(value);
      this.host.update();
    };
    this.dropClick = (): void => {
      dial.removeEventListener('click', take);
      this.dropClick = undefined;
    };
    dial.addEventListener('click', take);
  }

  private handleDraggedPick(value: number): void {
    const unit = this.unit;
    const hour = unit === 'hour';
    this.host.pick(unit, hour ? value : this.clockValue(unit, value));
    if (!this.host.options().clockAutoAdvance) return;
    if (unit === 'hour') this.setUnit('minute');
    else if (unit === 'minute' && this.host.withSeconds())
      this.setUnit('second');
  }

  // ---- keyboard on the dial -------------------------------------------------------

  protected dialStep(unit: ClockUnit): number {
    const o = this.host.options();
    if (unit === 'hour') return 1;
    const steps = this.host.steps();
    return Math.max(
      1,
      o.clockStep ?? (unit === 'minute' ? steps.minute : steps.second),
    );
  }

  readonly onDialKey = (event: KeyboardEvent): void => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const h = this.host;
    const unit =
      this.unit === 'second' && !h.withSeconds() ? 'minute' : this.unit;
    const key = event.key;
    if (this.switchDialView(event)) return;
    if (h.locked()) return;
    const hour = unit === 'hour';
    const cur = h.parts()?.[unit];
    const step = this.dialStep(unit);
    const big = hour ? 6 : 15;
    const min = 0;
    const max = hour ? 23 : 59;
    const delta: Record<string, number> = {
      ArrowUp: step,
      ArrowRight: step,
      ArrowDown: -step,
      ArrowLeft: -step,
      PageUp: big,
      PageDown: -big,
    };
    let want: number | undefined;
    let dir: 1 | -1 = 1;
    if (key in delta) {
      dir = delta[key]! > 0 ? 1 : -1;
      want = (cur ?? (dir > 0 ? -step : max + 1)) + delta[key]!;
    } else if (key === 'Home') want = min;
    else if (key === 'End') want = max;
    else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (cur === undefined) return;
      this.commit(unit, cur);
      // Enter goes on to the minutes even without auto-advance.
      if (unit === 'hour') this.setUnit('minute');
      return;
    } else return;
    event.preventDefault();
    const next = this.getReachableValue(unit, want, dir * step);
    if (next === undefined || next === cur) return;
    h.pick(unit, next);
    h.emit('active-change', { unit, value: next });
  };

  /** The wanted value kept on the dial and moved past blocked ones; undefined when none is free. */
  private getReachableValue(
    unit: ClockUnit,
    want: number,
    by: number,
  ): number | undefined {
    const h = this.host;
    const max = unit === 'hour' ? 23 : 59;
    const h12 = unit === 'hour' && h.hourCycle() === 'h12';
    const pm = (h.parts()?.hour ?? 0) >= 12;
    const wrap = (v: number): number => {
      if (h12) return (((v % 12) + 12) % 12) + (pm ? 12 : 0);
      if (h.options().wrapNavigation) return (v + max + 1) % (max + 1);
      return Math.min(max, Math.max(0, v));
    };
    let next = wrap(want);
    for (let n = 0; h.blocked(unit, next) && n < 60; n++)
      next = wrap(next + by);
    return h.blocked(unit, next) ? undefined : next;
  }

  /** Switches the dial between hours, minutes and seconds on h, m or s. */
  protected switchDialView(event: KeyboardEvent): boolean {
    const h = this.host;
    const key = event.key;
    const views: Record<string, ClockUnit> = {
      h: 'hour',
      m: 'minute',
      s: 'second',
    };
    const view = views[key.toLowerCase()];
    if (view && !(view === 'second' && !h.withSeconds())) {
      event.preventDefault();
      this.setUnit(view);
      return true;
    }
    return false;
  }

  protected proxy(unit: ClockUnit): {
    role: 'slider' | 'spinbutton';
    label: string;
    min: number;
    max: number;
    now: number | undefined;
    text: string;
    onKey: (event: KeyboardEvent) => void;
  } {
    const h = this.host;
    const o = h.options();
    const parts = h.parts();
    const value = parts?.[unit];
    const h12 = unit === 'hour' && h.hourCycle() === 'h12';
    const shown =
      value === undefined ? undefined : h12 ? value % 12 || 12 : value;
    const name =
      unit === 'hour'
        ? h.t('hours', 'Hours')
        : unit === 'minute'
          ? h.t('minutes', 'Minutes')
          : h.t('seconds', 'Seconds');
    const clockText = unit === 'hour' && o.clockAccessibleMode === 'slider';
    const text =
      shown === undefined
        ? h.t('emptySegment', 'Empty')
        : clockText
          ? h.t('clockHourValue', `${shown} o'clock`, { hour: String(shown) }) +
            (h12
              ? ` ${(parts?.hour ?? 0) >= 12 ? h.periods().pm : h.periods().am}`
              : '')
          : h12
            ? `${shown} ${(parts?.hour ?? 0) >= 12 ? h.periods().pm : h.periods().am}`
            : `${shown} ${name.toLowerCase()}`;
    return {
      role: o.clockAccessibleMode,
      label: o.clockAriaLabel ? `${o.clockAriaLabel}: ${name}` : name,
      min: h12 ? 1 : 0,
      max: h12 ? 12 : unit === 'hour' ? 23 : 59,
      now: shown,
      text,
      onKey: this.onDialKey,
    };
  }
}
