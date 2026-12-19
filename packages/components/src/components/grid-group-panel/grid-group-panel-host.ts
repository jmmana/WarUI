import type { GridEventMap } from '@warlockcode/warui-core/grid/events';
import type { GridGroupingOptions } from '@warlockcode/warui-core/grid/grouping';
import type { WarGridGroupPanel } from './war-grid-group-panel.js';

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

/** Private members of the group panel that its template functions use. */
export interface GridGroupPanelInternals {
  announcement: string;
  readonly direction: 'ltr' | 'rtl';
  readonly cancelTouch: () => void;
  readonly finishTouch: (event: PointerEvent) => void;
  readonly endDrag: () => void;
  readonly allowDrop: (event: DragEvent) => void;
  drop(event: DragEvent, destination?: number): void;
  removeColumn(id: string, index: number): void;
  move(id: string, destination: number): void;
  activateColumn(column: GroupColumn): void;
  startDrag(event: DragEvent, column: GroupColumn, chip: boolean): void;
  startTouch(event: PointerEvent, column: GroupColumn, chip: boolean): void;
}

export type GridGroupPanelHost = Pick<
  WarGridGroupPanel,
  keyof WarGridGroupPanel
> &
  GridGroupPanelInternals;

/** Returns the panel typed with its private members for template functions. */
export function getGridGroupPanelHost(
  element: WarGridGroupPanel,
): GridGroupPanelHost {
  return element as unknown as GridGroupPanelHost;
}
