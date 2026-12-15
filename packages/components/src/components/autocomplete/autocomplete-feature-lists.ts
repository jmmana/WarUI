import { html, nothing } from 'lit';
import type { WarAutocomplete } from './war-autocomplete.js';
import { registerAutoCompleteFeature } from './autocomplete-features.js';

import { styleMap } from 'lit/directives/style-map.js';
import type { GroupHeaderRow } from '@warlockcode/warui-core/listbox/group-model';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { autoCompleteFeature } from './autocomplete-features.js';
export function renderVirtualGroups(
  h: WarAutocomplete,
  results: readonly OptionItem<unknown>[],
  active: OptionItem<unknown> | undefined,
) {
  const rows = h['flatGroupRows']();
  const height = Math.max(1, Math.floor(h.itemHeight) || 32);
  const overscan = Math.max(0, Math.floor(h.overscan) || 0);
  const axis = new (autoCompleteFeature('virtual').VirtualAxis)({
    count: rows.length,
    estimate: height,
    overscan: overscan * height,
  });
  const { visible } = axis.visibleRange(h['listScroll'], h.listHeight);
  let sticky: GroupHeaderRow | undefined;
  for (let i = Math.min(visible.start, rows.length - 1); i >= 0; i--) {
    const row = rows[i];
    if (row && 'type' in row && row.type === 'header') {
      sticky = row;
      break;
    }
  }
  const optionIndex = (option: OptionItem<unknown>): number =>
    results.indexOf(option);
  return html`${
      h.stickyGroupHeaders && sticky
        ? html`<div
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
          </div>`
        : nothing
    }
    <div
      part="spacer"
      role="presentation"
      style=${styleMap({ position: 'relative', blockSize: `${axis.totalSize}px` })}
    >
      <div
        part="window"
        role="presentation"
        style=${styleMap({
          position: 'absolute',
          insetInline: '0',
          insetBlockStart: `${axis.offset(visible.start)}px`,
        })}
      >
        ${rows.slice(visible.start, visible.end).map((row) =>
          'type' in row && row.type === 'header'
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
              }),
        )}
      </div>
    </div>`;
}

export function renderVirtual(
  h: WarAutocomplete,
  results: readonly OptionItem<unknown>[],
  active: OptionItem<unknown> | undefined,
) {
  const axis = h['axis']();
  const { visible } = axis.visibleRange(h['listScroll'], h.listHeight);
  const height = Math.max(1, Math.floor(h.itemHeight) || 32);
  if (h.getOptionHeight) {
    for (let i = visible.start; i < visible.end; i++) {
      const option = results[i];
      if (option)
        axis.measure(
          i,
          h['optionHeightFor'](option, i),
          h['listScroll'],
          h.listHeight,
        );
    }
  }
  const slice = results.slice(visible.start, visible.end);
  return html`<div
    part="spacer"
    role="presentation"
    style=${styleMap({
      position: 'relative',
      blockSize: `${axis.totalSize}px`,
    })}
  >
    <div
      part="window"
      role="presentation"
      style=${styleMap({
        position: 'absolute',
        insetInline: '0',
        insetBlockStart: `${axis.offset(visible.start)}px`,
      })}
    >
      ${slice.map((option, i) =>
        h['renderOption'](option, results, active, {
          index: visible.start + i,
          total: results.length,
          height: h.getOptionHeight
            ? h['optionHeightFor'](option, visible.start + i)
            : height,
        }),
      )}
    </div>
  </div>`;
}

export function renderGroups(
  h: WarAutocomplete,
  results: readonly OptionItem<unknown>[],
  active: OptionItem<unknown> | undefined,
) {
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
  return groups.map(
    ({ header, options, more }, index) =>
      html`<div
        part="group"
        role="group"
        aria-labelledby="${h['uid']}-group-${index}"
      >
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
          ${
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
          }
          ${
            h.showGroupCount
              ? html`<span part="group-count"
                  >${h.groupTotals?.[header.key] !== undefined ? `${header.count} / ${h.groupTotals[header.key]}` : header.count}</span
                >`
              : nothing
          }
        </div>
        ${options.map((option) => h['renderOption'](option, results, active))}
        ${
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
        }
      </div>`,
  );
}

export function renderPaging(h: WarAutocomplete, count: number): unknown {
  const source = h['source'];
  if (!source || count === 0) return nothing;
  const rows: unknown[] = [];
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
  else if (source.hasMore && h['effectiveLoadMode'] === 'button')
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
  if (h.showTotal && source.total !== undefined)
    rows.push(
      html`<div part="empty total" role="presentation">
        Showing ${count} of
        ${h.totalCountKind === 'estimate' ? 'about ' : ''}${source.total}${h.totalCountKind === 'lower-bound' ? '+' : ''}
      </div>`,
    );
  return rows;
}

registerAutoCompleteFeature('lists', {
  renderVirtualGroups,
  renderVirtual,
  renderGroups,
  renderPaging,
});
