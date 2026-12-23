import type { Entry } from './search-box-types.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { parseList, pasteToQuery } from './query.js';
import type { SearchBoxHost } from './search-box-host.js';

/** Creates focus, composition, paste, and input event handlers for the search `<input>`. */
function createFieldInputHandlers(host: SearchBoxHost) {
  return {
    onFocus: () => { host.focused = true; host.setMenu(true); },
    onBlur: () => { host.focused = false; host.setMenu(false); if (host.expandable && !host.value) host.expanded = false; },
    onCompositionStart: () => { host.composing = true; host.clock.clearTimeout(host.timer); host.emit('composition', { active: true }); },
    onCompositionEnd: (event: Event) => { host.composing = false; host.emit('composition', { active: false }); host.setValue((event.currentTarget as HTMLInputElement).value, false); },
    onPaste: (event: ClipboardEvent) => { const text = event.clipboardData?.getData('text') ?? ''; if (!/[\r\n\t]/.test(text)) return; event.preventDefault(); host.setValue(host.value + pasteToQuery(text), true); },
    onInput: (event: Event) => { host.value = (event.currentTarget as HTMLInputElement).value; host.activeIndex = -1; host.setMenu(true); host.pickedRange = undefined; host.emit('input', { value: host.value }); if (!host.composing) host.afterQueryChange(); },
  };
}

/** Renders the search scope selector when multiple scopes are configured. */
function renderScopeSelect(host: SearchBoxHost, scopes: readonly string[]) {
  return (
        scopes.length
          ? html`<select
              part="scope"
              aria-label=${host.msg('searchBoxScope')}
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
      ${host.loading || host.fetching ? html`<span class="busy" role="status" aria-label=${host.msg('searchBoxLoading')}></span>` : nothing}
      ${
        host.value && !host.disabled
          ? html`<button
              type="button"
              part="clear-button"
              aria-label=${host.clearLabel || host.msg('searchBoxClear')}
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
              aria-label=${host.msg('searchBoxSave')}
              @click=${() => {
                host.savedStore?.add(host.normalizedValue);
                host.status = host.msg('searchBoxSavedAdded');
              }}
            >
              ★
            </button>`
          : nothing
      }
      ${host.renderTools()}
      ${
        host.submitButton
          ? html`<button
              type="submit"
              part="submit-button"
              ?disabled=${host.disabled}
              aria-label=${host.msg('searchBoxSubmit')}
              @click=${(event: Event) => {
                event.preventDefault();
                host.runSearch('submit');
              }}
            >
              ⌕
            </button>`
          : nothing
      }
  `;
}

/** Renders the suggestion list, or the empty list the field points at while its code loads. */
function renderList(host: SearchBoxHost, popupShown: boolean) {
  const list = host.renderFeature('popup');
  return list === nothing && popupShown
    ? html`<ul id="list" role="listbox" hidden></ul>`
    : list;
}

/** Executes renderField for WarSearchBox. */
export function renderField(host: SearchBoxHost) {
  const name =
    host.accessibleName || (host.label ? '' : host.msg('searchBoxLabel'));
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
    ${renderList(host, popupShown)} ${host.renderMeta()} ${host.renderFeature('finder')}
    ${host.renderExtras()}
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
      ${host.msg('searchBoxOpen')}${host.shortcut ? html` <kbd>${host.shortcut}</kbd>` : nothing}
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
      aria-label=${host.msg('searchBoxOpen')}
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
      aria-label=${ifDefined(overlay ? host.msg('searchBoxLabel') : undefined)}
    >
      ${host.renderField()}
    </div>
  </div>`;
}
