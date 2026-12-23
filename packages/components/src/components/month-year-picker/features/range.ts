/**
 * MonthYearPicker range selection popup (dual-panel calendar, hover preview,
 * range presets, start/end text inputs, and span length indicator).
 * Roadmap IDs: MONT-A03-F01, MONT-A03-F02, MONT-A03-F03, MONT-A03-F04,
 * MONT-A03-F05, MONT-A03-F06, MONT-A03-F07, MONT-A03-F08, MONT-A03-F09, MONT-A03-F10.
 */
import { html, nothing } from 'lit';
import {
  computeInclusiveSpanLength,
  rangeValuesEqual,
} from '../month-year-picker-range.js';
import type { WarMonthYearPicker } from '../war-month-year-picker.js';
import { internal, type RangeHost } from './range-host.js';
import { renderRangePanel } from './range-panel.js';

export function render(host: WarMonthYearPicker) {
  const { refDate, self, effectivePanels, spanText, limitState }: { refDate: Date; self: RangeHost; effectivePanels: number; spanText: string; limitState: string; } = computeSelf(host);

  return html`
    ${
      applyRenderOfRenderRest(host, refDate, self)
    }
    ${
      applyRenderOfRenderMain(host, self)
    }
    <div
      class="myp-panels"
      data-panels=${String(effectivePanels)}
      @pointerup=${(e: PointerEvent) => {
        if (self._dragging && e.target === e.currentTarget) {
          self._handleRangePointerUp(null);
        }
      }}
    >
      ${renderRangePanel(host, 0)}
      ${effectivePanels === 2 ? renderRangePanel(host, 1) : nothing}
    </div>
    ${
      host.showSpanLength && spanText
        ? html`
            <div class="myp-range-bar">
              <span class="myp-span-indicator" data-limit-state=${limitState}>
                ${spanText}
              </span>
            </div>
          `
        : nothing
    }
    <div class="sr-only" role="status" aria-live="polite">
      ${self._liveAnnouncement}
    </div>
  `;
}

/** Applies render of render rest for render. */
function applyRenderOfRenderRest(host: WarMonthYearPicker, refDate: Date, self: RangeHost) {
  return host.presets && host.presets.length > 0
    ? html`
            <div class="myp-presets" role="group" aria-label="Range presets">
              ${host.presets.map((p) => {
      const resolved = p.resolve(refDate);
      const isActive = rangeValuesEqual(
        self._activeRange(),
        resolved,
        host.granularity
      );
      return html`
                  <button
                    type="button"
                    class="myp-preset-btn"
                    data-preset-id=${p.id}
                    aria-pressed=${isActive ? 'true' : 'false'}
                    @click=${() => host.applyPreset(p.id)}
                  >
                    ${p.label}
                  </button>
                `;
    })}
            </div>
          `
    : nothing;
}

/** Computes self for render. */
function computeSelf(host: WarMonthYearPicker) {
  const self = internal(host);
  const active = self._draftRange ?? self._activeRange();
  const preview = host.rangeHoverPreview &&
    self._draftRange?.start &&
    self._draftRange.end === null &&
    self._hoverPoint
    ? self._computePreviewRange(self._draftRange.start, self._hoverPoint)
    : null;
  const displayRange = preview ?? active;
  const spanLen = displayRange
    ? computeInclusiveSpanLength(displayRange, host.granularity)
    : null;

  let limitState: 'ok' | 'under-min' | 'over-max' = 'ok';
  if (spanLen !== null) {
    if (host.minSpan !== null && spanLen < host.minSpan) {
      limitState = 'under-min';
    } else if (host.maxSpan !== null && spanLen > host.maxSpan) {
      limitState = 'over-max';
    }
  }

  const spanText = spanLen !== null
    ? host.formatSpanLength
      ? host.formatSpanLength(spanLen, host.granularity, limitState)
      : `${spanLen} ${host.granularity === 'year' ? (spanLen === 1 ? 'year' : 'years') : spanLen === 1 ? 'month' : 'months'}`
    : '';

  const refDate = host.presetReferenceDate ?? self._now();
  const effectivePanels = host.panels === 2 &&
    (!host.responsivePanels || self.hostWidth === 0 || self.hostWidth >= 560)
    ? 2
    : 1;
  return { refDate, self, effectivePanels, spanText, limitState };
}

/** Applies render of render main for render. */
function applyRenderOfRenderMain(host: WarMonthYearPicker, self: RangeHost) {
  return host.showInputs
    ? html`
            <div class="myp-range-inputs">
              <input
                type="text"
                class="myp-range-input"
                data-range-input="start"
                aria-label="Range start"
                aria-invalid=${self._rangeStartError ? 'true' : 'false'}
                placeholder=${host.inputFormat}
                .value=${self._rangeStartInput}
                @input=${(e: Event) => {
        self._rangeStartInput = (e.target as HTMLInputElement).value;
        self._rangeStartError = '';
      } }
                @blur=${() => self._handleRangeInputCommit('start')}
                @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Enter') self._handleRangeInputCommit('start');
      } }
              />
              <span>–</span>
              <input
                type="text"
                class="myp-range-input"
                data-range-input="end"
                aria-label="Range end"
                aria-invalid=${self._rangeEndError ? 'true' : 'false'}
                placeholder=${host.inputFormat}
                .value=${self._rangeEndInput}
                @input=${(e: Event) => {
        self._rangeEndInput = (e.target as HTMLInputElement).value;
        self._rangeEndError = '';
      } }
                @blur=${() => self._handleRangeInputCommit('end')}
                @keydown=${(e: KeyboardEvent) => {
        if (e.key === 'Enter') self._handleRangeInputCommit('end');
      } }
              />
            </div>
          `
    : nothing;
}

export * from '../month-year-picker-range-keyboard-input.js';
export * from '../month-year-picker-range-drag.js';
export * from '../month-year-picker-range-hover.js';
export { _handleRangeCellPick } from '../month-year-picker-range-draft.js';
