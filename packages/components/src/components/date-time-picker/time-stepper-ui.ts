import type { ClockUnit, TimeParts } from './time-panel.js';
import { type TemplateResult, html, nothing } from 'lit';
import { pad } from './zone-identity.js';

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


/** Formats the value shown in a stepper column. */
function formatStepperText(c: StepperContext, unit: ClockUnit): string {
    const v = c.parts?.[unit];
    if (v === undefined) return '--';
    return pad(unit === 'hour' && c.h12 ? (v % 12 === 0 ? 12 : v % 12) : v);
}


/** Renders one increase or decrease button of a stepper column. */
function renderStepButton(c: StepperContext, unit: ClockUnit, dir: 1 | -1): TemplateResult {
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

}


/** Spinner mode: a value field with up and down buttons per part. */
export function renderStepper(c: StepperContext): TemplateResult {
  const units: ClockUnit[] = c.withSeconds
    ? ['hour', 'minute', 'second']
    : ['hour', 'minute'];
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
          ${renderStepButton(c, unit, 1)}
          <input
            part="stepper-input"
            inputmode="numeric"
            aria-label=${c.t(...NAMES[unit])}
            .value=${c.label(formatStepperText(c, unit))}
            ?disabled=${c.locked}
            @change=${(e: Event) => {
              c.type(unit, (e.target as HTMLInputElement).value);
            }}
          />
          ${renderStepButton(c, unit, -1)}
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
