import { html, nothing, svg, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import {
  handPoint,
  valueAngle,
  type ClockUnit,
  type TimeParts,
} from './time-panel.js';

const pad = (n: number): string => String(n).padStart(2, '0');

export interface ClockContext {
  unit: ClockUnit;
  parts: TimeParts | undefined;
  /** Value shown while a drag is in progress. */
  preview: number | undefined;
  h12: boolean;
  inner: boolean;
  pm: boolean;
  withSeconds: boolean;
  locked: boolean;
  periods: { am: string; pm: string };
  blocked(unit: ClockUnit, value: number): boolean;
  choose(unit: ClockUnit, value: number): void;
  setUnit(unit: ClockUnit): void;
  setPeriod(pm: boolean): void;
  onPointerDown: (event: PointerEvent) => void;
  onPointerMove: (event: PointerEvent) => void;
  onPointerUp: (event: PointerEvent) => void;
  label(text: string): string;
  t(key: string, fallback: string, values?: Record<string, string>): string;
  /** The single keyboard proxy for the dial. */
  proxy: {
    role: 'slider' | 'spinbutton';
    label: string;
    min: number;
    max: number;
    now: number | undefined;
    text: string;
    onKey: (event: KeyboardEvent) => void;
  };
  hitRadius: number;
  showToggle: boolean;
  textMode: boolean;
  toggle: () => void;
  steppers: TemplateResult | undefined;
}

/** Analog dial: hours on one or two rings, minutes and seconds in fives. */
export function renderClock(c: ClockContext, textOnly = false): TemplateResult {
  const shown = (unit: ClockUnit): number | undefined =>
    c.preview !== undefined && c.unit === unit ? c.preview : c.parts?.[unit];
  const hour = shown('hour');
  const hourText =
    hour === undefined
      ? '--'
      : pad(c.h12 ? (hour % 12 === 0 ? 12 : hour % 12) : hour);
  const current = shown(c.unit);
  const labels: { value: number; text: string; r: number }[] = [];
  for (let i = 0; i < 12; i++) {
    if (c.unit === 'hour') {
      const outer = i === 0 ? 12 : i;
      labels.push({
        value: c.h12 || !c.inner ? outer : outer,
        text: String(outer),
        r: 38,
      });
      if (!c.h12 && c.inner)
        labels.push({
          value: i === 0 ? 0 : i + 12,
          text: pad(i === 0 ? 0 : i + 12),
          r: 24,
        });
    } else labels.push({ value: i * 5, text: pad(i * 5), r: 38 });
  }
  const handValue =
    current === undefined ? undefined : c.unit === 'hour' ? current : current;
  const innerHand =
    c.unit === 'hour' && !c.h12 && c.inner && handValue !== undefined
      ? handValue === 0 || handValue > 12
      : false;
  const tip =
    handValue === undefined
      ? undefined
      : handPoint(valueAngle(c.unit, handValue), innerHand ? 24 : 38);
  return html`<div
    class="clock"
    part="clock"
    role="group"
    aria-label=${c.t('clock', 'Clock')}
  >
    <div class="clock-header" part="clock-header">
      <button
        type="button"
        part="clock-hour"
        aria-pressed=${c.unit === 'hour' ? 'true' : 'false'}
        @click=${() => {
          c.setUnit('hour');
        }}
      >
        ${c.label(hourText)}
      </button>
      :
      <button
        type="button"
        part="clock-minute"
        aria-pressed=${c.unit === 'minute' ? 'true' : 'false'}
        @click=${() => {
          c.setUnit('minute');
        }}
      >
        ${c.label(shown('minute') === undefined ? '--' : pad(shown('minute') ?? 0))}
      </button>
      ${
        c.withSeconds
          ? html`:<button
                type="button"
                part="clock-second"
                aria-pressed=${c.unit === 'second' ? 'true' : 'false'}
                @click=${() => {
                  c.setUnit('second');
                }}
              >
                ${c.label(shown('second') === undefined ? '--' : pad(shown('second') ?? 0))}
              </button>`
          : nothing
      }
      ${
        c.h12
          ? html`<button
                type="button"
                part="clock-am"
                aria-pressed=${!c.pm ? 'true' : 'false'}
                ?disabled=${c.locked}
                @click=${() => {
                  c.setPeriod(false);
                }}
              >
                ${c.periods.am}</button
              ><button
                type="button"
                part="clock-pm"
                aria-pressed=${c.pm ? 'true' : 'false'}
                ?disabled=${c.locked}
                @click=${() => {
                  c.setPeriod(true);
                }}
              >
                ${c.periods.pm}
              </button>`
          : nothing
      }
      ${
        c.showToggle
          ? html`<button
              type="button"
              part="input-mode-toggle"
              aria-pressed=${c.textMode ? 'true' : 'false'}
              @click=${c.toggle}
            >
              ${c.textMode ? c.t('useClock', 'Use clock') : c.t('useTextInput', 'Use text input')}
            </button>`
          : nothing
      }
    </div>
    ${
      textOnly
        ? nothing
        : html`<div class="dial-wrap">
            <div
              part="dial-proxy"
              role=${c.proxy.role}
              tabindex="0"
              aria-label=${c.proxy.label}
              aria-valuemin=${c.proxy.min}
              aria-valuemax=${c.proxy.max}
              aria-valuenow=${ifDefined(c.proxy.now)}
              aria-valuetext=${c.proxy.text}
              aria-orientation=${ifDefined(c.proxy.role === 'slider' ? 'horizontal' : undefined)}
              @keydown=${c.proxy.onKey}
            ></div>
            <svg
              class="dial"
              part="dial"
              viewBox="0 0 100 100"
              aria-hidden="true"
              @pointerdown=${c.onPointerDown}
              @pointermove=${c.onPointerMove}
              @pointerup=${c.onPointerUp}
              @pointercancel=${c.onPointerUp}
            >
              ${svg`<circle class="face" cx="50" cy="50" r="48"></circle>`}
              ${
                tip
                  ? svg`<line class="hand" part="clock-hand" x1="50" y1="50" x2=${tip.x} y2=${tip.y}></line>`
                  : nothing
              }
              ${labels.map((l) => {
                const at = handPoint(valueAngle(c.unit, l.value), l.r);
                const selected = current === l.value;
                const disabled = c.locked || c.blocked(c.unit, l.value);
                return svg`<g
          class="mark"
          data-value=${l.value}
          ?data-disabled=${disabled}
          ?data-selected=${selected}
          @click=${() => {
            if (!disabled) c.choose(c.unit, l.value);
          }}
        >
          <circle class="hit" cx=${at.x} cy=${at.y} r=${c.hitRadius}></circle>
          <circle cx=${at.x} cy=${at.y} r="6"></circle>
          <text x=${at.x} y=${at.y} text-anchor="middle" dominant-baseline="central">${c.label(l.text)}</text>
        </g>`;
              })}
            </svg>
          </div>`
    }
    ${c.steppers ?? nothing}
  </div>`;
}

export interface StepperContext {
  /** Visible heading above a column, when headers are on. */
  columnHeader?(unit: ClockUnit): string | undefined;
  parts: TimeParts | undefined;
  h12: boolean;
  withSeconds: boolean;
  locked: boolean;
  periods: { am: string; pm: string };
  canStep(unit: ClockUnit, dir: 1 | -1): boolean;
  step(unit: ClockUnit, dir: 1 | -1): void;
  hold(unit: ClockUnit, dir: 1 | -1): void;
  release: () => void;
  type(unit: ClockUnit, text: string): void;
  setPeriod(pm: boolean): void;
  label(text: string): string;
  t(key: string, fallback: string, values?: Record<string, string>): string;
}

const NAMES: Record<ClockUnit, [string, string]> = {
  hour: ['hours', 'Hours'],
  minute: ['minutes', 'Minutes'],
  second: ['seconds', 'Seconds'],
};

/** Spinner mode: a value field with up and down buttons per part. */
export function renderStepper(c: StepperContext): TemplateResult {
  const units: ClockUnit[] = c.withSeconds
    ? ['hour', 'minute', 'second']
    : ['hour', 'minute'];
  const text = (unit: ClockUnit): string => {
    const v = c.parts?.[unit];
    if (v === undefined) return '--';
    return pad(unit === 'hour' && c.h12 ? (v % 12 === 0 ? 12 : v % 12) : v);
  };
  const button = (unit: ClockUnit, dir: 1 | -1) => {
    const off = c.locked || !c.canStep(unit, dir);
    return html`<button
      type="button"
      part=${dir === 1 ? 'stepper-up' : 'stepper-down'}
      data-unit=${unit}
      aria-label=${c.t(dir === 1 ? 'increase' : 'decrease', `${dir === 1 ? 'Increase' : 'Decrease'} {unit}`, { unit: c.t(...NAMES[unit]).toLowerCase() })}
      aria-disabled=${off ? 'true' : 'false'}
      @click=${() => {
        if (!off) c.step(unit, dir);
      }}
      @pointerdown=${() => {
        if (!off) c.hold(unit, dir);
      }}
      @pointerup=${c.release}
      @pointerleave=${c.release}
      @pointercancel=${c.release}
    >
      ${dir === 1 ? '▲' : '▼'}
    </button>`;
  };
  return html`<div
    class="time stepper"
    part="stepper"
    role="group"
    aria-label=${c.t('time', 'Time')}
  >
    ${units.map(
      (unit) =>
        html`<div class="stepper-unit" data-unit=${unit}>
          ${c.columnHeader?.(unit) === undefined ? nothing : html`<span part="column-header">${c.columnHeader(unit)}</span>`}
          ${button(unit, 1)}
          <input
            part="stepper-input"
            inputmode="numeric"
            aria-label=${c.t(...NAMES[unit])}
            .value=${c.label(text(unit))}
            ?disabled=${c.locked}
            @change=${(e: Event) => {
              c.type(unit, (e.target as HTMLInputElement).value);
            }}
          />
          ${button(unit, -1)}
        </div>`,
    )}
    ${
      c.h12
        ? html`<button
            type="button"
            part="stepper-period"
            ?disabled=${c.locked}
            @click=${() => {
              c.setPeriod(!(c.parts !== undefined && c.parts.hour >= 12));
            }}
          >
            ${c.parts !== undefined && c.parts.hour >= 12 ? c.periods.pm : c.periods.am}
          </button>`
        : nothing
    }
  </div>`;
}
