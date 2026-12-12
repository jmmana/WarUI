import {
  treeCatalog,
  treeFlatData,
  treeGenerate,
  treePathData,
} from './tree-grid-kit.js';
import type { TreeSpec } from './tree-grid-specs.js';

void [treeCatalog, treeFlatData, treeGenerate, treePathData];

export const treeSpecsA01: Record<string, TreeSpec> = {
  'TREE-A01-F01': [
    'Nested Children Array Binding',
    'The grid renders the hierarchy with indentation and expand chevrons. Changing childrenField rebinds to the matching dataset and renders an identical tree. Changing defaultExpandDepth re-renders the tree with that many levels expanded.',
  ],
  'TREE-A01-F02': [
    'Flat Parent-ID List Binding',
    "Shuffling the source array produces the same tree structure. With siblingOrder='source', the sibling order follows the shuffled order. Changing rootParentValue switches to a dataset that uses that sentinel, and the roots are still detected correctly.",
    {
      data: treeFlatData,
      props: { parentIdField: 'parentId', defaultExpandDepth: -1 },
    },
  ],
  'TREE-A01-F03': [
    'Path-Based Row Hierarchy',
    "Folders appear as filler rows that are visually marked when highlighting is on. Adding the record 'docs/guides/intro.md' creates the filler folders 'docs' and 'docs/guides'. If a real record is later added at the path of a filler row, it replaces the filler, and the filler's children are kept.",
    { data: treePathData, props: { dataMode: 'path', defaultExpandDepth: -1 } },
  ],
  'TREE-A01-F04': [
    'Custom Child Accessor Function',
    "Switching the accessor variant rebuilds the tree immediately. Choosing 'Map values' shows children read from a Map instance. Expansion state is kept for rows whose IDs still exist.",
    {
      props: {
        getChildren: (row: unknown) =>
          (row as { children?: unknown[] }).children,
      },
    },
  ],
  'TREE-A01-F05': [
    'Leaf vs Expandable Detection',
    'When emptyChildrenAsLeaf is on, rows with [] show no chevron; when it is off, they show a chevron and expanding them shows an empty-children notice. With the predicate active, flagged rows show chevrons even without a children array.',
  ],
  'TREE-A01-F06': [
    'Stable Row Identity',
    'In object-reference mode, every refresh collapses the tree and clears the selection. In idField and getRowId modes, expansion, selection and focus persist across refreshes. Injecting a duplicate ID logs the duplicate through onDuplicateRowId and shows a dev overlay badge.',
  ],
  'TREE-A01-F07': [
    'Immutable Data Updates with Structural Diffing',
    'With immutableData on, an edit flashes only the edited cell, and the render counter increments only for the affected rows and their ancestor aggregate rows. With it off, the whole tree rebinds, all rows re-render and the counter jumps.',
    {
      props: { immutableData: true },
      actions: {
        'Rename Software': (el) => {
          el.data = (el.data as { id: string; name: string }[]).map((r) =>
            r.id === 'sw' ? { ...r, name: 'Software (edited)' } : r,
          );
        },
      },
    },
  ],
  'TREE-A01-F08': [
    'Observable Data Source Subscription',
    "Each emission updates the tree using the immutable diff. Emitting an error shows a non-blocking error banner and keeps the last good data. Completing the stream shows a 'stream ended' status. Destroying the demo grid releases the subscription, and the subscriber count drops to 0.",
  ],
  'TREE-A01-F09': [
    'Transactional Add / Update / Remove',
    "Each action applies one transaction, and the log shows the returned add, update and remove node lists. The mixed batch re-renders once. Removing a parent with cascade removes its descendants. With promote, the children move to the removed row's parent at its former position.",
    {
      actions: {
        'Add row': (el) => {
          el.applyTransaction({
            add: [{ id: `n${Date.now()}`, name: 'Added' }],
          });
        },
        'Remove misc': (el) => {
          el.applyTransaction({ remove: ['misc'] });
        },
      },
    },
  ],
  'TREE-A01-F10': [
    'Reparenting via Transactions',
    'A valid move relocates the whole subtree with the epic still expanded, and onRowMoved logs the old and new parent. An invalid move is rejected with a reason in result.rejected, and the tree is unchanged.',
  ],
  'TREE-A01-F11': [
    'Batched Asynchronous Transactions',
    'In sync mode at high tick rates, the FPS meter drops sharply. In async mode, the FPS stays stable, and updates arrive in visible batches at the configured interval. Flush now applies the queued updates immediately.',
  ],
  'TREE-A01-F12': [
    'Orphan and Cycle Handling in Flat Data',
    "With the 'group' policy, the orphans appear under a synthetic 'Unassigned' row. With 'breakAtRoot', one node of the cycle becomes a root and the others nest under it. The report panel lists the orphan IDs and cycle members.",
    {
      data: [
        ...treeFlatData,
        { id: 'lost', parentId: 'nowhere', name: 'Orphan' },
      ],
      props: {
        parentIdField: 'parentId',
        orphanPolicy: 'group',
        defaultExpandDepth: -1,
      },
    },
  ],
  'TREE-A01-F13': [
    'Asynchronous Child Loading on Expand',
    'Expanding a folder shows a loading row, and the children then replace it. Collapsing and re-expanding does not refetch (see F14). A folder that resolves with no children becomes a leaf, and its chevron is removed.',
    {
      data: [{ id: 'lazy', name: 'Lazy parent' }],
      props: {
        loadChildren: () =>
          new Promise((r) =>
            setTimeout(() => r([{ id: 'l1', name: 'Loaded child' }]), 600),
          ),
      },
    },
  ],
  'TREE-A01-F14': [
    'Child Cache with TTL and Invalidation',
    'Re-expanding within the TTL makes no request. After the TTL expires, re-expanding refetches. refreshNode refetches immediately and keeps the expanded descendants whose IDs still exist. Exceeding maxCachedNodes evicts collapsed nodes, least recently used first.',
  ],
  'TREE-A01-F15': [
    'Retry Policy and Error Rows for Child Loads',
    'Retryable errors are retried silently with the selected backoff, as shown in the network log. A 403 error shows the error row immediately with no retries. Clicking Retry in the error row re-attempts the load.',
    {
      data: [{ id: 'flaky', name: 'Flaky parent' }],
      props: {
        loadChildren: () => Promise.reject(new Error('offline')),
        childLoadRetry: { count: 2, baseMs: 200 },
      },
    },
  ],
  'TREE-A01-F16': [
    'Load Cancellation and Race Protection',
    'After spamming refresh, only the latest response is applied and the earlier ones are marked as aborted or stale in the log. With abortOnCollapse on, collapsing during a load aborts the request.',
  ],
  'TREE-A01-F17': [
    "Paginated Children with 'Load More'",
    "Expanding a customer loads the first page and shows a 'Load 50 more (950 remaining)' row. Clicking it, or scrolling to it when auto-load is on, appends the next page. When the cursor is null, the load-more row disappears.",
    {
      data: [{ id: 'pg', name: 'Paged parent' }],
      props: {
        childPageSize: 3,
        loadChildren: async (_n: unknown, c: { cursor?: number }) => {
          const from = c.cursor ?? 0;
          return {
            rows: [0, 1, 2].map((i) => ({
              id: `p${from + i}`,
              name: `Item ${from + i}`,
            })),
            nextCursor: from + 3 < 9 ? from + 3 : undefined,
            totalCount: 9,
          };
        },
      },
    },
  ],
  'TREE-A01-F18': [
    'Server-Side Tree Data Source',
    'Each request panel shows the parentRoute, sortModel, filterModel and row range. Sorting refetches the expanded levels with the new sort while keeping them expanded. Filtering hides branches that have no matching descendants, as decided by the server.',
  ],
  'TREE-A01-F19': [
    'Known-Count Placeholders for Virtualised Lazy Loading',
    'Dragging the scrollbar to 50% shows skeleton rows, which are replaced with real rows after the debounce and load. Ranges that were scrolled past quickly are never requested.',
  ],
  'TREE-A01-F20': [
    'Node Model Inspection and Traversal API',
    'Changing focus updates the breadcrumb. Running a snippet prints its result to the console panel. Traversal respects the chosen order and never triggers lazy loads.',
  ],
  'TREE-A01-F21': [
    'Expansion State Persistence Across Reloads and Lazy Paths',
    'After a reload with restoration on, the grid loads each saved ancestor in sequence and reopens the deep branches, and focus returns to the saved row. Saved IDs that no longer exist are skipped and listed in the onExpansionRestored report. With restoration off, only nodes that are already loaded are expanded.',
    {
      actions: {
        'Expand Hardware': (el) => {
          el.expandRow('hw');
        },
        'Log state': (el) => {
          console.info(JSON.stringify(el.getExpansionState()));
        },
      },
    },
  ],
};
