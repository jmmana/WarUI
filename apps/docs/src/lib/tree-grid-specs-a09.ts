import { html } from 'lit';
import {
  treeCatalog,
  treeFlatData,
  treeGenerate,
  treeOrg,
  treeEditColumns,
  treeOrgColumns,
  treePathData,
} from './tree-grid-kit.js';
import type { TreeSpec } from './tree-grid-specs.js';

void [
  treeCatalog,
  treeFlatData,
  treeGenerate,
  treeOrg,
  treeOrgColumns,
  treePathData,
  treeEditColumns,
  html,
];

export const treeSpecsA09: Record<string, TreeSpec> = {
  'TREE-A09-F01': [
    'Row Virtualization Basics',
    'With virtualization on, the rendered row count stays roughly equal to the viewport rows plus the buffer at every dataset size. The scrollbar thumb reflects the full height. Turning virtualization off at 5,000 rows shows a visible rise in DOM nodes and initial render time.',
    {
      data: treeGenerate(10, 3),
      props: { defaultExpandDepth: 9, columns: [{ field: 'name' }] },
      actions: {
        'Virtualization off': (el) => {
          el.rowVirtualization = false;
        },
        'Virtualization on': (el) => {
          el.rowVirtualization = true;
        },
        'Scroll to middle': (el) => {
          el.setScrollTop(el.virtualScrollHeight / 2);
        },
      },
      events: ['war-rendered-rows-changed'],
      state: (el) =>
        JSON.stringify({
          rendered: el.getRenderedRowRange(),
          total: el.getFlatRowCount(),
          height: el.virtualScrollHeight,
        }),
    },
  ],
  'TREE-A09-F02': [
    'Overscan Buffer and Fixed Row Height Tuning',
    'The fling simulation scrolls at a fixed velocity. With a low buffer the blank-frame counter increases; with a higher buffer it stays near zero while the DOM row count rises. Changing rowHeight re-lays out the grid without losing the top visible node.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 9,
        columns: [{ field: 'name' }],
        rowBuffer: 5,
      },
      actions: {
        'Buffer 0': (el) => {
          el.rowBuffer = 0;
        },
        'Buffer 5': (el) => {
          el.rowBuffer = 5;
        },
        'Buffer 30': (el) => {
          el.rowBuffer = 30;
        },
        'Row height 24': (el) => {
          el.setRowHeight(24);
        },
        'Row height 48': (el) => {
          el.setRowHeight(48);
        },
        Fling: (el) => {
          el.setScrollTop(el.scrollTop + 4000);
        },
      },
      events: ['war-blank-area-detected'],
      state: (el) =>
        JSON.stringify({
          buffer: el.rowBuffer,
          range: el.getRenderedRowRange(),
          blank: el.scale.blankFrames,
        }),
    },
  ],
  'TREE-A09-F03': [
    'Variable and Dynamic Row Heights',
    'In auto mode, rows measure as they render and the scrollbar settles gradually. When rows above the viewport are re-measured, the content in view does not shift. Narrowing a column triggers re-measurement of rendered rows only.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 9,
        columns: [{ field: 'name' }],
        rowHeightMode: 'callback',
        getRowHeight: (c) => (c.row.children ? 48 : 32),
      },
      actions: {
        'Mode: callback': (el) => {
          el.autoRowHeight = false;
          el.rowHeightMode = 'callback';
        },
        'Mode: auto-measure': (el) => {
          el.autoRowHeight = true;
        },
        'Reset heights': (el) => {
          el.resetRowHeights();
        },
        'Estimated 60': (el) => {
          el.estimatedRowHeight = 60;
        },
      },
      events: ['war-row-heights-changed'],
      state: (el) =>
        JSON.stringify({
          height: el.virtualScrollHeight,
          auto: !!el.autoRowHeight,
        }),
    },
  ],
  'TREE-A09-F04': [
    'Column Virtualization',
    'The cell DOM count is about visible rows \u00d7 visible columns. Pinned columns stay rendered and aligned. Horizontal scrolling keeps the header and body in sync.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 9,
        columns: [{ field: 'name' }],
        columnVirtualization: true,
        columnBuffer: 2,
        columns: [
          { field: 'name', pinned: 'left' },
          ...Array.from({ length: 80 }, (_, i) => ({
            field: 'c' + i,
            width: 90,
          })),
          { field: 'id', pinned: 'right' },
        ],
      },
      actions: {
        'Virtualization off': (el) => {
          el.columnVirtualization = false;
        },
        'Virtualization on': (el) => {
          el.columnVirtualization = true;
        },
        'Buffer 0': (el) => {
          el.columnBuffer = 0;
        },
        'Buffer 6': (el) => {
          el.columnBuffer = 6;
        },
      },
      events: ['war-rendered-rows-changed'],
      state: (el) =>
        JSON.stringify({
          columns: el.getRenderedColumnRange(),
          cells: el.shadowRoot.querySelectorAll('.cell').length,
        }),
    },
  ],
  'TREE-A09-F05': [
    'Memoized Tree Flattening and Incremental Expand',
    'In incremental mode, expanding a node touches only the rows in its subtree, and the stats show a cost proportional to that subtree size. Full rebuild mode shows a cost proportional to the whole tree. The 5,000-level chain expands without a stack overflow.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 9,
        columns: [{ field: 'name' }],
        defaultExpandDepth: 0,
      },
      actions: {
        'Expand first root': (el) => {
          el.setNodeExpanded(el.getRootNodes()[0].id, true);
        },
        'Collapse first root': (el) => {
          el.setNodeExpanded(el.getRootNodes()[0].id, false);
        },
        'Strategy: full': (el) => {
          el.flattenStrategy = 'full';
        },
        'Strategy: incremental': (el) => {
          el.flattenStrategy = 'incremental';
        },
      },
      events: ['war-row-expanded-changed'],
      state: (el) => JSON.stringify(el.flattenStats),
    },
  ],
  'TREE-A09-F06': [
    'Expand All / Collapse All at Scale',
    'With chunked mode on, the progress events update a bar and the UI stays responsive to scrolling. When done, the visible row count matches the expected total. Collapse All finishes within one frame.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 9,
        columns: [{ field: 'name' }],
        defaultExpandDepth: 0,
        batchExpandChunkSize: 20,
      },
      actions: {
        'Expand to level 2': (el) => {
          el.expandToLevel(2);
        },
        'Expand to level 3': (el) => {
          el.expandToLevel(3);
        },
        'Collapse all': (el) => {
          el.expandToLevel(1);
        },
        'Chunk size 5': (el) => {
          el.batchExpandChunkSize = 5;
        },
        'Chunk size 500': (el) => {
          el.batchExpandChunkSize = 500;
        },
      },
      events: [
        'war-bulk-expand-progress',
        'war-bulk-expand-complete',
        'war-row-expanded-changed',
      ],
      state: (el) => el.getFlatRowCount() + ' visible rows',
    },
  ],
  'TREE-A09-F07': [
    'Hierarchy-Aware Client Pagination by Root Nodes',
    'Each page shows exactly pageSize roots and all of their expanded descendants. Expanding a node grows the current page but never moves roots to another page. The row count per page varies and is displayed.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 9,
        columns: [{ field: 'name' }],
        defaultExpandDepth: 1,
        pagination: true,
        pageSize: 5,
        page: 0,
      },
      actions: {
        'Page size 5': (el) => {
          el.pageSize = 5;
        },
        'Page size 10': (el) => {
          el.pageSize = 10;
        },
        'Next page': (el) => {
          el.goToPage((el.page || 0) + 1);
        },
        'First page': (el) => {
          el.goToPage(0);
        },
      },
      events: ['war-page-changed'],
      state: (el) =>
        JSON.stringify({
          page: el.page,
          rows: el.getRows().length,
          pages: el.scale.pageCount(),
        }),
    },
  ],
  'TREE-A09-F08': [
    'Flattened-View Pagination with Ancestor Context',
    'Each page has exactly pageSize data rows. Pages that start mid-subtree show styled, non-selectable context rows for each ancestor. Collapsing a node recalculates the page count and keeps the current top data row in view.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 9,
        columns: [{ field: 'name' }],
        pagination: true,
        paginationMode: 'flat',
        pageSize: 15,
        page: 0,
        showAncestorContext: true,
      },
      actions: {
        'Context off': (el) => {
          el.showAncestorContext = false;
        },
        'Context on': (el) => {
          el.showAncestorContext = true;
        },
        'Mode: roots': (el) => {
          el.paginationMode = 'roots';
        },
        'Mode: flat': (el) => {
          el.paginationMode = 'flat';
        },
        'Next page': (el) => {
          el.goToPage((el.page || 0) + 1);
        },
        'Collapse first root': (el) => {
          el.setNodeExpanded(el.getRootNodes()[0].id, false);
        },
      },
      events: ['war-page-changed'],
      state: (el) =>
        JSON.stringify({
          page: el.page,
          pages: el.scale.pageCount(),
          context: el.shadowRoot.querySelectorAll('[data-context]').length,
        }),
    },
  ],
  'TREE-A09-F09': [
    'Server-Side Paging of Root Nodes',
    'Each page change sends one getRoots request, which appears in the log. Loading placeholders are shown during latency. Expanding a root calls getChildren once and caches the result. Sorting resets to page 1 and refetches.',
    {
      data: null,
      props: {
        defaultExpandDepth: 9,
        columns: [{ field: 'name' }],
        rowModelType: 'serverPaged',
        pagination: true,
        pageSize: 10,
        page: 0,
        dataSource: {
          getRoots: async (p) => {
            await new Promise((r) => setTimeout(r, 300));
            return {
              totalCount: 2000000,
              rows: Array.from({ length: p.endRow - p.startRow }, (_, i) => ({
                id: 's' + (p.startRow + i),
                name: 'Server ' + (p.startRow + i),
                hasChildren: true,
              })),
            };
          },
          getChildren: async (p) => ({
            totalCount: 3,
            rows: [0, 1, 2].map((k) => ({
              id: p.parentId + '-' + k,
              name: 'child ' + k,
            })),
          }),
        },
      },
      actions: {
        'Next page': (el) => {
          el.goToPage((el.page || 0) + 1);
        },
        'Sort by name': (el) => {
          el.setSortModel([{ colId: 'name', sort: 'desc' }]);
        },
        Refresh: (el) => {
          el.refreshServerData();
        },
      },
      events: ['war-data-load-error'],
      state: (el) =>
        JSON.stringify({
          page: el.page,
          total: el.totalRootCount,
          requests: el.server.requests.slice(-3),
        }),
    },
  ],
  'TREE-A09-F10': [
    "Paged Children with 'Load More' Rows",
    'Expanding the node shows 100 children and a load-more row with the remaining count. Activating it appends the next page without a scroll jump. In auto mode, scrolling the load-more row into view triggers loading.',
    {
      data: null,
      props: {
        defaultExpandDepth: 9,
        columns: [{ field: 'name' }],
        rowModelType: 'serverPaged',
        pagination: true,
        pageSize: 5,
        childPageSize: 20,
        childLoadMode: 'button',
        dataSource: {
          getRoots: async () => ({
            totalCount: 1,
            rows: [{ id: 'big', name: 'Big node', hasChildren: true }],
          }),
          getChildren: async (p) => {
            await new Promise((r) => setTimeout(r, 200));
            return {
              totalCount: 200,
              rows: Array.from(
                { length: Math.min(p.endRow, 200) - p.startRow },
                (_, i) => ({
                  id: 'k' + (p.startRow + i),
                  name: 'child ' + (p.startRow + i),
                }),
              ),
            };
          },
        },
      },
      actions: {
        'Expand big node': (el) => {
          el.setNodeExpanded('big', true);
        },
        'Mode: auto': (el) => {
          el.childLoadMode = 'auto';
        },
        'Mode: button': (el) => {
          el.childLoadMode = 'button';
        },
        'Load more': (el) => {
          el.loadMoreChildren('big');
        },
      },
      events: ['war-children-page-loaded'],
      state: (el) =>
        JSON.stringify({
          loaded: el.getNodeById('big')
            ? el.getNodeById('big').children.length
            : 0,
          remaining: el.server.remaining('big'),
        }),
    },
  ],
  'TREE-A09-F11': [
    'Infinite Scroll over Server Roots or Flattened Views',
    'Scrolling loads blocks near the viewport. Dragging the scrollbar far skips intermediate blocks. Blocks far from the viewport are evicted once the cache limit is reached. In unknown total mode, the scrollbar grows as more blocks load.',
    {
      data: null,
      props: {
        defaultExpandDepth: 9,
        columns: [{ field: 'name' }],
        rowModelType: 'infinite',
        blockSize: 25,
        maxBlocksInCache: 4,
        infiniteSource: 'roots',
        dataSource: {
          getBlock: async (p) => {
            await new Promise((r) => setTimeout(r, 150));
            return {
              totalCount: 5000,
              rows: Array.from(
                { length: Math.min(p.endRow, 5000) - p.startRow },
                (_, i) => ({
                  id: 'i' + (p.startRow + i),
                  name: 'Row ' + (p.startRow + i),
                }),
              ),
            };
          },
        },
      },
      actions: {
        'Jump to end': (el) => {
          el.setScrollTop(el.virtualScrollHeight);
        },
        'Jump to middle': (el) => {
          el.setScrollTop(el.virtualScrollHeight / 2);
        },
        'Jump to start': (el) => {
          el.setScrollTop(0);
        },
        'Purge cache': (el) => {
          el.purgeInfiniteCache();
        },
        'Source: flat': (el) => {
          el.infiniteSource = 'flat';
        },
        'Source: roots': (el) => {
          el.infiniteSource = 'roots';
        },
      },
      events: ['war-block-loaded'],
      state: (el) => JSON.stringify({ blocks: el.server.cachedBlocks() }),
    },
  ],
  'TREE-A09-F12': [
    'Incremental Transactional Updates',
    'Only the changed rows flash. Moving a subtree relocates it with its expansion state intact. Replace-all mode shows a full re-render and the loss of scroll position.',
    {
      data: treeGenerate(10, 3),
      props: { defaultExpandDepth: 9, columns: [{ field: 'name' }] },
      actions: {
        'Add 100 nodes': (el) => {
          el.applyTransaction({
            add: Array.from({ length: 100 }, (_, i) => ({
              id: 'n' + Date.now() + i,
              name: 'New ' + i,
            })),
          });
        },
        'Update 20 values': (el) => {
          el.applyTransaction({
            update: el
              .getRootNodes()
              .slice(0, 20)
              .map((n) => ({ id: n.id, name: n.row.name + '!' })),
          });
        },
        'Remove first root': (el) => {
          el.applyTransaction({ remove: [el.getRootNodes()[0].id] });
        },
        'Move first leaf': (el) => {
          const r = el.getRootNodes();
          el.applyTransaction({
            move: [{ id: r[0].children[0].id, newParentId: r[1].id }],
          });
        },
        'Replace all': (el) => {
          el.data = structuredClone(el.data);
        },
      },
      events: ['war-transaction-applied'],
      state: (el) =>
        el.getFlatRowCount() + ' rows, ' + el.getRootNodes().length + ' roots',
    },
  ],
  'TREE-A09-F13': [
    'Batched High-Frequency Async Updates',
    'In async mode the FPS stays at or near 60 up to 5k ticks/sec and the queue depth gauge shows the batching. In sync mode the FPS drops noticeably at high rates.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 9,
        columns: [{ field: 'name' }],
        asyncTransactionWaitMs: 50,
      },
      actions: {
        'Burst of 200 updates': (el) => {
          for (let i = 0; i < 200; i++)
            el.applyTransactionAsync({
              update: [{ id: el.getRootNodes()[i % 5].id, name: 'tick ' + i }],
            });
        },
        'Wait: frame': (el) => {
          el.asyncTransactionWaitMs = 'frame';
        },
        'Wait: 200ms': (el) => {
          el.asyncTransactionWaitMs = 200;
        },
        'Flush now': (el) => {
          el.flushAsyncTransactions();
        },
      },
      events: ['war-async-transactions-flushed'],
      state: (el) =>
        JSON.stringify(
          el
            .getRootNodes()
            .slice(0, 3)
            .map((n) => n.row.name),
        ),
    },
  ],
  'TREE-A09-F14': [
    'Scroll-to-Node with Ancestor Expansion',
    'Entering an id expands the ancestors, scrolls to the row with the chosen alignment, flashes it, and optionally focuses it. In server mode the path is fetched and the ancestor children load in sequence.',
    {
      data: treeGenerate(30, 2),
      props: {
        defaultExpandDepth: 9,
        columns: [{ field: 'name' }],
        defaultExpandDepth: 0,
      },
      actions: {
        'Scroll to deep node': (el) => {
          el.scrollToNode(el.getRootNodes()[20].children[10].id, {
            align: 'center',
            highlight: true,
            focus: true,
          });
        },
        'Align start': (el) => {
          el.scrollToNode(el.getRootNodes()[25].children[3].id, {
            align: 'start',
            highlight: true,
          });
        },
        'Align end': (el) => {
          el.scrollToNode(el.getRootNodes()[25].children[3].id, {
            align: 'end',
            highlight: true,
          });
        },
        'Without expanding': (el) => {
          el.scrollToNode(el.getRootNodes()[28].children[1].id, {
            expandAncestors: false,
          }).then((ok) => {
            el.dataset.last = String(ok);
          });
        },
        Smooth: (el) => {
          el.scrollToNode(el.getRootNodes()[5].children[2].id, {
            behavior: 'smooth',
          });
        },
      },
      events: ['war-node-scrolled-into-view'],
      state: (el) =>
        JSON.stringify({
          top: el.scrollTop,
          rows: el.getFlatRowCount(),
          last: el.dataset.last,
        }),
    },
  ],
  'TREE-A09-F15': [
    'Scroll Position and View State Restore',
    'After rows are inserted above, anchor restore returns to the same node while pixel restore lands on different rows. The expanded nodes and focus are restored as well.',
    {
      data: treeGenerate(10, 3),
      props: { defaultExpandDepth: 9, columns: [{ field: 'name' }] },
      actions: {
        'Save state': (el) => {
          window.__treeState = el.getViewState();
          el.dataset.saved =
            JSON.stringify(window.__treeState).length + ' bytes';
        },
        'Insert 50 rows above': (el) => {
          el.applyTransaction({
            add: Array.from({ length: 50 }, (_, i) => ({
              id: 'ins' + Date.now() + i,
              name: 'inserted',
            })),
            addIndex: 0,
          });
        },
        'Restore (anchor)': (el) => {
          if (window.__treeState)
            el.setViewState(window.__treeState, { strategy: 'anchor' });
        },
        'Restore (pixel)': (el) => {
          if (window.__treeState)
            el.setViewState(window.__treeState, { strategy: 'pixel' });
        },
        'Scroll down': (el) => {
          el.setScrollTop(el.scrollTop + 800);
        },
      },
      events: ['war-view-state-restored'],
      state: (el) =>
        JSON.stringify({ top: el.scrollTop, saved: el.dataset.saved }),
    },
  ],
  'TREE-A09-F16': [
    'Sticky Ancestor Rows While Scrolling',
    'The sticky rows update as subtree boundaries pass, and the next ancestor pushes the previous one out smoothly. Clicking a sticky row scrolls to that ancestor.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 9,
        columns: [{ field: 'name' }],
        stickyAncestors: true,
        maxStickyLevels: 3,
      },
      actions: {
        'Sticky off': (el) => {
          el.stickyAncestors = false;
        },
        'Sticky on': (el) => {
          el.stickyAncestors = true;
        },
        'Levels 1': (el) => {
          el.maxStickyLevels = 1;
        },
        'Levels 3': (el) => {
          el.maxStickyLevels = 3;
        },
        'Scroll down': (el) => {
          el.setScrollTop(el.scrollTop + 600);
        },
      },
      events: ['war-sticky-ancestor-clicked'],
      state: (el) =>
        JSON.stringify(
          [...el.shadowRoot.querySelectorAll('.sticky-row')].map(
            (r) => r.dataset.key,
          ),
        ),
    },
  ],
  'TREE-A09-F17': [
    'Web Worker Offloading for Flatten, Sort and Filter',
    'With the worker off, typing a filter causes long tasks over 200ms. With it on, the main-thread long tasks stay under 50ms and results apply atomically. If the worker fails to load, the grid falls back to the main thread with a console warning.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 9,
        columns: [{ field: 'name' }],
        worker: {
          enabled: true,
          url: '/missing-worker.js',
          fallbackToMainThread: true,
        },
      },
      actions: {
        'Run task (worker)': (el) => {
          el.runTask('sort', { n: 21 }, (p) => p.n * 2).then((v) => {
            el.dataset.out = String(v);
          });
        },
        'Worker off': (el) => {
          el.worker = { enabled: false };
        },
        'Worker on (missing url)': (el) => {
          el.worker = {
            enabled: true,
            url: '/missing-worker.js',
            fallbackToMainThread: true,
          };
        },
      },
      events: ['war-worker-task-started', 'war-worker-task-completed'],
      state: (el) => JSON.stringify({ worker: el.worker, out: el.dataset.out }),
    },
  ],
  'TREE-A09-F18': [
    'Accessible Keyboard Navigation in Virtualized Trees',
    'Ctrl+End reaches the last row immediately and Home reaches the first. Left and Right collapse, expand, or move to the parent. Type-ahead finds matches beyond the rendered range.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 9,
        columns: [{ field: 'name' }],
        typeAheadSearch: true,
      },
      actions: {
        'Go to last row': (el) => {
          el.setFocusedNode(el.getRows().at(-1).key);
        },
        'Go to first row': (el) => {
          el.setFocusedNode(el.getRows()[0].key);
        },
        'Next visible': (el) => {
          el.navigateToNextVisible(1);
        },
        'Type-ahead on': (el) => {
          el.typeAheadSearch = true;
        },
        'Type-ahead off': (el) => {
          el.typeAheadSearch = false;
        },
      },
      events: ['war-focus-changed'],
      state: (el) =>
        JSON.stringify({
          focused: el.focusedNode && el.focusedNode.id,
          rowindex:
            el.shadowRoot.activeElement &&
            el.shadowRoot.activeElement.getAttribute('aria-rowindex'),
        }),
    },
  ],
  'TREE-A09-F19': [
    'Scroll Anchoring and Fast-Scroll Rendering Modes',
    'With anchoring on, inserting rows above does not move the visible content. With the placeholder mode on, a fling shows simple placeholder cells and full renderers return within 100ms of the scroll becoming idle.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 9,
        columns: [{ field: 'name' }],
        scrollAnchoring: true,
        fastScrollThreshold: 600,
        suppressCellRenderDuringFastScroll: true,
        columns: [
          { field: 'name' },
          { field: 'id', cellTemplate: (c) => 'rich ' + c.value },
        ],
      },
      actions: {
        'Anchoring off': (el) => {
          el.scrollAnchoring = false;
        },
        'Anchoring on': (el) => {
          el.scrollAnchoring = true;
        },
        'Insert rows above': (el) => {
          el.applyTransaction({
            add: Array.from({ length: 40 }, (_, i) => ({
              id: 'ab' + Date.now() + i,
              name: 'above',
            })),
            addIndex: 0,
          });
        },
        Fling: (el) => {
          el.setScrollTop(el.scrollTop + 5000);
          el.scale.onScroll(el.scrollTop);
        },
        'Threshold 200': (el) => {
          el.fastScrollThreshold = 200;
        },
      },
      events: ['war-fast-scroll-started', 'war-scroll-idle'],
      state: (el) => JSON.stringify({ fast: el.scale.fast, top: el.scrollTop }),
    },
  ],
  'TREE-A09-F20': [
    'Performance Budgets and Live Benchmark Harness',
    'The tests run scripted scrolls and operations, then report p50/p95 frame times, first render time, JS heap delta and DOM node count against the budgets, with a pass or fail for each.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 9,
        columns: [{ field: 'name' }],
        perfOverlay: true,
      },
      actions: {
        'Toggle overlay': (el) => {
          el.perfOverlay = !el.perfOverlay;
        },
        'Benchmark: 100k deep': (el) => {
          el.runBenchmark('100k deep', 8, 0.02).then((r) => {
            el.dataset.bench = JSON.stringify(r.budgets);
          });
        },
        'Benchmark: 100k flat': (el) => {
          el.runBenchmark('100k flat', 8, 0.01).then((r) => {
            el.dataset.bench = JSON.stringify(r.budgets);
          });
        },
        'Export metrics': (el) => {
          el.dataset.metrics = JSON.stringify(el.getPerfMetrics());
        },
      },
      events: ['war-perf-metrics'],
      state: (el) =>
        JSON.stringify({
          bench: el.dataset.bench,
          metrics: el.getPerfMetrics(),
        }),
    },
  ],
};
