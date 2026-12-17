import { html, nothing, render } from 'lit';
import {
  scaledValueToPercent,
  type NormalizedSliderMark,
  type NormalizedSliderMarker,
  type NormalizedSliderZone,
  type WarSliderBufferedRange,
  type WarSliderChapter,
} from './slider-model.js';
import type { SliderHost } from './slider-host.js';

import type { CoreRenderContext } from './slider-render-context.js';
import type { AdornmentsResult } from './slider-render-adornments.js';
import type { ThumbAndOverlaysResult } from './slider-render-thumb.js';
import { renderCompareStage } from './slider-render-compare.js';
import {
  handleTrackPointerMove,
  handleTrackPointerUp,
  handleTrackLostPointerCapture,
  handleCancelDrag,
} from './slider-drag.js';
import { handleTrackPointerDown } from './slider-pointer.js';
import { getTestId } from './slider-reliability-ops.js';
import { handleCancelHold } from './slider-hold.js';
import { formatRawValue } from './slider-format.js';

/** Renders the linear track, rail, fill, buffered ranges, zones, chapters, marks, and markers. */
export function renderTrackSection(
  host: SliderHost,
  core: CoreRenderContext,
  adornments: AdornmentsResult,
  overlays: ThumbAndOverlaysResult,
) {
  const {
    min,
    max,
    scale,
    orientation,
    reversed,
    marks,
    zones,
    markers,
    fillMode,
    gradientAttr,
    trackMedia,
    showCheckerboard,
  } = core;
  const {
    histogramNode,
    previewNode,
    ticksNode,
    zoneLabelsNode,
    endLabelsNode,
  } = adornments;
  const {
    bufferedRanges,
    chapters,
    showPendingMarker,
    isCompare,
    thumbElementNode,
  } = overlays;
  const bufferedStyles: Record<string, string>[] = [];
  const zoneStyles: Record<string, string>[] = [];
  const chapterLefts: string[] = [];
  const markStyles: Record<string, string>[] = [];
  const markerStyles: Record<string, string>[] = [];
  const railMediaImage =
    trackMedia.kind === 'url' ? `url("${trackMedia.url}")` : '';
  const trackNode = isCompare
    ? renderCompareStage(host, overlays)
    : html`
        <div class="track-column">
          ${histogramNode} ${previewNode}
          ${host.tickPosition === 'above' ? ticksNode : nothing}
          <div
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
            <div
              class="rail"
              part="rail"
              ?data-checkerboard=${showCheckerboard}
            >
              ${
                trackMedia.kind !== 'none' && trackMedia.kind !== 'checkerboard'
                  ? html`<div
                      class="rail-media"
                      data-kind=${trackMedia.kind}
                      aria-hidden="true"
                    ></div>`
                  : nothing
              }
              ${renderTrackSectionPart3(bufferedRanges, min, max, scale, host, orientation, reversed, bufferedStyles)}
              ${renderTrackSectionPart2(zones, min, max, scale, host, orientation, reversed, zoneStyles)}
              ${renderTrackSectionPart6(fillMode, host, gradientAttr)}
            </div>
            ${renderTrackSectionPart5(chapters, min, max, scale, host, reversed, chapterLefts)}
            ${renderTrackSectionPart4(marks, min, max, scale, host, orientation, reversed, markStyles)}
            ${renderTrackSectionPart1(markers, min, max, scale, host, orientation, reversed, markerStyles)}
            ${
              showPendingMarker
                ? html`<span
                    class="pending-marker"
                    part="pending-marker"
                    aria-hidden="true"
                  ></span>`
                : nothing
            }
            ${thumbElementNode}
          </div>
          ${host.tickPosition !== 'above' ? ticksNode : nothing}
          ${zoneLabelsNode} ${endLabelsNode}
        </div>
      `;
  return {
    trackNode,
    bufferedStyles,
    zoneStyles,
    chapterLefts,
    markStyles,
    markerStyles,
    railMediaImage,
  };
}

export type TrackSectionResult = ReturnType<typeof renderTrackSection>;

/** Runs part 6 of renderTrackSection, split out to keep each function short. */
function renderTrackSectionPart6(
  fillMode: string,
  host: SliderHost,
  gradientAttr: any,
): any {
  return fillMode !== 'none'
    ? html`<div
        class="fill"
        part="fill"
        data-testid=${getTestId(host, 'fill')}
        data-gradient=${gradientAttr}
      ></div>`
    : nothing;
}

/** Runs part 5 of renderTrackSection, split out to keep each function short. */
function renderTrackSectionPart5(
  chapters: WarSliderChapter[],
  min: number,
  max: number,
  scale: 'linear' | 'log' | 'power' | 'custom',
  host: SliderHost,
  reversed: boolean,
  chapterLefts: string[],
): any {
  return chapters.length > 0
    ? html`<div class="chapters" part="chapters" aria-hidden="true">
        ${chapters.map((ch) => {
          const cPct = scaledValueToPercent(
            ch.time,
            min,
            max,
            scale,
            host.scaleExponent,
            host.scaleFn,
          );
          const pos = reversed ? 100 - cPct : cPct;
          chapterLefts.push(`${pos}%`);
          return html`<span
            class="chapter"
            part="chapter"
            title=${ch.label}
          ></span>`;
        })}
      </div>`
    : nothing;
}

/** Runs part 4 of renderTrackSection, split out to keep each function short. */
function renderTrackSectionPart4(
  marks: NormalizedSliderMark[],
  min: number,
  max: number,
  scale: 'linear' | 'log' | 'power' | 'custom',
  host: SliderHost,
  orientation: 'horizontal' | 'vertical',
  reversed: boolean,
  markStyles: Record<string, string>[],
): any {
  return marks.length > 0
    ? html`<div class="marks" part="marks" aria-hidden="true">
        ${marks.map((mark) => {
          const mPct = scaledValueToPercent(
            mark.rawValue,
            min,
            max,
            scale,
            host.scaleExponent,
            host.scaleFn,
          );
          const markStyleMap: Record<string, string> =
            orientation === 'vertical'
              ? reversed
                ? { top: `${mPct}%`, transform: 'translate(-50%, -50%)' }
                : { bottom: `${mPct}%` }
              : reversed
                ? { left: `${100 - mPct}%` }
                : { left: `${mPct}%` };
          markStyles.push(markStyleMap);
          return html`<span
            class="mark"
            part="mark"
            title=${mark.label || formatRawValue(host, mark.rawValue, false)}
          ></span>`;
        })}
      </div>`
    : nothing;
}

/** Runs part 3 of renderTrackSection, split out to keep each function short. */
function renderTrackSectionPart3(
  bufferedRanges: WarSliderBufferedRange[],
  min: number,
  max: number,
  scale: 'linear' | 'log' | 'power' | 'custom',
  host: SliderHost,
  orientation: 'horizontal' | 'vertical',
  reversed: boolean,
  bufferedStyles: Record<string, string>[],
): any {
  return bufferedRanges.length > 0
    ? html`<div class="buffered-ranges" part="buffered" aria-hidden="true">
        ${bufferedRanges.map((b) => {
          const startPct = scaledValueToPercent(
            b.start,
            min,
            max,
            scale,
            host.scaleExponent,
            host.scaleFn,
          );
          const endPct = scaledValueToPercent(
            b.end,
            min,
            max,
            scale,
            host.scaleExponent,
            host.scaleFn,
          );
          const spanPct = Math.max(0, endPct - startPct);
          const bStyleMap: Record<string, string> =
            orientation === 'vertical'
              ? reversed
                ? { top: `${startPct}%`, height: `${spanPct}%` }
                : { bottom: `${startPct}%`, height: `${spanPct}%` }
              : reversed
                ? { right: `${startPct}%`, width: `${spanPct}%` }
                : { left: `${startPct}%`, width: `${spanPct}%` };
          bufferedStyles.push(bStyleMap);
          return html`<span
            class="buffered-range"
            part="buffered-range"
          ></span>`;
        })}
      </div>`
    : nothing;
}

/** Runs part 2 of renderTrackSection, split out to keep each function short. */
function renderTrackSectionPart2(
  zones: NormalizedSliderZone[],
  min: number,
  max: number,
  scale: 'linear' | 'log' | 'power' | 'custom',
  host: SliderHost,
  orientation: 'horizontal' | 'vertical',
  reversed: boolean,
  zoneStyles: Record<string, string>[],
): any {
  return zones.length > 0
    ? html`<div class="zones" part="zones" aria-hidden="true">
        ${zones.map((z) => {
          const fromPct = scaledValueToPercent(
            z.from,
            min,
            max,
            scale,
            host.scaleExponent,
            host.scaleFn,
          );
          const toPct = scaledValueToPercent(
            z.to,
            min,
            max,
            scale,
            host.scaleExponent,
            host.scaleFn,
          );
          const spanPct = Math.max(0, toPct - fromPct);
          const zStyleMap: Record<string, string> =
            orientation === 'vertical'
              ? reversed
                ? { top: `${fromPct}%`, height: `${spanPct}%` }
                : { bottom: `${fromPct}%`, height: `${spanPct}%` }
              : reversed
                ? { right: `${fromPct}%`, width: `${spanPct}%` }
                : { left: `${fromPct}%`, width: `${spanPct}%` };
          zoneStyles.push(zStyleMap);
          return html`<span
            class="zone"
            part="zone"
            data-tone=${z.tone}
            title=${z.label}
          ></span>`;
        })}
      </div>`
    : nothing;
}

/** Runs part 1 of renderTrackSection, split out to keep each function short. */
function renderTrackSectionPart1(
  markers: NormalizedSliderMarker[],
  min: number,
  max: number,
  scale: 'linear' | 'log' | 'power' | 'custom',
  host: SliderHost,
  orientation: 'horizontal' | 'vertical',
  reversed: boolean,
  markerStyles: Record<string, string>[],
): any {
  return markers.length > 0
    ? html`<div class="markers" part="markers" aria-hidden="true">
        ${markers.map((marker) => {
          const mPct = scaledValueToPercent(
            marker.rawValue,
            min,
            max,
            scale,
            host.scaleExponent,
            host.scaleFn,
          );
          const markerStyleMap: Record<string, string> =
            orientation === 'vertical'
              ? reversed
                ? { top: `${mPct}%`, transform: 'translate(-50%, -50%)' }
                : { bottom: `${mPct}%` }
              : reversed
                ? { left: `${100 - mPct}%` }
                : { left: `${mPct}%` };
          markerStyles.push(markerStyleMap);
          return html`<span
            class="marker"
            part="marker"
            data-kind=${marker.kind}
            title=${marker.label || String(marker.rawValue)}
          >
            <span class="marker-pin"></span>
            ${
              marker.label
                ? html`<span
                    class="marker-label"
                    part="marker-label"
                    title=${marker.label}
                    >${host.renderBidi(
                      marker.label,
                      host.formatVisualText(marker.label, {
                        abbreviate: true,
                      }),
                    )}</span
                  >`
                : nothing
            }
          </span>`;
        })}
      </div>`
    : nothing;
}
