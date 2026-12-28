import { type TimeParts, type ClockUnit, TypeaheadBuffer } from './time-panel.js';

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
  /** Typed digits named a choice that is disabled. */
  handleBlockedMatch?(): void;
  /** Labels and keys written with 0 to 9, when the columns show other digits. */
  getLatinText?(text: string): string;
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
    clockInnerHours?: '13-00' | '12-23' | undefined;
    clockDrag: boolean;
    dragSnap: 'step' | 'label';
    stepperRepeatDelay: number;
    stepperRepeatRate: number;
    stepperWrap: boolean;
    spinAcceleration: boolean;
    innerRingPosition: 'inner' | 'outer';
    stepperCarry: boolean;
  };
}

/** State, unit switching and commits of the time panel controller. */
export class TimePanelState {
  unit: ClockUnit = 'hour';

  preview: number | undefined;

  protected dragging = false;

  protected moved = false;

  protected timer: ReturnType<typeof setTimeout> | undefined;

  protected readonly typed = new TypeaheadBuffer(
    () => this.host.options().typeaheadTimeout,
  );


  constructor(protected readonly host: TimePanelHost) {}


  // ---- clock ----------------------------------------------------------------------

  setUnit(unit: ClockUnit): void {
    if (unit === this.unit) return;
    const previous = this.unit;
    this.unit = unit;
    this.host.emit('clock-view-change', { view: unit, previousView: previous, clockView: `${unit}s` });
    this.host.update();
  }


  /** True on a 24-hour dial with 0 to 11 outside and 12 to 23 inside. */
  protected splitHours(): boolean {
    const o = this.host.options();
    return this.host.hourCycle() === 'h23' && o.clockInnerRing && o.clockInnerHours === '12-23';
  }


  protected clockValue(unit: ClockUnit, value: number): number {
    const steps = this.host.steps();
    if (unit === 'hour') {
      // A split 24-hour dial holds the hour itself.
      if (this.splitHours()) return value;
      if (value === 0 || value > 12) return value;
      const pm = (this.host.parts()?.hour ?? 0) >= 12;
      return (value % 12) + (pm ? 12 : 0);
    }
    const step = unit === 'minute' ? steps.minute : steps.second;
    return (Math.round(value / step) * step) % 60;
  }


  protected commit(unit: ClockUnit, value: number): void {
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
}
