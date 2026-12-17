import { html, nothing, render } from 'lit';
import { scaledValueToPercent } from './slider-model.js';
import type { SliderHost } from './slider-host.js';

import type { CoreRenderContext } from './slider-render-context.js';
import type { AdornmentsResult } from './slider-render-adornments.js';
import type { ThumbAndOverlaysResult } from './slider-render-thumb.js';
import { renderCompareStage } from './slider-render-compare.js';
import { handleTrackPointerMove, handleTrackPointerUp, handleTrackLostPointerCapture, handleCancelDrag } from './slider-drag.js';
import { handleTrackPointerDown } from './slider-pointer.js';
import { getTestId } from './slider-reliability-ops.js';
import { handleCancelHold } from './slider-hold.js';
import { formatRawValue } from './slider-format.js';
import { renderTrackPendingMarker, renderTrackMarkers, renderTrackMarks, renderTrackChapters } from './slider-render-track-marks.js';
import { renderTrackRail } from './slider-render-track-rail.js';

/** The style and position lists that the track sections fill while rendering. */
export interface TrackStyleLists {
  bufferedStyles: Record<string, string>[];
  zoneStyles: Record<string, string>[];
  chapterLefts: string[];
  markStyles: Record<string, string>[];
  markerStyles: Record<string, string>[];
}

/** Renders the linear track, rail, fill, buffered ranges, zones, chapters, marks, and markers. */
export function renderTrackSection(host: SliderHost, core: CoreRenderContext, adornments: AdornmentsResult, overlays: ThumbAndOverlaysResult) {
  const { trackMedia } = core;
  const { histogramNode, previewNode, ticksNode, zoneLabelsNode, endLabelsNode } = adornments;
  const { isCompare } = overlays;
  const lists: TrackStyleLists = {
    bufferedStyles: [],
    zoneStyles: [],
    chapterLefts: [],
    markStyles: [],
    markerStyles: [],
  };
  const { bufferedStyles, zoneStyles, chapterLefts, markStyles, markerStyles } = lists;
  const railMediaImage =
    trackMedia.kind === 'url' ? `url("${trackMedia.url}")` : '';
  const trackNode = isCompare ? renderCompareStage(host, overlays) : html`
    <div class="track-column">
      ${histogramNode}
      ${previewNode}
      ${host.tickPosition === 'above' ? ticksNode : nothing}
      ${renderTrackBody(host, core, overlays, lists)}
      ${host.tickPosition !== 'above' ? ticksNode : nothing}
      ${zoneLabelsNode}
      ${endLabelsNode}
    </div>
  `;
  return {
    trackNode, bufferedStyles, zoneStyles, chapterLefts,
    markStyles, markerStyles, railMediaImage,
  };
}

/** Renders the pointer-driven track body with rail, markings and thumb. */
function renderTrackBody(host: SliderHost, core: CoreRenderContext, overlays: ThumbAndOverlaysResult, lists: TrackStyleLists) {
  const { thumbElementNode } = overlays;
  return html`<div
        class="track"
        part="track"
        data-testid=${getTestId(host, 'track')}
        @pointerenter=${() => {
          host.isHovering = true;
        }}
        @pointerleave=${() => {
          host.isHovering = false;
          host.scrubHoverRaw = null;
        }}
        @pointerdown=${(e: PointerEvent) => handleTrackPointerDown(host, e)}
        @pointermove=${(e: PointerEvent) => handleTrackPointerMove(host, e)}
        @pointerup=${(e: PointerEvent) => handleTrackPointerUp(host, e)}
        @lostpointercapture=${(e: PointerEvent) =>
          handleTrackLostPointerCapture(host, e)}
        @pointercancel=${() => {
          handleCancelDrag(host);
          handleCancelHold(host, true);
        }}
      >
        ${renderTrackRail(host, core, overlays, lists)}
        ${renderTrackChapters(host, overlays, core, lists)}
        ${renderTrackMarks(host, core, lists)}
        ${renderTrackMarkers(host, core, lists)}
        ${renderTrackPendingMarker(overlays)}
        ${thumbElementNode}
      </div>`;
}
export type TrackSectionResult = ReturnType<typeof renderTrackSection>;
