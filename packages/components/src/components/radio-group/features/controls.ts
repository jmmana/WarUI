/** Preset buttons, search box, confirm dialog, virtual list and text copy. */
import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { RadioGroupHost } from '../radio-group-host.js';
import type { WarRadioGroup } from '../war-radio-group.js';
import { getRadioGroupHost } from '../radio-group-host.js';
import type { WarRadioGroupOption } from '../types.js';

/** Renders the confirmation alertdialog when a choice requires user acceptance. */
function renderPendingConfirm(host: RadioGroupHost) {
  return (
      host.pending !== undefined
        ? html`<div
            class="confirm"
            role="alertdialog"
            aria-label=${host.text('confirm')}
          >
            ${host.text('confirm')}
            <button
              type="button"
              data-action="accept"
              @click=${() => {
                const value = host.pending as string;
                host.pending = undefined;
                host.apply(value);
                host.focus();
              }}
            >
              ${host.text('accept')}
            </button>
            <button
              type="button"
              data-action="cancel"
              @click=${() => {
                host.pending = undefined;
                host.focus();
              }}
            >
              ${host.text('cancel')}
            </button>
          </div>`
        : nothing
    );
}

/** Preset buttons and the search box. */
function renderTools(host: RadioGroupHost) {
  return html`
    ${
      host.presets
        ? html`<div>
            ${Object.keys(host.presets).map(
              (name) =>
                html`<button
                  type="button"
                  data-preset=${name}
                  @click=${() => host.applyPreset(name)}
                >
                  ${name}
                </button>`,
            )}
          </div>`
        : nothing
    }
    ${
      host.searchable
        ? html`<input
            type="search"
            aria-label=${host.text('search')}
            .value=${host.query}
            @change=${(event: Event) => event.stopPropagation()}
            @input=${(event: Event) => {
              host.query = (event.target as HTMLInputElement).value;
              host.interact('search');
            }}
          />`
        : nothing
    }
  `;
}

/** Renders the windowed virtual scroll slice of radio options. */
function renderVirtualRadioList(host: RadioGroupHost, items: readonly WarRadioGroupOption[], option: (item: WarRadioGroupOption) => TemplateResult) {
    const size = 30;
    const start = Math.min(
      host.scrollStart,
      Math.max(items.length - size, 0),
    );
    const slice = items.slice(start, start + size);
    return html`<div
        class="spacer"
        data-space=${start * host.itemHeight}
      ></div>
      ${repeat(slice, (item) => item.value, option)}
      <div
        class="spacer"
        data-space=${
          Math.max(items.length - start - size, 0) * host.itemHeight
        }
      ></div>`;
}

/** The text copy of the choices. */
function renderText(host: RadioGroupHost) {
  return html`
    ${
      host.textAlternative === 'hidden' || host.textAlternative === 'visible'
        ? html`<pre
            class=${host.textAlternative === 'hidden' ? 'sr' : 'note'}
          >
${host.describe()}</pre>`
        : nothing
    }
  `;
}

export function render(
  element: WarRadioGroup,
  part: 'confirm' | 'tools' | 'list' | 'text' | 'debug',
  items: readonly WarRadioGroupOption[] = [],
  option?: (item: WarRadioGroupOption) => TemplateResult,
): unknown {
  const host = getRadioGroupHost(element);
  if (part === 'confirm') return renderPendingConfirm(host);
  if (part === 'tools') return renderTools(host);
  if (part === 'list') return renderVirtualRadioList(host, items, option!);
  if (part === 'text') return renderText(host);
  return html`<pre class="note">${host.panel}</pre>`;
}
