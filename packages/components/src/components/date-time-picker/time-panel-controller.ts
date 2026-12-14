import { html, type TemplateResult } from 'lit';
import {
  angleHour,
  angleMinute,
  edgeActive,
  moveActive,
  pointAngle,
  stepTime,
  TypeaheadBuffer,
  typeaheadMatch,
  type ClockUnit,
  type TimeParts,
} from './time-panel.js';
import {
  renderClock,
  renderStepper,
  type ClockContext,
  type StepperContext,
} from './time-panel-ui.js';

/** What the time panel reads from and writes to the picker. */
export interface TimePanelHost {
  readonly root: ShadowRoot | null;
  readonly hostElement: HTMLElement;
  parts(): TimeParts | undefined;
  hourCycle(): 'h12' | 'h23';
  withSeconds(): boolean;
  steps(): { hour: number; minute: number; second: number };
  locked(): boolean;
  periods(): { am: string; pm: string };
  blocked(unit: ClockUnit, value: number): boolean;
  pick(part: ClockUnit, value: number): void;
  pickParts(parts: TimeParts): void;
  digits(text: string): string;
  t(key: string, fallback: string, values?: Record<string, string>): string;
  emit(name: string, detail: unknown): void;
  update(): void;
  options(): {
    typeaheadTimeout: number;
    pageSize: number;
    wrapNavigation: boolean;
    clockAutoAdvance: boolean;
    clockStep: number | undefined;
    clockAccessibleMode: 'slider' | 'spinbutton';
    commitOn: 'pointerup' | 'click';
    pointerCancel: boolean;
    dialHitRadius: number;
    showSteppers: boolean;
    showColumnHeaders: boolean;
    columnLabels:
      Partial<Record<'hour' | 'minute' | 'second', string>> | undefined;
    showInputModeToggle: boolean;
    inputMode: 'clock' | 'text';
    clockAriaLabel: string | undefined;
    clockInnerRing: boolean;
    clockDrag: boolean;
    dragSnap: 'step' | 'label';
    stepperRepeatDelay: number;
    stepperRepeatRate: number;
    stepperWrap: boolean;
    stepperCarry: boolean;
  };
}

/** Keyboard navigation, the analog clock and the stepper of the time panel. */
export class TimePanelController {
  unit: ClockUnit = 'hour';
  preview: number | undefined;
  private dragging = false;
  private moved = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private readonly typed = new TypeaheadBuffer(
    () => this.host.options().typeaheadTimeout,
  );

  constructor(private readonly host: TimePanelHost) {}

  // ---- keyboard in the columns -------------------------------------------------

  readonly onColumnKey = (event: KeyboardEvent): void => {
    const target = event.composedPath()[0] as HTMLElement | undefined;
    const column = target?.closest<HTMLElement>('[role=listbox].column');
    if (!target || !column) return;
    const options = [
      ...column.querySelectorAll<HTMLButtonElement>('[role=option]'),
    ];
    const from = options.indexOf(target as HTMLButtonElement);
    if (from < 0) return;
    const enabled = options.map((o) => !o.disabled);
    const o = this.host.options();
    const key = event.key;
    let to: number | undefined;
    if (key === 'ArrowDown')
      to = moveActive(enabled, from, 1, o.wrapNavigation);
    else if (key === 'ArrowUp')
      to = moveActive(enabled, from, -1, o.wrapNavigation);
    else if (key === 'PageDown')
      to = moveActive(enabled, from, o.pageSize, false);
    else if (key === 'PageUp')
      to = moveActive(enabled, from, -o.pageSize, false);
    else if (key === 'Home') to = edgeActive(enabled, false);
    else if (key === 'End') to = edgeActive(enabled, true);
    else if (key === 'ArrowLeft' || key === 'ArrowRight') {
      event.preventDefault();
      const host = this.host.hostElement;
      const rtl =
        host.closest('[dir]')?.getAttribute('dir') === 'rtl' ||
        getComputedStyle(host).direction === 'rtl';
      const dir = (key === 'ArrowRight') !== rtl ? 1 : -1;
      const columns = [
        ...(column.parentElement?.querySelectorAll<HTMLElement>(
          '[role=listbox].column',
        ) ?? []),
      ];
      const next = columns[columns.indexOf(column) + dir];
      const pick =
        next?.querySelector<HTMLElement>('[aria-selected=true]') ??
        next?.querySelector<HTMLElement>('[role=option]:not([disabled])');
      pick?.focus();
      return;
    } else if (/^\d$/.test(key) && !event.ctrlKey && !event.metaKey) {
      const text = this.typed.push(key, event.timeStamp || Date.now());
      to = typeaheadMatch(
        text,
        options.map((b) => b.textContent.trim()),
        enabled,
      );
      event.preventDefault();
      if (to === undefined) return;
    } else return;
    event.preventDefault();
    if (to === undefined || to === from) return;
    const next = options[to];
    next?.focus();
    this.host.emit('active-change', {
      column: column.getAttribute('aria-label'),
      label: next?.textContent.trim(),
      index: to,
    });
  };

  // ---- clock ----------------------------------------------------------------------

  setUnit(unit: ClockUnit): void {
    if (unit === this.unit) return;
    const previous = this.unit;
    this.unit = unit;
    this.host.emit('clock-view-change', { view: unit, previousView: previous });
    this.host.update();
  }

  private clockValue(unit: ClockUnit, value: number): number {
    const steps = this.host.steps();
    if (unit === 'hour') {
      if (value === 0 || value > 12) return value;
      const pm = (this.host.parts()?.hour ?? 0) >= 12;
      return (value % 12) + (pm ? 12 : 0);
    }
    const step = unit === 'minute' ? steps.minute : steps.second;
    return (Math.round(value / step) * step) % 60;
  }

  private commit(unit: ClockUnit, value: number): void {
    this.host.pick(unit, this.clockValue(unit, value));
    const o = this.host.options();
    if (o.clockAutoAdvance) {
      const next: ClockUnit | undefined =
        unit === 'hour'
          ? 'minute'
          : unit === 'minute' && this.host.withSeconds()
            ? 'second'
            : undefined;
      if (next) this.setUnit(next);
    }
  }

  private fromPointer(event: PointerEvent): number | undefined {
    const svg = event.currentTarget as SVGElement;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0) return undefined;
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const angle = pointAngle(dx, dy);
    const o = this.host.options();
    if (this.unit === 'hour') {
      const dist = Math.hypot(dx, dy) / (rect.width / 2);
      const inner =
        this.host.hourCycle() === 'h23' && o.clockInnerRing && dist < 0.62;
      const pm = (this.host.parts()?.hour ?? 0) >= 12;
      return angleHour(angle, inner, pm);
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

  private readonly down = (event: PointerEvent): void => {
    const o = this.host.options();
    if (!o.clockDrag || this.host.locked()) return;
    this.dragging = true;
    this.moved = false;
    (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
    this.host.emit('drag-start', { unit: this.unit });
  };

  private readonly move = (event: PointerEvent): void => {
    if (!this.dragging) return;
    const value = this.fromPointer(event);
    if (value === undefined) return;
    this.moved = true;
    if (this.host.blocked(this.unit, value)) return;
    this.preview = value;
    this.host.update();
  };

  /** True when a pointer event ended outside the dial or was cancelled by the system. */
  private outside(event: PointerEvent): boolean {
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

  private readonly up = (event: PointerEvent): void => {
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
      const hour = this.unit === 'hour';
      this.host.pick(
        this.unit,
        hour ? value : this.clockValue(this.unit, value),
      );
      const unit = this.unit;
      const o = this.host.options();
      if (o.clockAutoAdvance) {
        if (unit === 'hour') this.setUnit('minute');
        else if (unit === 'minute' && this.host.withSeconds())
          this.setUnit('second');
      }
    }
    this.host.update();
  };

  // ---- keyboard on the dial -------------------------------------------------------

  private dialStep(unit: ClockUnit): number {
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
    const views: Record<string, ClockUnit> = {
      h: 'hour',
      m: 'minute',
      s: 'second',
    };
    const view = views[key.toLowerCase()];
    if (view && !(view === 'second' && !h.withSeconds())) {
      event.preventDefault();
      this.setUnit(view);
      return;
    }
    if (h.locked()) return;
    const hour = unit === 'hour';
    const h12 = hour && h.hourCycle() === 'h12';
    const pm = (h.parts()?.hour ?? 0) >= 12;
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
      if (cur !== undefined) this.commit(unit, cur);
      return;
    } else return;
    event.preventDefault();
    const wrap = (v: number): number => {
      if (h12) return (((v % 12) + 12) % 12) + (pm ? 12 : 0);
      if (this.host.options().wrapNavigation) return (v + max + 1) % (max + 1);
      return Math.min(max, Math.max(min, v));
    };
    let next = wrap(want);
    for (let n = 0; h.blocked(unit, next) && n < 60; n++)
      next = wrap(next + dir * step);
    if (h.blocked(unit, next) || next === cur) return;
    h.pick(unit, next);
    h.emit('active-change', { unit, value: next });
  };

  private proxy(unit: ClockUnit): {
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
    const text =
      shown === undefined
        ? h.t('emptySegment', 'Empty')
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

  toggleMode = (): void => {
    const next = this.host.options().inputMode === 'text' ? 'clock' : 'text';
    this.host.emit('input-mode-change', { inputMode: next });
    this.host.update();
    queueMicrotask(() => {
      const root = this.host.root;
      root
        ?.querySelector<HTMLElement>(
          next === 'text' ? '[part=stepper-input]' : '[part=dial-proxy]',
        )
        ?.focus();
    });
  };

  clock(): TemplateResult {
    const h = this.host;
    const o = h.options();
    const parts = h.parts();
    const ctx: ClockContext = {
      unit: this.unit === 'second' && !h.withSeconds() ? 'minute' : this.unit,
      parts,
      preview: this.preview,
      h12: h.hourCycle() === 'h12',
      inner: o.clockInnerRing,
      pm: (parts?.hour ?? 0) >= 12,
      withSeconds: h.withSeconds(),
      locked: h.locked(),
      periods: h.periods(),
      blocked: (unit, value) => h.blocked(unit, this.clockValue(unit, value)),
      choose: (unit, value) => {
        this.commit(unit, value);
      },
      setUnit: (unit) => {
        this.setUnit(unit);
      },
      setPeriod: (pm) => {
        const hour = (parts?.hour ?? 0) % 12;
        h.pick('hour', hour + (pm ? 12 : 0));
      },
      onPointerDown: this.down,
      onPointerMove: this.move,
      onPointerUp: this.up,
      label: (text) => h.digits(text),
      t: (key, fallback, values) => h.t(key, fallback, values),
      proxy: this.proxy(
        this.unit === 'second' && !h.withSeconds() ? 'minute' : this.unit,
      ),
      hitRadius: o.dialHitRadius,
      showToggle: o.showInputModeToggle,
      textMode: o.inputMode === 'text',
      toggle: this.toggleMode,
      steppers: o.showSteppers ? this.stepper() : undefined,
    };
    if (o.inputMode === 'text')
      return html`${renderClock({ ...ctx, steppers: this.stepper() }, true)}`;
    return renderClock(ctx);
  }

  // ---- stepper ----------------------------------------------------------------------

  private stepOptions() {
    const o = this.host.options();
    const s = this.host.steps();
    return {
      hourStep: s.hour,
      minuteStep: s.minute,
      secondStep: s.second,
      wrap: o.stepperWrap,
      carry: o.stepperCarry,
    };
  }

  private current(): TimeParts {
    return this.host.parts() ?? { hour: 0, minute: 0, second: 0 };
  }

  private canStep(unit: ClockUnit, dir: 1 | -1): boolean {
    return (
      stepTime(this.current(), unit, dir, this.stepOptions()) !== undefined
    );
  }

  private step(unit: ClockUnit, dir: 1 | -1): boolean {
    const next = stepTime(this.current(), unit, dir, this.stepOptions());
    if (!next) return false;
    this.host.pickParts(next);
    return true;
  }

  private held = false;

  private readonly stop = (): void => {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  };

  private hold(unit: ClockUnit, dir: 1 | -1): void {
    this.stop();
    this.held = false;
    const o = this.host.options();
    let rate = Math.max(20, o.stepperRepeatRate);
    const tick = (): void => {
      this.held = true;
      if (!this.step(unit, dir)) return this.stop();
      rate = Math.max(40, Math.round(rate * 0.9));
      this.timer = setTimeout(tick, rate);
    };
    this.timer = setTimeout(tick, o.stepperRepeatDelay);
  }

  stepper(): TemplateResult {
    const h = this.host;
    const o = h.options();
    const ctx: StepperContext = {
      columnHeader: (unit) =>
        o.showColumnHeaders
          ? (o.columnLabels?.[unit] ??
            h.t(
              unit === 'hour'
                ? 'hours'
                : unit === 'minute'
                  ? 'minutes'
                  : 'seconds',
              unit === 'hour'
                ? 'Hours'
                : unit === 'minute'
                  ? 'Minutes'
                  : 'Seconds',
            ))
          : undefined,
      parts: h.parts(),
      h12: h.hourCycle() === 'h12',
      withSeconds: h.withSeconds(),
      locked: h.locked(),
      periods: h.periods(),
      canStep: (unit, dir) => this.canStep(unit, dir),
      step: (unit, dir) => {
        // A click that ends a press which already repeated adds nothing.
        if (this.held) {
          this.held = false;
          return;
        }
        this.step(unit, dir);
      },
      hold: (unit, dir) => {
        this.hold(unit, dir);
      },
      release: this.stop,
      type: (unit, text) => {
        const n = Number(text.replace(/\D/g, ''));
        if (!Number.isFinite(n) || text.trim() === '') return h.update();
        const pm = (h.parts()?.hour ?? 0) >= 12;
        const value =
          unit === 'hour' && h.hourCycle() === 'h12'
            ? (n % 12) + (pm ? 12 : 0)
            : n;
        const max = unit === 'hour' ? 23 : 59;
        if (value > max || h.blocked(unit, value)) return h.update();
        h.pick(unit, value);
      },
      setPeriod: (pm) => {
        const hour = (h.parts()?.hour ?? 0) % 12;
        h.pick('hour', hour + (pm ? 12 : 0));
      },
      label: (text) => h.digits(text),
      t: (key, fallback, values) => h.t(key, fallback, values),
    };
    return renderStepper(ctx);
  }

  dispose(): void {
    this.stop();
  }
}
