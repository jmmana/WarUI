import { html, nothing, type TemplateResult } from 'lit';
import '@warlockcode/warui-themes';
import { resolveTheme } from '../../base/theme-scope.js';
import type { ListBoxHost } from './list-box-host.js';
import type { WarListBox } from './war-list-box.js';

/** Builds the inline style of the base: brand tokens, font scale and line height. */
function computeBaseStyle(host: ListBoxHost): string {
  const brand = host.brand
    ? (host.constructor as unknown as typeof WarListBox).createTheme({ color: host.brand }).tokens
    : {};
  return [
    ...Object.entries(brand).map(([k, v]) => `${k}:${v}`),
    host.fontScale ? `--war-list-box-font-scale:${host.fontScale}` : '',
    host.lineHeight ? `--war-list-box-line-height:${host.lineHeight}` : '',
  ]
    .filter(Boolean)
    .join(';');
}

/** Renders the native select used on touch devices. */
function renderNativeSelect(host: ListBoxHost, label: string): TemplateResult {
  return html`<select
      part="native"
      aria-label=${label}
      ?multiple=${host.multiple}
      ?disabled=${host.locked}
      @change=${(e: Event) =>
        host.apply(
          [...(e.target as HTMLSelectElement).selectedOptions].map(
            (o) => o.value,
          ),
          'pointer',
        )}
    >
      ${host.shown
        .filter((entry) => !entry.separator)
        .map(
          (entry) =>
            html`<option
              value=${entry.value}
              .selected=${host.value.includes(entry.value)}
              ?disabled=${entry.item.disabled}
            >
              ${entry.text}
            </option>`,
        )}
    </select>`;
}

/** Renders the list, or the error, loading, empty and native states in its place. */
function renderMain(host: ListBoxHost, label: string, isNative: boolean): TemplateResult {
  const empty = !host.shown.length;
  let main: TemplateResult;
  if (host.thrown)
    main = html`<div class="state error" role="alert">
      ${host.text('listBoxError')}: ${host.thrown}
      ${host.button(host.text('listBoxRetry'), () => host.retry())}
    </div>`;
  else if (host.loading || (host.busy && empty))
    main = html`<div class="state" role="status">
      ${host.text('listBoxLoading')}
    </div>`;
  else if (!host.visible) main = html`<div class="state"></div>`;
  else if (empty)
    main = html`<div class="state" role="status" part="empty">
      <slot name="empty"
        >${
          host.query || host.facetsOn.size
            ? host.noResults || host.text('listBoxNoResults')
            : host.emptyContent || host.text('listBoxEmpty')
        }</slot
      >
    </div>`;
  else if (isNative) main = renderNativeSelect(host, label);
  else main = host.renderList();
  return main;
}

/** Renders the error, change summary, keymap hint and description below the list. */
function renderNotices(host: ListBoxHost) {
  const errors = host.showInvalid ? host.errors : [];
  const changes = host.changeSummary ? host.describeChanges() : '';
  return html`
    ${
      errors.length || host.blocked
        ? html`<div class="error" role="alert">
            ${[...errors, host.blocked].filter(Boolean).join(' ')}
          </div>`
        : nothing
    }
    ${changes ? html`<div part="changes">${changes}</div>` : nothing}
    ${
      host.showKeymap
        ? html`<small part="keymap">${host.text('listBoxKeys')}</small>`
        : nothing
    }
    <div
      id="description"
      class=${host.textAlternative === 'visible' ? '' : 'sr'}
      ?hidden=${host.textAlternative === 'hidden'}
    >
      ${host.hint} ${host.describe()}
      ${host.getAttribute('aria-description') ?? ''}
    </div>`;
}

/** True when the list should render a native select (always, or on coarse pointers). */
function isNativeSelect(host: ListBoxHost): boolean {
  const view = host.ownerDocument.defaultView;
  return (
    host.mobile === 'native' ||
    (host.mobile === 'auto' &&
      (view?.matchMedia?.('(pointer: coarse)').matches ?? false))
  );
}

/** Executes render for WarListBox. */
export function render(host: ListBoxHost): TemplateResult {
  const label = host.label || host.text('listBoxLabel');
  const view = host.ownerDocument.defaultView;
  const prefersDark =
    view?.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  const main = renderMain(host, label, isNativeSelect(host));
  return html`<div
    class="base"
    part="base"
    data-testid=${host.testid ?? nothing}
    data-theme=${resolveTheme(host, host.theme, prefersDark)}
    data-density=${host.narrow ? 'compact' : host.density}
    data-size=${host.size}
    data-touch=${host.touchTargets}
    data-indicator=${host.indicator}
    data-match-style=${host.matchStyle}
    data-motion=${host.motion}
    data-forced=${host.forcedColors}
    data-writing=${host.writingMode}
    data-state=${host.value.length ? 'selected' : 'empty'}
    ?data-invalid=${host.showInvalid}
    ?data-disabled=${host.disabled || host.disabledByForm}
    style=${computeBaseStyle(host)}
  >
    ${
      host.nonce
        ? html`<style nonce=${host.nonce}>
            :host {
              --war-list-box-nonce: 1;
            }
          </style>`
        : nothing
    }
    <div class="label" part="label" id="label">
      ${host.bidi === 'off' ? label : html`<bdi>${label}</bdi>`}
    </div>
    ${
      host.hint
        ? html`<div class="hint" part="hint" id="hint">${host.hint}</div>`
        : nothing
    }
    ${
      host.disabled && host.disabledReason
        ? html`<div class="hint">${host.disabledReason}</div>`
        : nothing
    }
    ${host.renderTools()}${main}${host.renderFooter()}
    ${renderNotices(host)}
  </div>`;
}
