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

export const treeSpecsA11: Record<string, TreeSpec> = {
  'TREE-A11-F01': [
    'Treegrid Role and Structural ARIA Skeleton',
    'The root element exposes role=treegrid together with the accessible name. Header cells expose columnheader. When rowHeaderColumn is enabled, the Name column cells expose rowheader; otherwise they expose gridcell. The dumped accessibility tree matches the visual structure exactly.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
      },
      actions: {
        'Read accessibility tree': (el) => {
          el.dataset.out = JSON.stringify(
            el.getAccessibilityTree().rows.slice(0, 3),
          );
        },
        'Toggle debug overlay': (el) => {
          el.a11yDebugOverlay = !el.a11yDebugOverlay;
        },
        'Row header column': (el) => {
          el.rowHeaderColumn = 'id';
        },
      },
      events: [],
      state: (el) =>
        JSON.stringify({ focused: el.focusedCell, out: el.dataset.out }),
    },
  ],
  'TREE-A11-F02': [
    'Hierarchy Attributes: aria-level, aria-setsize, aria-posinset',
    'aria-level starts at 1 for root rows and increases by 1 per depth. aria-setsize and aria-posinset are recalculated against the visible siblings after filtering, adding or removing. When the child count is unknown, aria-setsize is set to -1.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
      },
      actions: {
        'Row attributes': (el) => {
          el.dataset.out = JSON.stringify(
            el.getRowAriaAttributes(el.getRootNodes()[0].children[0].id),
          );
        },
        'Unknown set sizes': (el) => {
          el.childrenCountProvider = () => undefined;
        },
        'Flatten filter mode': (el) => {
          el.a11yFilterMode = 'flatten';
          el.setFilterModel({
            version: 1,
            columns: {
              name: { type: 'text', operator: 'contains', value: '1' },
            },
          });
        },
      },
      events: [],
      state: (el) =>
        JSON.stringify({ focused: el.focusedCell, out: el.dataset.out }),
    },
  ],
  'TREE-A11-F03': [
    'aria-expanded State on Parent Rows',
    'Folder rows show the correct aria-expanded value, file rows have no aria-expanded attribute, and the chevron icon has aria-hidden=true. An expandable folder that turns out to be empty keeps aria-expanded until it is loaded. After loading, the attribute is removed.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
      },
      actions: {
        'Expand first': (el) => {
          el.expandRow(el.getRootNodes()[0].id);
        },
        'Collapse first': (el) => {
          el.collapseRow(el.getRootNodes()[0].id);
        },
        'Expanded ids': (el) => {
          el.dataset.out = JSON.stringify(el.expandedRowIds);
        },
      },
      events: ['war-row-expanded', 'war-row-collapsed'],
      state: (el) =>
        JSON.stringify({ focused: el.focusedCell, out: el.dataset.out }),
    },
  ],
  'TREE-A11-F04': [
    'Arrow Key Cell Navigation with Roving Tabindex',
    'Tab enters the grid at the initial target. Up and Down move between visible rows, and Left and Right move between cells (Left and Right on the first cell are described in F05). Tab leaves the grid. Shift+Tab returns to the cell that was last focused.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        navigationMode: 'cell',
        wrapNavigation: false,
      },
      actions: {
        'Focus a cell': (el) => {
          el.focusCell(el.getRootNodes()[0].id, 'id');
        },
        'Wrap on': (el) => {
          el.wrapNavigation = true;
        },
        'Wrap off': (el) => {
          el.wrapNavigation = false;
        },
      },
      events: ['war-cell-focus'],
      state: (el) =>
        JSON.stringify({ focused: el.focusedCell, out: el.dataset.out }),
    },
  ],
  'TREE-A11-F05': [
    'Left/Right Arrow Collapse, Expand and Parent/Child Traversal',
    'In row mode: Right on a collapsed row expands it. Right on an expanded row moves to its first child. Right on a leaf does nothing. Left on an expanded row collapses it. Left on a collapsed row or leaf moves to its parent. Left on a root collapsed row does nothing. In cell mode, the same behaviour applies only when focus is on the first cell and the user presses Left on it. Otherwise Left and Right move between cells.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        navigationMode: 'row',
      },
      actions: {
        'Row mode': (el) => {
          el.setNavigationMode('row');
        },
        'Hybrid mode': (el) => {
          el.setNavigationMode('hybrid');
        },
        'Right arrow does not expand': (el) => {
          el.expandOnRightArrow = false;
        },
        'Left arrow does not collapse': (el) => {
          el.collapseOnLeftArrow = false;
        },
      },
      events: ['war-row-expanded', 'war-row-collapsed'],
      state: (el) =>
        JSON.stringify({ focused: el.focusedCell, out: el.dataset.out }),
    },
  ],
  'TREE-A11-F06': [
    'Home/End, Ctrl+Home/End and Page Up/Down',
    'Each key lands focus on the expected target and scrolls that target fully into view, including rows that were not rendered before the jump.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        navigationMode: 'cell',
        pageKeyRows: 5,
      },
      actions: {
        'Focus first cell': (el) => {
          el.focusCell(el.getRootNodes()[0].id, 'name');
        },
        'Page size 3': (el) => {
          el.pageKeyRows = 3;
        },
        'Row mode': (el) => {
          el.setNavigationMode('row');
        },
      },
      events: ['war-cell-focus'],
      state: (el) =>
        JSON.stringify({ focused: el.focusedCell, out: el.dataset.out }),
    },
  ],
  'TREE-A11-F07': [
    'Switching Between Row and Cell Navigation Modes',
    "In row mode only rows receive focus, and the row's accessible name summarises its key cells. In cell mode only cells receive focus. In hybrid mode, Left and Right at the row boundary move focus between the row and its cells. Changing the mode at runtime keeps focus on the equivalent element.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        navigationMode: 'hybrid',
        rowAccessibleName: (r) => 'Unit ' + r.name,
      },
      actions: {
        'Row mode': (el) => {
          el.setNavigationMode('row');
        },
        'Cell mode': (el) => {
          el.setNavigationMode('cell');
        },
        'Hybrid mode': (el) => {
          el.setNavigationMode('hybrid');
        },
      },
      events: ['war-navigation-mode-change'],
      state: (el) =>
        JSON.stringify({ focused: el.focusedCell, out: el.dataset.out }),
    },
  ],
  'TREE-A11-F08': [
    'Typeahead Search on the Tree Column',
    "Typing within the timeout builds a prefix and focuses the next match after the current row, wrapping around to the start. Repeating a single character cycles through matches. When there is no match, focus stays and a polite 'No match' announcement is made. With descendant search on, a match inside a collapsed branch expands its ancestors.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        navigationMode: 'row',
        typeahead: true,
        typeaheadTimeout: 600,
      },
      actions: {
        'Accent-insensitive': (el) => {
          el.typeaheadMatcher = 'accent-insensitive';
        },
        'Prefix matcher': (el) => {
          el.typeaheadMatcher = 'prefix';
        },
        'Timeout 1500': (el) => {
          el.typeaheadTimeout = 1500;
        },
      },
      events: ['war-typeahead-match'],
      state: (el) =>
        JSON.stringify({ focused: el.focusedCell, out: el.dataset.out }),
    },
  ],
  'TREE-A11-F09': [
    'Focus Management Across Data and Structure Changes',
    'After each action, document.activeElement is still inside the grid on a defined target. Sorting keeps focus on the same logical row in its new position. Collapsing moves focus to the collapsed ancestor. Deleting moves focus to the next sibling, then the previous sibling, then the parent.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        navigationMode: 'row',
      },
      actions: {
        'Strategy: first': (el) => {
          el.focusRecoveryStrategy = ['first'];
        },
        'Strategy: parent, sibling': (el) => {
          el.focusRecoveryStrategy = ['parent', 'sibling', 'first'];
        },
        'Delete a row': (el) => {
          el.deleteNode(el.getRootNodes()[0].children[0].id);
        },
      },
      events: ['war-focus-recovered'],
      state: (el) =>
        JSON.stringify({ focused: el.focusedCell, out: el.dataset.out }),
    },
  ],
  'TREE-A11-F10': [
    'Interactive Cell Content: Enter/F2 Edit Mode and Escape Exit',
    'In navigation mode, inner widgets have tabindex=-1. Pressing Enter or F2 activates interaction mode: inner widgets become tabbable and the first one receives focus. Escape restores navigation mode with focus on the cell. For a cell containing a single link, Enter activates the link directly.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        cellInteractionMode: true,
        navigationMode: 'cell',
      },
      actions: {
        'Add a button to the first cell': (el) => {
          const c = el.shadowRoot.querySelector('.cell[data-field=id]');
          const b = document.createElement('button');
          b.textContent = 'Act';
          c.append(b);
        },
      },
      events: ['war-cell-interaction-start', 'war-cell-interaction-end'],
      state: (el) =>
        JSON.stringify({ focused: el.focusedCell, out: el.dataset.out }),
    },
  ],
  'TREE-A11-F11': [
    'Keyboard Selection with aria-selected and aria-multiselectable',
    'Selected rows show aria-selected=true. In multiple mode the grid has aria-multiselectable=true. With cascade enabled, a partially selected parent exposes its mixed state through the checkbox (aria-checked=mixed) when the checkbox column is shown.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        selectionMode: 'multiple',
      },
      actions: {
        'Select first': (el) => {
          el.selectRows([el.getRootNodes()[0].id]);
        },
        'Select all': (el) => {
          el.selectAll();
        },
        Clear: (el) => {
          el.clearSelection();
        },
      },
      events: ['war-selection-changed'],
      state: (el) => JSON.stringify(el.getSelectedKeys().length),
    },
  ],
  'TREE-A11-F12': [
    'Virtualized Rows with aria-rowcount and aria-rowindex',
    'The DOM contains only the buffered rows, while aria-rowcount and aria-rowindex reflect the full logical count, including header rows. Expanding or collapsing nodes updates the counts immediately.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
      },
      actions: {
        'Expand all': (el) => {
          el.expandAll();
        },
        'Collapse all': (el) => {
          el.collapseAll();
        },
        'Read counts': (el) => {
          const g = el.shadowRoot.querySelector('[role=treegrid]');
          el.dataset.out =
            g.getAttribute('aria-rowcount') +
            ' rows, ' +
            g.getAttribute('aria-colcount') +
            ' columns';
        },
      },
      events: [],
      state: (el) =>
        JSON.stringify({ focused: el.focusedCell, out: el.dataset.out }),
    },
  ],
  'TREE-A11-F13': [
    'Screen Reader Live Announcements',
    'Each action produces one concise message in the transcript and the live region. Rapid repeats are merged into a single message after the debounce period. Disabled categories stay silent. Errors use the configured politeness level.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        defaultExpandDepth: 0,
      },
      actions: {
        'Expand first': (el) => {
          el.expandRow(el.getRootNodes()[0].id);
        },
        Announce: (el) => {
          el.announce('Custom message');
        },
        'Debounce 300ms': (el) => {
          el.announcementDebounce = 300;
        },
      },
      events: ['war-announcement'],
      state: (el) =>
        (
          (el.shadowRoot &&
            el.shadowRoot.querySelector('[data-a11y-live]')) || {
            textContent: '',
          }
        ).textContent.trim(),
    },
  ],
  'TREE-A11-F14': [
    'Accessible Lazy Loading of Children (aria-busy and Load Feedback)',
    "Expanding a node marks the row aria-busy=true and shows the spinner. Focus stays on the parent row. When loading succeeds, aria-busy is removed, aria-expanded becomes true, and a count is announced. An empty result removes aria-expanded and announces 'No items'. On failure, a retry affordance appears that can be activated with Enter while the row has focus.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        loadChildren: () =>
          new Promise((r) =>
            setTimeout(
              () => r([{ id: 'k' + Date.now(), name: 'Loaded' }]),
              900,
            ),
          ),
      },
      actions: {
        'Expand lazy row': (el) => {
          el.expandRow(el.getRootNodes()[0].id);
        },
      },
      events: ['war-children-loaded', 'war-announcement'],
      state: (el) =>
        (
          (el.shadowRoot &&
            el.shadowRoot.querySelector('[data-a11y-live]')) || {
            textContent: '',
          }
        ).textContent.trim(),
    },
  ],
  'TREE-A11-F15': [
    'Sibling Expand (*) and Keyboard Shortcut Help Dialog',
    "Pressing '*' expands all collapsed siblings at the focused level without moving focus, and the number of expanded siblings is announced. Pressing '?' opens a dialog that lists the current bindings, grouped by category. Escape closes the dialog and focus returns to the cell that was previously focused.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        navigationMode: 'row',
        keyBindings: { expandSiblings: '*', help: '?' },
        treeKeyBindings: { expandSubtree: ['Shift+ArrowRight'] },
      },
      actions: {
        'Open help': (el) => {
          el.openKeyboardHelp();
        },
        'Close help': (el) => {
          el.closeKeyboardHelp();
        },
        'Show bindings': (el) => {
          el.dataset.out = JSON.stringify(el.getKeyBindings());
        },
      },
      events: ['war-row-expanded'],
      state: (el) =>
        JSON.stringify({ focused: el.focusedCell, out: el.dataset.out }),
    },
  ],
  'TREE-A11-F16': [
    'High-Contrast and Forced-Colors Mode Support',
    'In forced-colors mode, focus uses the Highlight or CanvasText system colours with an outline of at least 2 px, selection uses Highlight and HighlightText, icons render using currentColor, and grid lines remain visible. The high-contrast theme meets a 7:1 contrast ratio for text.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        theme: 'high-contrast',
      },
      actions: {
        'Default theme': (el) => {
          el.theme = 'default';
        },
        'High contrast': (el) => {
          el.theme = 'high-contrast';
        },
        'Opt out of forced colors': (el) => {
          el.forcedColorsAdjust = 'none';
        },
      },
      events: [],
      state: (el) => el.theme,
    },
  ],
  'TREE-A11-F17': [
    'Respecting Reduced-Motion Preferences',
    'With reduced motion in effect, expand and collapse are instant, keyboard jumps scroll instantly, the spinner is replaced with a static or pulse-free indicator, and no parallax or scale effects are shown.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        animationDuration: 200,
      },
      actions: {
        'Motion: reduce': (el) => {
          el.motion = 'reduce';
        },
        'Motion: full': (el) => {
          el.motion = 'full';
        },
        'Motion: system': (el) => {
          el.motion = 'system';
        },
      },
      events: ['war-motion-change'],
      state: (el) =>
        JSON.stringify({
          effective: el.effectiveMotion,
          scroll: el.a11y.effectiveScrollBehavior(),
        }),
    },
  ],
  'TREE-A11-F18': [
    'Touch Targets and Pointer Alternatives',
    "In every density, the overlay shows no undersized targets. Each row's action menu offers 'Move up', 'Move down', 'Indent' and 'Outdent'. Column resize can be done by activating the handle and using the arrow keys, or through a 'Resize column' dialog that accepts a numeric width.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        minTargetSize: 44,
      },
      actions: {
        'Move first root after second': (el) => {
          const r = el.getRootNodes();
          el.moveRow(r[0].id, r[1].id, 'after');
        },
        'Indent availability': (el) => {
          el.dataset.out = JSON.stringify(
            el.getMoveAvailability(el.getRootNodes()[0].id, 'indent'),
          );
        },
        'Target 24': (el) => {
          el.minTargetSize = 24;
        },
      },
      events: ['war-announcement'],
      state: (el) =>
        JSON.stringify({ focused: el.focusedCell, out: el.dataset.out }),
    },
  ],
  'TREE-A11-F19': [
    'RTL Mirroring and Localized Accessible Strings',
    "In RTL, the indentation, chevrons and column order are mirrored, and Left and Right are swapped for expand, collapse and cell movement. Announcements such as '3 items loaded' use locale plural rules. Edited strings take effect immediately.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        locale: 'pl',
        announcementMessages: {
          expanded:
            '{label}: {count, plural, one {# element} few {# elementy} many {# elementów} other {# elementu}}',
        },
        defaultExpandDepth: 0,
      },
      actions: {
        'Expand first': (el) => {
          el.expandRow(el.getRootNodes()[0].id);
        },
        RTL: (el) => {
          el.layoutDirection = 'rtl';
        },
        LTR: (el) => {
          el.layoutDirection = 'ltr';
        },
      },
      events: ['war-announcement'],
      state: (el) =>
        (
          (el.shadowRoot &&
            el.shadowRoot.querySelector('[data-a11y-live]')) || {
            textContent: '',
          }
        ).textContent.trim(),
    },
  ],
  'TREE-A11-F20': [
    'Focus Visible and Focus Not Obscured',
    'Every keyboard-driven focus change leaves the focused cell fully visible. The indicator stays visible in all states, including when the focused row is also selected. With focusVisibleOnly, a mouse click does not show the ring but keyboard focus does.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        scrollPadding: 32,
      },
      actions: {
        'Padding 0': (el) => {
          el.scrollPadding = 0;
        },
        'Padding 64': (el) => {
          el.scrollPadding = 64;
        },
        'Focus last visible row': (el) => {
          const r = el.getRows();
          el.focusCell(r[r.length - 1].key, 'name');
        },
      },
      events: ['war-cell-focus'],
      state: (el) =>
        JSON.stringify({ focused: el.focusedCell, out: el.dataset.out }),
    },
  ],
  'TREE-A11-F21': [
    'WCAG 2.2 AA Conformance Test Harness and Accessibility Report',
    "Running the audit executes the automated rules and scripted keyboard sequences, then lists the results grouped by WCAG criterion, with links to the relevant feature section. Injecting the defect causes a failure pointing at the affected row. Criteria that cannot be automated (for example, screen reader output quality) are listed as 'manual' with a linked test procedure.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        auditProfiles: { quick: ['1.3.1', '4.1.2'] },
      },
      actions: {
        'Run audit': (el) => {
          const r = el.runA11yAudit();
          el.dataset.out = r.passed + ' / ' + r.criteria.length + ' criteria';
        },
        'Quick profile': (el) => {
          el.dataset.out =
            el.runA11yAudit({ profile: 'quick' }).criteria.length + ' criteria';
        },
        'Report (markdown)': (el) => {
          el.dataset.out = el.exportA11yReport('markdown').slice(0, 120);
        },
      },
      events: ['war-a11y-audit-result'],
      state: (el) =>
        JSON.stringify({ focused: el.focusedCell, out: el.dataset.out }),
    },
  ],
};
