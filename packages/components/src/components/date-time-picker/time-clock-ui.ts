import { type ClockUnit, type TimeParts, handPoint, valueAngle } from './time-panel.js';
import { type TemplateResult, nothing, html, svg } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { pad } from './zone-identity.js';


export interface ClockContext {
  unit: ClockUnit;
  parts: TimeParts | undefined;
  /** Value shown while a drag is in progress. */
  preview: number | undefined;
  h12: boolean;
  inner: boolean;
  /** Outer ring 0-11, inner ring 12-23. */
  split: boolean;
  /** The second ring of the 24-hour dial is drawn outside the first. */
  ringsSwapped: boolean;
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
  onPointerLeave: (event: PointerEvent) => void;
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


/** Builds the numbered marks the dial shows for the active unit. */
function computeClockLabels(c: ClockContext): { value: number; text: string; r: number }[] {
  const labels: { value: number; text: string; r: number }[] = [];
  const [first, second] = c.ringsSwapped ? [24, 38] : [38, 24];
  for (let i = 0; i < 12; i++) {
    if (c.unit === 'hour' && c.split) {
      labels.push({ value: i, text: String(i), r: first }, { value: i + 12, text: String(i + 12), r: second });
    } else if (c.unit === 'hour') {
      const outer = i === 0 ? 12 : i;
      labels.push({
        value: c.h12 || !c.inner ? outer : outer,
        text: String(outer),
        r: !c.h12 && c.inner ? first : 38,
      });
      if (!c.h12 && c.inner)
        labels.push({
          value: i === 0 ? 0 : i + 12,
          text: pad(i === 0 ? 0 : i + 12),
          r: second,
        });
    } else labels.push({ value: i * 5, text: pad(i * 5), r: 38 });
  }
  return labels;
}


/** Renders the AM and PM buttons of a twelve-hour clock. */
function renderPeriodButtons(c: ClockContext): TemplateResult | typeof nothing {
  return c.h12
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
    : nothing;
}


/** Renders the button that switches between the dial and text input. */
function renderModeToggle(c: ClockContext): TemplateResult | typeof nothing {
  return c.showToggle
    ? html`<button
              type="button"
              part="input-mode-toggle"
              aria-pressed=${c.textMode ? 'true' : 'false'}
              @click=${c.toggle}
            >
              ${c.textMode ? c.t('useClock', 'Use clock') : c.t('useTextInput', 'Use text input')}
            </button>`
    : nothing;
}


/** Renders the seconds button when the clock shows seconds. */
function renderSecondButton(
  c: ClockContext,
  shown: (unit: ClockUnit) => number | undefined,
): TemplateResult | typeof nothing {
  return c.withSeconds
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
    : nothing;
}


/** Renders the clickable number marks of the dial. */
function renderDialMarks(
  c: ClockContext,
  labels: { value: number; text: string; r: number }[],
  current: number | undefined,
) {
  return labels.map((l) => {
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
              });
}


/** Renders the clock header: unit buttons, period buttons and the input-mode toggle. */
function renderClockHeader(
  c: ClockContext,
  shown: (unit: ClockUnit) => number | undefined,
): TemplateResult {
  const hour = shown('hour');
  const hourText =
    hour === undefined
      ? '--'
      : pad(c.h12 ? (hour % 12 === 0 ? 12 : hour % 12) : hour);
  return html`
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
      ${renderSecondButton(c, shown)}
      ${renderPeriodButtons(c)}
      ${renderModeToggle(c)}
    </div>`;
}


/** The length of the hand: it reaches the ring that holds the chosen number. */
function getHandRadius(c: ClockContext, isSecondRing: boolean): number {
  const hasTwo = c.unit === 'hour' && !c.h12 && c.inner;
  if (!hasTwo) return 38;
  return isSecondRing !== c.ringsSwapped ? 24 : 38;
}


/** Renders the dial: a hidden slider proxy and the clickable face with hand and marks. */
function renderClockDial(c: ClockContext, current: number | undefined): TemplateResult {
  const labels = computeClockLabels(c);
  const handValue =
    current === undefined ? undefined : c.unit === 'hour' ? current : current;
  const innerHand =
    c.unit === 'hour' && !c.h12 && c.inner && handValue !== undefined
      ? c.split
        ? handValue >= 12
        : handValue === 0 || handValue > 12
      : false;
  const tip =
    handValue === undefined
      ? undefined
      : handPoint(valueAngle(c.unit, handValue), getHandRadius(c, innerHand));
  return html`<div class="dial-wrap">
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
              @pointerleave=${c.onPointerLeave}
            >
              ${svg`<circle class="face" cx="50" cy="50" r="48"></circle>`}
              ${
                tip
                  ? svg`<line class="hand" part="clock-hand" x1="50" y1="50" x2=${tip.x} y2=${tip.y}></line>`
                  : nothing
              }
              ${renderDialMarks(c, labels, current)}
            </svg>
          </div>`;
}


/** Analog dial: hours on one or two rings, minutes and seconds in fives. */
export function renderClock(c: ClockContext, textOnly = false): TemplateResult {
  const shown = (unit: ClockUnit): number | undefined =>
    c.preview !== undefined && c.unit === unit ? c.preview : c.parts?.[unit];
  const current = shown(c.unit);
  return html`<div
    class="clock"
    part="clock"
    role="group"
    aria-label=${c.t('clock', 'Clock')}
  >
    ${renderClockHeader(c, shown)}
    ${
      textOnly ? nothing : renderClockDial(c, current)
    }
    ${c.steppers ?? nothing}
  </div>`;
}
