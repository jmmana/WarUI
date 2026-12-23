import { html, nothing, type TemplateResult } from 'lit';
import { offsetAt } from '@warlockcode/warui-core/datetime/zone';
import { getValueDay, getValueSeconds } from './time-clock.js';
import { getZonedTime } from './time-dst.js';
import type { TimeFieldController } from './time-field-controller.js';

/** `Central European Summer Time, UTC+02:00`: the offset in words and numbers. */
function getOffsetName(locale: string, zone: string, at: number): string {
  const name = new Intl.DateTimeFormat(locale, {
    timeZone: zone,
    timeZoneName: 'long',
  })
    .formatToParts(at)
    .find((part) => part.type === 'timeZoneName')?.value;
  const minutes = offsetAt(at, zone) / 60_000;
  const pad = (n: number): string => String(n).padStart(2, '0');
  const size = Math.abs(minutes);
  const sign = minutes < 0 ? '-' : '+';
  return `${name}, UTC${sign}${pad(Math.floor(size / 60))}:${pad(size % 60)}`;
}

/** The two offsets of a repeated time, with `dstOverlapPolicy="ask"`. */
export function renderOffsets(
  time: TimeFieldController,
): TemplateResult | typeof nothing {
  const { host } = time;
  if (host.dstOverlapPolicy !== 'ask') return nothing;
  const value = time.current;
  const found = getZonedTime(host, getValueDay(value), getValueSeconds(value));
  if (found?.instants.length !== 2) return nothing;
  const chosen = time.getOverlap(value);
  return html`<div
    part="offsets"
    role="group"
    aria-label=${host.text('Offsets')}
  >
    ${(['earlier', 'later'] as const).map(
      (side, at) =>
        html`<button
          type="button"
          part="offset"
          aria-pressed=${chosen === side ? 'true' : 'false'}
          ?disabled=${!host.isEditable}
          @click=${() => time.handleOverlap(side)}
        >
          ${getOffsetName(host.locale, found.zone, found.instants[at]!)}
        </button>`,
    )}
  </div>`;
}
