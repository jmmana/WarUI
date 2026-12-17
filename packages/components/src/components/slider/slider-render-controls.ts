import { isInteractionLockedState } from './slider-validation-getters.js';
import { html, nothing } from 'lit';
import { scaledValueToPercent } from './slider-model.js';
import type { SliderHost } from './slider-host.js';
import type { WarSlider } from './war-slider.js';

import type { CoreRenderContext } from './slider-render-context.js';
import type { DataAndAriaContext } from './slider-render-data.js';
import type { AdornmentsResult } from './slider-render-adornments.js';
import type { ThumbAndOverlaysResult } from './slider-render-thumb.js';
import type { TrackSectionResult } from './slider-render-track.js';
import type { ArcSectionResult } from './slider-render-arc.js';
import { getTestId } from './slider-reliability-ops.js';

/** The render contexts the mode controls read. */
export interface ModeControlsContext {
  core: CoreRenderContext;
  data: DataAndAriaContext;
  adornments: AdornmentsResult;
  overlays: ThumbAndOverlaysResult;
  track: TrackSectionResult;
  arc: ArcSectionResult;
  headerNode: unknown;
}

/** Renders stops, rating/zoom/speed/reset/preset controls, and populates pendingShadowStyles. */
export function renderModeControls(host: SliderHost, context: ModeControlsContext) {
  const { core, data, adornments, overlays, track, arc } = context;
  return html`
      ${renderModeBody(host, context)}

      ${host.resetButton && !host.zoom && !host.speed
        ? html`<div class="utility-row">
            <button
              type="button"
              class="action-btn"
              part="reset-button"
              data-testid=${getTestId(host, 'reset')}
              ?disabled=${isInteractionLockedState(host)}
              @click=${() => host.reset()}
            >
              ${host.getMessage('sliderResetButton')}
            </button>
          </div>`
        : nothing}

      ${host.presets && host.presets.length > 0
        ? host.renderFeature('presets')
        : nothing}
  `;
}

/** Renders the stops, header, rating, zoom and speed blocks and records the pending shadow styles. */
function renderModeBody(host: SliderHost, context: ModeControlsContext) {
  const { core, overlays, arc, track, adornments, data, headerNode } = context;
  const { min, max, accessibleName, labelPos } = core;
  const { stopLefts, stopsBlock } = renderStopsBlock(host, context);

        const { speedDurations, speedBlock } = renderSpeedBlock(host, context);

        applyPendingShadowStyles(host, context, stopLefts, speedDurations);

        return html`
          ${stopsBlock}
          ${labelPos === 'bottom' ? headerNode : nothing}
          ${host.rating
            ? (host.feature<typeof import('./features/rating.js')>(
                'rating',
              )?.renderRating(host as unknown as WarSlider, accessibleName) ?? nothing)
            : nothing}

          ${host.zoom
            ? (host.feature<typeof import('./features/zoom.js')>(
                'zoom',
              )?.renderZoom(host as unknown as WarSlider, min, max) ?? nothing)
            : nothing}

          ${speedBlock}
        `;
}

/** Renders the stop labels and collects their positions. */
function renderStopsBlock(host: SliderHost, context: ModeControlsContext) {
  const { core } = context;
  const { stops, orientation, isArc, min, max, scale, reversed } = core;
  const stopLefts: string[] = [];
              const stopsBlock =
          stops.length > 0 && orientation === 'horizontal' && !isArc
            ? html`<div class="stops" part="stops" aria-hidden="true">
                ${stops.map((stop) => {
                  const stopPct = scaledValueToPercent(
                    stop.index,
                    min,
                    max,
                    scale,
                    host.scaleExponent,
                    host.scaleFn,
                  );
                  const pos = reversed ? 100 - stopPct : stopPct;
                  const active = Math.round(host.internalRaw) === stop.index;
                  stopLefts.push(`${pos}%`);
                  return html`<span
                    class="stop"
                    part="stop"
                    title=${stop.label}
                    ?data-active=${active}
                    >${host.renderBidi(
                      stop.label,
                      host.formatVisualText(stop.label, { abbreviate: true }),
                    )}</span
                  >`;
                })}
              </div>`
            : nothing;
  return { stopLefts, stopsBlock };
}

/** Renders the speed feature block and collects its animation duration. */
function renderSpeedBlock(host: SliderHost, context: ModeControlsContext) {
  const { core } = context;
  const { accessibleName } = core;
  const speedDurations: string[] = [];
  const speedFeat = host.feature<typeof import('./features/speed.js')>(
          'speed',
        );
        const speedResult =
          host.speed && speedFeat
            ? speedFeat.renderSpeed(host as unknown as WarSlider, accessibleName)
            : null;
        if (speedResult) speedDurations.push(speedResult.speedDur);
        const speedBlock = speedResult ? speedResult.node : nothing;
  return { speedDurations, speedBlock };
}

/** Records the styles that the shadow stylesheet applies after render. */
function applyPendingShadowStyles(host: SliderHost, context: ModeControlsContext, stopLefts: string[], speedDurations: string[]) {
  const { core, overlays, arc, track, adornments, data } = context;
  const { trackTouchAction, thumbStyleMap, fillStyleMap } = core;
  const { compareCfg, isCompare, pendingMarkerLeft, compareAfterClip, compareDividerPos } = overlays;
  const { arcSizePx, arcThumbStyleMap } = arc;
  const { railMediaImage, bufferedStyles, zoneStyles, chapterLefts, markStyles, markerStyles } = track;
  const { tickLefts, zoneLabelLefts } = adornments;
  const { previewEffectCss } = data;
  host.pendingShadowStyles = {
          trackTouchAction,
          compareRatio: compareCfg.aspectRatio ?? '',
          arcSizePx,
          thumbStyle: isCompare ? {} : thumbStyleMap,
          arcThumbStyle: arcThumbStyleMap,
          fillStyle: fillStyleMap,
          railMediaImage,
          bufferedStyles,
          zoneStyles,
          chapterLefts,
          markStyles,
          markerStyles,
          pendingMarkerLeft,
          tickLefts,
          zoneLabelLefts,
          stopLefts,
          compareClip: isCompare ? compareAfterClip : '',
          compareDividerLeft: isCompare ? `${compareDividerPos}%` : '',
          effectFilter: previewEffectCss?.filter ?? '',
          effectOpacity: previewEffectCss?.opacity ?? '',
          speedDur: speedDurations[0] ?? '',
        };
}
