import { html, nothing } from 'lit';
import { describeArcPath, polarToCartesian, resolveArcAngles } from './slider-model.js';
import type { SliderHost } from './slider-host.js';

import type { CoreRenderContext } from './slider-render-context.js';
import type { DataAndAriaContext } from './slider-render-data.js';
import { handleThumbFocus, handleThumbBlur } from './slider-thumb-focus.js';
import { handleThumbKeyUp } from './slider-keyboard-release.js';
import { handleThumbKeyDown } from './slider-keyboard.js';
import { handleTrackPointerMove, handleTrackPointerUp, handleTrackLostPointerCapture, handleCancelDrag } from './slider-drag.js';
import { handleTrackPointerDown } from './slider-pointer.js';
import { getTestId } from './slider-reliability-ops.js';
import { handleCancelHold } from './slider-optional-calls.js';

/** Renders the circular/arc SVG slider mode when shape is arc or circle. */
export function renderArcSection(host: SliderHost, core: CoreRenderContext, data: DataAndAriaContext) {
  const { isArc } = core;
  let arcNode: unknown = nothing;
  let arcSizePx = 160;
  let arcThumbStyleMap: Record<string, string> = {};
  if (isArc) {
    const { railPath, fillPath, strokeW, sizePx, thumbStyleMap } = computeArcGeometry(host, core);
    arcSizePx = sizePx;
    arcThumbStyleMap = thumbStyleMap;

    arcNode = renderArcNode(host, core, data, railPath, strokeW, fillPath);
  }
  return { arcNode, arcSizePx, arcThumbStyleMap };
}

/** Renders the arc wrapper with its rail, readout and thumb. */
function renderArcNode(host: SliderHost, core: CoreRenderContext, data: DataAndAriaContext, railPath: string, strokeW: number, fillPath: string) {
  return html`
      <div
        class="arc-wrap"
        part="arc"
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
        ${renderArcSvg(railPath, strokeW, fillPath)}
        ${renderArcReadout(host, core)}
        ${renderArcThumb(host, core, data)}
      </div>
    `;
}

/** Renders the rail and fill paths of the arc. */
function renderArcSvg(railPath: string, strokeW: number, fillPath: string) {
  return html`<svg
          class="arc-svg"
          viewBox="0 0 100 100"
          aria-hidden="true"
        >
          <path
            class="arc-rail"
            part="arc-rail"
            d=${railPath}
            stroke-width=${strokeW}
          ></path>
          ${fillPath
            ? html`<path
                class="arc-fill"
                part="arc-fill"
                d=${fillPath}
                stroke-width=${strokeW}
              ></path>`
            : nothing}
        </svg>`;
}

/** Renders the value and label shown in the middle of the arc. */
function renderArcReadout(host: SliderHost, core: CoreRenderContext) {
  const { formatted } = core;
  return html`<div class="arc-readout" part="arc-readout" aria-hidden="true">
          <span class="arc-value">${formatted}</span>
          ${host.label
            ? html`<span class="arc-label">${host.label}</span>`
            : nothing}
        </div>`;
}

/** Renders the focusable thumb of the arc slider. */
function renderArcThumb(host: SliderHost, core: CoreRenderContext, data: DataAndAriaContext) {
  const { thumbShape, thumbHasContent, accessibleName, thumbLabelledBy, min, max, spoken, thumbPosinset, thumbSetsize, keyShortcuts, thumbInner } = core;
  const { describedBy, isInvalidState, isBusyState } = data;
  return html`<div
          class="thumb"
          part="thumb"
          data-testid=${getTestId(host, 'thumb')}
          role="slider"
          data-shape=${thumbShape}
          ?data-has-content=${thumbHasContent}
          tabindex=${host.disabled || host.print ? -1 : 0}
          aria-label=${host.ariaLabelledby ? nothing : accessibleName}
          aria-labelledby=${thumbLabelledBy}
          aria-describedby=${describedBy}
          aria-valuemin=${min}
          aria-valuemax=${max}
          aria-valuenow=${host.internalRaw}
          aria-valuetext=${spoken}
          aria-disabled=${host.disabled ? 'true' : nothing}
          aria-readonly=${host.readOnly ? 'true' : nothing}
          aria-required=${host.required ? 'true' : nothing}
          aria-invalid=${isInvalidState ? 'true' : nothing}
          aria-busy=${isBusyState ? 'true' : nothing}
          aria-posinset=${thumbPosinset}
          aria-setsize=${thumbSetsize}
          aria-keyshortcuts=${keyShortcuts || nothing}
          @focus=${() => handleThumbFocus(host)}
          @blur=${() => handleThumbBlur(host)}
          @keydown=${(e: KeyboardEvent) => handleThumbKeyDown(host, e)}
          @keyup=${(e: KeyboardEvent) => handleThumbKeyUp(host, e)}
        >
          ${thumbInner.node}
        </div>`;
}

/** Computes the rail and fill paths, stroke width, size and thumb position of the arc. */
function computeArcGeometry(host: SliderHost, core: CoreRenderContext) {
  const { shape, pct, reversed, fillMode, size } = core;
  const angles = resolveArcAngles(shape, host.startAngle, host.endAngle);
    const ratio = pct / 100;
    const visualRatio = reversed ? 1 - ratio : ratio;
    const cx = 50;
    const cy = 50;
    const radius = 40;
    const railPath = describeArcPath(
      cx,
      cy,
      radius,
      angles.startDeg,
      angles.endDeg,
    );
    const activeDeg = angles.startDeg + visualRatio * angles.sweepDeg;
    const fillStartDeg = reversed ? activeDeg : angles.startDeg;
    const fillEndDeg = reversed ? angles.endDeg : activeDeg;
    const fillPath =
      fillMode !== 'none'
        ? describeArcPath(cx, cy, radius, fillStartDeg, fillEndDeg)
        : '';
    const thumbPt = polarToCartesian(cx, cy, radius, activeDeg);
    const sizePx =
      Number.isFinite(host.arcSize) && host.arcSize > 0 ? host.arcSize : 160;
    const strokeW = size === 'sm' ? 5 : size === 'lg' ? 10 : 7;
    const thumbStyleMap = { left: `${thumbPt.x}%`, top: `${thumbPt.y}%` };
  return { railPath, fillPath, strokeW, sizePx, thumbStyleMap };
}

export type ArcSectionResult = ReturnType<typeof renderArcSection>;
