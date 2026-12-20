import type { MultiSelectHost } from './multi-select-host.js';
import type { OptionItem } from '@warlockcode/warui-core/listbox/options';
import { multiSelectRange } from './ms-scroll.js';
import { setOpen } from './multi-select-open-state.js';
import { pointerAllowed } from './multi-select-pointer.js';

/** Makes the clicked option the only selection (alt click). */
export function getReplaceSelectionOnAltClick(host: MultiSelectHost, option: OptionItem<unknown>, index: number, committed: unknown) {
  if (!pointerAllowed(host, option, 'modifier', true)) return;
  host.labelCache.set(committed, option.label);
  host.model.setValue([committed], { reason: 'select' });
  host.rangeAnchor = index;
  host.requestUpdate();
}

/** Selects the range from the anchor to the clicked option (shift click). */
export function setRangeOnShiftClick(host: MultiSelectHost, option: OptionItem<unknown>, index: number) {
  const range = multiSelectRange(
    host.rangeAnchor,
    index,
    host.results.length,
  );
  if (!pointerAllowed(host, option, 'range', true, range)) return;
  host.selectRange(host.rangeAnchor, index);
}

/** Toggles the clicked option and moves the anchor (ctrl or meta click). */
export function toggleOnModifierClick(host: MultiSelectHost, option: OptionItem<unknown>, index: number, selected: boolean) {
  if (!pointerAllowed(host, option, 'modifier', !selected)) return;
  host.rangeAnchor = index;
  host.toggle(option);
}

/** Picks the tapped option and closes the list (touch tap). */
export function getOptionOnTap(host: MultiSelectHost, option: OptionItem<unknown>, committed: unknown) {
  if (!pointerAllowed(host, option, 'tap', true)) return;
  host.labelCache.set(committed, option.label);
  host.model.setValue([committed], { reason: 'select' });
  setOpen(host, false);
}
