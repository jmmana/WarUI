import { html, nothing } from 'lit';
import type { AutocompleteHost } from './autocomplete-host.js';
import { getAdornmentCtx } from './autocomplete-form-state.js';

/** Renders the label above the field. */
export function renderFieldLabel(host: AutocompleteHost) {
  return host.label && host.labelPosition !== 'none'
        ? html`<label part="label" for="${host.uid}-input"
            >${host.label}${host.required ? html`<span part="required-indicator" aria-hidden="true"> *</span>` : nothing}</label
          >`
        : nothing;
}

/** Renders the prefix text, template or action button. */
export function renderPrefixAdornment(host: AutocompleteHost) {
  return host.prefixTemplate
          ? host.prefixInteractive
            ? html`<button
                part="prefix prefix-action"
                type="button"
                @mousedown=${(e: Event) => e.preventDefault()}
                @click=${() => host.emit('prefix-action', {})}
              >
                ${host.prefixTemplate(getAdornmentCtx(host))}
              </button>`
            : html`<span part="prefix"
                >${host.prefixTemplate(getAdornmentCtx(host))}</span
              >`
          : host.prefixText
            ? html`<span part="prefix">${host.prefixText}</span>`
            : nothing;
}

/** Renders the suffix text or template with its slot. */
export function renderSuffixAdornment(host: AutocompleteHost) {
  return html`${
                host.suffixTemplate
                  ? html`<span part="suffix"
                      >${host.suffixTemplate(getAdornmentCtx(host))}</span
                    >`
                  : host.suffixText
                    ? html`<span part="suffix">${host.suffixText}</span>`
                    : nothing
              }<slot name="suffix"></slot>${host.renderSuffix()}`;
}

/** Renders the busy spinner. */
export function renderSpinnerAdornment(host: AutocompleteHost) {
            return host.showSpinner && host.requestPending
              ? html`<span
                  part="spinner"
                  role="presentation"
                  aria-hidden="true"
                ></span>`
              : nothing;
}

/** Renders the clear button. */
export function renderClearAdornment(host: AutocompleteHost) {
  const showClear = host.showClear;
            return showClear && host.clearVisibility !== 'never'
              ? html`<button
                  part="clear"
                  type="button"
                  aria-label=${host.clearLabel}
                  tabindex="-1"
                  @click=${() => {
                    host.clear();
                    host.input?.focus();
                  }}
                >
                  ${host.clearTemplate ? host.clearTemplate(getAdornmentCtx(host)) : host.renderClearIcon()}
                </button>`
              : nothing;
}

/** Renders the toggle button. */
export function renderToggleAdornment(host: AutocompleteHost) {
            return host.showToggle
              ? html`<button
                  part="toggle"
                  type="button"
                  tabindex="-1"
                  aria-label=${host.toggleButtonLabel}
                  aria-expanded=${String(host.open)}
                  @mousedown=${(e: Event) => e.preventDefault()}
                  @click=${() => {
                    host.setOpen(!host.open);
                    host.input?.focus();
                  }}
                >
                  ${host.toggleTemplate ? host.toggleTemplate(getAdornmentCtx(host)) : '▾'}
                </button>`
              : nothing;
}

/** Renders one adornment by its slot name. */
export function renderAdornment(
  host: AutocompleteHost,
  item: AutocompleteHost['adornmentOrder'][number],
) {
  switch (item) {
    case 'suffix':
      return renderSuffixAdornment(host);
    case 'spinner':
      return renderSpinnerAdornment(host);
    case 'clear':
      return renderClearAdornment(host);
    case 'toggle':
      return renderToggleAdornment(host);
  }
}
