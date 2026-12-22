import { html, nothing } from 'lit';
import { multiSelectTagActions, type MultiSelectTagAction } from './ms-pointer.js';
import type { labelOf } from './multi-select-accessibility.js';
import type { MultiSelectHost } from './multi-select-host.js';

/** The chosen values as one text, or their number, instead of chips. */
export function renderSummary(host: MultiSelectHost, values: readonly unknown[], getLabel: typeof labelOf) {
  if (values.length === 0) return nothing;
  return host.displayMode === 'text'
    ? html`<span part="summary">${values.map((v) => getLabel(host, v)).join(', ')}</span>`
    : html`<span part="summary">${host.countText.replace('{n}', String(values.length))}</span>`;
}

/** Renders the "+n more" or "Show less" button of the collapsed chip list. */
export function renderOverflowButton(host: MultiSelectHost, hidden: number, total: number, label: string) {
  return hidden > 0
      ? html`<button
          part="overflow"
          type="button"
          aria-expanded="false"
          aria-label=${label}
          @click=${() => (host.expanded = true)}
        >
          ${host.overflowText.replace('{n}', String(hidden))}
        </button>`
      : host.expanded &&
          host.maxTagCount !== undefined &&
          total > host.maxTagCount
        ? html`<button
            part="overflow"
            type="button"
            aria-expanded="true"
            @click=${() => (host.expanded = false)}
          >
            Show less
          </button>`
        : nothing;
}

/** Renders the button that clears every removable chip. */
export function renderClearButton(host: MultiSelectHost, values: readonly unknown[], locked: boolean) {
  return host.clearable && !locked && values.some((v) => !host.model.isLocked(v))
      ? html`<button
          part="clear"
          type="button"
          aria-label="Clear all selections"
          @click=${host.onClear}
        >
          ×
        </button>`
      : nothing;
}

/** The menu of the chip at `menuIndex`, or nothing. */
export function renderTagMenu(host: MultiSelectHost) {
  if (host.menuIndex < 0) return nothing;
  const index = host.menuIndex;
  const value = host.model.values[index];
  const labels: Record<MultiSelectTagAction, string> = {
    remove: 'Remove',
    start: 'Move to start',
    end: 'Move to end',
    pin: host.pinnedValues.includes(value) ? 'Unpin' : 'Pin',
  };
  return html`<div part="tag-menu" role="menu">
    ${multiSelectTagActions(
      index,
      host.model.size,
      host.pinnedValues.includes(value),
    ).map(
      (a) =>
        html`<button
          part="tag-menu-item"
          role="menuitem"
          type="button"
          @mousedown=${(e: Event) => e.preventDefault()}
          @click=${() => host.tagAction(a, index)}
        >
          ${labels[a]}
        </button>`,
    )}
  </div>`;
}
