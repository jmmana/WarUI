import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { getChipGroupActiveValues } from './chip-group-items.js';
import {
  toggleChipGroupExpanded,
  measureChipGroup,
  applyChipGroupScroll,
} from './chip-group-scroll.js';
import { handleChipGroupClearAll } from './chip-group-listeners.js';
import type { WarChipGroupHost } from './chip-group-host.js';

/** Render the visible label of the group. */
function renderChipGroupLabel(host: WarChipGroupHost) {
  return host.label
    ? html`<span
        part="label"
        id=${host.labelId}
        class=${host.labelHidden ? 'sr-only' : ''}
        >${host.label}</span
      >`
    : nothing;
}

/** Render the fade and arrow button that scroll a scrollable group towards one edge. */
function renderChipGroupScrollButton(
  host: WarChipGroupHost,
  edge: 'start' | 'end',
) {
  const isStart = edge === 'start';
  if (!host.scrollable || !(isStart ? host.canScrollStart : host.canScrollEnd))
    return nothing;
  return html`<span class="fade" data-edge=${edge}></span
    ><button
      part=${isStart ? 'scroll-start' : 'scroll-end'}
      type="button"
      aria-label=${isStart ? host.scrollStartLabel : host.scrollEndLabel}
      @click=${() => applyChipGroupScroll(host, !isStart)}
    >
      <span aria-hidden="true">${isStart ? '‹' : '›'}</span>
    </button>`;
}

/** Render the +N / show less button of a group with a visible limit. */
function renderChipGroupMore(host: WarChipGroupHost) {
  const hidden = host.hiddenCount;
  const limit = host.limit;
  if (host.loading || !(limit > 0 && host.chipCount > limit)) return nothing;
  return html`<span role="listitem" class="item"
    ><button
      part="more"
      type="button"
      aria-expanded=${host.expanded ? 'true' : 'false'}
      aria-label=${host.expanded ? host.lessLabel : `${host.moreLabel} (${hidden})`}
      @click=${() => toggleChipGroupExpanded(host)}
    >
      ${host.expanded ? host.lessLabel : `+${hidden}`}
    </button></span
  >`;
}

/** Render the filter bar with the active count and the clear-all button. */
function renderChipGroupFilters(host: WarChipGroupHost) {
  if (!host.filters) return nothing;
  const active = getChipGroupActiveValues(host).length;
  return html`<div part="filters">
    <span part="filters-status" role="status" aria-live="polite"
      >${active > 0 ? `${active} ${host.activeLabel}` : ''}</span
    >
    ${
      active > 0 && !host.disabled && !host.readonly
        ? html`<button
            part="clear"
            type="button"
            @click=${() => handleChipGroupClearAll(host)}
          >
            ${host.clearLabel}
          </button>`
        : nothing
    }
  </div>`;
}

/** Render the group: label, scrollable chip list, filter bar and loading status. */
export function renderChipGroup(host: WarChipGroupHost) {
  const skeletons = host.loading ? host.loadingCount : 0;
  return html`<div part="base" aria-busy=${host.loading ? 'true' : 'false'}>
    ${renderChipGroupLabel(host)}
    <div
      class="viewport"
      role="group"
      aria-labelledby=${ifDefined(host.label ? host.labelId : undefined)}
    >
      ${renderChipGroupScrollButton(host, 'start')}
      <div part="chips" role="list" @scroll=${() => measureChipGroup(host)}>
        ${
          skeletons > 0
            ? Array.from(
                { length: skeletons },
                () => html`<span part="skeleton" aria-hidden="true"></span>`,
              )
            : nothing
        }
        <slot @slotchange=${host.handleSlotChange}></slot>
        ${renderChipGroupMore(host)}
      </div>
      ${renderChipGroupScrollButton(host, 'end')}
    </div>
    ${renderChipGroupFilters(host)}
    ${
      host.loading
        ? html`<span class="sr-only" role="status">${host.loadingLabel}</span>`
        : nothing
    }
  </div>`;
}
