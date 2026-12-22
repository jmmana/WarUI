import './radio-group-render-list.js';
import type { WarRadioGroupOption } from './types.js';
import { html, nothing } from 'lit';
import 'lit/directives/live.js';
import { pseudo } from './logic.js';
import type { RadioGroupHost } from './radio-group-host.js';

/** Executes renderExtras for WarRadioGroup. */
export function renderExtras(host: RadioGroupHost): unknown {
  return html`
    ${host.renderFeature('other')}
    ${
      [...host.children].some(
        (child) => child.slot === `reveal-${host.value}`,
      )
        ? html`<div class="reveal">
            <slot name=${`reveal-${host.value}`}></slot>
          </div>`
        : nothing
    }
    ${host.pending !== undefined ? host.renderFeature('controls', 'confirm') : nothing}
    ${host.renderFeature('preview')}
    ${host.warnings.map(
      (message) =>
        html`<div class="warning" part="warning" role="status">
          ${message}
        </div>`,
    )}
  `;
}

/** Renders the legend and group hint above the radio options. */
function renderRadioLegendAndHint(host: RadioGroupHost, hasHint: string | boolean) {
  return html`
    ${
      host.label
        ? html`<div class="legend" part="legend" id="legend">
            ${host.pseudoLocale ? pseudo(host.label) : host.label}
          </div>`
        : nothing
    }
    ${
      hasHint
        ? html`<div class="hint" part="hint" id="hint">${
            host.hint || html`<slot name="hint"></slot>`
          }</div>`
        : nothing
    }
  `;
}

/** Renders presets switcher, search filter, and low scale label above the radio options. */
function renderRadioControls(host: RadioGroupHost) {
  return html`
    ${host.presets || host.searchable ? host.renderFeature('controls', 'tools') : nothing}
    ${host.lowLabel ? html`<span class="note">${host.lowLabel}</span>` : nothing}
  `;
}

/** Renders the ARIA `radiogroup` container holding the options list. */
function renderRadioGroupBox(host: RadioGroupHost, described: string | typeof nothing, disabled: boolean, showing: boolean) {
  return html`
    <div
      class=${host.virtual ? 'options scroller' : 'options'}
      part="group"
      role="radiogroup"
      data-testid=${host.testId ? `${host.testId}-group` : nothing}
      aria-labelledby=${host.label ? 'legend' : nothing}
      aria-label=${
        host.label ? nothing : (host.getAttribute('aria-label') ?? nothing)
      }
      aria-describedby=${described}
      aria-orientation=${
        host.variant === 'segmented' || host.variant === 'scale'
          ? 'horizontal'
          : host.orientation
      }
      aria-required=${host.required ? 'true' : nothing}
      aria-disabled=${disabled ? 'true' : nothing}
      aria-readonly=${host.readOnly ? 'true' : nothing}
      aria-invalid=${showing ? 'true' : nothing}
      aria-busy=${host.busy || host.loading ? 'true' : nothing}
      @keydown=${(event: KeyboardEvent) => host.handleKey(event)}
      @focusout=${(event: FocusEvent) => {
        if (host.renderRoot.contains(event.relatedTarget as Node)) return;
        host.isTouched = true;
        host.requestUpdate();
      }}
      @scroll=${(event: Event) => {
        host.scrollStart = Math.max(
          Math.floor((event.target as Element).scrollTop / host.itemHeight) -
            3,
          0,
        );
      }}
    >
      ${host.loading ? nothing : host.renderList()}
    </div>
  `;
}

/** Renders high label, loading/error/empty states, validation errors, extras, and live region. */
function renderRadioFeedback(host: RadioGroupHost, items: readonly WarRadioGroupOption[], errors: readonly string[], showing: boolean) {
  return html`
    ${host.highLabel ? html`<span class="note">${host.highLabel}</span>` : nothing}
    ${
      host.loading
        ? html`<div class="state" role="status">${host.text('loading')}</div>`
        : host.errorState
          ? html`<div class="state error" role="alert">
              ${host.errorState}
              <button
                type="button"
                data-action="retry"
                @click=${() => void host.retry()}
              >
                ${host.text('retry')}
              </button>
            </div>`
          : !items.length
            ? html`<div class="state">
                <slot name="empty"
                  >${host.text(host.query ? 'noMatch' : 'empty')}</slot
                >
              </div>`
            : nothing
    }
    ${
      showing && errors.length
        ? html`<div class="error" part="error" id="error" role="alert">
            ${errors.map((message) => html`<div>${message}</div>`)}
          </div>`
        : nothing
    }
    ${host.renderExtras()}
    ${host.textAlternative !== 'none' ? host.renderFeature('controls', 'text') : nothing}
    <div class="sr" aria-live="polite" role="status">
      ${host.announcement}
    </div>
    ${host.debug ? host.renderFeature('controls', 'debug') : nothing}
    <slot name="footer"></slot>
  `;
}

/** Renders the group with its visible options and validation messages. */
export function render(host: RadioGroupHost) {
  const items = host.visible;
  const disabled = host.effectivelyDisabled;
  // A form's message replaces the group's own, so only one is read.
  const errors = host.formError ? [host.formError] : host.errors;
  const showing =
    host.invalid ||
    Boolean(host.formError || host.error) ||
    (errors.length > 0 &&
      (host.showError === 'always' ||
        host.submitted ||
        (host.showError === 'touched' && host.touched)));
  const hasHint =
    host.hint || [...host.children].some((child) => child.slot === 'hint');
  const described =
    [
      hasHint ? 'hint' : '',
      showing && errors.length ? 'error' : '',
      host.summary || host.summaryTemplate ? 'summary' : '',
    ]
      .filter(Boolean)
      .join(' ') || nothing;
  return html`
    ${renderRadioLegendAndHint(host, hasHint)}
    ${renderRadioControls(host)}
    ${renderRadioGroupBox(host, described, disabled, showing)}
    ${renderRadioFeedback(host, items, errors, showing)}
  `;
}
