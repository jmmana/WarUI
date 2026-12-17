import { formatVisualMessage } from './slider-messages.js';
import { html, nothing } from 'lit';
import type { SliderHost } from './slider-host.js';

import type { CoreRenderContext } from './slider-render-context.js';
import type { DataAndAriaContext } from './slider-render-data.js';
import { getTestId } from './slider-reliability-ops.js';
import { handleSlotChange } from './slider-shadow-dom.js';

/** Renders text alternatives, print summary, debug/diagnostics panels, empty state, and reason note. */
export function renderFooterPanels(
  host: SliderHost,
  core: CoreRenderContext,
  data: DataAndAriaContext,
  printSummaryText: string,
) {
  const { activeReason } = core;
  return html`
      ${renderFooterAlternatives(host, core, printSummaryText, data)}

      ${renderFooterStatusNotes(host, data)}

      ${renderFooterDiagnostics(host)}

      ${renderFooterEmptyState(host, core)}

      ${activeReason
        ? html`<p class="reason" part="reason" id=${host.reasonId}>
            ${activeReason}
          </p>`
        : nothing}
    </div>
  `;
}

/** Renders the text alternative, print summary and screen-reader summaries. */
function renderFooterAlternatives(host: SliderHost, core: CoreRenderContext, printSummaryText: string, data: DataAndAriaContext) {
  const { textAlternativeContent, textAlternativeMode } = core;
  const { resolvedPreviewSummary, showEndLabels, resolvedMinLabel, resolvedMaxLabel } = data;
  return html`${textAlternativeContent
        ? html`<p
            class=${textAlternativeMode === 'visible'
              ? 'text-alternative'
              : 'sr-only'}
            part="text-alternative"
            id=${host.textAlternativeId}
          >
            ${textAlternativeContent}
          </p>`
        : nothing}

      <p class="print-summary" part="print-summary">${printSummaryText}</p>

      ${resolvedPreviewSummary
        ? html`<span class="sr-only" id=${host.previewSummaryId}
            >${resolvedPreviewSummary}</span
          >`
        : nothing}

      ${showEndLabels
        ? html`<span class="sr-only" id=${host.endLabelsId}
            >${host.getMessage('sliderRangeSummary', {
              min: resolvedMinLabel,
              max: resolvedMaxLabel,
            })}</span
          >`
        : nothing}`;
}

/** Renders the debug panel, data summary, partial-data notice and lazy-loading notice. */
function renderFooterStatusNotes(host: SliderHost, data: DataAndAriaContext) {
  const { dataSummaryText } = data;
  return html`${host.debug
        ? html`<pre
            class="debug-panel"
            part="debug"
            aria-label=${host.getMessage('sliderDebugTitle')}
          >${JSON.stringify(host.getState(), null, 2)}</pre>`
        : nothing}

      ${dataSummaryText
        ? html`<p
            class="data-summary"
            part="data-summary"
            id=${host.dataSummaryId}
            role="status"
            aria-live="polite"
          >
            ${dataSummaryText}
          </p>`
        : nothing}

      ${host.partialDataNotice
        ? html`<p
            class="partial-status"
            part="partial-status"
            role="status"
            aria-live="polite"
          >
            ${host.partialDataNotice}
          </p>`
        : nothing}

      ${host.lazyFeatureLoading
        ? html`<p
            class="lazy-placeholder"
            part="lazy-placeholder"
            role="status"
            aria-live="polite"
          >
            ${host.getMessage('sliderLazyLoading', {
              feature: host.lazyFeatureLoading,
            })}
          </p>`
        : nothing}`;
}

/** Renders the diagnostics panel when it is enabled. */
function renderFooterDiagnostics(host: SliderHost) {
  return host.diagnosticsPanel
        ? (() => {
            const report = host.diagnostics();
            return html`<section
              class="diagnostics-panel"
              part="diagnostics"
              data-testid=${getTestId(host, 'diagnostics')}
              id=${host.diagnosticsId}
              tabindex="0"
              role="region"
              aria-label=${host.getMessage('sliderDiagnosticsTitle')}
            >
              <div class="diagnostics-header">
                <strong>${host.getMessage('sliderDiagnosticsTitle')}</strong>
                <div class="diagnostics-actions">
                  <button
                    type="button"
                    class="action-btn"
                    @click=${() => host.replaySeed(host.lastDiagnosticsSeed)}
                  >
                    ${host.getMessage('sliderDiagnosticsReplay')}
                  </button>
                  <button
                    type="button"
                    class="action-btn"
                    @click=${() => host.clearEventLog()}
                  >
                    ${host.getMessage('sliderDiagnosticsClear')}
                  </button>
                </div>
              </div>
              <pre class="diagnostics-pre">${JSON.stringify(
                {
                  localOnly: report.localOnly,
                  productionOff: report.productionOff,
                  seed: report.seed,
                  replay: host.lastSeedReplay,
                  timings: report.timings,
                  warnings: report.warnings,
                  recentEvents: report.recentEvents.slice(-5),
                  resources: report.resources,
                },
                null,
                2,
              )}</pre>
            </section>`;
          })()
        : nothing;
}

/** Renders the empty state slot and its action hint. */
function renderFooterEmptyState(host: SliderHost, core: CoreRenderContext) {
  const { hasEmptyVisible } = core;
  return html`<div
        class="empty-state"
        part="empty"
        data-testid=${getTestId(host, 'empty')}
        id=${host.emptyId}
        ?hidden=${!hasEmptyVisible}
      >
        <slot name="empty" @slotchange=${(e: Event) => handleSlotChange(host, e)}>
          ${host.emptyMessage || host.emptyText
            ? html`<span>${host.renderBidi(
                host.emptyMessage || host.emptyText,
                host.formatVisualText(host.emptyMessage || host.emptyText),
              )}</span>`
            : html`<span>${host.renderBidi(
                host.getMessage('sliderEmpty'),
                formatVisualMessage(host, 'sliderEmpty'),
              )}</span>`}
        </slot>
      </div>
      ${hasEmptyVisible && !host.isSlottedEmpty
        ? html`<p class="empty-hint" part="empty-hint">
            ${host.getMessage('sliderEmptyAction')}
          </p>`
        : nothing}`;
}
