import { getAutocompleteHost } from './autocomplete-host.js';
import { getEffectiveLoadMode } from './autocomplete-load-render.js';
import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import type { GroupHeaderRow } from '@warlockcode/warui-core/listbox/group-model';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import type { WarAutocomplete } from './war-autocomplete.js';

/** Finds the group header at or above the first visible row. */
export function computeFindStickyHeader(
  rows: readonly (GroupHeaderRow | OptionItem<unknown>)[],
  start: number,
): GroupHeaderRow | undefined {
  let sticky: GroupHeaderRow | undefined;
  for (let i = Math.min(start, rows.length - 1); i >= 0; i--) {
    const row = rows[i];
    if (row && 'type' in row && row.type === 'header') {
      sticky = row;
      break;
    }
  }
  return sticky;
}

/** Renders the sticky group header pinned above the virtual window. */
export function renderStickyHeader(
  h: WarAutocomplete,
  sticky: GroupHeaderRow,
  height: number,
) {
  return html`<div
            part="group-sticky"
            role="presentation"
            style=${styleMap({
              position: 'sticky',
              insetBlockStart: '0',
              blockSize: '0',
              overflow: 'visible',
              zIndex: '1',
            })}
          >
            <div
              part="group-label group-label-sticky"
              role="presentation"
              style=${styleMap({ blockSize: `${height}px`, boxSizing: 'border-box' })}
            >
              ${h['renderGroupHeader'](sticky)}
            </div>
          </div>`;
}

/** Renders one row (header or option) of the virtual group window. */
export function renderVirtualGroupRow(
  h: WarAutocomplete,
  row: GroupHeaderRow | OptionItem<unknown>,
  results: readonly OptionItem<unknown>[],
  active: OptionItem<unknown> | undefined,
  height: number,
) {
  const optionIndex = (option: OptionItem<unknown>): number =>
    results.indexOf(option);
  return 'type' in row && row.type === 'header'
            ? html`<div
                part="group-label"
                role="presentation"
                style=${styleMap({ blockSize: `${height}px`, boxSizing: 'border-box' })}
              >
                ${h['renderGroupHeader'](row)}
              </div>`
            : h['renderOption'](row as OptionItem<unknown>, results, active, {
                index: optionIndex(row as OptionItem<unknown>),
                total: results.length,
                height,
              });
}

/** Splits the group rows into groups with their options. */
export function createGroups(h: WarAutocomplete) {
  const groups: {
    header: GroupHeaderRow;
    options: OptionItem<unknown>[];
    more?: number;
  }[] = [];
  for (const row of h['groupRows'] ?? []) {
    if (row.type === 'header') groups.push({ header: row, options: [] });
    else if (row.type === 'option') groups.at(-1)?.options.push(row.option);
    else if (groups.length > 0) groups[groups.length - 1]!.more = row.hidden;
  }
  return groups;
}

/** Renders the select-all checkbox of a group. */
export function renderGroupSelectAll(
  h: WarAutocomplete,
  header: GroupHeaderRow,
) {
  return (
    h.multiple && h.groupSelectAll
              ? html`<button
                  part="group-select"
                  type="button"
                  role="checkbox"
                  tabindex="-1"
                  aria-label=${`Select all in ${header.label}`}
                  aria-checked=${String(h.groupSelectionState(header.key))}
                  @mousedown=${(e: Event) => e.preventDefault()}
                  @click=${() =>
                    h.groupSelectionState(header.key) === true
                      ? h.deselectGroup(header.key)
                      : h.selectGroup(header.key)}
                ></button>`
              : nothing
  );
}

/** Renders the group label with toggle, select-all and count. */
export function renderGroupLabel(
  h: WarAutocomplete,
  header: GroupHeaderRow,
  index: number,
) {
  return html`
        <div
          part="group-label"
          role="presentation"
          id="${h['uid']}-group-${index}"
        >
          ${
            h.collapsibleGroups
              ? html`<button
                  part="group-toggle"
                  type="button"
                  tabindex="-1"
                  aria-expanded=${String(!header.collapsed)}
                  @mousedown=${(e: Event) => e.preventDefault()}
                  @click=${() => h.toggleGroup(header.key)}
                >
                  ${h['renderGroupHeader'](header)}
                </button>`
              : h['renderGroupHeader'](header)
          }
          ${renderGroupSelectAll(h, header)}
          ${
            h.showGroupCount
              ? html`<span part="group-count"
                  >${h.groupTotals?.[header.key] !== undefined ? `${header.count} / ${h.groupTotals[header.key]}` : header.count}</span
                >`
              : nothing
          }
        </div>
  `;
}

/** Renders the show-more row of a truncated group. */
export function renderGroupMore(
  h: WarAutocomplete,
  header: GroupHeaderRow,
  more: number | undefined,
) {
  return (
      more
            ? html`<div
                part="group-more"
                role="presentation"
                @mousedown=${(e: Event) => e.preventDefault()}
                @click=${() => h.showMoreInGroup(header.key)}
              >
                ${h.showMoreText} (${more})
              </div>`
            : nothing
  );
}

/** Renders one group with its label, options and show-more row. */
export function renderGroup(
  h: WarAutocomplete,
  group: ReturnType<typeof createGroups>[number],
  index: number,
  results: readonly OptionItem<unknown>[],
  active: OptionItem<unknown> | undefined,
) {
  const { header, options, more } = group;
  return html`<div
        part="group"
        role="group"
        aria-labelledby="${h['uid']}-group-${index}"
      >
        ${renderGroupLabel(h, header, index)}
        ${options.map((option) => h['renderOption'](option, results, active))}
        ${renderGroupMore(h, header, more)}
      </div>`;
}

/** Pushes the loading, error, load-more or end row for a paged source. */
export function emitPagingStatus(
  h: WarAutocomplete,
  source: NonNullable<WarAutocomplete['source']>,
  rows: unknown[],
): void {
  if (source.loadingMoreItems)
    rows.push(
      html`<div part="empty loading-more" role="presentation">
        ${h.loadingMoreText}
      </div>`,
    );
  else if (source.pageError !== undefined)
    rows.push(
      html`<div part="empty page-error" role="presentation">
        ${h.errorText}
        <button
          part="retry"
          type="button"
          tabindex="-1"
          @mousedown=${(e: Event) => e.preventDefault()}
          @click=${() => source.loadMore()}
        >
          ${h.retryText}
        </button>
      </div>`,
    );
  else if (source.hasMore && getEffectiveLoadMode(getAutocompleteHost(h)) === 'button')
    rows.push(
      html`<div part="footer" role="presentation">
        <button
          part="load-more"
          type="button"
          tabindex="-1"
          @mousedown=${(e: Event) => e.preventDefault()}
          @click=${() => source.loadMore()}
        >
          ${h.loadMoreText}
        </button>
      </div>`,
    );
  else if (!source.hasMore && h.endText !== '')
    rows.push(
      html`<div part="empty end" role="presentation">${h.endText}</div>`,
    );
}

/** Pushes the total row for a paged source. */
export function emitPagingTotal(
  h: WarAutocomplete,
  source: NonNullable<WarAutocomplete['source']>,
  count: number,
  rows: unknown[],
): void {
  if (h.showTotal && source.total !== undefined)
    rows.push(
      html`<div part="empty total" role="presentation">
        Showing ${count} of
        ${h.totalCountKind === 'estimate' ? 'about ' : ''}${source.total}${h.totalCountKind === 'lower-bound' ? '+' : ''}
      </div>`,
    );
}
