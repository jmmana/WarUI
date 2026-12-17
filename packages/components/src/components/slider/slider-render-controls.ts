import { html, nothing, render } from 'lit';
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

/** Renders stops, rating/zoom/speed/reset/preset controls, and populates pendingShadowStyles. */
export function renderModeControls(
  host: SliderHost,
  core: CoreRenderContext,
  data: DataAndAriaContext,
  adornments: AdornmentsResult,
  overlays: ThumbAndOverlaysResult,
  track: TrackSectionResult,
  arc: ArcSectionResult,
  headerNode: unknown,
) {
  const {
    min, max, scale, orientation, reversed, stops, accessibleName,
    fillStyleMap, thumbStyleMap, trackTouchAction, labelPos, isArc,
  } = core;
  const { previewEffectCss } = data;
  const { tickLefts, zoneLabelLefts } = adornments;
  const { pendingMarkerLeft, isCompare, compareCfg, compareDividerPos, compareAfterClip } = overlays;
  const { bufferedStyles, zoneStyles, chapterLefts, markStyles, markerStyles, railMediaImage } = track;
  const { arcSizePx, arcThumbStyleMap } = arc;
  return html`
      ${(() => {
        const stopLefts: string[] = [];
        const speedDurations: string[] = [];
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

        const speedFeat = host.feature<typeof import('./features/speed.js')>(
          'speed',
        );
        const speedResult =
          host.speed && speedFeat
            ? speedFeat.renderSpeed(host as unknown as WarSlider, accessibleName)
            : null;
        if (speedResult) speedDurations.push(speedResult.speedDur);
        const speedBlock = speedResult ? speedResult.node : nothing;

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
      })()}

      ${host.resetButton && !host.zoom && !host.speed
        ? html`<div class="utility-row">
            <button
              type="button"
              class="action-btn"
              part="reset-button"
              data-testid=${getTestId(host, 'reset')}
              ?disabled=${host.isInteractionLocked}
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
