import { html, nothing } from 'lit';
import type { DiagramHost } from './diagram-host.js';
import { handleToolbarExport, handleToolbarImport } from './diagram-export.js';
import { onZoomPreset, onZoomValue } from './diagram-keyboard-zoom.js';

/** Renders the zoom out, value, preset and zoom in controls. */
function renderZoomControls(host: DiagramHost) {
  return html`
    <button
      type="button"
      aria-label=${host.extras.t('toolbar.zoomOut')}
      @click=${() => host.zoomOut()}
    >
      −
    </button>
    <input
      class="zoom-value"
      type="number"
      aria-label=${host.extras.t('toolbar.zoomPercent')}
      min=${host.minZoom * 100}
      max=${host.maxZoom * 100}
      .value=${String(Math.round(host.viewport.zoom * 100))}
      @change=${(event: Event) => onZoomValue(host, event)}
    />
    <span aria-hidden="true">%</span>
    <span class="sr-only" aria-live="polite"
      >${Math.round(host.viewport.zoom * 100)}%</span
    >
    <select
      class="zoom-preset"
      aria-label=${host.extras.t('toolbar.zoomPreset')}
      @change=${(event: Event) => onZoomPreset(host, event)}
    >
      ${
        host.zoomPresets.includes(host.viewport.zoom)
          ? nothing
          : html`<option value="">
              ${host.extras.t('toolbar.text.custom')}
            </option>`
      }
      ${host.zoomPresets.map((zoom) => html`<option value=${zoom}>${Math.round(zoom * 100)}%</option>`)}
    </select>
    <button
      type="button"
      aria-label=${host.extras.t('toolbar.zoomIn')}
      @click=${() => host.zoomIn()}
    >
      +
    </button>
  `;
}

/** Renders the fit to content and fit to selection buttons. */
function renderFitButtons(host: DiagramHost) {
  return html`
    <button
      type="button"
      aria-label=${host.extras.t('toolbar.fit')}
      @click=${() => host.fitToContent()}
    >
      ${host.extras.t('toolbar.text.fit')}
    </button>
    <button
      type="button"
      aria-label=${host.extras.t('toolbar.fitSelection')}
      @click=${() => host.fitToSelection()}
    >
      ${host.extras.t('toolbar.text.fitSelection')}
    </button>
  `;
}

/** Renders the add table, layout and snap controls. */
function renderEditControls(host: DiagramHost) {
  return html`
    <button
      type="button"
      aria-label=${host.extras.t('toolbar.addTable')}
      ?disabled=${host.readOnly}
      aria-disabled=${host.readOnly ? 'true' : nothing}
      @click=${() => host.addTable()}
    >
      ${host.extras.t('toolbar.text.addTable')}
    </button>
    <button
      type="button"
      aria-label=${host.extras.t('toolbar.autoLayout')}
      ?disabled=${host.readOnly}
      aria-disabled=${host.readOnly ? 'true' : nothing}
      @click=${() => host.autoLayout()}
    >
      ${host.extras.t('toolbar.text.autoLayout')}
    </button>
    <label class="tool-check"
      ><input
        type="checkbox"
        aria-label=${host.extras.t('toolbar.snap')}
        .checked=${host.snapToGrid > 0}
        @change=${(e: Event) => {
          host.snapToGrid = (e.target as HTMLInputElement).checked
            ? 20
            : 0;
        }}
      />
      ${host.extras.t('toolbar.text.snap')}</label
    >
  `;
}

/** Renders the export menu and the import file picker. */
function renderExportImport(host: DiagramHost) {
  return html`
    <select
      aria-label=${host.extras.t('toolbar.export')}
      @change=${(e: Event) => {
        const el = e.target as HTMLSelectElement;
        if (el.value)
          handleToolbarExport(host, el.value as 'json' | 'svg' | 'png' | 'sql');
        el.value = '';
      }}
    >
      <option value="">${host.extras.t('toolbar.text.export')}</option>
      <option value="json">JSON</option>
      <option value="svg">SVG</option>
      <option value="png">PNG</option>
      <option value="sql">SQL (CREATE TABLE)</option>
    </select>
    <label class="tool-check import"
      >${host.extras.t('toolbar.text.import')}<input
        type="file"
        accept="application/json,.json"
        aria-label=${host.extras.t('toolbar.import')}
        ?disabled=${host.readOnly}
        @change=${(e: Event) => handleToolbarImport(host, e)}
    /></label>
  `;
}

/** Renders the undo, redo, back and forward buttons. */
function renderHistoryButtons(host: DiagramHost) {
  return html`
    <button
      type="button"
      aria-label=${host.extras.t('toolbar.undo')}
      ?disabled=${!host.canUndo || host.readOnly}
      @click=${() => host.undo()}
    >
      ${host.extras.t('toolbar.text.undo')}
    </button>
    <button
      type="button"
      aria-label=${host.extras.t('toolbar.redo')}
      ?disabled=${!host.canRedo || host.readOnly}
      @click=${() => host.redo()}
    >
      ${host.extras.t('toolbar.text.redo')}
    </button>
    <button
      type="button"
      aria-label=${host.extras.t('toolbar.back')}
      ?disabled=${!host.canNavigateBack}
      @click=${() => host.navigateBack()}
    >
      ${host.extras.t('toolbar.text.back')}
    </button>
    <button
      type="button"
      aria-label=${host.extras.t('toolbar.forward')}
      ?disabled=${!host.canNavigateForward}
      @click=${() => host.navigateForward()}
    >
      ${host.extras.t('toolbar.text.forward')}
    </button>
  `;
}

/** Renders the diagram toolbar (zoom, fit, layout, export, history, navigation). */
export function renderDiagramToolbar(host: DiagramHost) {
  if (host.toolbar === 'none') return nothing;
  const isViewOnly = host.toolbar === 'view';
  return html`
  <div
    class=${isViewOnly ? 'toolbar view' : 'toolbar'}
    role="toolbar"
    aria-label=${host.extras.t('toolbar.label')}
    @keydown=${host.handleToolbarKeyDownEvent}
    @focusin=${host.handleToolbarFocusInEvent}
  >
    ${renderZoomControls(host)}
    ${renderFitButtons(host)}
    ${isViewOnly ? nothing : [renderEditControls(host), renderExportImport(host), renderHistoryButtons(host)]}
  </div>
  `;
}
