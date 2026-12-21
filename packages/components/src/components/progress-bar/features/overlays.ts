/** Segments, zones, range, markers, target and limit: PROG-A02-F02, PROG-A02-F03, PROG-A02-F04, PROG-A02-F05, PROG-A02-F06, PROG-A02-F11. */
import { html, nothing } from 'lit';
import type { WarProgressBar } from '../war-progress-bar.js';
import {
  progressColor,
  type ProgressMarker,
  type ProgressPart,
  type ProgressZone,
} from '../progress-model.js';
import { finite, list, paint } from '../progress-util.js';
import type { ProgressInternals } from './internals.js';

export function segments(host: WarProgressBar) {
  const h = host as unknown as ProgressInternals;
  const { min, max } = h.range;
  let offset = 0;
  return list<ProgressPart>(host.segments).map((part, index) => {
    const size = (Math.max(0, finite(part.value, 0)) / (max - min)) * 100;
    const start = offset;
    offset += size;
    const title = [part.label, h.number(part.value), part.description]
      .filter(Boolean)
      .join(': ');
    return html`<span
      class="part"
      part="segment"
      role="img"
      tabindex="0"
      aria-label=${title}
      title=${title}
      ${paint({
        'inset-inline-start': `${Math.min(100, start)}%`,
        'inline-size': `${Math.min(100 - Math.min(100, start), size)}%`,
        'background-color': progressColor(part.color, index),
      })}
    ></span>`;
  });
}

/** What sits under the fill: the threshold zones. */
export function before(host: WarProgressBar) {
  const h = host as unknown as ProgressInternals;
  return html`
    ${list<ProgressZone>(host.zones).map(
      (item, index) =>
        html`<span
          class="zone"
          title=${item.label ?? ''}
          ${paint({
            'inset-inline-start': h.at(item.from),
            'inline-size': `${100 - h.ratioOf(item.from) * 100}%`,
            'background-color': progressColor(item.color, index),
          })}
        ></span>`,
    )}
  `;
}

/** The selected range, drawn above the buffer. */
export function range(host: WarProgressBar) {
  const h = host as unknown as ProgressInternals;
  return html`
    ${
      host.rangeStart === null || host.rangeEnd === null
        ? nothing
        : html`<span
            class="range"
            ${paint({
              'inset-inline-start': h.at(host.rangeStart),
              'inline-size': `${Math.max(0, h.ratioOf(host.rangeEnd) - h.ratioOf(host.rangeStart)) * 100}%`,
            })}
          ></span>`
    }
  `;
}

/** What sits over the fill: markers, target and limit. */
export function after(host: WarProgressBar) {
  const h = host as unknown as ProgressInternals;
  const { now } = h.range;
  return html`
    ${list<ProgressMarker>(host.markers).map((marker) => {
      const title = `${marker.label ?? ''} ${h.number(marker.value)}`;
      return html`<span
        class="marker"
        role="img"
        tabindex="0"
        title=${title}
        aria-label=${title}
        ?data-reached=${now >= marker.value}
        ${paint({ 'inset-inline-start': h.at(marker.value) })}
      ></span>`;
    })}
    ${(['target', 'limit'] as const).map((kind) => {
      const value = host[kind];
      return value === null
        ? nothing
        : html`<span
            class=${kind}
            ${paint({ 'inset-inline-start': h.at(value) })}
          ></span>`;
    })}
  `;
}

/** Resolves the fill colour name of the host to a theme token. */
export function resolveFillColor(color: string): string {
  return progressColor(color);
}
