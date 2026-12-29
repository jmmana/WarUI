/* The template of the map. */
import { html, nothing, svg, type TemplateResult } from 'lit';
import { guard } from 'lit/directives/guard.js';
import { cssomStyle } from '../../base/cssom-style.js';
import {
  formatGeoValue,
  getRegionName,
  getRegionValue,
} from './geo-map-data.js';
import { applyBack, applyZoom } from './geo-map-actions.js';
import * as input from './geo-map-input.js';
import {
  renderFeatureError,
  renderState,
  renderTableArea,
} from './geo-map-panels.js';
import { formatPaths, type GeoModel } from './geo-map-model.js';
import type { GeoMapHost } from './geo-map-host.js';
import {
  getProjectionName,
  hasLegend,
  renderLegendSpace,
} from './geo-map-space.js';

const pathCache = new WeakMap<GeoModel, Map<number, string[]>>();

/** Paths at the level of detail of the zoom: about half a pixel of error. */
function getPaths(model: GeoModel, level: number): string[] {
  let levels = pathCache.get(model);
  if (!levels) pathCache.set(model, (levels = new Map<number, string[]>()));
  let paths = levels.get(level);
  if (!paths) {
    paths = formatPaths(model.regions, 0.5 / 2 ** level);
    levels.set(level, paths);
  }
  return paths;
}

/** One path per region. */
function renderRegions(host: GeoMapHost, level: number): TemplateResult[] {
  const paths = getPaths(host.model, level);
  const { regions } = host.model;
  const current = regions.some((r) => r.id === host.focusKey)
    ? host.focusKey
    : regions[0]?.id;
  const selected = new Set(host.selected);
  const hidden = new Set(host.hiddenClasses);
  const isSelectable = host.selectionMode !== 'none';
  const role = isSelectable || host.drill ? 'button' : 'img';
  return regions.map((region, i) => {
    const value = getRegionValue(host, region.id);
    const group = host.colorScale.classOf(value);
    const isOff = group !== undefined && hidden.has(group);
    const state = `${selected.has(region.id) ? 'selected' : ''} ${isOff ? 'off' : ''} ${value === undefined ? 'missing' : ''}`;
    return svg`<path class="region ${state}" part="region" data-key=${region.id}
      d=${paths[i]!} fill-rule="evenodd" vector-effect="non-scaling-stroke"
      role=${role} tabindex=${region.id === current ? 0 : -1}
      aria-pressed=${isSelectable ? String(selected.has(region.id)) : nothing}
      aria-label="${getRegionName(host, region)}: ${formatGeoValue(host, value)}"
      style=${cssomStyle({ fill: host.colorScale.fillOf(value) })}></path>`;
  });
}

/** The drawing: tiles, regions, then flows and places. */
function renderDrawing(host: GeoMapHost): TemplateResult {
  const { width, height } = host.getSize();
  const fit = host.getFit();
  const { k, x, y } = host.view;
  const level = Math.ceil(Math.log2(fit.scale * k) - 0.5);
  const view = `translate(${x} ${y}) scale(${k})`;
  const listen = <E extends Event>(run: (h: GeoMapHost, e: E) => void) => ({
    handleEvent: (event: E) => run(host, event),
  });
  return html`<svg
    part="svg"
    class="${k > 1 ? 'zoomed' : ''} ${host.tileUrl ? 'tiled' : ''}"
    width=${width}
    height=${height}
    viewBox="0 0 ${width} ${height}"
    role="group"
    tabindex="0"
    aria-label=${host.label || host.heading || host.formatText('geoMapLabel')}
    aria-describedby="help"
    @focusin=${listen(input.handleFocusIn)}
    @click=${listen(input.handleClick)}
    @keydown=${listen(input.handleKeyDown)}
  >
    <clipPath id=${host.clipId}>
      <rect width=${width} height=${height}></rect>
    </clipPath>
    <g clip-path="url(#${host.clipId})">
      <g transform=${view}>${host.renderPart('tiles')}</g>
      <g transform="${view} translate(${fit.dx} ${fit.dy}) scale(${fit.scale})">
        <g class="regions">
          ${guard([host.version, level], () => renderRegions(host, level))}
        </g>
        ${host.renderPart('layers')}
      </g>
    </g>
  </svg>`;
}

/** Back, title and zoom buttons. */
function renderToolbar(host: GeoMapHost): TemplateResult {
  const button = (
    part: string,
    text: string,
    symbol: string,
    run: () => void,
    isOff = false,
  ) =>
    html`<button
      type="button"
      part=${part}
      aria-label=${host.formatText(text)}
      title=${host.formatText(text)}
      ?disabled=${isOff}
      @click=${run}
    >
      <span aria-hidden="true">${symbol}</span>
    </button>`;
  const { k } = host.view;
  return html`<div
    class="toolbar"
    part="toolbar"
    @keydown=${(event: KeyboardEvent) =>
      host
        .feature<typeof import('./features/keyboard.js')>('keyboard')
        ?.handleToolbarKey(host, event)}
  >
    ${
      host.path.length
        ? html`<button
            type="button"
            part="back"
            @click=${() => applyBack(host)}
          >
            ${host.formatText('geoMapBack')}
          </button>`
        : nothing
    }
    <div class="title" part="title">${host.heading}</div>
    ${
      host.noZoom
        ? nothing
        : html`${button('zoom-in', 'geoMapZoomIn', '+', () => applyZoom(host, 1.5), k >= host.maxZoom)}
          ${button('zoom-out', 'geoMapZoomOut', '−', () => applyZoom(host, 1 / 1.5), k <= 1)}
          ${button('reset', 'geoMapReset', '⤢', () => host.resetView(), k <= 1)}`
    }
  </div>`;
}

/** Loading, error or empty, or nothing when there is a map to show. */
function getState(host: GeoMapHost): 'loading' | 'error' | 'empty' | '' {
  if (host.loading || host.sourceState === 'loading') return 'loading';
  if (host.error || host.sourceState === 'error') return 'error';
  // Another projection is not painted first and moved afterwards.
  if (getProjectionName(host) !== 'equal-area' && !host.feature('projection'))
    return 'loading';
  const hasPlaces = host.points?.length || host.flows?.length;
  return host.model.regions.length || hasPlaces ? '' : 'empty';
}

/** The legend, or the room it will take. */
function renderLegend(host: GeoMapHost) {
  if (!hasLegend(host)) return nothing;
  return host.feature('legend')
    ? host.renderPart('legend')
    : renderLegendSpace(host);
}

/** The whole component. */
export function renderGeoMap(host: GeoMapHost): TemplateResult {
  const state = getState(host);
  const texts = host.feature<typeof import('./features/strings.js')>('strings');
  return html`<div
    part="chart"
    dir=${host.getAttribute('dir') ?? texts?.getTextDirection(host) ?? nothing}
    lang=${texts?.getTextLanguage(host) ?? nothing}
  >
    ${renderToolbar(host)}
    ${
      state
        ? renderState(host, state)
        : html`<div class="map" part="map">
              ${renderDrawing(host)}
              ${
                host.tileUrl && host.attribution
                  ? html`<div class="attribution" part="attribution">
                      ${host.attribution}
                    </div>`
                  : nothing
              }
              ${host.renderPart('tooltip')}
              ${host
                .feature<typeof import('./features/layers.js')>('layers')
                ?.renderStack(host)}
            </div>
            ${renderLegend(host)} ${renderFeatureError(host)}
            ${host.renderPart('bindings')} ${host.tour?.render() ?? nothing}
            ${renderTableArea(host)}`
    }
    <p class="help" id="help">
      ${
        host
          .feature<typeof import('./features/bindings.js')>('bindings')
          ?.getHelp(host) ?? host.formatText('geoMapHelp')
      }
    </p>
    ${
      host.a11y?.announcements?.enabled === false
        ? nothing
        : html`<p class="sr-only" role="status" aria-live="polite">
            ${texts?.getAnnouncement(host) ?? host.announcement}
          </p>`
    }
  </div>`;
}
