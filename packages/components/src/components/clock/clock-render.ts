/** The markup of one clock: caption, face or digits, and the lines asked for. */
import { renderSvgTitle } from '../../base/svg-title.js';
import { html, nothing, svg, type TemplateResult } from 'lit';
import { lookupMessage } from '../../base/messages.js';
import {
  formatClockDate,
  formatDifference,
  formatZoneCity,
  formatZoneName,
  type ClockReading,
} from './clock-time.js';
import { isNamedZone } from './clock-server.js';
import type { WarClockZone } from './clock-types.js';
import type { WarClock } from './war-clock.js';

/** What every clock of one element shares. */
export interface ClockView {
  host: WarClock;
  instant: number;
  locale: string;
  /** False on the server and in the first render, so both write the same. */
  isLive: boolean;
  /** The analog face, or `nothing` until its code arrives. */
  renderFace(reading: ClockReading | undefined): unknown;
}

const SUN =
  'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5';
const MOON = 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z';

function renderDayNight(view: ClockView, isNight: boolean): TemplateResult {
  const name = lookupMessage(isNight ? 'clockNight' : 'clockDay', view.locale);
  return html`<svg
    part="day-night"
    viewBox="0 0 24 24"
    role="img"
    aria-label=${name}
  >
    ${renderSvgTitle(name)}${svg`<path d=${isNight ? MOON : SUN}></path>`}
  </svg>`;
}

/** The lines under the time: date, zone name or offset, difference. */
function renderDetails(
  view: ClockView,
  reading: ClockReading,
  isBoard: boolean,
): unknown {
  const { host, instant, locale } = view;
  const lines = [
    [
      'date',
      host.showDate ? formatClockDate(instant, reading.zone, locale) : '',
    ],
    [
      'zone',
      host.zoneDisplay === 'none'
        ? ''
        : formatZoneName(
            instant,
            reading.zone,
            locale,
            host.zoneDisplay === 'name' ? 'long' : 'shortOffset',
          ),
    ],
    [
      'difference',
      // Counted from the device's zone, it waits until the clock is live.
      (isBoard || host.showDifference) &&
      (view.isLive || isNamedZone(host.localZone))
        ? formatDifference(reading, locale)
        : '',
    ],
  ];
  return lines.map(([part, text]) =>
    text ? html`<div part=${part!} class="detail">${text}</div>` : nothing,
  );
}

function renderTime(view: ClockView, reading: ClockReading | undefined) {
  const hidden = view.host.face === 'analog' ? 'visually-hidden' : '';
  if (!reading)
    return html`<time
      part="time"
      class=${view.isLive ? `${hidden} invalid` : hidden}
      dir="auto"
      >${
        view.isLive
          ? lookupMessage('clockInvalidZone', view.locale)
          : view.host.showSeconds
            ? '--:--:--'
            : '--:--'
      }</time
    >`;
  return html`<time
    part="time"
    class=${hidden}
    dir="auto"
    datetime=${reading.iso}
    >${reading.parts.map((part) =>
      part.type === 'literal'
        ? part.value
        : html`<span part=${part.type === 'dayPeriod' ? 'period' : part.type}
            >${part.value}</span
          >`,
    )}</time
  >`;
}

/** The accessible name: the caption, else the place, else just "Clock". */
function getName(view: ClockView, zone: WarClockZone): string {
  if (zone.label) return zone.label;
  if (!zone.timeZone) return lookupMessage('clockLabel', view.locale);
  return lookupMessage('clockTimeIn', view.locale, {
    place: formatZoneCity(zone.timeZone),
  });
}

/** One clock. A board passes its own caption and always shows the difference. */
export function renderClock(
  view: ClockView,
  zone: WarClockZone,
  reading: ClockReading | undefined,
  isBoard = false,
): TemplateResult {
  const caption = zone.label || (isBoard ? formatZoneCity(zone.timeZone) : '');
  const period =
    view.host.showDayNight && reading
      ? reading.isNight
        ? 'night'
        : 'day'
      : undefined;
  return html`<div
    part="clock"
    role="group"
    aria-label=${getName(view, zone)}
    data-period=${period ?? nothing}
  >
    ${caption ? html`<div part="label">${caption}</div>` : nothing}
    ${
      view.host.face === 'analog'
        ? html`<div part="face">${view.renderFace(reading)}</div>`
        : nothing
    }
    <div class="row">
      ${renderTime(view, reading)}
      ${period ? renderDayNight(view, period === 'night') : nothing}
    </div>
    ${reading ? renderDetails(view, reading, isBoard) : nothing}
  </div>`;
}
