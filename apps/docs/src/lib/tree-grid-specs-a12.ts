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

export const treeSpecsA12: Record<string, TreeSpec> = {
  'TREE-A12-F01': [
    'Localizable UI text via message bundles',
    'Selecting a bundle replaces all built-in strings at once. The single-key override takes precedence over the bundle. A removed key shows the English default and fires onMissingMessage once per key.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        messages: {
          de: { noRows: 'Keine Daten', expand: 'Aufklappen' },
          fr: { noRows: 'Aucune donnée' },
        },
        locale: 'en',
      },
      actions: {
        'Bundle de': (el) => {
          el.locale = 'de';
        },
        'Bundle fr': (el) => {
          el.locale = 'fr';
        },
        'Override noRows': (el) => {
          el.localeText = { noRows: 'Nothing here' };
        },
        'Log missing': (el) => {
          el.onMissingMessage = (d) => {
            el.dataset.out = JSON.stringify(d);
          };
          el.getMessage('yes');
        },
      },
      events: ['war-missing-message'],
      state: (el) =>
        JSON.stringify({
          locale: el.locale,
          no: el.getMessage('noRows'),
          out: el.dataset.out,
        }),
    },
  ],
  'TREE-A12-F02': [
    'Runtime locale switching without state loss',
    'Text, numbers, dates and sort order update in place. Expanded nodes, selection, scroll offset and the focused cell are preserved. onLocaleChange reports the previous and next locale.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        locale: 'en-US',
        selectionMode: 'multiple',
      },
      actions: {
        'fr-FR': (el) => {
          el.setLocale('fr-FR');
        },
        'de-DE': (el) => {
          el.setLocale('de-DE');
        },
        'ar-EG': (el) => {
          el.setLocale('ar-EG');
        },
        'ja-JP': (el) => {
          el.setLocale('ja-JP');
        },
      },
      events: ['war-locale-change'],
      state: (el) =>
        JSON.stringify({
          locale: el.locale,
          expanded: el.expandedRowIds.length,
        }),
    },
  ],
  'TREE-A12-F03': [
    'Locale-aware number formatting',
    "All cells and aggregates reformat immediately. INR shows Indian digit grouping and JPY shows zero decimals. Edited input such as '1.234,5' in de-DE is stored as 1234.5.",
    {
      data: treeOrg.map((r) => ({ ...r, share: 0.2 })),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        locale: 'de-DE',
        editMode: 'cell',
        columns: [
          { field: 'name' },
          {
            field: 'salary',
            type: 'currency',
            currency: 'EUR',
            editable: true,
            aggregate: 'sum',
          },
          {
            field: 'share',
            type: 'number',
            numberFormat: { style: 'percent' },
          },
        ],
      },
      actions: {
        'de-DE': (el) => {
          el.setLocale('de-DE');
        },
        'en-IN': (el) => {
          el.setLocale('en-IN');
        },
        'ar-EG': (el) => {
          el.setLocale('ar-EG');
        },
        'Compact notation': (el) => {
          el.columns = el.columns.map((c) =>
            c.field === 'salary'
              ? { ...c, numberFormat: { notation: 'compact' } }
              : c,
          );
        },
      },
      events: [],
      state: (el) => JSON.stringify({ locale: el.locale }),
    },
  ],
  'TREE-A12-F04': [
    'Locale-aware date and time formatting with time zones',
    'Displayed values shift with the time zone, ordering follows the locale and calendars render their era and month names. Sorting stays chronological whatever the display format.',
    {
      data: treeGenerate(10, 3).map((r) => ({
        ...r,
        start: '2025-03-30T23:30:00Z',
        due: '2025-03-31',
      })),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        locale: 'en-GB',
        timeZone: 'Europe/London',
        columns: [
          { field: 'name' },
          {
            field: 'start',
            type: 'date',
            dateFormat: { dateStyle: 'medium', timeStyle: 'short' },
          },
          { field: 'due', type: 'date' },
        ],
      },
      actions: {
        'New York': (el) => {
          el.timeZone = 'America/New_York';
        },
        Tokyo: (el) => {
          el.timeZone = 'Asia/Tokyo';
        },
        'Japanese calendar': (el) => {
          el.calendar = 'japanese';
          el.setLocale('ja-JP');
        },
        'Islamic calendar': (el) => {
          el.calendar = 'islamic-umalqura';
          el.setLocale('ar-SA');
        },
      },
      events: [],
      state: (el) => JSON.stringify({ tz: el.timeZone, calendar: el.calendar }),
    },
  ],
  'TREE-A12-F05': [
    'Collation-aware hierarchical sorting',
    'Changing the locale reorders siblings according to its collation, and children never leave their parent. With numeric collation on, file2 sorts before file10. Turkish locale handles dotted and dotless i correctly.',
    {
      data: [
        {
          id: 'r',
          name: 'Files',
          children: [
            'Äpple',
            'apple',
            'Zebra',
            'Öl',
            'file10',
            'file2',
            'ıl',
            'il',
          ].map((n, i) => ({ id: 'f' + i, name: n })),
        },
      ],
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        locale: 'en',
        sortModel: [{ colId: 'name', sort: 'asc' }],
        collatorOptions: { numeric: false },
      },
      actions: {
        Swedish: (el) => {
          el.setLocale('sv');
        },
        German: (el) => {
          el.setLocale('de');
        },
        Turkish: (el) => {
          el.setLocale('tr');
        },
        'Numeric collation': (el) => {
          el.collatorOptions = { numeric: true };
        },
        'Case first upper': (el) => {
          el.collatorOptions = { caseFirst: 'upper' };
        },
        'Sensitivity base': (el) => {
          el.collatorOptions = { sensitivity: 'base' };
        },
      },
      events: ['war-sort-changed'],
      state: (el) =>
        JSON.stringify({ locale: el.locale, options: el.collatorOptions }),
    },
  ],
  'TREE-A12-F06': [
    'Plural and ICU-style message formatting',
    'The status bar shows the plural category the locale requires (for example Arabic zero/one/two/few/many/other) and the count is number-formatted for the locale.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        locale: 'en',
        selectionMode: 'multiple',
        selectionSummary: true,
      },
      actions: {
        Polish: (el) => {
          el.setLocale('pl');
        },
        Arabic: (el) => {
          el.setLocale('ar');
        },
        Russian: (el) => {
          el.setLocale('ru');
        },
        'Select 5': (el) => {
          el.selectRows(
            el
              .getRows()
              .slice(0, 5)
              .map((r) => r.key),
          );
        },
        'Format 11': (el) => {
          el.dataset.out = el.formatMessage(
            '{n, plural, zero {none} one {# row} other {# rows}}',
            { n: 11 },
          );
        },
      },
      events: ['war-selection-changed'],
      state: (el) => JSON.stringify({ locale: el.locale, out: el.dataset.out }),
    },
  ],
  'TREE-A12-F07': [
    'Localized ARIA labels and screen-reader announcements',
    'Expanding, collapsing, sorting and filtering produce localized announcements, which appear in the log and in the live region. Verbosity changes how much detail is included.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        locale: 'en',
        defaultExpandDepth: 0,
        announcementVerbosity: 'standard',
      },
      actions: {
        'Expand first': (el) => {
          el.expandRow(el.getRootNodes()[0].id);
        },
        'Collapse first': (el) => {
          el.collapseRow(el.getRootNodes()[0].id);
        },
        Minimal: (el) => {
          el.announcementVerbosity = 'minimal';
        },
        Verbose: (el) => {
          el.announcementVerbosity = 'verbose';
        },
        Silence: (el) => {
          el.announcements = false;
        },
        German: (el) => {
          el.messages = {
            de: {
              expanded: '{label} aufgeklappt',
              collapsed: '{label} zugeklappt',
            },
          };
          el.setLocale('de');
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
  'TREE-A12-F08': [
    'RTL layout mirroring',
    "In rtl, columns render right to left. 'start'-pinned columns stick to the right, and resize handles and menus open toward the logical end. Horizontal scrolling starts at the right edge.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        layoutDirection: 'ltr',
        columns: [
          { field: 'name', pinned: 'start', width: 200 },
          { field: 'id', width: 700 },
          { field: 'extra', width: 300 },
        ],
      },
      actions: {
        'Direction rtl': (el) => {
          el.layoutDirection = 'rtl';
        },
        'Direction ltr': (el) => {
          el.layoutDirection = 'ltr';
        },
        'Direction inherit': (el) => {
          el.layoutDirection = undefined;
        },
        'Pin id at end': (el) => {
          el.colsUi.cols.pin('id', 'end');
        },
        'Arabic locale': (el) => {
          el.setLocale('ar');
        },
      },
      events: ['war-direction-change', 'war-column-pinned'],
      state: (el) =>
        JSON.stringify({
          direction: el.layoutDirection,
          rtl: el.colsUi.rtl,
          scroll: el.getLogicalScroll(),
        }),
    },
  ],
  'TREE-A12-F09': [
    'RTL tree indentation, toggle icons and arrow-key semantics',
    'Indentation and guide lines mirror correctly. Collapsed chevrons point left in RTL and rotate down when expanded. ArrowLeft expands or enters a child and ArrowRight collapses or moves to the parent.',
    {
      data: treeGenerate(10, 5),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        layoutDirection: 'rtl',
        showTreeLines: true,
        indentSize: 20,
        maxIndentLevel: 20,
        navigationMode: 'row',
      },
      actions: {
        'Direction toggle': (el) => {
          el.layoutDirection = el.layoutDirection === 'rtl' ? 'ltr' : 'rtl';
        },
        'Indent 40': (el) => {
          el.indentSize = 40;
        },
        'Guide lines': (el) => {
          el.connectorLines = !el.connectorLines;
        },
        'No icon mirroring': (el) => {
          el.mirrorToggleIcons = false;
        },
        'Key map': (el) => {
          el.dataset.out = JSON.stringify(el.getKeyMap());
        },
      },
      events: ['war-row-expanded', 'war-row-collapsed'],
      state: (el) =>
        JSON.stringify({ rtl: el.colsUi.rtl, out: el.dataset.out }),
    },
  ],
  'TREE-A12-F10': [
    'Bidirectional text isolation in cells',
    'With isolation on, mixed strings display in correct reading order. Turning it off shows the reordering problem for comparison. SKU columns forced to ltr stay intact.',
    {
      data: [
        { id: 'p1', name: 'مرحبا Widget 12' },
        { id: 'p2', name: '123 كتاب (new)' },
      ],
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        layoutDirection: 'rtl',
        columns: [{ field: 'name' }, { field: 'id', textDirection: 'ltr' }],
      },
      actions: {
        'Isolation off': (el) => {
          el.bidiIsolation = false;
        },
        'Isolation on': (el) => {
          el.bidiIsolation = true;
        },
        'Grid ltr': (el) => {
          el.layoutDirection = 'ltr';
        },
        'Grid rtl': (el) => {
          el.layoutDirection = 'rtl';
        },
        'ID column auto': (el) => {
          el.columns = [
            { field: 'name' },
            { field: 'id', textDirection: 'auto' },
          ];
        },
      },
      events: [],
      state: (el) => JSON.stringify({ isolation: el.bidiIsolation }),
    },
  ],
  'TREE-A12-F11': [
    'CSS custom-property design tokens',
    'Each control updates a token and the grid restyles instantly with no re-render. The source code panel shows the equivalent CSS override.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        themeTokens: { accent: '#0b57d0' },
      },
      actions: {
        'Accent red': (el) => {
          el.themeTokens = { ...el.themeTokens, accent: '#c5221f' };
        },
        'Row height 3rem': (el) => {
          el.themeTokens = { ...el.themeTokens, 'row-height': '3rem' };
        },
        'Radius 12px': (el) => {
          el.themeTokens = { ...el.themeTokens, radius: '12px' };
        },
        'Serif font': (el) => {
          el.themeTokens = { ...el.themeTokens, 'font-family': 'serif' };
        },
        'Indent 32px': (el) => {
          el.themeTokens = { ...el.themeTokens, indent: '32px' };
        },
        'Reset tokens': (el) => {
          el.themeTokens = {};
        },
        'Read tokens': (el) => {
          el.dataset.out = JSON.stringify(
            el.getComputedTokens()['--war-tg-accent'],
          );
        },
      },
      events: [],
      state: (el) =>
        JSON.stringify({ tokens: el.themeTokens, out: el.dataset.out }),
    },
  ],
  'TREE-A12-F12': [
    'Light and dark themes with system preference',
    "Switching changes all surfaces, text, icons and guide lines. 'system' reacts live to OS changes. Transitions are disabled when reduce motion is on.",
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        theme: 'system',
        selectionMode: 'multiple',
      },
      actions: {
        Light: (el) => {
          el.theme = 'light';
        },
        Dark: (el) => {
          el.theme = 'dark';
        },
        System: (el) => {
          el.theme = 'system';
        },
        'Reduce motion': (el) => {
          el.motion = 'reduce';
        },
        'Select first': (el) => {
          el.selectRows([el.getRootNodes()[0].id]);
        },
      },
      events: ['war-theme-change'],
      state: (el) =>
        JSON.stringify({
          theme: el.theme,
          scheme: el.getAttribute('data-scheme'),
        }),
    },
  ],
  'TREE-A12-F13': [
    'Density modes',
    'Row height and padding change together and the same top row stays in view. In comfortable mode, touch targets meet 44px.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        density: 'standard',
      },
      actions: {
        Compact: (el) => {
          el.density = 'compact';
        },
        Standard: (el) => {
          el.density = 'standard';
        },
        Comfortable: (el) => {
          el.density = 'comfortable';
        },
        'Auto by pointer': (el) => {
          el.autoDensity = !el.autoDensity;
        },
        'Custom density': (el) => {
          el.registerDensity('tight', {
            rowHeight: 22,
            cellPadding: 2,
            target: 24,
          });
          el.density = 'tight';
        },
      },
      events: ['war-density-change'],
      state: (el) =>
        JSON.stringify({ density: el.density, auto: el.autoDensity }),
    },
  ],
  'TREE-A12-F14': [
    'High contrast and forced-colors support',
    'Selection is shown by both outline and system Highlight color. Toggles render as visible glyphs using CanvasText. Disabled rows use GrayText.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        theme: 'high-contrast',
        selectionMode: 'multiple',
      },
      actions: {
        'Default theme': (el) => {
          el.theme = 'default';
        },
        Dark: (el) => {
          el.theme = 'dark';
        },
        'High contrast': (el) => {
          el.theme = 'high-contrast';
        },
        'Simulate forced colors': (el) => {
          el.forcedColorsPreview = !el.forcedColorsPreview;
        },
        'Select first two': (el) => {
          el.selectRows(
            el
              .getRows()
              .slice(0, 2)
              .map((r) => r.key),
          );
        },
      },
      events: [],
      state: (el) =>
        JSON.stringify({ theme: el.theme, preview: el.forcedColorsPreview }),
    },
  ],
  'TREE-A12-F15': [
    'Icon replacement registry',
    'Icons swap instantly everywhere they are used. The RTL mirror flag controls flipping, and missing icon names fall back to the defaults.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        icons: {},
      },
      actions: {
        'Default icons': (el) => {
          el.icons = {};
        },
        'Plus and minus': (el) => {
          el.icons = { expand: '+', collapse: '-' };
        },
        'Folder icons': (el) => {
          el.icons = {
            expand:
              '<svg viewBox="0 0 16 16"><path d="M2 4h5l1 2h6v7H2z" fill="currentColor"/></svg>',
            collapse:
              '<svg viewBox="0 0 16 16"><path d="M2 5h12v8H2z" fill="currentColor"/></svg>',
          };
        },
        'Triangle icons': (el) => {
          el.icons = {
            expand: {
              svg: '<svg viewBox="0 0 8 8"><path d="M2 0l5 4-5 4z" fill="currentColor"/></svg>',
            },
            collapse:
              '<svg viewBox="0 0 8 8"><path d="M0 2l8 0-4 5z" fill="currentColor"/></svg>',
          };
        },
        'No mirroring': (el) => {
          el.icons = {
            expand: { svg: '+', mirrorInRtl: false },
            collapse: '-',
          };
        },
        RTL: (el) => {
          el.layoutDirection = el.layoutDirection === 'rtl' ? 'ltr' : 'rtl';
        },
      },
      events: [],
      state: (el) => JSON.stringify(Object.keys(el.icons || {})),
    },
  ],
  'TREE-A12-F16': [
    'CSS parts for structural styling',
    'Edits apply live. The overlay outlines each part with its name, and state parts follow expansion and selection changes.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        selectionMode: 'multiple',
      },
      actions: {
        'Zebra rows': (el) => {
          el.dataset.css = 'row:nth-child(even)';
          el.toggleAttribute('data-zebra');
        },
        'Highlight parts': (el) => {
          el.toggleAttribute('data-a11y-debug');
        },
        'List parts': (el) => {
          el.dataset.out = Object.keys(el.getParts()).join(', ');
        },
        'Select first': (el) => {
          el.selectRows([el.getRootNodes()[0].id]);
        },
        'Expand all': (el) => {
          el.expandAll();
        },
      },
      events: [],
      state: (el) =>
        JSON.stringify({
          parts: Object.keys(el.getParts()).length,
          out: el.dataset.out,
        }),
    },
  ],
  'TREE-A12-F17': [
    'Slots and templates for custom rendering',
    'Templates render with context. Changing locale or direction re-renders templates with the updated context, and the default behaviors (keyboard, ARIA) remain.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        toggleTemplate: (c) => html`<span>${c.expanded ? '-' : '+'}</span>`,
        columns: [
          {
            field: 'name',
            cellTemplate: (c) =>
              html`<b>${c.row.name} (${c.locale}, ${c.direction})</b>`,
          },
          { field: 'id' },
        ],
      },
      actions: {
        'Locale fr': (el) => {
          el.setLocale('fr');
        },
        'Locale ja': (el) => {
          el.setLocale('ja');
        },
        RTL: (el) => {
          el.layoutDirection = 'rtl';
        },
        LTR: (el) => {
          el.layoutDirection = 'ltr';
        },
        'Empty state': (el) => {
          el.data = [];
          el.emptyTemplate = (c) =>
            document.createTextNode(c.messages('noRows')).textContent;
        },
      },
      events: [],
      state: (el) => JSON.stringify({ locale: el.locale }),
    },
  ],
  'TREE-A12-F18': [
    'Scoped and nested theming',
    'Each grid keeps its own theme. Level tints apply per depth, and column overrides affect only that column.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        theme: 'light',
        levelTokens: { 0: { 'row-stripe': 'transparent' } },
        levelTint: 4,
      },
      actions: {
        'Dark theme': (el) => {
          el.theme = 'dark';
        },
        'Light theme': (el) => {
          el.theme = 'light';
        },
        'Level tint off': (el) => {
          el.levelTint = 0;
        },
        'Level tint 8': (el) => {
          el.levelTint = 8;
        },
        'Column token override': (el) => {
          el.columns = [
            { field: 'name' },
            { field: 'id', tokens: { '--war-tg-accent': 'orange' } },
          ];
        },
        'Row tokens': (el) => {
          el.getRowTokens = ({ level }) =>
            level === 1 ? { accent: 'teal' } : undefined;
        },
      },
      events: [],
      state: (el) => JSON.stringify({ theme: el.theme, tint: el.levelTint }),
    },
  ],
  'TREE-A12-F19': [
    'Unstyled mode',
    'Unstyled mode removes colors, borders and fonts while scrolling, pinning and indentation still work. Applying classNames restyles the grid fully.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        unstyled: false,
      },
      actions: {
        'Unstyled on': (el) => {
          el.unstyled = true;
        },
        'Unstyled off': (el) => {
          el.unstyled = false;
        },
        'Utility classes': (el) => {
          el.classNames = {
            row: 'utility-row',
            cell: 'utility-cell',
            scroller: 'utility-frame',
          };
        },
        'Drop structural styles': (el) => {
          el.structuralStyles = false;
        },
        'Keep structural styles': (el) => {
          el.structuralStyles = true;
        },
      },
      events: [],
      state: (el) =>
        JSON.stringify({ unstyled: el.unstyled, classNames: el.classNames }),
    },
  ],
  'TREE-A12-F20': [
    'Headless mode with state and prop getters',
    'Custom markup supports expand, collapse, keyboard navigation and sort. Prop getters supply correct ARIA, and locale and direction affect sorting and key mapping.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
      },
      actions: {
        'Headless state': (el) => {
          const { createTreeGridState } = window.__war || {};
          el.dataset.out = typeof createTreeGridState;
        },
        'Read key map': (el) => {
          el.dataset.out = JSON.stringify(el.getKeyMap());
        },
        RTL: (el) => {
          el.layoutDirection = 'rtl';
        },
        'Locale sv': (el) => {
          el.setLocale('sv');
        },
      },
      events: [],
      state: (el) => JSON.stringify({ out: el.dataset.out }),
    },
  ],
  'TREE-A12-F21': [
    'Theme builder guidance page',
    'Edits update the preview live. The contrast report flags failing pairs. Export produces a CSS file of custom properties that re-imports to the identical state.',
    {
      data: treeGenerate(10, 3),
      props: {
        defaultExpandDepth: 1,
        columns: [{ field: 'name' }, { field: 'id' }],
        themeTokens: {
          accent: '#0b57d0',
          surface: '#ffffff',
          text: '#1b1f24',
          muted: '#545d68',
        },
      },
      actions: {
        'Export CSS': (el) => {
          el.dataset.out = el.exportThemeCss('.brand');
        },
        'Import CSS': (el) => {
          el.dataset.out = JSON.stringify(
            el.importThemeCss(':root { --war-tg-accent: #c5221f; }'),
          );
        },
        'Bad import': (el) => {
          el.dataset.out = JSON.stringify(el.importThemeCss('oops'));
        },
        'Contrast report': (el) => {
          el.dataset.out = JSON.stringify(
            el.getContrastReport().map((r) => [r.pair, r.pass]),
          );
        },
        'Dark preview': (el) => {
          el.theme = 'dark';
        },
        'Compact preview': (el) => {
          el.density = 'compact';
        },
        'RTL preview': (el) => {
          el.layoutDirection = 'rtl';
        },
      },
      events: [],
      state: (el) => JSON.stringify({ out: el.dataset.out }),
    },
  ],
};
