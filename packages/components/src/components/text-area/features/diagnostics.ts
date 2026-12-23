/** diagnostics: moved out of the core, loaded when it is used. */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return */
import { css, html, nothing, type TemplateResult } from 'lit';

export const styles = css`
  .debug-grid {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-sm, 0.5rem);
  }

  .diagnostics-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-xs, 0.35rem);
  }

  .diagnostics-body {
    display: flex;
    flex-direction: column;
    gap: var(--war-space-xs, 0.25rem);
    max-block-size: 10rem;
    overflow-y: auto;
  }
`;

/** Move the diagnostics tab focus with the arrow, Home and End keys. */
function handleDiagnosticsTabKeyDown(h: Host, tabs: readonly ('timings' | 'warnings' | 'events')[], e: KeyboardEvent): void {
      const idx = tabs.indexOf(h.diagnosticsTab);
      if (idx === -1) return;
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft')
        nextIdx = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;
      if (nextIdx >= 0) {
        e.preventDefault();
        h.diagnosticsTab = tabs[nextIdx]!;
        void h.updateComplete.then(() => {
          h.shadowRoot
            ?.querySelector<HTMLElement>(
              `[data-diag-tab="${h.diagnosticsTab}"]`,
            )
            ?.focus();
        });
      }
}

/** The component instance; its private members are read here. */
 
type Host = HTMLElement & Record<string, any>;

export function renderDebugPanel(h: Host) {
  if (!h.testing || !h.testHooks) return nothing;
  const state = h.getState();
  return html`<div
    part="debug-panel"
    class="debug-panel"
    role="region"
    aria-label=${h.t('textAreaDebugLabel')}
  >
    <div class="debug-grid">
      <span>len:${state.charCount}</span>
      <span>words:${state.wordCount}</span>
      <span>lines:${state.lineCount}</span>
      <span>sel:${state.selectionStart}..${state.selectionEnd}</span>
      <span>valid:${String(state.valid)}</span>
      <span>dirty:${String(state.dirty)}</span>
      <span>touched:${String(state.touched)}</span>
    </div>
  </div>`;
}

export function renderDiagnosticsPanel(h: Host) {
  if (!h.diagnosticsPanel || !h.testHooks) return nothing;
  const report = h.diagnostics();
  const tabs: readonly ('timings' | 'warnings' | 'events')[] = [
    'timings',
    'warnings',
    'events',
  ];
  return html`<div
    part="diagnostics-panel"
    data-testid=${h.testIdAttr('diagnostics')}
    class="diagnostics-panel"
    role="region"
    aria-label=${h.t('textAreaDiagnosticsLabel')}
  >
    <div class="panel-header">
      <div
        class="diagnostics-tabs"
        role="tablist"
        aria-label=${h.t('textAreaDiagnosticsLabel')}
        @keydown=${(e: KeyboardEvent) => handleDiagnosticsTabKeyDown(h, tabs, e)}
      >
        ${renderPatternTab(h, tabs)}
      </div>
      <span class="draft-bar-actions">
        <button
          type="button"
          class="tool-btn"
          @click=${() => h.replaySeed(report.seed)}
        >
          ${h.t('textAreaDiagnosticsReplay')}
        </button>
        <button
          type="button"
          class="tool-btn"
          @click=${() => {
            h.clearEventLog();
            h.requestUpdate();
          }}
        >
          ${h.t('textAreaDiagnosticsClear')}
        </button>
      </span>
    </div>
    <div class="diagnostics-body" role="tabpanel">
      ${renderSection(h, report)}
    </div>
  </div>`;
}


/** Render the pattern tab section. */
function renderPatternTab(h: Host, tabs: readonly ("timings" | "warnings" | "events")[]): TemplateResult<1>[] {
  return tabs.map(
          (tab) => html`<button
            type="button"
            role="tab"
            class="pattern-tab"
            data-diag-tab=${tab}
            aria-selected=${h.diagnosticsTab === tab ? 'true' : 'false'}
            tabindex=${h.diagnosticsTab === tab ? '0' : '-1'}
            @click=${() => {
              h.diagnosticsTab = tab;
            }}
          >
            ${tab}
          </button>`,
        );
}

/** Render the section section. */
function renderSection(h: Host, report: any): unknown {
  return h.diagnosticsTab === 'timings'
        ? html`<span>
              render:${report.perf.lastRenderMs}ms / budget:${report.perf.renderBudgetMs}ms
              (avg:${report.perf.avgRenderMs}ms, reads:${report.perf.layoutReadCount},
              batched:${report.perf.batchedUpdates}, instances:${report.resources.activeInstances})
            </span>`
        : h.diagnosticsTab === 'warnings'
          ? report.warnings.length > 0
            ? report.warnings.map((w: string) => html`<span>• ${w}</span>`)
            : html`<span>No warnings</span>`
          : report.eventLog.length > 0
            ? report.eventLog
                .slice(-8)
                .map(
                  (ev: { seq: number; name: string; timestamp: number }) =>
                    html`<span>#${ev.seq} ${ev.name} @${ev.timestamp}</span>`,
                )
            : html`<span>No events recorded</span>`;
}

