/**
 * Analog face (loaded when `face` is `analog`): dial, ticks, numerals and
 * hands. A smooth second hand is a CSS animation, so it needs no frames of
 * script; reduced motion leaves the stepping hand.
 */
import { css, html, nothing, svg, type SVGTemplateResult } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import { cssomStyle } from '../../../base/cssom-style.js';
import type { ClockReading } from '../clock-time.js';
import type { WarClockNumerals, WarClockTicks } from '../clock-types.js';

export const styles = css`
  [part='face'] svg {
    display: block;
    inline-size: 100%;
    block-size: 100%;
    direction: ltr;
    color: var(--war-color-on-surface, currentColor);
  }
  [part='dial'] {
    fill: var(--war-clock-face-background, var(--war-color-surface, transparent));
    stroke: var(--war-clock-face-border, var(--war-color-border, currentColor));
    stroke-width: 2;
  }
  [part='tick'] {
    stroke: var(--war-clock-tick-color, currentColor);
    stroke-width: 0.6;
    opacity: 0.6;
  }
  [part='tick'].major {
    stroke-width: 1.6;
    opacity: 1;
  }
  [part='numeral'] {
    fill: currentColor;
    font-size: 9px;
    font-weight: 600;
    text-anchor: middle;
    dominant-baseline: central;
  }
  [part~='hand'] {
    stroke: var(--war-clock-hand-color, currentColor);
    stroke-linecap: round;
  }
  [part~='second-hand'],
  [part='center'] {
    stroke: var(--war-clock-second-color, var(--war-color-primary, currentColor));
    fill: var(--war-clock-second-color, var(--war-color-primary, currentColor));
  }
  [data-period='night'] [part='face'] svg {
    color: var(
      --war-clock-night-color,
      var(--war-color-on-primary-container, currentColor)
    );
  }
  [data-period='night'] [part='dial'] {
    fill: var(
      --war-clock-night-background,
      var(--war-color-primary-container, transparent)
    );
  }
  .smooth {
    transform-origin: 50px 50px;
    animation: war-clock-sweep 60s linear infinite;
  }
  .smooth > line {
    transform: none;
  }
  .still {
    display: none;
  }
  @keyframes war-clock-sweep {
    to {
      transform: rotate(360deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .smooth {
      display: none;
    }
    .still {
      display: inline;
    }
  }
  @media (forced-colors: active) {
    [part='dial'] {
      stroke: CanvasText;
    }
  }
`;

export interface AnalogOptions {
  numerals: WarClockNumerals;
  ticks: WarClockTicks;
  showSeconds: boolean;
  locale: string;
  /** Set while the second hand may sweep; a new value restarts it in step. */
  sweepKey: string | undefined;
}

const ROMAN = 'XII I II III IV V VI VII VIII IX X XI'.split(' ');

function renderTicks(ticks: WarClockTicks): SVGTemplateResult[] {
  if (ticks === 'none') return [];
  const step = ticks === 'hours' ? 5 : 1;
  return Array.from({ length: 60 / step }, (_, index) => {
    const at = index * step;
    const isMajor = at % 5 === 0;
    return svg`<line part="tick" class=${isMajor ? 'major' : ''} x1="50" x2="50"
      y1="4" y2=${isMajor ? 9 : 6.5} transform=${`rotate(${at * 6} 50 50)`}></line>`;
  });
}

function renderNumerals(options: AnalogOptions): SVGTemplateResult[] {
  const { numerals, locale } = options;
  if (numerals === 'none') return [];
  const step = numerals === 'quarters' ? 3 : 1;
  const format = new Intl.NumberFormat(locale);
  return Array.from({ length: 12 / step }, (_, index) => {
    const hour = index * step;
    const angle = (hour * Math.PI) / 6;
    const text =
      numerals === 'roman' ? ROMAN[hour]! : format.format(hour || 12);
    return svg`<text part="numeral" x=${(50 + 35 * Math.sin(angle)).toFixed(2)}
      y=${(50 - 35 * Math.cos(angle)).toFixed(2)}>${text}</text>`;
  });
}

function renderSecondHand(
  reading: ClockReading,
  sweepKey: string | undefined,
): unknown {
  const line = (angle: number, className: string) =>
    svg`<line part="hand second-hand" class=${className} x1="50" y1="60" x2="50" y2="10"
      stroke-width="1" transform=${`rotate(${angle} 50 50)`}></line>`;
  const step = reading.second * 6;
  if (sweepKey === undefined) return line(step, '');
  const elapsed = reading.second + reading.millisecond / 1000;
  // Keyed: the delay is read once, when the animation starts.
  return [
    keyed(
      sweepKey,
      svg`<g class="smooth" style=${cssomStyle({ 'animation-delay': `-${elapsed.toFixed(3)}s` })}>
        <line part="hand second-hand" x1="50" y1="60" x2="50" y2="10" stroke-width="1"></line>
      </g>`,
    ),
    line(step, 'still'),
  ];
}

function renderHands(reading: ClockReading, options: AnalogOptions): unknown {
  const { hour, minute, second } = reading;
  const hourAngle = ((hour % 12) + minute / 60) * 30;
  const minuteAngle = (minute + (options.showSeconds ? second / 60 : 0)) * 6;
  return svg`
    <line part="hand hour-hand" x1="50" y1="55" x2="50" y2="27" stroke-width="4"
      transform=${`rotate(${hourAngle} 50 50)`}></line>
    <line part="hand minute-hand" x1="50" y1="57" x2="50" y2="14" stroke-width="2.6"
      transform=${`rotate(${minuteAngle} 50 50)`}></line>
    ${options.showSeconds ? renderSecondHand(reading, options.sweepKey) : nothing}
    <circle part="center" cx="50" cy="50" r="2.4"></circle>`;
}

/** The face as one SVG, hidden from screen readers: the time is also in text. */
export function render(
  _host: unknown,
  reading: ClockReading | undefined,
  options: AnalogOptions,
): unknown {
  return html`<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    ${svg`<circle part="dial" cx="50" cy="50" r="48"></circle>
      ${renderTicks(options.ticks)}${renderNumerals(options)}
      ${reading ? renderHands(reading, options) : nothing}`}
  </svg>`;
}
