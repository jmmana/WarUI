/* What surrounds the drawing: states, load failures and the data table. */
import { html, nothing, type TemplateResult } from 'lit';
import {
  hasFeatureFailed,
  isFeatureRequested,
  loadFailedFeatures,
} from '../../base/feature-failure.js';
import { getWantedFeatures, loadWantedFeatures } from './geo-map-features.js';
import type { GeoMapHost } from './geo-map-host.js';

/** The box of a state, with Retry when the provider can be asked again. */
export function renderState(
  host: GeoMapHost,
  state: 'loading' | 'error' | 'empty',
): TemplateResult {
  const text = {
    loading: host.formatText('geoMapLoading'),
    error: host.error || host.formatText('geoMapError'),
    empty: host.emptyText || host.formatText('geoMapEmpty'),
  }[state];
  return html`<div
    class="state"
    part="state ${state}"
    role=${state === 'error' ? 'alert' : 'status'}
  >
    ${state === 'loading' ? html`<span class="spinner" aria-hidden="true"></span>` : nothing}
    <span>${text}</span>
    ${
      state === 'error' && typeof host.regions === 'function'
        ? html`<button type="button" @click=${() => host.reload()}>
            ${host.formatText('geoMapRetry')}
          </button>`
        : nothing
    }
  </div>`;
}

/** A notice with Retry when the code of a requested part did not arrive. */
export function renderFeatureError(host: GeoMapHost) {
  const wanted = getWantedFeatures(host);
  const failed = [
    'layers',
    'tiles',
    'table',
    'projection',
    'selection',
    'drill',
    ...wanted,
  ].some(
    (name) =>
      (name === 'table'
        ? host.isTableOpen || host.table === 'visible'
        : wanted.includes(name) || isFeatureRequested(host, name)) &&
      hasFeatureFailed(host, name),
  );
  const retry = () => {
    loadFailedFeatures(host);
    loadWantedFeatures(host);
  };
  return failed
    ? html`<div class="feature" part="feature" role="alert">
        ${host.formatText('geoMapFeatureError')}
        <button type="button" @click=${retry}>
          ${host.formatText('geoMapRetry')}
        </button>
      </div>`
    : nothing;
}

/** The button of the data table, and the table when open. */
export function renderTableArea(host: GeoMapHost) {
  if (host.table === 'none') return nothing;
  const isOpen = host.table !== 'toggle' || host.isTableOpen;
  const content = isOpen ? host.renderPart('table') : nothing;
  return html`${
      host.table === 'toggle'
        ? html`<button
            type="button"
            part="table-toggle"
            aria-expanded=${isOpen}
            @click=${() => host.toggleTable()}
          >
            ${host.formatText(isOpen ? 'geoMapHideTable' : 'geoMapShowTable')}
          </button>`
        : nothing
    }
    <div class=${host.table === 'hidden' ? 'sr-only' : ''}>${content}</div>`;
}
