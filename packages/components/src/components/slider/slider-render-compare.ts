import { html, nothing, render } from 'lit';
import type { SliderHost } from './slider-host.js';

import type { ThumbAndOverlaysResult } from './slider-render-thumb.js';
import { handleTrackPointerMove, handleTrackPointerUp, handleTrackLostPointerCapture, handleCancelDrag } from './slider-drag.js';
import { handleTrackPointerDown } from './slider-pointer.js';
import { handleCancelHold } from './slider-hold.js';

/** Renders the before/after image comparison stage for compareImages mode. */
export function renderCompareStage(host: SliderHost, overlays: ThumbAndOverlaysResult) {
  const {
    compareCfg, compareBeforeAlt, compareAfterAlt,
    compareBeforeLabel, compareAfterLabel, thumbElementNode,
  } = overlays;
  return html`<div class="track-column">
        <div
          class="compare-stage"
          part="compare"
          @pointerenter=${() => {
            host.isHovering = true;
          }}
          @pointerleave=${() => {
            host.isHovering = false;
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
          <div class="compare-layer" part="compare-before">
            <slot name="before">
              ${compareCfg.beforeSrc
                ? html`<img
                    src=${compareCfg.beforeSrc}
                    alt=${compareBeforeAlt}
                  />`
                : nothing}
            </slot>
          </div>
          <div
            class="compare-layer"
            part="compare-after"
          >
            <slot name="after">
              ${compareCfg.afterSrc
                ? html`<img
                    src=${compareCfg.afterSrc}
                    alt=${compareAfterAlt}
                  />`
                : nothing}
            </slot>
          </div>
          <span
            class="compare-label"
            part="compare-before-label"
            data-side="before"
            >${compareBeforeLabel}</span
          >
          <span
            class="compare-label"
            part="compare-after-label"
            data-side="after"
            >${compareAfterLabel}</span
          >
          <div
            class="compare-divider"
            part="compare-divider"
          >
            ${thumbElementNode}
          </div>
        </div>
      </div>`;
}
