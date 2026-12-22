/** Coloured segments, blocked zones and markers on the track, loaded when one of their properties is set. */
import { html, type TemplateResult } from 'lit';
import type { RangeSliderHost } from '../range-slider-host.js';

/** What the core hands over: importing it here would split the core. */
export interface MarkTools {
  /** Visual start and length of a stretch of the track, as CSS variables. */
  getSpan: (from: number, to: number) => string;
  getSpot: (raw: number) => string;
  getRaw: (value: unknown) => number | null;
  getColors: (count: number) => readonly string[];
}

/** One stretch per pair of neighbouring values, toned or coloured. */
function renderSegments(host: RangeSliderHost, tools: MarkTools): TemplateResult[] {
  const { min, max } = host.shownBounds;
  const edges = [min, ...host.points, max];
  const colors = host.palette ? tools.getColors(edges.length - 1) : [];
  return edges.slice(1).map((to, i) => {
    const segment = host.segments?.[i];
    return html`<span
          class="segment"
          part="segment"
          data-tone=${segment?.tone ?? 'neutral'}
          title=${segment?.label ?? ''}
          style=${`${tools.getSpan(edges[i]!, to)}${colors[i] ? `;background:${colors[i]}` : ''}`}
        ></span>`;
  });
}

/** The zones no thumb may enter. */
function renderZones(host: RangeSliderHost, tools: MarkTools): TemplateResult[] {
  const { min, max } = host.shownBounds;
  return (host.blockedZones ?? []).map(
    (zone) =>
      html`<span
          class="zone"
          part="zone"
          title=${zone.label ?? ''}
          style=${tools.getSpan(tools.getRaw(zone.from) ?? min, tools.getRaw(zone.to) ?? max)}
        ></span>`,
  );
}

/** The labelled points of the scale. */
function renderMarkers(host: RangeSliderHost, tools: MarkTools): TemplateResult[] {
  const { min } = host.shownBounds;
  return (host.markers ?? []).map(
    (marker) =>
      html`<span
          class="marker"
          part="marker"
          style=${tools.getSpot(tools.getRaw(marker.value) ?? min)}
          >${marker.label ? html`<span>${marker.label}</span>` : ''}</span
        >`,
  );
}

/** Renders the segments that replace the fill, or the zones and markers over it. */
export function render(host: RangeSliderHost, part: 'segments' | 'marks', tools: MarkTools) {
  return part === 'segments'
    ? renderSegments(host, tools)
    : [renderZones(host, tools), renderMarkers(host, tools)];
}
