import {
  treeCatalog,
  treeFlatData,
  treeGenerate,
  treePathData,
} from './tree-grid-kit.js';
import type { TreeSpec } from './tree-grid-specs.js';

void [treeCatalog, treeFlatData, treeGenerate, treePathData];

export const treeSpecsA02: Record<string, TreeSpec> = {
  'TREE-A02-F01': [
    'Expand and Collapse a Single Node',
    "Clicking a toggle reveals that node's direct children only, and they keep their own previous collapsed state. Clicking again hides the children. The API buttons produce the same visual result and the same events as a pointer click. Sibling and unrelated rows keep their state.",
  ],
  'TREE-A02-F02': [
    'Keyboard Expand/Collapse and Tree Navigation',
    "ArrowRight on a collapsed parent expands it. ArrowRight on an expanded parent moves focus to its first child. ArrowLeft on an expanded parent collapses it. ArrowLeft on a child or leaf moves focus to its parent. Enter toggles the focused parent in row focus mode. '*' expands all siblings of the focused row when that option is enabled.",
    { props: { defaultExpandDepth: 0 } },
  ],
  'TREE-A02-F03': [
    'Leaf Detection Strategies',
    'The toggles shown change according to the selected strategy. When emptyChildrenAsLeaf is off, rows with [] show a toggle that expands to nothing. The spacer keeps labels aligned whether or not a toggle is shown.',
  ],
  'TREE-A02-F04': [
    'Default Expansion Depth',
    'After each re-initialisation, rows down to the chosen level are expanded. Per-row flags and initialExpandedRowIds override the depth rule for the rows they name.',
  ],
  'TREE-A02-F05': [
    'Expand All / Collapse All',
    'Expand all reveals every node, or only nodes down to maxDepth when it is set, in one render pass. Collapse all hides everything below the top level. Each operation emits one expansionStateChange instead of one event per row.',
    {
      actions: {
        'Expand all': (el) => {
          void el.expandAll();
        },
        'Collapse all': (el) => {
          el.collapseAll();
        },
      },
    },
  ],
  'TREE-A02-F06': [
    'Expand/Collapse an Entire Subtree',
    'Modifier-clicking a toggle expands or collapses that node and every descendant, while sibling branches stay as they were. A relative maxDepth limits how deep the recursion goes.',
    {
      actions: {
        'Expand Hardware subtree': (el) => {
          el.expandSubtree('hw');
        },
        'Collapse Hardware subtree': (el) => {
          el.collapseSubtree('hw');
        },
      },
    },
  ],
  'TREE-A02-F07': [
    'Toggle Trigger Configuration (Row Click / Double-Click)',
    'The selected trigger toggles expansion. When editing is enabled, a double-click on an editable cell starts editing instead of toggling.',
    { props: { expandTrigger: 'rowClick' } },
  ],
  'TREE-A02-F08': [
    'Indentation Size per Level',
    'The content offset of each row equals level \u00d7 indentSize, applied on the logical inline-start side, and updates live.',
    { props: { indentSize: 24, defaultExpandDepth: -1 } },
  ],
  'TREE-A02-F09': [
    'Indent Guides',
    "Vertical lines align with each ancestor's toggle centre. When highlighting is on, the guide for the hovered or focused row's parent level is emphasised.",
    {
      props: {
        indentGuides: true,
        indentGuideHighlight: true,
        defaultExpandDepth: -1,
      },
    },
  ],
  'TREE-A02-F10': [
    'Connector Lines',
    'Each child row shows an elbow connector. The last child uses an \u2514 shape, other children use \u251c, and ancestors with more siblings below draw \u2502 pass-through lines. Lines redraw correctly after expanding or collapsing.',
    { props: { connectorLines: true, defaultExpandDepth: -1 } },
  ],
  'TREE-A02-F11': [
    'Custom Toggle Icons and Templates',
    'The icons switch immediately for all rows. The custom template receives the row, the expanded state, the loading state and a toggle callback.',
    {
      props: {
        toggleRotate: true,
        toggleIcons: {
          collapsed: (c: { level: number }) => `+${c.level}`,
          expanded: '-',
        },
      },
    },
  ],
  'TREE-A02-F12': [
    'Tree Column Position',
    'The tree visuals move to the chosen column. If the tree column is reordered, the tree stays with it. If the tree column is hidden, the fallback rule applies.',
    {
      props: {
        columns: [
          { field: 'id', header: 'Id' },
          { field: 'name', header: 'Name' },
        ],
        treeColumn: 'name',
      },
    },
  ],
  'TREE-A02-F13': [
    'Expansion Events and Cancellation',
    'The log shows events in order. A vetoed expansion leaves the row collapsed and no rowExpand is emitted. With an async veto, the row shows a pending state until the Promise settles.',
  ],
  'TREE-A02-F14': [
    'Lazy-Loaded Children with Loading State',
    'Expanding an unloaded folder shows the loading state, calls the loader once, then renders the returned children. Re-expanding uses the cached children and does not call the loader.',
    {
      data: [{ id: 'lazy', name: 'Lazy parent' }],
      props: {
        skeletonRows: 3,
        loadChildren: () =>
          new Promise((r) =>
            setTimeout(() => r([{ id: 'l1', name: 'Loaded child' }]), 800),
          ),
      },
    },
  ],
  'TREE-A02-F15': [
    'Lazy-Load Error State and Retry',
    'A failure shows an error row under the parent and an error icon on the toggle. Retry re-invokes the loader. Auto-retry follows the backoff and stops at the maximum number of attempts.',
    {
      data: [{ id: 'flaky', name: 'Flaky parent' }],
      props: {
        autoRetry: { maxAttempts: 3, backoffMs: 400 },
        loadChildren: () => Promise.reject(new Error('offline')),
      },
    },
  ],
  'TREE-A02-F16': [
    'Refresh and Invalidate Lazy Children',
    'Reload fetches fresh children and shows the new file. Subfolders that were open remain open, and their lazy content is re-fetched or kept depending on the setting.',
    {
      data: [{ id: 'srv', name: 'Server folder' }],
      props: {
        loadChildren: async () => [
          {
            id: `c${Date.now()}`,
            name: `Loaded at ${new Date().toLocaleTimeString()}`,
          },
        ],
      },
      actions: {
        Reload: (el) => {
          void el.reloadChildren('srv');
        },
        Invalidate: (el) => {
          el.invalidateChildren('srv');
        },
      },
    },
  ],
  'TREE-A02-F17': [
    'Expansion State Preserved Across Data Updates',
    'In byId mode, open branches stay open after every update, and removed IDs are dropped. In reset mode, the defaultExpandDepth rule is applied again.',
  ],
  'TREE-A02-F18': [
    'Persisted Expansion State',
    'After re-mounting, the previous expansion is restored. The URL-hash adapter reflects the state in the hash. Clearing returns the tree to defaultExpandDepth.',
    {
      props: {
        expansionPersistence: { key: 'war-tree-grid-demo', storage: 'session' },
      },
    },
  ],
  'TREE-A02-F19': [
    'Auto-Expand to Reveal a Target Row',
    'The ancestors expand from the top down, loading lazily in sequence. The grid then scrolls the target into view with the chosen alignment, and highlights and focuses it as configured. Unreachable rows produce a rejected Promise and a message.',
    {
      props: { defaultExpandDepth: 0 },
      actions: {
        'Reveal Core i7': (el) => {
          void el.revealRow('hw-cpu-1');
        },
      },
    },
  ],
  'TREE-A02-F20': [
    'Bulk Expansion with Lazy Nodes (Concurrency and Limits)',
    'Expand all loads lazy nodes level by level, and in-flight requests never exceed the concurrency limit. A progress bar updates as nodes load. Cancelling stops new requests and keeps whatever has already loaded.',
  ],
  'TREE-A02-F21': [
    'Animated Expand/Collapse with Reduced-Motion Support',
    'Expanding animates the visible new rows. If more rows are affected than maxAnimatedRows, the change is applied instantly. Reduced motion disables all animation. Interaction stays responsive during the animation.',
    { props: { expandAnimation: { duration: 250, maxAnimatedRows: 50 } } },
  ],
};
