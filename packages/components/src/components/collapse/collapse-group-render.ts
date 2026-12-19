import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { WarCollapseGroup } from './war-collapse-group.js';
import { movePanelGroup, removePanelGroup, highlightedGroup, nextGroup } from './collapse-group-logic.js';
import type { WarCollapseGroupItem } from './collapse-group-types.js';

/** Renders the search box and the step buttons. */
function renderControls(host: WarCollapseGroup) {
  if (!host.searchable && !host.steps) return nothing;
  return html`<div part="controls">
    ${host.searchable
      ? html`<label
          >Search panels
          <input
            type="search"
            .value=${typeof host.search === 'string' ? host.search : ''}
            @input=${(event: Event) => {
              host.search = (event.currentTarget as HTMLInputElement).value;
            }}
          />
        </label>`
      : nothing}
    ${host.steps
      ? html`<button type="button" @click=${() => nextGroup(host)}>Next step</button>
          <button type="button" @click=${() => host.resetSteps()}>Reset steps</button>`
      : nothing}
  </div>`;
}

/** Renders one drag handle button that moves a panel up or down. */
function renderMoveButton(host: WarCollapseGroup, data: readonly WarCollapseGroupItem[], index: number, delta: 1 | -1) {
  const item = data[index]!;
  const target = data[index + delta];
  return html`<button
    type="button"
    draggable="true"
    aria-label=${`Move ${item.label} ${delta < 0 ? 'up' : 'down'}`}
    ?disabled=${delta < 0 ? index === 0 : index === data.length - 1}
    @dragstart=${(event: DragEvent) => {
      host['dragKey'] = item.key;
      event.dataTransfer?.setData('text/plain', item.key);
    }}
    @dragend=${() => {
      host['dragKey'] = undefined;
    }}
    @click=${() => {
      if (target) movePanelGroup(host, item.key, target.key);
    }}
  >
    ${delta < 0 ? 'Move up' : 'Move down'}
  </button>`;
}

/** Renders the reorder and remove actions of one item. */
function renderItemActions(host: WarCollapseGroup, data: readonly WarCollapseGroupItem[], index: number) {
  const item = data[index]!;
  if (!host.reorderable && !host.removable) return nothing;
  return html`<div class="actions">
    ${host.reorderable
      ? html`${renderMoveButton(host, data, index, -1)}${renderMoveButton(host, data, index, 1)}`
      : nothing}
    ${host.removable
      ? html`<button
          type="button"
          aria-label=${`Remove ${item.label}`}
          ?disabled=${item.disabled === true}
          @click=${() => {
            void removePanelGroup(host, item.key);
          }}
        >
          Remove
        </button>`
      : nothing}
  </div>`;
}

/** Renders one data driven panel with its drop target and actions. */
function renderItem(host: WarCollapseGroup, data: readonly WarCollapseGroupItem[], index: number) {
  const item = data[index]!;
  return html`<div
    class="item"
    data-key=${item.key}
    @dragover=${(event: DragEvent) => {
      if (host['dragKey']) event.preventDefault();
    }}
    @drop=${(event: DragEvent) => {
      if (!host['dragKey']) return;
      event.preventDefault();
      movePanelGroup(host, host['dragKey'], item.key);
      host['dragKey'] = undefined;
    }}
  >
    <war-collapse
      data-key=${item.key}
      .label=${item.label}
      .defaultOpen=${item.defaultOpen === true}
      .disabled=${item.disabled === true}
    >
      <p>${highlightedGroup(host, item.content)}</p>
    </war-collapse>
    ${renderItemActions(host, data, index)}
  </div>`;
}

/** Runs render for WarCollapseGroup. */
export function renderGroup(host: WarCollapseGroup) {
  const data = host['data'];
  return html`
    ${renderControls(host)}
    <div part="group">
      ${data.length
        ? html`<div class="items">
            ${repeat(data, (item) => item.key, (_item, index) => renderItem(host, data, index))}
          </div>`
        : nothing}
      <slot @slotchange=${() => host.requestUpdate()}></slot>
    </div>
  `;
}
