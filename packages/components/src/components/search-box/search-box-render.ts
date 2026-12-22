import { setMenu } from './search-box-suggestions.js';
import { handleSearchRun } from './search-box-query.js';
import { handleQueryUpdate } from './search-box-query.js';
import { msg } from './search-box-api.js';
import { renderMeta } from './search-box-meta.js';
import { renderTools } from './search-box-render-tools.js';
import { renderExtras } from './search-box-render-tools.js';
import { renderPopup } from './search-box-popup.js';
import type { Entry } from './search-box-types.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { parseList, pasteToQuery } from './query.js';
import type { SearchBoxHost } from './search-box-host.js';

/** Creates focus, composition, paste, and input event handlers for the search `<input>`. */
function createFieldInputHandlers(host: SearchBoxHost) {
  return {
    onFocus: () => { host.focused = true; setMenu(host, true); },
    onBlur: () => { host.focused = false; setMenu(host, false); if (host.expandable && !host.value) host.expanded = false; },
    onCompositionStart: () => { host.composing = true; host.clock.clearTimeout(host.timer); host.emit('composition', { active: true }); },
    onCompositionEnd: (event: Event) => { host.composing = false; host.emit('composition', { active: false }); host.setValue((event.currentTarget as HTMLInputElement).value, false); },
    onPaste: (event: ClipboardEvent) => { const text = event.clipboardData?.getData('text') ?? ''; if (!/[\r\n\t]/.test(text)) return; event.preventDefault(); host.setValue(host.value + pasteToQuery(text), true); },
    onInput: (event: Event) => { host.value = (event.currentTarget as HTMLInputElement).value; host.activeIndex = -1; setMenu(host, true); host.pickedRange = undefined; host.emit('input', { value: host.value }); if (!host.composing) handleQueryUpdate(host); },
  };
}

/** Renders the search scope selector when multiple scopes are configured. */
function renderScopeSelect(host: SearchBoxHost, scopes: readonly string[]) {
  return (
        scopes.length
          ? html`<select
              part="scope"
              aria-label=${msg(host, 'searchBoxScope')}
              .value=${live(host.scope || (scopes[0] ?? ''))}
              ?disabled=${host.disabled}
              @change=${(event: Event) => {
                host.scope = (event.currentTarget as HTMLSelectElement).value;
                host.emit('scope', { scope: host.scope });
              }}
            >
              ${scopes.map((item) => html`<option value=${item}>${item}</option>`)}
            </select>`
          : nothing
      
  );
}

/** Renders the combobox text input and inline completion ghost overlay. */
function renderComboboxInput(host: SearchBoxHost, name: string, ghost: string, popupShown: boolean, active: Entry | undefined) {
  const handlers = createFieldInputHandlers(host);
  return html`
        ${ghost ? html`<span class="ghost" aria-hidden="true"><span>${host.value}</span>${ghost.slice(host.value.length)}</span>` : nothing}
        <input
          id="field"
          part="input"
          type="search"
          role="combobox"
          autocomplete="off"
          aria-autocomplete=${ghost ? 'both' : 'list'}
          aria-expanded=${popupShown ? 'true' : 'false'}
          aria-controls=${ifDefined(popupShown ? 'list' : undefined)}
          aria-activedescendant=${ifDefined(active?.id)}
          aria-busy=${host.loading || host.fetching ? 'true' : 'false'}
          aria-invalid=${host.error || host.fetchError ? 'true' : 'false'}
          .value=${live(host.value ?? '')}
          placeholder=${host.placeholder}
          aria-label=${ifDefined(name || undefined)}
          ?disabled=${host.disabled}
          @focus=${handlers.onFocus}
          @blur=${handlers.onBlur}
          @compositionstart=${handlers.onCompositionStart}
          @compositionend=${handlers.onCompositionEnd}
          @paste=${handlers.onPaste}
          @input=${handlers.onInput}
          @keydown=${host.handleKey}
        />
  `;
}

/** Renders spinner, clear button, save-query button, tool controls, and submit button. */
function renderFieldActions(host: SearchBoxHost) {
  return html`
      ${host.loading || host.fetching ? html`<span class="busy" role="status" aria-label=${msg(host, 'searchBoxLoading')}></span>` : nothing}
      ${
        host.value && !host.disabled
          ? html`<button
              type="button"
              part="clear-button"
              aria-label=${host.clearLabel || msg(host, 'searchBoxClear')}
              @click=${() => host.clear()}
            >
              ×
            </button>`
          : nothing
      }
      ${
        host.saved && host.value && !host.disabled
          ? html`<button
              type="button"
              part="save-button"
              aria-label=${msg(host, 'searchBoxSave')}
              @click=${() => {
                host.savedStore?.add(host.normalizedValue);
                host.status = msg(host, 'searchBoxSavedAdded');
              }}
            >
              ★
            </button>`
          : nothing
      }
      ${renderTools(host)}
      ${
        host.submitButton
          ? html`<button
              type="submit"
              part="submit-button"
              ?disabled=${host.disabled}
              aria-label=${msg(host, 'searchBoxSubmit')}
              @click=${(event: Event) => {
                event.preventDefault();
                handleSearchRun(host, 'submit');
              }}
            >
              ⌕
            </button>`
          : nothing
      }
  `;
}

/** Executes renderField for WarSearchBox. */
export function renderField(host: SearchBoxHost) {
  const name =
    host.accessibleName || (host.label ? '' : msg(host, 'searchBoxLabel'));
  const scopes = parseList(host.scopes);
  const entries = host.entries;
  const popupShown =
    host.menuOpen &&
    !host.disabled &&
    (entries.length > 0 || !!host.value || host.fetching);
  const active = entries[host.activeIndex];
  const ghost = host.ghost;
  return html`
    ${host.label ? html`<label for="field" part="label">${host.label}</label>` : nothing}
    <div class="controls">
      <slot name="prefix"></slot>
      ${renderScopeSelect(host, scopes)}
      <div class="field">
        ${renderComboboxInput(host, name, ghost, popupShown, active)}
      </div>
      ${renderFieldActions(host)}
      <slot name="suffix"></slot>
    </div>
    ${renderPopup(host)} ${renderMeta(host)} ${host.renderFeature('finder')}
    ${renderExtras(host)}
    <div class="sr" role="status" aria-live="polite">${host.status}</div>
  `;
}

/** Renders the collapsed trigger button for overlay or expandable inline modes. */
function renderCollapsedTrigger(host: SearchBoxHost) {
  if (host.mode !== 'inline' && !host.open) {
    return html`<button
      type="button"
      part="trigger"
      @click=${() => host.focus()}
    >
      ${msg(host, 'searchBoxOpen')}${host.shortcut ? html` <kbd>${host.shortcut}</kbd>` : nothing}
    </button>`;
  }
  if (
    host.mode === 'inline' &&
    host.expandable &&
    !host.expanded &&
    !host.value
  ) {
    return html`<button
      type="button"
      part="trigger"
      aria-label=${msg(host, 'searchBoxOpen')}
      @click=${() => host.focus()}
    >
      ⌕
    </button>`;
  }
  return nothing;
}

/** Executes render for WarSearchBox. */
export function render(host: SearchBoxHost) {
  const trigger = renderCollapsedTrigger(host);
  if (trigger !== nothing) return trigger;
  const overlay = host.mode !== 'inline';
  return html`<div
    class="root"
    data-state=${host.stateName}
    @dragover=${(event: DragEvent) => {
      if (host.imageSearch) event.preventDefault();
    }}
    @drop=${(event: DragEvent) => {
      const file = event.dataTransfer?.files[0];
      if (!host.imageSearch || !file) return;
      event.preventDefault();
      host.attachImage(file);
    }}
    @mouseleave=${host.hideTip}
  >
    ${
      overlay
        ? html`<div
            class="backdrop"
            @click=${() => {
              host.open = false;
            }}
          ></div>`
        : nothing
    }
    <div
      class="panel"
      part="panel"
      role=${overlay ? 'dialog' : 'search'}
      aria-label=${ifDefined(overlay ? msg(host, 'searchBoxLabel') : undefined)}
    >
      ${renderField(host)}
    </div>
  </div>`;
}
