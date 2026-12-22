/** Group headers and grouped rows, loaded when `groupBy` is set. */
import type { MultiSelectHost } from '../multi-select-host.js';
import { renderGroups, renderVirtualGroups, type GroupRowTools } from '../multi-select-render-group-rows.js';

/** Renders the options under their groups, windowed when the list is virtual. */
export function render(host: MultiSelectHost, tools: GroupRowTools) {
  return host.virtualGroups ? renderVirtualGroups(host, tools) : renderGroups(host, tools);
}
