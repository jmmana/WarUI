import { html, nothing, render } from 'lit';
import {
  describeArcPath,
  polarToCartesian,
  resolveArcAngles,
} from './slider-model.js';
import type { SliderHost } from './slider-host.js';

import type { CoreRenderContext } from './slider-render-context.js';
import type { DataAndAriaContext } from './slider-render-data.js';
import { handleThumbFocus, handleThumbBlur } from './slider-popover.js';
import { handleThumbKeyUp } from './slider-keyboard-release.js';
import { handleThumbKeyDown } from './slider-keyboard.js';
import {
  handleTrackPointerMove,
  handleTrackPointerUp,
  handleTrackLostPointerCapture,
  handleCancelDrag,
} from './slider-drag.js';
import { handleTrackPointerDown } from './slider-pointer.js';
import { getTestId } from './slider-reliability-ops.js';
import { handleCancelHold } from './slider-hold.js';

/** Renders the circular/arc SVG slider mode when shape is arc or circle. */
export function renderArcSection(
  host: SliderHost,
  core: CoreRenderContext,
  data: DataAndAriaContext,
) {
  const {
    min,
    max,
    pct,
    reversed,
    formatted,
    spoken,
    accessibleName,
    keyShortcuts,
    thumbPosinset,
    thumbSetsize,
    fillMode,
    size,
    thumbShape,
    shape,
    isArc,
    thumbInner,
    thumbHasContent,
    thumbLabelledBy,
  } = core;
  const { isBusyState, isInvalidState, describedBy } = data;
  let arcNode: unknown = nothing;
  let arcSizePx = 160;
  let arcThumbStyleMap: Record<string, string> = {};
  if (isArc) {
    let { railPath, strokeW, fillPath } = renderArcSectionPart5(
      arcSizePx,
      arcThumbStyleMap,
      shape,
      host,
      pct,
      reversed,
      fillMode,
      size,
    );

    arcNode = html`
      <div
        class="arc-wrap" part="arc"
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
        <svg class="arc-svg" viewBox="0 0 100 100" aria-hidden="true">
          <path
            class="arc-rail" part="arc-rail" d=${railPath} stroke-width=${strokeW}
          ></path>
          ${renderArcSectionPart2(fillPath, strokeW)}
        </svg>
        <div class="arc-readout" part="arc-readout" aria-hidden="true">
          <span class="arc-value">${formatted}</span>
          ${
            host.label
              ? html`<span class="arc-label">${host.label}</span>`
              : nothing
          }
        </div>
        <div
          class="thumb" part="thumb" data-testid=${getTestId(host, 'thumb')} role="slider"
          data-shape=${thumbShape} ?data-has-content=${thumbHasContent}
          tabindex=${host.disabled || host.print ? -1 : 0}
          aria-label=${host.ariaLabelledby ? nothing : accessibleName}
          aria-labelledby=${thumbLabelledBy} aria-describedby=${describedBy} aria-valuemin=${min}
          aria-valuemax=${max} aria-valuenow=${host.internalRaw} aria-valuetext=${spoken}
          aria-disabled=${host.disabled ? 'true' : nothing}
          aria-readonly=${host.readOnly ? 'true' : nothing}
          aria-required=${host.required ? 'true' : nothing}
          aria-invalid=${isInvalidState ? 'true' : nothing}
          aria-busy=${isBusyState ? 'true' : nothing} aria-posinset=${thumbPosinset}
          aria-setsize=${thumbSetsize} aria-keyshortcuts=${keyShortcuts || nothing}
          @focus=${() => handleThumbFocus(host)} @blur=${() => handleThumbBlur(host)}
          @keydown=${(e: KeyboardEvent) => handleThumbKeyDown(host, e)}
          @keyup=${(e: KeyboardEvent) => handleThumbKeyUp(host, e)}
        >
          ${thumbInner.node}
        </div>
      </div>
    `;
  }
  return { arcNode, arcSizePx, arcThumbStyleMap };
}

export type ArcSectionResult = ReturnType<typeof renderArcSection>;

/** Runs part 5 of renderArcSection, split out to keep each function short. */
function renderArcSectionPart5(
  arcSizePx: number,
  arcThumbStyleMap: Record<string, string>,
  shape: "linear" | "circle" | "arc",
  host: SliderHost,
  pct: number,
  reversed: boolean,
  fillMode: "none" | "start" | "origin",
  size: "sm" | "md" | "lg",
): { railPath: any; strokeW: any; fillPath: any } {
  return renderArcSectionPart4(
    arcSizePx,
    arcThumbStyleMap,
    shape,
    host,
    pct,
    reversed,
    fillMode,
    size,
  );
}

/** Runs part 4 of renderArcSection, split out to keep each function short. */
function renderArcSectionPart4(
  arcSizePx: number,
  arcThumbStyleMap: Record<string, string>,
  shape: "linear" | "circle" | "arc",
  host: SliderHost,
  pct: number,
  reversed: boolean,
  fillMode: "none" | "start" | "origin",
  size: "sm" | "md" | "lg",
): { railPath: any; strokeW: any; fillPath: any } {
  return renderArcSectionPart3(
    arcSizePx,
    arcThumbStyleMap,
    shape,
    host,
    pct,
    reversed,
    fillMode,
    size,
  );
}

/** Runs part 3 of renderArcSection, split out to keep each function short. */
function renderArcSectionPart3(
  arcSizePx: number,
  arcThumbStyleMap: Record<string, string>,
  shape: "linear" | "circle" | "arc",
  host: SliderHost,
  pct: number,
  reversed: boolean,
  fillMode: "none" | "start" | "origin",
  size: "sm" | "md" | "lg",
) {
  let railPath;
  let strokeW;
  let fillPath;
  ({ railPath, strokeW, fillPath, arcSizePx, arcThumbStyleMap } =
    renderArcSectionPart1(
      shape,
      host,
      pct,
      reversed,
      fillMode,
      arcSizePx,
      size,
      arcThumbStyleMap,
    ));
  return { railPath, strokeW, fillPath };
}

/** Runs part 2 of renderArcSection, split out to keep each function short. */
function renderArcSectionPart2(fillPath: any, strokeW: any): any {
  return fillPath
    ? html`<path
        class="arc-fill" part="arc-fill" d=${fillPath} stroke-width=${strokeW}
      ></path>`
    : nothing;
}

/** Runs part 1 of renderArcSection, split out to keep each function short. */
function renderArcSectionPart1(
  shape: 'linear' | 'circle' | 'arc',
  host: SliderHost,
  pct: number,
  reversed: boolean,
  fillMode: 'none' | 'start' | 'origin',
  arcSizePx: number,
  size: 'sm' | 'md' | 'lg',
  arcThumbStyleMap: Record<string, string>,
) {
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
  arcSizePx =
    Number.isFinite(host.arcSize) && host.arcSize > 0 ? host.arcSize : 160;
  const strokeW = size === 'sm' ? 5 : size === 'lg' ? 10 : 7;
  arcThumbStyleMap = { left: `${thumbPt.x}%`, top: `${thumbPt.y}%` };
  return { railPath, strokeW, fillPath, arcSizePx, arcThumbStyleMap };
}
