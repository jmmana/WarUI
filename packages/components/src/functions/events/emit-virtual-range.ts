import type { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';

/** The members of a virtualized list host that emitVirtualRange reads and writes. */
export interface VirtualRangeHost {
  readonly virtualActive: boolean;
  open: boolean;
  listScroll: number;
  listHeight: number;
  lastRange: string;
  emit(name: 'virtual-range', detail: { startIndex: number; endIndex: number }): unknown;
}

/** Emits virtual-range when the visible range of an open virtualized list changed. */
export function emitVirtualRange(host: VirtualRangeHost, getAxis: () => VirtualAxis): void {
  if (!host.virtualActive || !host.open) return;
  const { visible } = getAxis().visibleRange(host.listScroll, host.listHeight);
  const key = `${visible.start}:${visible.end}`;
  if (key === host.lastRange) return;
  host.lastRange = key;
  host.emit('virtual-range', { startIndex: visible.start, endIndex: visible.end });
}
