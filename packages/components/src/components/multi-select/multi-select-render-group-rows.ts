import type { MultiSelectHost } from './multi-select-host.js';
import type { GroupHeaderRow } from '@warlockcode/warui-core/listbox/group-model';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { styleMap } from 'lit/directives/style-map.js';
import type { getKbGroupChecked } from './multi-select-keyboard.js';
import type { renderOption } from './multi-select-render-options.js';

/** What the core hands over to draw rows: importing it here would split the core. */
export interface GroupRowTools {
  option: typeof renderOption;
  isChecked: typeof getKbGroupChecked;
}

/** Executes renderGroupHeader for WarMultiSelect. */
export function renderGroupHeader(host: MultiSelectHost, header: GroupHeaderRow, options: OptionItem<unknown>[], index: number, tools: GroupRowTools) {
  return html`
    <div
      part="group-label"
      class=${ifDefined(host.groupHeaderClass?.(header.key))}
      role=${host.groupKeyboard ? 'option' : 'presentation'}
      id="${host.uid}-group-${index}"
      aria-checked=${ifDefined(
        host.groupKeyboard ? tools.isChecked(host, header.key) : undefined,
      )}
      ?data-active=${host.activeGroup === header.key}
    >
      ${
        host.collapsibleGroups
          ? html`<button
              part="group-toggle"
              type="button"
              aria-expanded=${String(!header.collapsed)}
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${() => host.toggleGroup(header.key)}
            >
              ${header.collapsed ? '▸' : '▾'}
            </button>`
          : nothing
      }
      ${
        host.groupHeaderTemplate
          ? host.groupHeaderTemplate({
              key: header.key,
              label: header.label,
              count: header.count,
              total: header.total,
              selected: options.filter((o) =>
                host.model.has(host.optionModel.committedOf(o)),
              ).length,
              collapsed: Boolean(header.collapsed),
            })
          : header.label
      }
      ${
        host.groupCount
          ? html`<span part="group-badge"
              >${options.filter((o) => host.model.has(host.optionModel.committedOf(o))).length}/${header.total}</span
            >`
          : nothing
      }
    </div>
  `;
}

/** Executes groupFlat for WarMultiSelect. */
export function getFlatGroupRows(host: MultiSelectHost) {
  const rows: {
    kind: 'header' | 'option';
    top: number;
    height: number;
    header?: GroupHeaderRow;
    options?: OptionItem<unknown>[];
    option?: OptionItem<unknown>;
    group: number;
  }[] = [];
  let top = 0;
  let group = -1;
  let current: OptionItem<unknown>[] | undefined;
  for (const row of host.groupRows ?? []) {
    if (row.type === 'header') {
      group += 1;
      const options: OptionItem<unknown>[] = [];
      rows.push({
        kind: 'header',
        top,
        height: host.groupHeaderHeight,
        header: row,
        options,
        group,
      });
      top += host.groupHeaderHeight;
    } else if (row.type === 'option') {
      current?.push(row.option);
      rows.push({
        kind: 'option',
        top,
        height: host.itemHeight,
        option: row.option,
        group,
      });
      top += host.itemHeight;
    }
  }
  return { rows, total: top };
}

/** Executes renderVirtualGroups for WarMultiSelect. */
export function renderVirtualGroups(host: MultiSelectHost, tools: GroupRowTools) {
  const { rows, total } = getFlatGroupRows(host);
  const from = host.listScroll - host.itemHeight * 4;
  const to = host.listScroll + host.listHeight + host.itemHeight * 4;
  const shown = rows.filter((r) => r.top + r.height >= from && r.top <= to);
  return html`<div
    part="spacer"
    role="presentation"
    style=${styleMap({ position: 'relative', blockSize: `${total}px` })}
  >
    <div
      part="window"
      role="presentation"
      style=${styleMap({
        position: 'absolute',
        insetInline: '0',
        insetBlockStart: `${shown[0]?.top ?? 0}px`,
      })}
    >
      ${shown.map((r) =>
        r.kind === 'header' && r.header
          ? html`<div
              part="group"
              role="group"
              aria-labelledby="${host.uid}-group-${r.group}"
            >
              ${renderGroupHeader(host, r.header, r.options ?? [], r.group, tools)}
            </div>`
          : r.option
            ? tools.option(host, r.option, {
                index: host.results.indexOf(r.option),
                total: host.results.length,
                height: r.height,
              })
            : nothing,
      )}
    </div>
  </div>`;
}

/** Executes renderGroups for WarMultiSelect. */
export function renderGroups(host: MultiSelectHost, tools: GroupRowTools) {
  const groups: { header: GroupHeaderRow; options: OptionItem<unknown>[] }[] =
    [];
  for (const row of host.groupRows ?? []) {
    if (row.type === 'header') groups.push({ header: row, options: [] });
    else if (row.type === 'option') groups.at(-1)?.options.push(row.option);
  }
  return groups.map(
    ({ header, options }, index) =>
      html`<div
        part="group"
        role="group"
        aria-labelledby="${host.uid}-group-${index}"
      >
        ${renderGroupHeader(host, header, options, index, tools)}
        ${options.map((option) => tools.option(host, option))}
      </div>`,
  );
}
