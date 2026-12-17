import { html, nothing } from 'lit';
import { scaledValueToPercent } from './slider-model.js';
import type { SliderHost } from './slider-host.js';
import type { CoreRenderContext } from './slider-render-context.js';
import type { ThumbAndOverlaysResult } from './slider-render-thumb.js';
import { formatRawValue } from './slider-format.js';
import type { TrackStyleLists } from './slider-render-track.js';

/** Renders the chapter ticks of a media slider. */
export function renderTrackChapters(host: SliderHost, overlays: ThumbAndOverlaysResult, core: CoreRenderContext, lists: TrackStyleLists) {
  const { chapters } = overlays;
  const { min, max, scale, reversed } = core;
  const { chapterLefts } = lists;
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

/** Renders the marks along the track. */
export function renderTrackMarks(host: SliderHost, core: CoreRenderContext, lists: TrackStyleLists) {
  const { marks, min, max, scale, orientation, reversed } = core;
  const { markStyles } = lists;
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

/** Renders the markers with their pins and labels. */
export function renderTrackMarkers(host: SliderHost, core: CoreRenderContext, lists: TrackStyleLists) {
  const { markers, min, max, scale, orientation, reversed } = core;
  const { markerStyles } = lists;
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
                  ${marker.label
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
                    : nothing}
                </span>`;
              })}
            </div>`
          : nothing;
}

/** Renders the marker that shows the last confirmed value. */
export function renderTrackPendingMarker(overlays: ThumbAndOverlaysResult) {
  const { showPendingMarker } = overlays;
  return showPendingMarker
          ? html`<span
              class="pending-marker"
              part="pending-marker"
              aria-hidden="true"
            ></span>`
          : nothing;
}
