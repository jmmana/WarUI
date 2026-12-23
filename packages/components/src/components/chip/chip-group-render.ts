import { en } from '@warlockcode/warui-core/i18n/messages/chip-group';
import { lookupMessage, registerMessages } from '../../base/messages.js';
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
      aria-label=${isStart
        ? getGroupLabel(host, host.scrollStartLabel, 'chipGroupScrollStart')
        : getGroupLabel(host, host.scrollEndLabel, 'chipGroupScrollEnd')}
      @click=${() => applyChipGroupScroll(host, !isStart)}
    >
      <span aria-hidden="true">${isStart ? '‹' : '›'}</span>
    </button>`;
}

registerMessages('chip-group', 'en', en);

/** Reads a label in the group's language unless the app changed the default. */
function getGroupLabel(
  host: WarChipGroupHost,
  label: string,
  key: keyof typeof en,
): string {
  return label === en[key] ? lookupMessage(key, host.language.locale) : label;
}

/** Formats how many filters are on; the app's own word wins over the language. */
function getActiveCount(host: WarChipGroupHost, count: number): string {
  return host.activeLabel === 'active'
    ? lookupMessage('chipGroupActiveCount', host.language.locale, { count })
    : `${count} ${host.activeLabel}`;
}

/** Render the +N / show less button of a group with a visible limit. */
function renderChipGroupMore(host: WarChipGroupHost) {
  const hidden = host.hiddenCount;
  const limit = host.limit;
  if (host.loading || !(limit > 0 && host.chipCount > limit)) return nothing;
  const less = getGroupLabel(host, host.lessLabel, 'chipGroupLess');
  const more = getGroupLabel(host, host.moreLabel, 'chipGroupMore');
  return html`<span role="listitem" class="item"
    ><button
      part="more"
      type="button"
      aria-expanded=${host.expanded ? 'true' : 'false'}
      aria-label=${host.expanded ? less : `${more} (${hidden})`}
      @click=${() => toggleChipGroupExpanded(host)}
    >
      ${host.expanded ? less : `+${hidden}`}
    </button></span
  >`;
}

/** Render the filter bar with the active count and the clear-all button. */
function renderChipGroupFilters(host: WarChipGroupHost) {
  if (!host.filters) return nothing;
  const active = getChipGroupActiveValues(host).length;
  return html`<div part="filters">
    <span part="filters-status" role="status" aria-live="polite"
      >${active > 0 ? getActiveCount(host, active) : ''}</span
    >
    ${
      active > 0 && !host.disabled && !host.readonly
        ? html`<button
            part="clear"
            type="button"
            @click=${() => handleChipGroupClearAll(host)}
          >
            ${getGroupLabel(host, host.clearLabel, 'chipGroupClear')}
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
        ? html`<span class="sr-only" role="status">${getGroupLabel(host, host.loadingLabel, 'chipGroupLoading')}</span>`
        : nothing
    }
  </div>`;
}
