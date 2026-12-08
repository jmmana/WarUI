import {
  createElement,
  forwardRef,
  useCallback,
  useMemo,
  useRef,
} from 'react';
import type {
  WarGrid as WarGridElement,
  WarGridColumn as WarGridElementColumn,
} from '@warlockcode/warui';
import {
  WarGrid as NativeWarGrid,
  type WarGridProps as NativeWarGridProps,
} from './generated/WarGrid.js';

type Row = Record<string, unknown>;

/** A column of the grid; `headerName` is accepted as an alias of `header`. */
export type WarGridColumn = WarGridElementColumn & {
  readonly headerName?: string;
};

export type WarGridProps = Omit<NativeWarGridProps, 'columns'> & {
  columns?: readonly WarGridColumn[] | undefined;
  /** Stable id of a row. An inline function does not rebuild the grid. */
  getRowId?: (row: Row, index: number) => string | number;
};

/** The configuration subset of the props. */
export type WarGridConfig = Pick<
  WarGridProps,
  | 'columns'
  | 'rowData'
  | 'rowHeight'
  | 'theme'
  | 'selectionMode'
  | 'getRowId'
>;

/** The ref value: the native `<war-grid>` element, or null before mount. */
export type WarGridRef = WarGridElement | null;

/**
 * React wrapper for `<war-grid>`. Every element property is a prop and every
 * `war-*` event a callback; the ref is the element, whose `api` is the headless
 * grid.
 */
export const WarGrid = forwardRef<WarGridElement, WarGridProps>(
  function WarGrid({ columns, config, getRowId, ...props }, ref) {
    const named = useMemo(
      () =>
        columns?.map((column) =>
          column.headerName !== undefined && column.header === undefined
            ? { ...column, header: column.headerName }
            : column,
        ),
      [columns],
    );
    const latestRowId = useRef(getRowId);
    latestRowId.current = getRowId;
    const stableRowId = useCallback(
      (row: Row, index: number) => latestRowId.current?.(row, index) ?? index,
      [],
    );
    const identified = getRowId !== undefined;
    const merged = useMemo(
      () => (identified ? { ...config, getRowId: stableRowId } : config),
      [config, identified, stableRowId],
    );
    return createElement(NativeWarGrid, {
      ...props,
      columns: named,
      config: merged,
      ref,
    });
  },
);
