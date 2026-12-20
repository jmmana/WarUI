import { html, nothing } from 'lit';
import type { WarAutocomplete } from './war-autocomplete.js';
import { registerAutoCompleteFeature } from './autocomplete-features.js';

import { buildGroups, findStickyHeader, pushPagingStatus, pushPagingTotal, renderGroup, renderStickyHeader, renderVirtualGroupRow } from './autocomplete-feature-lists-parts.js';
import { styleMap } from 'lit/directives/style-map.js';
import type { GroupHeaderRow } from '@warlockcode/warui-core/listbox/group-model';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { autoCompleteFeature } from './autocomplete-features.js';export function renderVirtualGroups(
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
  const { visible } = axis.visibleRange(h['listScroll'], h.listHeight);  const sticky = findStickyHeader(rows, visible.start);
  return html`${
      h.stickyGroupHeaders && sticky
        ? renderStickyHeader(h, sticky, height)
        : nothing
    }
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
        ${rows
          .slice(visible.start, visible.end)
          .map((row) => renderVirtualGroupRow(h, row, results, active, height))}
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
  return buildGroups(h).map((group, index) =>
    renderGroup(h, group, index, results, active),
  );
}

export function renderPaging(h: WarAutocomplete, count: number): unknown {
  const source = h['source'];
  if (!source || count === 0) return nothing;
  const rows: unknown[] = [];
  pushPagingStatus(h, source, rows);
  pushPagingTotal(h, source, count, rows);
  return rows;
}

registerAutoCompleteFeature('lists', {
  renderVirtualGroups,
  renderVirtual,
  renderGroups,
  renderPaging,
});
