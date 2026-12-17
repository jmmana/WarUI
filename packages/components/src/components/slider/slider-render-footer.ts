import { html, nothing, render } from 'lit';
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
  const {
    activeReason,
    textAlternativeMode,
    textAlternativeContent,
    hasEmptyVisible,
  } = core;
  const {
    dataSummaryText,
    resolvedPreviewSummary,
    showEndLabels,
    resolvedMinLabel,
    resolvedMaxLabel,
  } = data;
  return html`
      ${renderFooterPanelsPart3(textAlternativeContent, textAlternativeMode, host)}

      <p class="print-summary" part="print-summary">${printSummaryText}</p>

      ${
        resolvedPreviewSummary
          ? html`<span class="sr-only" id=${host.previewSummaryId}
              >${resolvedPreviewSummary}</span
            >`
          : nothing
      }

      ${renderFooterPanelsPart7(showEndLabels, host, resolvedMinLabel, resolvedMaxLabel)}

      ${
        host.debug
          ? html`<pre
              class="debug-panel"
              part="debug"
              aria-label=${host.getMessage('sliderDebugTitle')}
            >
${JSON.stringify(host.getState(), null, 2)}</pre>`
          : nothing
      }

      ${renderFooterPanelsPart4(dataSummaryText, host)}

      ${renderFooterPanelsPart5(host)}

      ${renderFooterPanelsPart2(host)}

      ${renderFooterPanelsPart1(host)}

      <div
        class="empty-state"
        part="empty"
        data-testid=${getTestId(host, 'empty')}
        id=${host.emptyId}
        ?hidden=${!hasEmptyVisible}
      >
        <slot name="empty" @slotchange=${(e: Event) => handleSlotChange(host, e)}>
          ${renderFooterPanelsPart6(host)}
        </slot>
      </div>
      ${
        hasEmptyVisible && !host.isSlottedEmpty
          ? html`<p class="empty-hint" part="empty-hint">
              ${host.getMessage('sliderEmptyAction')}
            </p>`
          : nothing
      }

      ${
        activeReason
          ? html`<p class="reason" part="reason" id=${host.reasonId}>
              ${activeReason}
            </p>`
          : nothing
      }
    </div>
  `;
}

/** Runs part 7 of renderFooterPanels, split out to keep each function short. */
function renderFooterPanelsPart7(
  showEndLabels: boolean,
  host: SliderHost,
  resolvedMinLabel: string,
  resolvedMaxLabel: string,
): any {
  return showEndLabels
    ? html`<span class="sr-only" id=${host.endLabelsId}
        >${host.getMessage('sliderRangeSummary', {
          min: resolvedMinLabel,
          max: resolvedMaxLabel,
        })}</span
      >`
    : nothing;
}

/** Runs part 6 of renderFooterPanels, split out to keep each function short. */
function renderFooterPanelsPart6(host: SliderHost): any {
  return host.emptyMessage || host.emptyText
    ? html`<span
        >${host.renderBidi(
          host.emptyMessage || host.emptyText,
          host.formatVisualText(host.emptyMessage || host.emptyText),
        )}</span
      >`
    : html`<span
        >${host.renderBidi(
          host.getMessage('sliderEmpty'),
          host.getVisualMessage('sliderEmpty'),
        )}</span
      >`;
}

/** Runs part 5 of renderFooterPanels, split out to keep each function short. */
function renderFooterPanelsPart5(host: SliderHost): any {
  return host.partialDataNotice
    ? html`<p
        class="partial-status"
        part="partial-status"
        role="status"
        aria-live="polite"
      >
        ${host.partialDataNotice}
      </p>`
    : nothing;
}

/** Runs part 4 of renderFooterPanels, split out to keep each function short. */
function renderFooterPanelsPart4(
  dataSummaryText: string,
  host: SliderHost,
): any {
  return dataSummaryText
    ? html`<p
        class="data-summary"
        part="data-summary"
        id=${host.dataSummaryId}
        role="status"
        aria-live="polite"
      >
        ${dataSummaryText}
      </p>`
    : nothing;
}

/** Runs part 3 of renderFooterPanels, split out to keep each function short. */
function renderFooterPanelsPart3(
  textAlternativeContent: string,
  textAlternativeMode: string,
  host: SliderHost,
): any {
  return textAlternativeContent
    ? html`<p
        class=${
          textAlternativeMode === 'visible' ? 'text-alternative' : 'sr-only'
        }
        part="text-alternative"
        id=${host.textAlternativeId}
      >
        ${textAlternativeContent}
      </p>`
    : nothing;
}

/** Runs part 2 of renderFooterPanels, split out to keep each function short. */
function renderFooterPanelsPart2(host: SliderHost): any {
  return host.lazyFeatureLoading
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
    : nothing;
}

/** Runs part 1 of renderFooterPanels, split out to keep each function short. */
function renderFooterPanelsPart1(host: SliderHost): any {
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
          <pre class="diagnostics-pre">
${JSON.stringify(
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
