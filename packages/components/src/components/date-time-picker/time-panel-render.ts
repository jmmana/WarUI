import { type TemplateResult, html } from 'lit';
import { type ClockContext, renderClock, type StepperContext, renderStepper } from './time-panel-ui.js';
import { type TimeParts, type ClockUnit, stepTime } from './time-panel.js';
import { TimePanelDial } from './time-panel-dial.js';


/** Keyboard navigation, the analog clock and the stepper of the time panel. */
export class TimePanelController extends TimePanelDial {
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
      split: this.splitHours(),
      ringsSwapped: o.innerRingPosition === 'outer',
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
      onPointerLeave: this.leave,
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

  protected stepOptions() {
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


  protected current(): TimeParts {
    return this.host.parts() ?? { hour: 0, minute: 0, second: 0 };
  }


  protected canStep(unit: ClockUnit, dir: 1 | -1): boolean {
    return (
      stepTime(this.current(), unit, dir, this.stepOptions()) !== undefined
    );
  }


  protected step(unit: ClockUnit, dir: 1 | -1): boolean {
    const options = this.stepOptions();
    let next = stepTime(this.current(), unit, dir, options);
    // A blocked value between here and the next free one is passed over.
    for (let tries = 0; next && this.host.blocked(unit, next[unit]) && tries < 60; tries++)
      next = stepTime(next, unit, dir, options);
    if (!next || this.host.blocked(unit, next[unit])) return false;
    this.host.pickParts(next);
    return true;
  }


  protected held = false;


  protected readonly stop = (): void => {
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
  };


  protected hold(unit: ClockUnit, dir: 1 | -1): void {
    this.stop();
    this.held = false;
    const o = this.host.options();
    let rate = Math.max(20, o.stepperRepeatRate);
    const tick = (): void => {
      this.held = true;
      if (!this.step(unit, dir)) return this.stop();
      if (o.spinAcceleration) rate = Math.max(40, Math.round(rate * 0.9));
      this.timer = setTimeout(tick, rate);
    };
    this.timer = setTimeout(tick, o.stepperRepeatDelay);
  }


  stepper(): TemplateResult {
    const h = this.host;
    const ctx: StepperContext = {
      columnHeader: (unit) => this.columnHeader(unit),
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
      key: (unit, dir) => {
        this.step(unit, dir);
      },
      type: (unit, text) => this.typeStepValue(unit, text),
      setPeriod: (pm) => {
        const hour = (h.parts()?.hour ?? 0) % 12;
        h.pick('hour', hour + (pm ? 12 : 0));
      },
      label: (text) => h.digits(text),
      t: (key, fallback, values) => h.t(key, fallback, values),
    };
    return renderStepper(ctx);
  }


  /** Gives the header text of a stepper column, or nothing when hidden. */
  protected columnHeader(unit: ClockUnit): string | undefined {
    const h = this.host;
    const o = h.options();
    if (!o.showColumnHeaders) return undefined;
    return (
      o.columnLabels?.[unit] ??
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
      )
    );
  }


  /** Applies a typed stepper value when it is a valid, allowed number. */
  protected typeStepValue(unit: ClockUnit, text: string): void {
    const h = this.host;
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

  }


  dispose(): void {
    this.stop();
  }
}
