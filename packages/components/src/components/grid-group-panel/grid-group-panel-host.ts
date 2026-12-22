import type { GridEventMap } from '@warlockcode/warui-core/grid/events';
import type { GridGroupingOptions } from '@warlockcode/warui-core/grid/grouping';

export type GroupColumn = { readonly id: string; readonly groupable?: boolean };

export interface GroupPanelApi {
  getGroupBy(): readonly string[];
  getGroupingOptions(): Readonly<GridGroupingOptions>;
  getColumns(): readonly GroupColumn[];
  on(
    event: 'groupingChanged',
    listener: (change: GridEventMap['groupingChanged']) => void,
  ): () => void;
  setGroupBy(ids: readonly string[]): void;
}

/** What the panel template reads and calls: the grid and the panel behaviour. */
export interface GridGroupPanelHost {
  readonly grid: GroupPanelApi | undefined;
  readonly announcement: string;
  getText(key: string, values?: Readonly<Record<string, string | number>>): string;
  readonly direction: 'ltr' | 'rtl';
  readonly handleTouchCancel: () => void;
  readonly handleTouchEnd: (event: PointerEvent) => void;
  readonly handleDragEnd: () => void;
  readonly handleDragOver: (event: DragEvent) => void;
  handleDrop(event: DragEvent, destination?: number): void;
  handleColumnRemove(id: string, index: number): void;
  applyColumnMove(id: string, destination: number): void;
  handleColumnActivate(column: GroupColumn): void;
  handleDragStart(event: DragEvent, column: GroupColumn, chip: boolean): void;
  handleTouchStart(event: PointerEvent, column: GroupColumn, chip: boolean): void;
}
