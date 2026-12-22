import {
  popoverAdapters,
  type PopoverAdapter,
  type PopoverAdapterName,
} from './popover-adapters.js';
import type { WarPopover } from './war-popover.js';

/** Resolves the data adapter of a popover, by registered name or as the given object. @exception default-path */
export function resolveDataAdapter(
  element: Pick<WarPopover, 'dataAdapter'>,
): PopoverAdapter | undefined {
  return typeof element.dataAdapter === 'string'
    ? (popoverAdapters[element.dataAdapter as PopoverAdapterName])
    : element.dataAdapter || undefined;
}
