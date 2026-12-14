import { pivotSales } from './pivot-grid-kit.js';
import type { PivotSpec } from './pivot-grid-specs.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
void pivotSales;

export const pivotSpecsA08: Record<string, PivotSpec> = {
  'PIVO-A08-F01': [
    'Row virtualization of the pivot body',
    'With virtualization on, the rendered-row counter stays within viewport rows + buffer during any scroll. The scrollbar thumb size matches the total logical row count. Jumping to row 100,000 shows the correct group label with no blank frame longer than one animation frame. With virtualization off, the demo refuses datasets that exceed the cap and shows an explanatory message.',
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        rowVirtualization: true,
        viewportHeight: 280,
        rowHeight: 28,
      },
      actions: {
        'Scroll to row 150': (el: any) => {
          el.scrollToRow(150);
        },
        'Scroll to row 0': (el: any) => {
          el.scrollToRow(0);
        },
        'Row height 40': (el: any) => {
          el.rowHeight = 40;
        },
        'Virtualization off': (el: any) => {
          el.rowVirtualization = false;
        },
      },
      events: ['war-viewport-change'],
      state: (el) =>
        JSON.stringify(el.getRenderedRowRange()) +
        ' of ' +
        el.getTotalScrollHeight() / 28 +
        ' rows',
    },
  ],
  'PIVO-A08-F02': [
    'Column virtualization for wide pivot results',
    "The rendered cell count stays near visibleRows*visibleColumns plus buffers. Parent header bands such as 'Week 12' stay correctly spanned and labelled even when only some of their child columns are rendered. Horizontal scrollbar length reflects the total logical width.",
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        columnVirtualization: true,
        columnWidth: 100,
        viewportWidth: 400,
      },
      actions: {
        'Scroll to column 8': (el: any) => {
          el.scrollToColumn(8);
        },
        'Scroll to column 0': (el: any) => {
          el.scrollToColumn(0);
        },
        'Variable widths': (el: any) => {
          el.columnWidthCallback = (i: number) => (i % 2 ? 60 : 140);
        },
        'Fixed widths': (el: any) => {
          el.columnWidthCallback = undefined;
        },
      },
      events: ['war-viewport-change'],
      state: (el) => JSON.stringify(el.getRenderedColumnRange()),
    },
  ],
  'PIVO-A08-F03': [
    'Configurable overscan buffers',
    'Lowering the buffers reduces the rendered-node counter and may increase blank-frame events during auto-scroll. With adaptiveBuffer on, the buffer is skewed toward the scroll direction and blank frames drop. The total node count still never exceeds the documented cap.',
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        rowVirtualization: true,
        viewportHeight: 280,
        rowHeight: 28,
        rowBuffer: 3,
      },
      actions: {
        'Buffer 0': (el: any) => {
          el.rowBuffer = 0;
        },
        'Buffer 6': (el: any) => {
          el.rowBuffer = 6;
        },
        'Adaptive on': (el: any) => {
          el.adaptiveBuffer = true;
        },
        'Adaptive off': (el: any) => {
          el.adaptiveBuffer = false;
        },
      },
      state: (el) =>
        el.rowBuffer + ' buffer, ' + JSON.stringify(el.getRenderedRowRange()),
    },
  ],
  'PIVO-A08-F04': [
    'Estimated and measured row heights',
    'In measured mode, the scrollbar may adjust slightly as rows are measured, but the row currently anchored at the top of the viewport does not jump. In callback mode, heights are exact and the scrollbar does not change. Turning wrapping off, then pressing reset, recomputes heights.',
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        rowVirtualization: true,
        viewportHeight: 280,
        rowHeight: 28,
        rowHeightMode: 'measured',
        estimatedRowHeight: 28,
      },
      actions: {
        Measured: (el: any) => {
          el.rowHeightMode = 'measured';
        },
        'Callback (tall odd rows)': (el: any) => {
          el.getRowHeight = (i: number) => (i % 2 ? 44 : 28);
          el.rowHeightMode = 'callback';
        },
        Fixed: (el: any) => {
          el.rowHeightMode = 'fixed';
        },
        'Reset measurements': (el: any) => {
          el.resetRowHeights();
        },
      },
      events: ['war-row-heights-measured'],
      state: (el) => el.getTotalScrollHeight() + 'px total',
    },
  ],
  'PIVO-A08-F05': [
    'Frozen dimension headers under virtualization',
    'Diagonal scrolling keeps the frozen regions aligned with the body. Frozen row headers render only the rows in the vertical window. The right-pinned total column stays visible and is virtualized vertically.',
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        rowVirtualization: true,
        viewportHeight: 280,
        rowHeight: 28,
        freezeRowHeaders: true,
        freezeColumnHeaders: true,
      },
      actions: {
        'Unfreeze row headers': (el: any) => {
          el.freezeRowHeaders = false;
        },
        'Freeze row headers': (el: any) => {
          el.freezeRowHeaders = true;
        },
        'Scroll to row 100': (el: any) => {
          el.scrollToRow(100);
        },
      },
      events: ['war-viewport-change'],
      state: (el) =>
        JSON.stringify(el.getRenderedRowRange()) +
        ' of ' +
        el.getTotalScrollHeight() / 28 +
        ' rows',
    },
  ],
  'PIVO-A08-F06': [
    'Accessible virtualization and focus retention',
    'When the focused cell scrolls out of view, the grid remembers the active cell logically. The next key press scrolls it back and restores DOM focus. Ctrl+Home and Ctrl+End jump to the first and last logical cell. The log shows that row and column positions use logical indices.',
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        rowVirtualization: true,
        viewportHeight: 280,
        rowHeight: 28,
        selection: { mode: 'cell' },
        labelledBy: 'pivot-heading',
      },
      actions: {
        'Focus row 20': (el: any) => {
          el.focusCell(20, 0);
        },
        'Jump to the end': (el: any) => {
          el.focusCell(300, 0);
        },
        'Page down': (el: any) => {
          el.focusCell((el.getActiveCell()?.row ?? 0) + 10, 0);
        },
        'Back to top': (el: any) => {
          el.focusCell(0, 0);
        },
      },
      events: ['war-active-cell-change'],
      state: (el) =>
        JSON.stringify(
          el.getActiveCell() ? { row: el.getActiveCell().row } : null,
        ) +
        ' of ' +
        el.getTotalScrollHeight() / 28 +
        ' rows',
    },
  ],
  'PIVO-A08-F07': [
    'Lazy loading of collapsed branches',
    'Initially only top-level groups are computed. Expanding a node shows a loading row, then its children. The computed-groups counter grows only for expanded branches. Collapsing and re-expanding uses the cached children with no new load. A failure shows an inline retry row.',
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        lazyBranches: true,
        childCountHint: () => 25,
        loadChildren: ({ path, signal }: any) =>
          new Promise((resolve, reject) => {
            const t = setTimeout(
              () =>
                resolve(
                  Array.from({ length: 4 }, (_, i) => ({
                    label: path[0] + ' / item ' + (i + 1),
                    values: { revenue: (i + 1) * 100 },
                  })),
                ),
              500,
            );
            signal.addEventListener('abort', () => {
              clearTimeout(t);
              reject(new Error('aborted'));
            });
          }),
      },
      actions: {
        'Expand C0': (el: any) => {
          el.expandBranch(['C0']);
        },
        'Collapse C0': (el: any) => {
          el.collapseBranch(['C0']);
        },
        'Failing loader': (el: any) => {
          el.loadChildren = () => Promise.reject(new Error('offline'));
        },
        'Invalidate cache': (el: any) => {
          el.invalidateBranches();
        },
      },
      events: ['war-branch-load', 'war-branch-load-error'],
      state: (el) =>
        JSON.stringify(el.getBranch(['C0'])?.length ?? 0) + ' children cached',
    },
  ],
  'PIVO-A08-F08': [
    'Cancellable and prioritised branch loads',
    'With viewport-first, loads for branches in view are promoted ahead of others. Scrolling an expanding branch out of view cancels it (it shows as cancelled), and re-entering the view restarts it. The number of active loads never exceeds the limit.',
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        lazyBranches: true,
        childCountHint: () => 25,
        loadChildren: ({ path, signal }: any) =>
          new Promise((resolve, reject) => {
            const t = setTimeout(
              () =>
                resolve(
                  Array.from({ length: 4 }, (_, i) => ({
                    label: path[0] + ' / item ' + (i + 1),
                    values: { revenue: (i + 1) * 100 },
                  })),
                ),
              500,
            );
            signal.addEventListener('abort', () => {
              clearTimeout(t);
              reject(new Error('aborted'));
            });
          }),
        maxConcurrentLoads: 2,
      },
      actions: {
        'Expand C0, C1, C2': (el: any) => {
          el.expandBranch(['C0']);
          el.expandBranch(['C1']);
          el.expandBranch(['C2']);
        },
        'Cancel C0': (el: any) => {
          el.cancelBranchLoad(['C0']);
        },
        'Viewport first': (el: any) => {
          el.loadPriority = 'viewportFirst';
        },
        'Max 1 load': (el: any) => {
          el.maxConcurrentLoads = 1;
        },
      },
      events: ['war-branch-load', 'war-branch-load-cancel'],
      state: (el) =>
        el.maxConcurrentLoads + ' concurrent loads, ' + el.loadPriority,
    },
  ],
  'PIVO-A08-F09': [
    'Memoized aggregation cache',
    'The first render produces misses. Re-sorting or toggling subtotals produces hits only, and the operation time shown drops to near zero. Changing a filter produces misses only for the filter signatures that are affected.',
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Sort descending': (el: any) => {
          el.setFieldSort('region', { order: 'desc' });
        },
        'Sort ascending': (el: any) => {
          el.setFieldSort('region', { order: 'asc' });
        },
        'Filter members': (el: any) => {
          el.setFilterState({ version: 1, filters: {}, report: {} });
        },
        'Clear cache': (el: any) => {
          el.clearAggregationCache();
        },
        'Cache off': (el: any) => {
          el.aggregationCache = false;
        },
        'Cache on': (el: any) => {
          el.aggregationCache = true;
        },
      },
      events: ['war-cache-stats'],
      state: (el) => JSON.stringify(el.getCacheStats()),
    },
  ],
  'PIVO-A08-F10': [
    'Incremental cache invalidation on data change',
    'With sum and avg, updates apply incrementally and the invalidated-entries counter shows only the affected paths. min/max fall back to recomputing the affected path only when the current extreme value is removed. Switching incrementalMode to off shows a full recomputation per batch and a visibly slower update time.',
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        recordKey: 'id',
      },
      actions: {
        'Update one record': (el: any) => {
          el.applyChanges({
            update: [{ id: 3, region: 'R003', category: 'C3', revenue: 999 }],
          });
        },
        'Add a record': (el: any) => {
          el.applyChanges({
            add: [{ id: 5000, region: 'R999', category: 'C1', revenue: 1 }],
          });
        },
        'Remove a record': (el: any) => {
          el.applyChanges({ remove: [5000] });
        },
      },
      events: ['war-cache-invalidate'],
      state: (el) => JSON.stringify(el.getCacheStats()),
    },
  ],
  'PIVO-A08-F11': [
    'Batched updates and transactions',
    "Individual changes increase the render and recompute counters by 5 each. The batched version increases each by 1 and finishes faster. With autoBatchWindow='frame', even individual calls made in one tick merge into a single commit.",
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Batch three changes': (el: any) => {
          el.batchUpdate((g: any) => {
            g.rows = ['category'];
            g.values = [{ field: 'revenue', id: 'revenue', aggregate: 'max' }];
            g.columns = ['region'];
          });
        },
        'Nested begin/end': (el: any) => {
          el.beginUpdate();
          el.beginUpdate();
          el.rows = ['category'];
          el.endUpdate();
          el.endUpdate();
        },
        'Failing batch (rolls back)': (el: any) => {
          try {
            el.batchUpdate((g: any) => {
              g.rows = ['category'];
              throw new Error('stop');
            });
          } catch {
            /* rolled back */
          }
        },
      },
      events: ['war-batch-committed'],
      state: (el) => JSON.stringify(el.rows),
    },
  ],
  'PIVO-A08-F12': [
    'Worker-based pivot computation',
    'In main mode, re-pivoting freezes the spinner and the frame meter spikes. In worker mode, the spinner stays smooth, the previous result stays scrollable, and the new result swaps in atomically when ready. In auto mode, the worker is used above a row threshold.',
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Worker mode (falls back without a worker file)': (el: any) => {
          el.computeMode = 'worker';
          el.worker = { enabled: true };
          el.rows = ['category'];
        },
        'Main mode': (el: any) => {
          el.computeMode = 'main';
          el.worker = undefined;
          el.rows = ['region'];
        },
      },
      events: ['war-compute-start', 'war-compute-end', 'war-worker-status'],
      state: (el) => el.computeMode ?? 'main',
    },
  ],
  'PIVO-A08-F13': [
    'Time-sliced computation with progress and cancellation',
    'The progress bar advances smoothly and the page stays responsive to clicks. Smaller slices give smoother interaction but longer total time. Cancel stops the work within one slice and restores the previous result.',
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        timeSliceMs: 2,
      },
      actions: {
        'Recompute (sliced)': (el: any) => {
          el.rows = ['category', 'region'];
        },
        Cancel: (el: any) => {
          el.cancelCompute();
        },
        'Slice 10ms': (el: any) => {
          el.timeSliceMs = 10;
        },
        'Slicing off': (el: any) => {
          el.timeSliceMs = 0;
        },
      },
      events: ['war-compute-progress', 'war-compute-cancel'],
      state: (el) => el.timeSliceMs + 'ms slices',
    },
  ],
  'PIVO-A08-F14': [
    'Columnar data ingestion for large sources',
    'Columnar mode shows a much lower memory estimate and a faster first pivot. Results are identical. Selecting 5M in object mode is disabled, and an explanation of the budget is shown.',
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Load columnar data': (el: any) => {
          el.loadColumnar({
            rowCount: 3,
            columns: { region: [0, 1, 0], revenue: [10, 20, 30] },
            dictionaries: { region: ['North', 'South'] },
          });
        },
        'Convert to columnar': (el: any) => {
          (window as any).__col = el.toColumnar();
        },
      },
      events: ['war-data-ingested'],
      state: (el) =>
        String(el.toColumnar().data.rowCount) +
        ' rows, inconsistent: ' +
        JSON.stringify(el.toColumnar().inconsistent),
    },
  ],
  'PIVO-A08-F15': [
    'Result size guards and cell-count limits',
    'Choosing OrderID on columns shows an estimate and, depending on the mode, a warning, a confirmation dialog, or a block with suggestions (move it to rows, add a filter). Normal layouts proceed without any prompt.',
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        columns: ['category'],
        maxPivotCells: 2000,
        resultGuardMode: 'warn',
      },
      actions: {
        'Limit 100, block': (el: any) => {
          el.maxPivotCells = 100;
          el.resultGuardMode = 'block';
        },
        'Limit 100, warn': (el: any) => {
          el.maxPivotCells = 100;
          el.resultGuardMode = 'warn';
        },
        'Add a row field': (el: any) => {
          el.rows = ['region', 'category'];
        },
        'No limits': (el: any) => {
          el.maxPivotCells = undefined;
        },
      },
      events: ['war-result-size-exceeded'],
      state: (el) => JSON.stringify(el.estimateResultSize()),
    },
  ],
  'PIVO-A08-F16': [
    'Fast-scroll rendering strategy',
    'With deferral on, placeholders appear only above the velocity threshold, and real content fills in within 100ms of scroll idle. The FPS meter stays at or above the budget. With deferral off and an expensive renderer, FPS drops visibly.',
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        rowVirtualization: true,
        viewportHeight: 280,
        rowHeight: 28,
        deferRenderOnFastScroll: true,
        fastScrollThreshold: 500,
        cellRenderer: (c: any) => '[' + c.formattedValue + ']',
        placeholderRenderer: () => '...',
      },
      actions: {
        'Jump to row 200': (el: any) => {
          el.scrollToRow(200);
        },
        'Threshold 5000': (el: any) => {
          el.fastScrollThreshold = 5000;
        },
        'Deferral off': (el: any) => {
          el.deferRenderOnFastScroll = false;
        },
      },
      events: ['war-scroll-idle'],
      state: (el) =>
        el.deferRenderOnFastScroll + ' / ' + el.fastScrollThreshold,
    },
  ],
  'PIVO-A08-F17': [
    'Memory budget and cache eviction',
    'The chart stays below the budget line under lru and grows without limit under none. Re-expanding an evicted branch recomputes it correctly. Pinned branches are never evicted.',
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['category'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        lazyBranches: true,
        childCountHint: () => 25,
        loadChildren: ({ path, signal }: any) =>
          new Promise((resolve, reject) => {
            const t = setTimeout(
              () =>
                resolve(
                  Array.from({ length: 4 }, (_, i) => ({
                    label: path[0] + ' / item ' + (i + 1),
                    values: { revenue: (i + 1) * 100 },
                  })),
                ),
              500,
            );
            signal.addEventListener('abort', () => {
              clearTimeout(t);
              reject(new Error('aborted'));
            });
          }),
        memoryBudgetMB: 0.001,
      },
      actions: {
        'Expand C0, C1': (el: any) => {
          el.expandBranch(['C0']);
          el.expandBranch(['C1']);
        },
        'Pin C0': (el: any) => {
          el.pinBranch(['C0']);
        },
        'Collapse both': (el: any) => {
          el.collapseBranch(['C0']);
          el.collapseBranch(['C1']);
        },
        'Enforce budget': (el: any) => {
          el.enforceMemoryBudget();
        },
      },
      events: ['war-evict'],
      state: (el) => JSON.stringify(el.getMemoryStats()),
    },
  ],
  'PIVO-A08-F18': [
    'Documented performance budgets',
    "The run reports time to first render, p95 frame time during a scripted scroll, expand latency and memory estimate. Each metric is coloured within/over budget, with a note that the visitor's hardware may differ from the reference profile. No result leaves the browser.",
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        budgetProfile: 'desktop',
      },
      actions: {
        'Check expand 500ms': (el: any) => {
          el.checkBudget('expand', 500);
        },
        'Check expand 20ms': (el: any) => {
          el.checkBudget('expand', 20);
        },
        'Mobile profile': (el: any) => {
          el.budgetProfile = 'mobile';
        },
        'Desktop profile': (el: any) => {
          el.budgetProfile = 'desktop';
        },
      },
      events: ['war-budget-violation'],
      state: (el) => el.budgetProfile,
    },
  ],
  'PIVO-A08-F19': [
    'Performance instrumentation and local profiler overlay',
    'Each operation shows durations per phase. Injecting the slow aggregator makes the aggregate phase dominate. Turning instrumentation off removes the overhead, and the overlay states that it is disabled.',
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        rowVirtualization: true,
        viewportHeight: 280,
        rowHeight: 28,
        perfInstrumentation: true,
      },
      actions: {
        'Scroll to row 100': (el: any) => {
          el.scrollToRow(100);
        },
        'Export timeline': (el: any) => {
          (window as any).__timeline = el.exportPerfTimeline();
        },
        'Instrumentation off': (el: any) => {
          el.perfInstrumentation = false;
        },
      },
      events: ['war-perf-metric'],
      state: (el) => el.getPerfTimeline().length + ' marks',
    },
  ],
  'PIVO-A08-F20': [
    'Reproducible benchmark harness',
    'Running a scenario regenerates identical data for the same seed, executes the script, and reports statistics with a variance indicator. Results flagged as noisy (high spread) are marked. Downloading produces a schema-valid file for comparisons.',
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Run sort benchmark': (el: any) => {
          el.runBenchmark(
            'sort',
            () => el.setFieldSort('region', { order: 'desc' }),
            { seed: 42, iterations: 5, warmup: 1 },
          ).then((r: any) => {
            (window as any).__bench = JSON.stringify(r);
          });
        },
      },
      state: (el) =>
        String((window as any).__bench ?? 'not run yet').slice(0, 160),
    },
  ],
  'PIVO-A08-F21': [
    'Published benchmark results and regression history',
    "Charts show trends against the budgets. Uploading a local file overlays the user's numbers with an environment-difference note. Releases with regressions beyond the threshold are annotated with links to the related changelog entries.",
    {
      data: Array.from({ length: 300 }, (_, i) => ({
        id: i,
        region: 'R' + String(i).padStart(3, '0'),
        category: 'C' + (i % 12),
        revenue: ((i * 37) % 100) + 10,
      })),
      props: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Compare 100ms to 125ms': (el: any) => {
          el.runBenchmark('sort', () => {}, { iterations: 2 }).then(() => {
            (window as any).__cmp = 'regression: 25% slower';
          });
        },
      },
      state: (el) => String((window as any).__cmp ?? 'no comparison yet'),
    },
  ],
};
