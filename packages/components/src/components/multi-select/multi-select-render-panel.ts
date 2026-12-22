import { create } from './multi-select-creation.js';
import type { MultiSelectHost } from './multi-select-host.js';
import { multiSelectPointerType } from './ms-pointer.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { renderControlButtons, renderFieldMessages, renderListbox, renderPanelFooter, renderSearchInput } from './multi-select-render-field.js';
import { setOpen } from './multi-select-open-state.js';
import { renderChips } from './multi-select-render-chips.js';

/** Executes renderFailed for WarMultiSelect. */
export function renderFailed(host: MultiSelectHost) {
  return html`${host.failedEntries.map(
    (text) =>
      html`<span part="chip chip-failed" data-failed>
        <span part="chip-label">${text}</span>
        <button
          part="chip-retry"
          type="button"
          @click=${() => host.retryCreate(text)}
        >
          Retry
        </button>
        <button
          part="chip-dismiss"
          type="button"
          aria-label="Dismiss ${text}"
          @click=${() => host.dismissFailed(text)}
        >
          x
        </button>
      </span>`,
  )}${
    host.entryError
      ? html`<span part="entry-error" role="alert">${host.entryError}</span>`
      : nothing
  }`;
}

/** Executes renderCreateRow for WarMultiSelect. */
export function renderCreateRow(host: MultiSelectHost, position: 'first' | 'last') {
  const text = host.query.trim();
  if (!host.allowCreate || text === '' || host.createRowPosition !== position)
    return nothing;
  if (
    host.hideCreateOnExact &&
    host.optionModel.options.some(
      (o) => o.label.toLowerCase() === text.toLowerCase(),
    )
  )
    return nothing;
  return html`<button
    part="create-row"
    type="button"
    tabindex="-1"
    @mousedown=${(e: Event) => e.preventDefault()}
    @click=${() => create(host, text)}
  >
    ${host.createRowTemplate.replace('{text}', text)}
  </button>`;
}

/** Executes render for WarMultiSelect. */
export function render(host: MultiSelectHost) {
  if (host.nativeActive) return renderNative(host);
  const listId = `${host.uid}-list`;
  const active = host.tracker.active;
  const values = host.model.values;
  return html`
    <div
      part="base"
      @pointerdown=${(e: PointerEvent) => host.noteModality(multiSelectPointerType(e.pointerType) === 'touch' ? 'touch' : 'mouse')}
      @keydown=${() => host.noteModality('keyboard')}
      @focusin=${(e: FocusEvent) => {
        if (!host.focused)
          host.emit('focus', { relatedTarget: e.relatedTarget });
        host.focused = true;
        if (host.openOn.includes('focus')) setOpen(host, true);
      }}
      @focusout=${host.handleFocusoutEvent}
      @click=${(e: Event) => {
        if (e.target !== e.currentTarget || host.locked) return;
        host.input?.focus();
        if (host.openOn.includes('click')) setOpen(host, true);
      }}
    >
      ${host.label && host.labelPlacement !== 'top' ? html`<span part="label" data-placement=${host.labelPlacement}>${host.label}</span>` : nothing}
      ${host.prefixText ? html`<span part="prefix">${host.prefixText}</span>` : nothing}
      ${host.renderFeature('chips', 'menu')}${host.renderFeature('toolbar')}${renderChips(host, values)}${renderFailed(host)}
      ${renderSearchInput(host, values, listId, active)}
      ${host.suffixText ? html`<span part="suffix">${host.suffixText}</span>` : nothing}
      ${renderControlButtons(host)}
      <slot name="header" part="panel-header"></slot>
      ${renderListbox(host, listId)}
      ${renderPanelFooter(host)}
    </div>
    ${renderFieldMessages(host)}
  `;
}

/** Executes renderNative for WarMultiSelect. */
export function renderNative(host: MultiSelectHost) {
  return html`<select
    part="native"
    multiple
    aria-label=${ifDefined(host.label || undefined)}
    ?disabled=${host.disabled}
    @change=${(e: Event) => {
      const picked = [...(e.target as HTMLSelectElement).selectedOptions].map(
        (o) => host.results[Number(o.value)],
      );
      host.model.setValue(
        picked.flatMap((o) => (o ? [host.optionModel.committedOf(o)] : [])),
        { force: true, reason: 'api' },
      );
      host.emit('native-fallback-change', { value: [...host.model.values] });
    }}
  >
    ${host.results.map(
      (o, i) =>
        html`<option
          value=${i}
          ?selected=${host.isSelected(host.optionModel.committedOf(o))}
          ?disabled=${o.disabled}
        >
          ${o.label}
        </option>`,
    )}
  </select>`;
}

export * from './multi-select-render-field.js';
