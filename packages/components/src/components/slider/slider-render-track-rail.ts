import { html, nothing } from 'lit';
import { scaledValueToPercent } from './slider-model.js';
import type { SliderHost } from './slider-host.js';
import type { CoreRenderContext } from './slider-render-context.js';
import type { ThumbAndOverlaysResult } from './slider-render-thumb.js';
import { getTestId } from './slider-reliability-ops.js';
import type { TrackStyleLists } from './slider-render-track.js';

/** Renders the rail with its media, buffered ranges, zones and fill. */
export function renderTrackRail(host: SliderHost, core: CoreRenderContext, overlays: ThumbAndOverlaysResult, lists: TrackStyleLists) {
  const { showCheckerboard, trackMedia, fillMode, gradientAttr } = core;
  return html`<div
          class="rail"
          part="rail"
          ?data-checkerboard=${showCheckerboard}
        >
          ${trackMedia.kind !== 'none' && trackMedia.kind !== 'checkerboard'
            ? html`<div
                class="rail-media"
                data-kind=${trackMedia.kind}
                aria-hidden="true"
              ></div>`
            : nothing}
          ${renderTrackBuffered(host, overlays, core, lists)}
          ${renderTrackZones(host, core, lists)}
          ${fillMode !== 'none'
            ? html`<div
                class="fill"
                part="fill"
                data-testid=${getTestId(host, 'fill')}
                data-gradient=${gradientAttr}
              ></div>`
            : nothing}
        </div>`;
}

/** Renders the buffered ranges of the rail. */
export function renderTrackBuffered(host: SliderHost, overlays: ThumbAndOverlaysResult, core: CoreRenderContext, lists: TrackStyleLists) {
  const { bufferedRanges } = overlays;
  const { min, max, scale, orientation, reversed } = core;
  const { bufferedStyles } = lists;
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

/** Renders the colored zones of the rail. */
export function renderTrackZones(host: SliderHost, core: CoreRenderContext, lists: TrackStyleLists) {
  const { zones, min, max, scale, orientation, reversed } = core;
  const { zoneStyles } = lists;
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
