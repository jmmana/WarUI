import { type GroupHeaderRow } from '@warlockcode/warui-core/listbox/group-model';
import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { getMultiSelectHost } from './multi-select-host.js';
import { renderVirtual, renderGroups } from './multi-select-render-groups.js';
import { renderGroupHeader, groupFlat, renderVirtualGroups } from './multi-select-render-groups.js';
import { MultiSelectBaseRenderChips } from './multi-select-base-render-chips.js';

export class MultiSelectBaseRenderGroups extends MultiSelectBaseRenderChips {
  private renderVirtual() { return renderVirtual(getMultiSelectHost(this)); }

  private renderGroups() { return renderGroups(getMultiSelectHost(this)); }

  private renderGroupHeader(header: GroupHeaderRow, options: OptionItem<unknown>[], index: number,) { return renderGroupHeader(getMultiSelectHost(this), header, options, index); }

  /** Flat rows (headers and options) of the grouped list with fixed heights (F22, F24). */
  private groupFlat() { return groupFlat(getMultiSelectHost(this)); }

  /** Windowed grouped list: only rows near the viewport render (F22, F24). */
  private renderVirtualGroups() { return renderVirtualGroups(getMultiSelectHost(this)); }
}
