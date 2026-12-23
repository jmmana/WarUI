/* Play, pause, previous and next of a sequence, with the step it is at. */
import { html } from 'lit';
import type { GeoMapHost } from './geo-map-host.js';
import type {
  WarGeoCameraSequence,
  WarGeoCameraStep,
} from './geo-map-types.js';

/** The bar under the map. */
export function renderTour(
  host: GeoMapHost,
  sequence: WarGeoCameraSequence & { steps: readonly WarGeoCameraStep[] },
) {
  const { state, index, steps } = sequence;
  const isPlaying = state === 'playing';
  const button = (key: string, run: () => void, isOff = false) =>
    html`<button type="button" ?disabled=${isOff} @click=${run}>
      ${host.formatText(key)}
    </button>`;
  return html`<div class="tour" part="tour">
    ${
      isPlaying
        ? button('geoMapPause', () => sequence.pause())
        : button('geoMapPlay', () => void sequence.play(), !steps.length)
    }
    ${button('geoMapPrevious', () => sequence.previous(), state === 'idle' || index === 0)}
    ${button('geoMapNext', () => sequence.next(), state === 'idle' || index >= steps.length - 1)}
    <span
      >${host.formatText('geoMapStep', { at: index + 1, total: steps.length })}</span
    >
    <span>${steps[index]?.caption ?? ''}</span>
  </div>`;
}
