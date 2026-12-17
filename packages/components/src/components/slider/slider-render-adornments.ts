import { html, nothing, render } from 'lit';
import {
  scaledValueToPercent,
  type NormalizedSliderZone,
  type WarSliderTick,
} from './slider-model.js';
import type { SliderHost } from './slider-host.js';

import type { CoreRenderContext } from './slider-render-context.js';
import type { DataAndAriaContext } from './slider-render-data.js';

/** Renders histogram, preview strip, ticks, zone labels, and end labels. */
export function renderAdornments(
  host: SliderHost,
  core: CoreRenderContext,
  data: DataAndAriaContext,
) {
  const {
    min,
    max,
    scale,
    pct,
    orientation,
    reversed,
    sizeTier,
    ticks,
    zones,
    currentZone,
  } = core;
  const {
    hist,
    hasHistogram,
    previewItems,
    previewText,
    hasPreview,
    showEndLabels,
    startEndText,
    endEndText,
  } = data;
  const histogramNode = hasHistogram
    ? html`<div class="histogram" part="histogram" aria-hidden="true">
        <svg
          class="histogram-svg"
          viewBox=${`0 0 ${hist.heights.length * 10} 36`}
          preserveAspectRatio="none"
        >
          ${hist.heights.map((h, idx) => {
            const barPct = ((idx + 0.5) / hist.heights.length) * 100;
            const active = reversed ? 100 - barPct <= pct : barPct <= pct;
            const barH = Math.max(2, Math.round(h * 34));
            return html`<rect
              class="histogram-bar" part="histogram-bar" x=${idx * 10 + 1} y=${36 - barH} width="8"
              height=${barH} rx="1" ?data-active=${active}
            ></rect>`;
          })}
        </svg>
      </div>`
    : nothing;

  const { tickLefts, previewNode } = renderAdornmentsPart2(
    hasPreview,
    previewItems,
    reversed,
    pct,
    previewText,
  );
  const { ticksNode, zoneLabelLefts, zoneLabelsNode } = renderAdornmentsPart3(
    ticks,
    orientation,
    host,
    reversed,
    tickLefts,
    zones,
    min,
    max,
    scale,
    currentZone,
  );

  const endLabelsNode = renderAdornmentsPart7(
    showEndLabels,
    orientation,
    sizeTier,
    startEndText,
    host,
    endEndText,
  );
  return {
    histogramNode,
    previewNode,
    tickLefts,
    ticksNode,
    zoneLabelLefts,
    zoneLabelsNode,
    endLabelsNode,
  };
}

export type AdornmentsResult = ReturnType<typeof renderAdornments>;

/** Runs part 7 of renderAdornments, split out to keep each function short. */
function renderAdornmentsPart7(
  showEndLabels: boolean,
  orientation: "horizontal" | "vertical",
  sizeTier: "full" | "compact" | "minimal",
  startEndText: string,
  host: SliderHost,
  endEndText: string,
) {
  return renderAdornmentsPart6(
    showEndLabels,
    orientation,
    sizeTier,
    startEndText,
    host,
    endEndText,
  );
}

/** Runs part 6 of renderAdornments, split out to keep each function short. */
function renderAdornmentsPart6(
  showEndLabels: boolean,
  orientation: "horizontal" | "vertical",
  sizeTier: "full" | "compact" | "minimal",
  startEndText: string,
  host: SliderHost,
  endEndText: string,
) {
  return renderAdornmentsPart5(
    showEndLabels,
    orientation,
    sizeTier,
    startEndText,
    host,
    endEndText,
  );
}

/** Runs part 5 of renderAdornments, split out to keep each function short. */
function renderAdornmentsPart5(
  showEndLabels: boolean,
  orientation: "horizontal" | "vertical",
  sizeTier: "full" | "compact" | "minimal",
  startEndText: string,
  host: SliderHost,
  endEndText: string,
) {
  return renderAdornmentsPart4(
    showEndLabels,
    orientation,
    sizeTier,
    startEndText,
    host,
    endEndText,
  );
}

/** Runs part 4 of renderAdornments, split out to keep each function short. */
function renderAdornmentsPart4(
  showEndLabels: boolean,
  orientation: 'horizontal' | 'vertical',
  sizeTier: 'full' | 'compact' | 'minimal',
  startEndText: string,
  host: SliderHost,
  endEndText: string,
) {
  return showEndLabels && orientation === 'horizontal' && sizeTier !== 'minimal'
    ? html`<div class="end-labels" part="end-labels" aria-hidden="true">
        <span class="min-label" part="min-label" title=${startEndText}
          >${host.renderBidi(
            startEndText,
            host.formatVisualText(startEndText, {
              translated: !host.minLabel,
            }),
          )}</span
        >
        <span class="max-label" part="max-label" title=${endEndText}
          >${host.renderBidi(
            endEndText,
            host.formatVisualText(endEndText, {
              translated: !host.maxLabel,
            }),
          )}</span
        >
      </div>`
    : nothing;
}

/** Runs part 3 of renderAdornments, split out to keep each function short. */
function renderAdornmentsPart3(
  ticks: WarSliderTick[],
  orientation: "horizontal" | "vertical",
  host: SliderHost,
  reversed: boolean,
  tickLefts: string[],
  zones: NormalizedSliderZone[],
  min: number,
  max: number,
  scale: "linear" | "log" | "power" | "custom",
  currentZone: NormalizedSliderZone | null,
) {
  const ticksNode =
    ticks.length > 0 && orientation === 'horizontal'
      ? html`<div
          class="ticks" part="ticks"
          data-position=${host.tickPosition === 'above' ? 'above' : 'below'} aria-hidden="true"
        >
          ${ticks.map((tick) => {
            const pos = reversed ? 100 - tick.percent : tick.percent;
            tickLefts.push(`${pos}%`);
            return html`<span
              class="tick" part="tick" ?data-minor=${!tick.major}
            >
              <span class="tick-line"></span>
              ${
                tick.major && tick.showLabel
                  ? html`<span class="tick-label" part="tick-label"
                      >${host.renderBidi(
                        tick.label,
                        host.formatVisualText(tick.label, { translated: true }),
                      )}</span
                    >`
                  : nothing
              }
            </span>`;
          })}
        </div>`
      : nothing;

  const zoneLabelLefts: string[] = [];
  const zoneLabelsNode = renderAdornmentsPart1(
    zones,
    orientation,
    min,
    max,
    scale,
    host,
    reversed,
    currentZone,
    zoneLabelLefts,
  );
  return { ticksNode, zoneLabelLefts, zoneLabelsNode };
}

/** Runs part 2 of renderAdornments, split out to keep each function short. */
function renderAdornmentsPart2(
  hasPreview: boolean,
  previewItems: readonly { label?: string; value?: number; image?: string; }[],
  reversed: boolean,
  pct: number,
  previewText: string,
) {
  const previewNode = hasPreview
    ? html`<div class="preview" part="preview" aria-hidden="true">
        ${
          previewItems.length > 0
            ? previewItems.map((item, idx) => {
                const segStart = (idx / previewItems.length) * 100;
                const segEnd = ((idx + 1) / previewItems.length) * 100;
                const posPct = reversed ? 100 - pct : pct;
                const active =
                  posPct >= segStart &&
                  (posPct < segEnd ||
                    (idx === previewItems.length - 1 && posPct <= 100));
                return html`<span
                  class="preview-item" part="preview-item" ?data-active=${active}
                  title=${item.label || ''}
                >
                  ${
                    item.image
                      ? html`<img
                          class="preview-img" src=${item.image} alt=""
                        />`
                      : html`<span class="preview-text"
                          >${item.label ?? ''}</span
                        >`
                  }
                </span>`;
              })
            : html`<span class="preview-item" part="preview-item"
                ><span class="preview-text">${previewText}</span></span
              >`
        }
      </div>`
    : nothing;

  const tickLefts: string[] = [];
  return { tickLefts, previewNode };
}

/** Runs part 1 of renderAdornments, split out to keep each function short. */
function renderAdornmentsPart1(
  zones: NormalizedSliderZone[],
  orientation: "horizontal" | "vertical",
  min: number,
  max: number,
  scale: "linear" | "log" | "power" | "custom",
  host: SliderHost,
  reversed: boolean,
  currentZone: NormalizedSliderZone | null,
  zoneLabelLefts: string[],
) {
  return zones.some((z) => z.label) && orientation === 'horizontal'
    ? html`<div class="zone-labels" part="zone-labels" aria-hidden="true">
        ${zones.map((z) => {
          if (!z.label) return nothing;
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
          const midPct = (fromPct + toPct) / 2;
          const pos = reversed ? 100 - midPct : midPct;
          const active = currentZone === z;
          zoneLabelLefts.push(`${pos}%`);
          return html`<span
            class="zone-label" part="zone-label" title=${z.label} ?data-active=${active}
            >${host.renderBidi(
              z.label,
              host.formatVisualText(z.label, { abbreviate: true }),
            )}</span
          >`;
        })}
      </div>`
    : nothing;
}
