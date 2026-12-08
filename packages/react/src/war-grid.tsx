import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type HTMLAttributes,
  type Ref,
} from 'react';
import { createElement } from 'react';
import { defineWarGrid } from '@warlockcode/warui-core';
import type {
  GridApi,
  WarCellClickDetail,
  WarSelectionChangeDetail,
} from '@warlockcode/warui-core';

// Ensure the custom element is registered once.
let defined = false;
function ensureDefined(): string {
  if (!defined) {
    defined = true;
    return defineWarGrid();
  }
  return 'war-grid';
}

type Row = Record<string, unknown>;

/** The native `<war-grid>` element's typed property surface. */
type NativeWarGrid = HTMLElement & {
  rowData?: readonly Row[];
  config?: Partial<Record<string, unknown>>;
  rowHeight?: number;
  theme?: string;
  selectionMode?: string;
  readonly api?: GridApi<Row>;
};

export interface WarGridColumn {
  readonly id: string;
  readonly field?: string;
  readonly headerName?: string;
  readonly width?: number;
}

/** Prop subset that maps to the core GridConfig. */
export interface WarGridConfig {
  readonly columns?: readonly WarGridColumn[];
  readonly rowData?: readonly Row[];
  readonly rowHeight?: number;
  readonly theme?: string;
  readonly selectionMode?: 'none' | 'single' | 'multiple';
  readonly getRowId?: (row: Row, index: number) => string | number;
}

export interface WarGridProps
  extends Omit<
    HTMLAttributes<HTMLElement>,
    'onCellClick' | 'onSelectionChange'
  >,
  WarGridConfig {
  /** Fires when a cell is clicked. */
  onCellClick?: (event: CustomEvent<WarCellClickDetail>) => void;
  /** Fires when the selection changes. */
  onSelectionChange?: (
    event: CustomEvent<WarSelectionChangeDetail>,
  ) => void;
}

/** The ref value exposed after mount — the native `<war-grid>` element, or null before mount. */
export type WarGridRef = NativeWarGrid | null;

/**
 * React wrapper for `<war-grid>`.
 *
 * Props are diffed so that only changed keys reach the core. Callback prop
 * identity changes do not re-initialize the grid. The forwarded ref exposes
 * the headless `GridApi` after mount, or null.
 */
export const WarGrid = forwardRef<NativeWarGrid, WarGridProps>(
  function WarGrid(
    {
      columns,
      rowData,
      rowHeight,
      theme,
      selectionMode,
      getRowId,
      onCellClick,
      onSelectionChange,
      ...attributes
    }: WarGridProps,
    ref: Ref<NativeWarGrid>,
  ) {
    const elementRef = useRef<NativeWarGrid>(null);

    const assigned = useRef<readonly unknown[]>([]);

    // Expose the native element via ref; callers read .api for the headless GridApi.
    useImperativeHandle(ref, () => elementRef.current as NativeWarGrid);

    // Props → element properties, diffed in useLayoutEffect (runs after paint,
    // before the browser can observe a stale DOM state).
    useLayoutEffect(() => {
      const node = elementRef.current;
      if (!node) return;

      // ── config diff ──────────────────────────────────────────────────────
      // We build a partial config object and assign only when values change.
      // For function-valued options (getRowId) we store the reference in the
      // config object so the core can diff it; they won't be serialized.
      const cfg: Partial<Record<string, unknown>> = {};
      let hasCfg = false;

      if (columns !== undefined) {
        cfg['columns'] = columns;
        hasCfg = true;
      }
      if (rowData !== undefined) {
        cfg['rowData'] = rowData;
        hasCfg = true;
      }
      if (getRowId !== undefined) {
        cfg['getRowId'] = getRowId;
        hasCfg = true;
      }
      const next = [node, columns, rowData, getRowId];
      if (
        hasCfg &&
        next.some((value, index) => value !== assigned.current[index])
      ) {
        assigned.current = next;
        node.config = cfg;
      }

      // ── simple props ─────────────────────────────────────────────────────
      if (rowHeight !== undefined) node.rowHeight = rowHeight;
      if (theme !== undefined) node.theme = theme;
      if (selectionMode !== undefined) node.selectionMode = selectionMode;
    });

    // ── event callbacks ───────────────────────────────────────────────────
    // Wrap in stable refs so callback identity changes never re-subscribe.
    const onCellClickRef = useRef(onCellClick);
    onCellClickRef.current = onCellClick;
    const onSelectionChangeRef = useRef(onSelectionChange);
    onSelectionChangeRef.current = onSelectionChange;

    const handleCellClick = useCallback((event: Event) => {
      onCellClickRef.current?.(event as CustomEvent<WarCellClickDetail>);
    }, []);

    const handleSelectionChange = useCallback((event: Event) => {
      onSelectionChangeRef.current?.(
        event as CustomEvent<WarSelectionChangeDetail>,
      );
    }, []);

    useLayoutEffect(() => {
      const node = elementRef.current;
      if (!node) return;
      node.addEventListener('war-cell-click', handleCellClick);
      node.addEventListener('war-selection-change', handleSelectionChange);
      return () => {
        node.removeEventListener('war-cell-click', handleCellClick);
        node.removeEventListener('war-selection-change', handleSelectionChange);
      };
    }, [handleCellClick, handleSelectionChange]);

    const tag = ensureDefined();
    return createElement(tag, { ...attributes, ref: elementRef });
  },
);
