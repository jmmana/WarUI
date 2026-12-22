import { html, nothing, type TemplateResult } from 'lit';
import { cascadingSelectPathText } from './cascading-model.js';
import type { CascadingSelectHost } from './cascading-select-host.js';
import { getCascadingSelectInternals } from './cascading-select-internals.js';
import './cascading-select-state.js';
import './cascading-select-form.js';
import { renderValue, getOptionId } from './cascading-select-render-value.js';

/** Renders the clear button when the field can be cleared. */
function renderClearButton(host: CascadingSelectHost, count: number) {
  return host.clearable && count > 0 && !host.disabled && !host.readOnly
          ? html`<button
              type="button"
              class="clear"
              part="clear"
              aria-label=${host.msgs.clear}
              @click=${(e: Event) => {
                e.stopPropagation();
                host.clear();
              }}
            >
              ×
            </button>`
          : nothing;
}

/** Renders the error or help status message under the field. */
function renderStatus(host: CascadingSelectHost) {
  const internals = getCascadingSelectInternals(host);
  return internals.touched && !internals.valid
        ? html`<div
            class="status error"
            id=${`${internals.id}-msg`}
            part="status"
            role="alert"
          >
            ${internals.message}
          </div>`
        : host.statusMessage
          ? html`<div class="status" id=${`${internals.id}-msg`} part="status">
              ${host.statusMessage}
            </div>`
          : nothing;
}

/** Executes render for WarCascadingSelect. */
export function render(host: CascadingSelectHost): TemplateResult {
  const internals = getCascadingSelectInternals(host);
  const start = performance.now();
  const nodes = host.selectedNodes;
  const active =
    host.open && internals.active ? getOptionId(host, internals.active) : undefined;
  const result = html`
    <div
      class="field"
      part="field"
      data-testid=${host.testMode ? 'cascading-field' : nothing}
      role="combobox"
      tabindex=${host.disabled ? '-1' : '0'}
      aria-haspopup="tree"
      aria-expanded=${String(host.open)}
      aria-controls=${`${internals.id}-popup`}
      aria-label=${host.label || nothing}
      aria-disabled=${host.disabled ? 'true' : nothing}
      aria-readonly=${host.readOnly ? 'true' : nothing}
      aria-required=${host.required ? 'true' : nothing}
      aria-describedby=${host.statusMessage || (internals.touched && !internals.valid) ? `${internals.id}-msg` : nothing}
      aria-invalid=${!internals.valid || host.status === 'error' ? 'true' : nothing}
      aria-activedescendant=${host.focusModel === 'descendant' ? (active ?? nothing) : nothing}
      data-value-text=${nodes.map((n) => cascadingSelectPathText(n, ', ')).join('; ')}
      @click=${() => !host.inline && host.toggle()}
      @keydown=${internals.onKeydown}
    >
      <slot name="prefix"></slot>
      ${renderValue(host)}
      ${renderClearButton(host, nodes.length)}
      <slot name="suffix"></slot>
      <span class="arrow" part="arrow" aria-hidden="true">▾</span>
    </div>
    ${renderStatus(host)}
    ${host.renderFeature('popup')}
    <div class="live" role="status" aria-live="polite" aria-atomic="true">
      ${internals.live}
    </div>
  `;
  internals.renderMs = performance.now() - start;
  return result;
}

export { renderResults, renderPopup } from './cascading-select-render-popup.js';
