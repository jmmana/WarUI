import type { WarTabs, WarTabsItem } from '@warlockcode/warui';
import { defineElementExample } from './element-example.js';

const { source, example } = defineElementExample({
  tag: 'war-tabs',
  names: {
    html: 'war-tabs',
    react: 'WarTabs',
    angular: 'war-tabs-angular',
    vue: 'WarTabs',
    blazor: 'WarTabs',
  },
});

type Action = [string, (tabs: WarTabs) => unknown];
interface Spec {
  title: string;
  behavior: string;
  props?: Partial<WarTabs>;
  /** Panel markup; when absent the tabs come from `items`. */
  content?: string;
  actions?: Action[];
  /** CSS width of the demo box. */
  width?: string;
}

const tab = (
  value: string,
  label: string,
  extra: Partial<WarTabsItem> = {},
): WarTabsItem => ({
  value,
  label,
  content: `${label} content`,
  ...extra,
});
const basic = (): WarTabsItem[] => [
  tab('profile', 'Profile'),
  tab('billing', 'Billing'),
  tab('team', 'Team'),
];
const many = (count: number): WarTabsItem[] =>
  Array.from({ length: count }, (_, i) => tab(`s${i}`, `Section ${i + 1}`));

const form =
  '<div slot="profile" data-label="Profile"><label>Name <input name="name" required></label></div><div slot="billing" data-label="Billing"><label>Card <input name="card" value="Visa"></label></div>';

const set = <K extends keyof WarTabs>(
  label: string,
  key: K,
  value: WarTabs[K],
): Action => [
  label,
  (tabs) => {
    tabs[key] = value;
  },
];

const specs: Record<string, Spec> = {};
const add = (id: string, title: string, behavior: string, spec = {}) => {
  specs[`TABS-${id}`] = { title, behavior, ...spec };
};

add(
  'A01-F03',
  'Default and initial tab',
  'Billing opens first and Reset returns to it.',
  {
    props: { defaultValue: 'billing' },
    actions: [
      ['Go to team', (t) => t.select('team')],
      ['Reset', (t) => t.reset()],
    ],
  },
);
add(
  'A01-F04',
  'Disabled and hidden tabs',
  'A disabled tab gives its reason; a hidden one is not listed.',
  {
    props: {
      items: [
        tab('profile', 'Profile'),
        tab('billing', 'Billing', { disabled: true, reason: 'Needs a plan' }),
        tab('admin', 'Admin', { hidden: true }),
      ],
      focusDisabled: true,
    },
  },
);
add(
  'A01-F06',
  'Programmatic control',
  'Buttons add, remove and select tabs from code.',
  {
    actions: [
      ['Add', (t) => t.addTab()],
      ['Remove team', (t) => t.removeTab('team')],
      ['Select billing', (t) => t.select('billing')],
    ],
  },
);
add(
  'A01-F07',
  'Tab badges and counters',
  'Counts are capped and dots are also written as text.',
  {
    props: {
      items: [
        tab('inbox', 'Inbox', { badge: 128 }),
        tab('drafts', 'Drafts', { badge: 'New' }),
        tab('news', 'News', { dot: true }),
      ],
    },
  },
);
add(
  'A01-F08',
  'Icons and avatars in tabs',
  'Icons sit beside or above the label; icon-only tabs keep a name.',
  {
    props: {
      items: [
        tab('home', 'Home', { icon: '⌂' }),
        tab('search', 'Search', { icon: '⌕', iconOnly: true }),
      ],
    },
    actions: [set('Icon on top', 'iconPosition', 'top')],
  },
);
add(
  'A01-F09',
  'Tab templates',
  'A function renders each tab from its data and state.',
  {
    props: {
      tabTemplate: (item, { selected }) =>
        `${selected ? '▸ ' : ''}${item.label}`,
    },
  },
);
add(
  'A01-F10',
  'Tab tooltips and descriptions',
  'Hover or focus shows the tooltip; Escape hides it.',
  {
    props: {
      items: [
        tab('a', 'Usage', { tooltip: 'Last 30 days', description: 'Charts' }),
        tab('b', 'Limits', { tooltip: 'Plan limits' }),
      ],
    },
  },
);
add(
  'A01-F11',
  'Unsaved and modified markers',
  'Closing a modified tab asks first.',
  {
    props: {
      closable: true,
      confirmClose: () => false,
      items: [tab('a', 'Draft', { modified: true }), tab('b', 'Sent')],
    },
    actions: [['Close draft', (t) => t.close('a')]],
  },
);
add(
  'A01-F12',
  'Value types and keys',
  'Numbers and objects work as values and survive reordering.',
  {
    props: {
      items: [
        { value: { id: 1 }, label: 'Object', content: 'Key 1' },
        { value: 2, label: 'Number', content: 'Key 2' },
      ],
    },
    actions: [['Show state', (t) => JSON.stringify(t.getState().tabs)]],
  },
);

add(
  'A02-F03',
  'Automatic and manual activation',
  'In manual mode arrows only move focus.',
  {
    props: { activation: 'manual' },
    actions: [set('Automatic', 'activation', 'automatic')],
  },
);
add(
  'A02-F04',
  'URL and router synchronisation',
  'The selection is written to the address hash.',
  {
    props: { syncUrl: 'hash', urlParam: 'demo-tab' },
    actions: [['Select billing', (t) => t.select('billing')]],
  },
);
add(
  'A02-F05',
  'Tabs as links',
  'Tabs are real links; navigation can be intercepted.',
  {
    props: {
      items: [
        tab('one', 'One', { href: '#one' }),
        tab('two', 'Two', { href: '#two' }),
      ],
    },
  },
);
add(
  'A02-F06',
  'Remember last tab',
  'Reload the page: the last tab returns. Forget clears it.',
  {
    props: { persistKey: 'war-demo-last', persistTtl: 86_400_000 },
    actions: [['Forget', (t) => t.forget()]],
  },
);
add(
  'A02-F07',
  'Deep linking to content in a tab',
  'Opens the tab holding an element and focuses it.',
  {
    content:
      '<div slot="intro" data-label="Intro">Start</div><div slot="api" data-label="API"><p id="demo-events">Events section</p></div>',
    actions: [['Open events', (t) => t.openTarget('demo-events')]],
  },
);
add(
  'A02-F08',
  'Guarding navigation',
  'An async check keeps you on the tab and says why.',
  {
    props: {
      beforeLeave: () => Promise.resolve('Save your changes first.'),
    },
    actions: [
      ['Try billing', (t) => t.select('billing')],
      set('Allow leaving', 'beforeLeave', undefined),
    ],
  },
);
add(
  'A02-F09',
  'Next and previous controls',
  'Buttons step through the tabs and stop at the ends.',
  {
    props: { controls: true, shortcuts: true },
  },
);
add(
  'A02-F10',
  'Keyboard shortcuts for tabs',
  'Alt plus 1 to 3, or Alt plus B for billing.',
  {
    props: { shortcuts: true, shortcutKeys: { KeyB: 'billing' } },
  },
);
add(
  'A02-F11',
  'Navigation events and history',
  'Back returns to the tab shown before.',
  {
    actions: [
      ['Select team', (t) => t.select('team')],
      ['Back', (t) => t.back()],
      ['History', (t) => t.history.join(', ')],
    ],
  },
);
add(
  'A02-F12',
  'Sticky selection on resize and update',
  'The selected tab stays selected and visible.',
  {
    props: { items: many(10), value: 's8' },
    width: '20rem',
    actions: [['Add a tab', (t) => t.addTab()]],
  },
);

add(
  'A03-F01',
  'Tab position: top, bottom, start and end',
  'The list moves to any side.',
  {
    actions: (['bottom', 'start', 'end', 'top'] as const).map((p) =>
      set(p, 'position', p),
    ),
  },
);
add(
  'A03-F03',
  'Overflow menu',
  'Extra tabs move into a menu; the current one is promoted.',
  {
    props: { items: many(9), overflow: 'menu', maxVisible: 4 },
  },
);
add('A03-F04', 'Fill and justified widths', 'Tabs share or fill the bar.', {
  props: { fill: 'equal', minTabWidth: '6rem' },
  actions: [
    set('Stretch', 'fill', 'stretch'),
    set('Content', 'fill', 'content'),
  ],
});
add('A03-F05', 'Vertical tab lists', 'A vertical list collapses to icons.', {
  props: {
    orientation: 'vertical',
    listWidth: '10rem',
    items: [
      tab('a', 'Files', { icon: '▤' }),
      tab('b', 'People', { icon: '☺' }),
    ],
  },
  actions: [set('Collapse', 'collapsed', true)],
});
add(
  'A03-F06',
  'Responsive tab behaviour',
  'A narrow container turns the tabs into a dropdown.',
  {
    props: { responsive: true, breakpoints: { select: 360 } },
    width: '18rem',
  },
);
add(
  'A03-F07',
  'Tabs to accordion fallback',
  'A narrow container turns the tabs into an accordion.',
  {
    props: { responsive: true, breakpoints: { accordion: 480 } },
    width: '18rem',
  },
);
add(
  'A03-F08',
  'Indicator styles and animation',
  'The marker slides, or becomes a pill or background.',
  {
    props: { indicator: 'slide' },
    actions: [
      set('Pill', 'indicator', 'pill'),
      set('Background', 'indicator', 'background'),
    ],
  },
);
add('A03-F09', 'Tab sizes and densities', 'Size and density change spacing.', {
  actions: [
    set('Small', 'size', 'sm'),
    set('Large', 'size', 'lg'),
    set('Compact', 'density', 'compact'),
  ],
});
add(
  'A03-F10',
  'Variants: line, card, pill and segmented',
  'Styles switch without changing behaviour.',
  {
    actions: (['card', 'pill', 'segmented', 'line'] as const).map((v) =>
      set(v, 'variant', v),
    ),
  },
);
add('A03-F11', 'Sticky tab bar', 'The bar stays while the page scrolls.', {
  props: {
    sticky: true,
    offsetTop: 0,
    items: [tab('long', 'Long', { content: 'Scroll the page. '.repeat(200) })],
  },
});
add(
  'A03-F12',
  'Alignment and spacing of the list',
  'Tabs align and extra content sits beside them.',
  {
    content:
      '<div slot="a" data-label="Alpha">A</div><div slot="b" data-label="Beta">B</div><button slot="extra" type="button">Help</button>',
    actions: [set('Center', 'align', 'center'), set('End', 'align', 'end')],
  },
);

add(
  'A04-F02',
  'Keep panels alive or unload',
  'Template content is destroyed when you leave.',
  {
    props: { keepAlive: false, lazy: true },
    content:
      '<div slot="a" data-label="Form"><template><input aria-label="Note"></template></div><div slot="b" data-label="Other">Come back: the note is empty.</div>',
  },
);
add(
  'A04-F03',
  'Panel transitions',
  'Panels fade or slide; reduced motion makes it instant.',
  {
    props: { transition: 'slide', duration: 300 },
    actions: [set('Fade', 'transition', 'fade')],
  },
);
add(
  'A04-F04',
  'Panel scrolling and height',
  'Each panel scrolls and keeps its position.',
  {
    props: {
      panelHeight: '6rem',
      keepScroll: true,
      items: [
        tab('a', 'Long', { content: 'Line of text. '.repeat(120) }),
        tab('b', 'Short'),
      ],
    },
  },
);
add(
  'A04-F05',
  'Loading and error states per tab',
  'Failed tabs offer Retry; the others keep working.',
  {
    props: {
      items: [
        tab('a', 'Ready'),
        tab('b', 'Loading', { loading: true }),
        tab('c', 'Broken', { error: 'Server did not answer.' }),
      ],
    },
  },
);
add('A04-F06', 'Nested tabs', 'Inner tabs keep their own state and keys.', {
  content:
    '<div slot="outer" data-label="Outer"><war-tabs label="Inner"><div slot="x" data-label="Inner one">1</div><div slot="y" data-label="Inner two">2</div></war-tabs></div><div slot="other" data-label="Other">Other</div>',
});
add(
  'A04-F07',
  'Empty tab and placeholder content',
  'An empty panel shows a message and an action.',
  {
    props: { items: [{ value: 'a', label: 'Empty' }, tab('b', 'Full')] },
  },
);
add(
  'A04-F08',
  'Panel headers and toolbars',
  'Each panel has its own sticky header.',
  {
    content:
      '<div slot="header-a"><strong>Orders</strong> <button type="button">Export</button></div><div slot="a" data-label="Orders">Order list</div><div slot="b" data-label="Notes">Notes</div>',
  },
);
add(
  'A04-F09',
  'Syncing panels across tabs',
  'A filter set in one panel reaches the linked panel.',
  {
    content: '<div slot="a">Filter owner</div><div slot="b">Linked panel</div>',
    props: {
      items: [tab('a', 'Filter'), tab('b', 'Results', { link: ['filter'] })],
    },
    actions: [
      [
        'Set filter',
        (t) => {
          t.querySelector('[slot=a]')!.dispatchEvent(
            new CustomEvent('war-panel-state', {
              bubbles: true,
              detail: { key: 'filter', value: 'open' },
            }),
          );
          return t.querySelector('[slot=b]')!.getAttribute('data-link-filter');
        },
      ],
    ],
  },
);
add(
  'A04-F10',
  'Preloading likely tabs',
  'Hovering a tab prepares its content.',
  {
    props: { lazy: true, preload: 'hover', preloadLimit: 1 },
    content:
      '<div slot="a" data-label="One">1</div><div slot="b" data-label="Two"><template><p>Preloaded</p></template></div>',
  },
);
add(
  'A04-F11',
  'Panel printing and export',
  'Builds a static view of all or the current panel.',
  {
    actions: [
      ['Preview all', async (t) => (await t.printView('all')).textContent],
      ['Print current', (t) => t.print('active')],
    ],
  },
);
add(
  'A04-F12',
  'Remembering scroll and form state',
  'Form values return after switching and reloading.',
  {
    content: form,
    props: {
      persistKey: 'war-demo-state',
      persistState: true,
      keepScroll: true,
    },
    actions: [['Reset memory', (t) => t.forget()]],
  },
);

add(
  'A05-F01',
  'Closable tabs',
  'Close with the cross or Delete; a neighbour is selected.',
  {
    props: { closable: true, closeSelect: 'next' },
  },
);
add(
  'A05-F02',
  'Add new tab button',
  'The plus button adds and selects a tab, up to five.',
  {
    props: { addable: true, maxTabs: 5, addPosition: 'after' },
  },
);
add('A05-F03', 'Drag to reorder tabs', 'Drag a tab, or use Alt+Shift+Arrows.', {
  props: { reorderable: true },
  actions: [['Move team first', (t) => t.move('team', 0)]],
});
add('A05-F04', 'Rename tabs inline', 'Double click or F2; Escape cancels.', {
  props: { renamable: true, uniqueNames: true },
});
add('A05-F05', 'Pinned tabs', 'Pinned tabs stay first and cannot be closed.', {
  props: { closable: true, contextMenu: true },
  actions: [['Pin team', (t) => t.pin('team')]],
});
add(
  'A05-F06',
  'Detach tab to a window',
  'Drag a tab out or detach it, then bring it back.',
  {
    props: { detachable: true, contextMenu: true },
    actions: [['Detach profile', (t) => t.detach('profile')]],
  },
);
add(
  'A05-F07',
  'Duplicate and move actions',
  'Right click or Shift+F10 opens the actions.',
  {
    props: { contextMenu: true },
  },
);
add(
  'A05-F08',
  'Recently closed tabs',
  'Restore brings back the last closed tab.',
  {
    props: { closable: true },
    actions: [
      ['Close billing', (t) => t.close('billing')],
      ['Restore', (t) => t.restore()],
    ],
  },
);
add('A05-F09', 'Tab groups and colours', 'Group labels collapse their tabs.', {
  props: {
    groups: [
      { id: 'work', label: 'Work', color: 1 },
      { id: 'home', label: 'Home', color: 2 },
    ],
    items: [
      tab('a', 'Mail', { group: 'work' }),
      tab('b', 'Docs', { group: 'work' }),
      tab('c', 'Photos', { group: 'home' }),
    ],
  },
});
add(
  'A05-F10',
  'Long press and touch actions',
  'Long press a tab on touch to open its actions.',
  {
    props: { longPress: 500, contextMenu: true },
  },
);
add(
  'A05-F11',
  'Limits and confirmation on close',
  'Modified tabs confirm; a limit explains itself.',
  {
    props: { closable: true, addable: true, maxTabs: 3, dirty: ['profile'] },
  },
);
add(
  'A05-F12',
  'Dynamic tab data and live updates',
  'Tabs change while the selection stays.',
  {
    props: { animateChanges: true },
    actions: [
      ['Add', (t) => t.addTab()],
      ['Update badge', (t) => t.updateTab('billing', { badge: 3 })],
      ['Remove current', (t) => t.removeTab(t.getState().value)],
    ],
  },
);

add('A06-F01', 'Validation per tab', 'Tabs with invalid fields are marked.', {
  content: form,
  props: { validate: true, value: 'billing' },
  actions: [['Go to first error', (t) => t.focusFirstError()]],
});
add('A06-F02', 'Wizard mode with steps', 'Steps must be completed in order.', {
  props: { mode: 'steps', linear: true },
});
add(
  'A06-F03',
  'Form participation and save all',
  'One submit collects every panel.',
  {
    content: form,
    actions: [['Submit', (t) => JSON.stringify(t.submit())]],
  },
);
add(
  'A06-F04',
  'Dirty tracking across tabs',
  'Unsaved tabs are marked and saved together.',
  {
    props: { dirty: ['profile', 'team'], warnUnsaved: false },
    actions: [
      ['Save all', (t) => t.saveAll()],
      ['Discard all', (t) => t.discardAll()],
    ],
  },
);
add(
  'A06-F05',
  'Tab-level permissions',
  'Tabs without permission are locked. The server must still check.',
  {
    props: {
      permissions: [],
      items: [
        tab('a', 'Reports'),
        tab('b', 'Billing', { permission: 'billing', reason: 'Owners only' }),
      ],
    },
    actions: [
      set('Grant', 'permissions', ['billing']),
      set('Hide locked', 'permissionMode', 'hide'),
    ],
  },
);
add(
  'A06-F06',
  'Tab events and imperative API',
  'Every action raises an event; handlers may cancel.',
  {
    props: { closable: true, addable: true, reorderable: true },
    actions: [['Next', (t) => t.next()]],
  },
);
add(
  'A06-F07',
  'Analytics-free usage hooks',
  'Usage stays in the page; nothing is sent.',
  {
    actions: [
      ['Select team', (t) => t.select('team')],
      ['Stats', (t) => JSON.stringify(t.getStats())],
    ],
  },
);
add(
  'A06-F09',
  'Works without scripts',
  'Without scripts every panel stays readable with its title.',
  {
    content: form,
    actions: [
      [
        'Show fallback CSS',
        async () => (await import('@warlockcode/warui')).tabsProgressiveCss,
      ],
    ],
  },
);
add(
  'A06-F10',
  'Dashboard and workspace patterns',
  'Add, close and reorder; the layout is saved.',
  {
    props: { pattern: 'workspace', persistKey: 'war-demo-workspace' },
    actions: [['Reset layout', (t) => t.forget()]],
  },
);
add(
  'A06-F11',
  'Undo and redo of tab actions',
  'Close or move, then undo with Control+Z.',
  {
    props: { closable: true, reorderable: true, undoable: true },
    actions: [
      ['Close team', (t) => t.close('team')],
      ['Undo', (t) => t.undo()],
      ['Redo', (t) => t.redo()],
    ],
  },
);
add(
  'A06-F12',
  'Testing and debugging helpers',
  'The debug view shows the tab model.',
  {
    props: { debug: true },
    actions: [
      [
        'Click with helper',
        async (t) => {
          const { warTabsTestUtils } = await import('@warlockcode/warui');
          return (await warTabsTestUtils.click(t, 'team')).value;
        },
      ],
    ],
  },
);

add(
  'A07-F04',
  'Screen-reader announcements',
  'Changes are announced politely.',
  {
    props: { announce: true, announceLevel: 'verbose' },
  },
);
add(
  'A07-F05',
  'Data as text alternative',
  'The tabs are also written as text.',
  {
    props: { textAlternative: 'visible' },
    actions: [['Describe', (t) => t.describe()]],
  },
);
add(
  'A07-F06',
  'Item-level semantics',
  'Each tab exposes position, set size and group.',
  {
    props: {
      groups: [{ id: 'g', label: 'Settings' }],
      items: basic().map((item) => ({ ...item, group: 'g' })),
    },
  },
);
add(
  'A07-F07',
  'Pointer-free alternatives',
  'Every pointer action has a key or menu entry.',
  {
    props: {
      reorderable: true,
      closable: true,
      contextMenu: true,
      announce: true,
    },
    actions: [['List keys', (t) => t.keys.map((k) => k.key).join(', ')]],
  },
);
add(
  'A07-F08',
  'Tooltips and hover content',
  'Tooltips appear on focus too and close with Escape.',
  {
    content:
      '<div slot="a" data-label="Alpha" data-tooltip="First section">A</div><div slot="b" data-label="Beta" data-tooltip="Second section">B</div>',
  },
);
add(
  'A07-F09',
  'High contrast and forced colours',
  'Selection is drawn with borders and underline.',
  {
    props: { theme: 'high-contrast' },
  },
);
add('A07-F10', 'Reduced motion', 'Motion can be forced off or on.', {
  props: { transition: 'slide', motion: 'reduce' },
  actions: [set('Full motion', 'motion', 'full')],
});
add(
  'A07-F11',
  'Touch and magnification',
  'Targets are finger sized and the list scrolls.',
  {
    props: { touchTargets: true, size: 'lg' },
  },
);
add(
  'A07-F12',
  'Descriptions of change over time',
  'Summarises the last change on request.',
  {
    actions: [
      ['Select team', (t) => t.select('team')],
      ['What changed?', (t) => t.describeChanges()],
    ],
  },
);

add('A08-F01', 'Design tokens', 'Named tokens restyle the tabs.', {
  content:
    '<style>war-tabs { --war-tabs-gap: var(--war-space-md); --war-tabs-font-weight: bold; }</style><div slot="a" data-label="Alpha">A</div><div slot="b" data-label="Beta">B</div>',
});
add(
  'A08-F03',
  'High-contrast theme',
  'A high contrast theme independent of the system.',
  {
    props: { theme: 'high-contrast' },
    actions: [set('Auto', 'theme', 'auto')],
  },
);
add('A08-F04', 'Density and size scales', 'Three densities and three sizes.', {
  actions: [
    set('Compact', 'density', 'compact'),
    set('Spacious', 'density', 'spacious'),
    set('Small', 'size', 'sm'),
  ],
});
add(
  'A08-F06',
  'State attributes for styling',
  'data-state drives page styles without scripts.',
  {
    content:
      '<style>war-tabs::part(selected) { text-decoration: underline; }</style><div slot="a" data-label="Alpha">A</div><div slot="b" data-label="Beta" data-disabled>B</div>',
  },
);
add('A08-F07', 'Brand theming kit', 'A few brand values become theme tokens.', {
  actions: [
    [
      'Apply brand',
      (t) => {
        t.brand = { color: `#${'7b'.repeat(3)}`, radius: '8px' };
      },
    ],
  ],
});
add(
  'A08-F08',
  'Colour scales and categorical palettes',
  'Groups take colours from a palette.',
  {
    props: {
      groups: [
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B' },
      ],
      items: [tab('x', 'One', { group: 'a' }), tab('y', 'Two', { group: 'b' })],
    },
    actions: [set('Brand palette', 'palette', 'brand')],
  },
);
add(
  'A08-F09',
  'Typography and number styling',
  'Font scale and tabular figures.',
  {
    props: { items: [tab('a', 'Sales', { amount: 12_500 })] },
    actions: [set('Larger text', 'fontScale', 1.4)],
  },
);
add(
  'A08-F10',
  'Custom templates and slots',
  'Slots replace the empty state and tooltips.',
  {
    content:
      '<div slot="a" data-label="Alpha" data-tooltip="Default"></div><p slot="empty">My own empty state.</p><span slot="tooltip">My own tooltip</span>',
  },
);
add(
  'A08-F11',
  'Scoped theming and inheritance',
  'A theme applies to this block only.',
  {
    props: { theme: 'dark' },
    actions: [set('Light', 'theme', 'light')],
  },
);
add(
  'A08-F12',
  'Token export and strict style policies',
  'Tokens export as text; styles avoid inline attributes in the template.',
  {
    actions: [
      [
        'Export tokens',
        async () =>
          (await import('@warlockcode/warui-themes'))
            .exportTokens('light')
            .slice(0, 200),
      ],
    ],
  },
);

add('A09-F01', 'Right-to-left mirroring', 'Layout and arrow keys mirror.', {
  actions: [
    [
      'Toggle direction',
      (t) => {
        t.dir = t.dir === 'rtl' ? 'ltr' : 'rtl';
      },
    ],
  ],
});
add('A09-F02', 'Translatable strings', 'Built-in texts are replaceable.', {
  props: { addable: true, closable: true },
  actions: [
    ['Rename button', (t) => t.setMessages({ tabsAdd: 'Ajouter' })],
    set('Spanish', 'locale', 'es'),
  ],
});
add(
  'A09-F03',
  'Locale number formatting',
  'Counts and amounts follow the locale.',
  {
    props: {
      locale: 'de',
      items: [tab('a', 'Total', { amount: 1_234_567.8, badge: 1500 })],
      badgeMax: 9999,
    },
    actions: [set('English', 'locale', 'en')],
  },
);
add(
  'A09-F04',
  'Dates, times and calendars',
  'Dates follow locale, calendar and time zone.',
  {
    props: {
      timeZone: 'UTC',
      items: [tab('a', 'Due', { date: '2026-03-15T12:00:00Z' })],
    },
    actions: [
      set('Buddhist calendar', 'calendar', 'buddhist'),
      set('Relative', 'relativeDates', true),
    ],
  },
);
add('A09-F05', 'Bidirectional text', 'Mixed direction labels stay isolated.', {
  props: { items: [tab('a', 'ملف (2) draft'), tab('b', 'Report שלום')] },
});
add(
  'A09-F06',
  'Numbering systems and digits',
  'Digits follow the numbering system; data stays numeric.',
  {
    props: { items: [tab('a', 'Inbox', { badge: 42 })] },
    actions: [
      set('Arabic digits', 'numberingSystem', 'arab'),
      set('Devanagari', 'numberingSystem', 'deva'),
    ],
  },
);
add('A09-F07', 'Plural-aware messages', 'One and many read correctly.', {
  props: {
    items: [tab('a', 'One', { badge: 1 }), tab('b', 'Many', { badge: 5 })],
    textAlternative: 'visible',
  },
});
add(
  'A09-F08',
  'Locale switching at run time',
  'Language changes keep the selection.',
  {
    props: { textAlternative: 'visible' },
    actions: [set('Spanish', 'locale', 'es'), set('English', 'locale', 'en')],
  },
);
add(
  'A09-F09',
  'Currency and unit localisation',
  'Currencies and units follow the locale.',
  {
    props: {
      items: [
        tab('a', 'Price', { amount: 49.9, currency: 'EUR' }),
        tab('b', 'Distance', { amount: 12, unit: 'kilometer' }),
      ],
    },
    actions: [
      set('Imperial hint', 'unitSystem', 'imperial'),
      set('German', 'locale', 'de'),
    ],
  },
);
add(
  'A09-F10',
  'Locale-aware sorting and labels',
  'Labels sort by locale and can be shortened.',
  {
    props: {
      items: [
        tab('z', 'Zebra'),
        tab('a', 'Ábaco'),
        tab('m', 'Management overview'),
      ],
    },
    actions: [set('Sort', 'sortTabs', true), set('Shorten', 'abbreviate', 8)],
  },
);
add(
  'A09-F11',
  'Pseudo-locale and layout testing',
  'Texts grow and are marked.',
  {
    props: { addable: true },
    actions: [set('Pseudo-locale', 'pseudoLocale', true)],
  },
);
add(
  'A09-F12',
  'Vertical and complex scripts',
  'Labels follow a vertical writing mode.',
  {
    props: { items: [tab('a', '設定'), tab('b', '履歴')] },
    actions: [set('Vertical text', 'writingMode', 'vertical-rl')],
  },
);

add(
  'A10-F01',
  'Plain JavaScript usage',
  'A standard element with properties, events and methods.',
  {
    actions: [['select()', (t) => t.select('team')]],
  },
);
add(
  'A10-F08',
  'Typed API and events',
  'Event details are typed through WarTabsEventMap.',
  {
    actions: [['getState()', (t) => JSON.stringify(t.getState())]],
  },
);
add('A10-F09', 'Data adapters', 'An adapter converts your rows both ways.', {
  props: {
    items: [],
    adapter: {
      toModel: (rows) =>
        (rows as { code: string; title: string }[]).map((r) =>
          tab(r.code, r.title),
        ),
      fromModel: (list) => list.map((i) => i.label),
    },
    data: [
      { code: 'es', title: 'Spain' },
      { code: 'co', title: 'Colombia' },
    ],
  },
  actions: [['Write back', (t) => JSON.stringify(t.fromModel())]],
});
add(
  'A10-F10',
  'Portals and micro-frontends',
  'A copy under another tag works next to the first.',
  {
    actions: [
      [
        'Load second copy',
        (t) => {
          const doc = t.ownerDocument;
          const view = doc.defaultView!;
          const Base = t.constructor as CustomElementConstructor;
          if (!view.customElements.get('acme-tabs'))
            view.customElements.define('acme-tabs', class extends Base {});
          let copy = doc.querySelector<WarTabs>('acme-tabs');
          if (!copy) {
            copy = doc.createElement('acme-tabs') as WarTabs;
            copy.label = 'Second copy';
            copy.items = [tab('one', 'One'), tab('two', 'Two')];
            t.after(copy);
          }
          copy.select('two');
          return `acme-tabs shows ${copy.value}; war-tabs keeps ${t.value}`;
        },
      ],
    ],
  },
);
add(
  'A10-F12',
  'Testing utilities per framework',
  'Helpers set data, press keys and read state.',
  {
    actions: [
      [
        'Press End',
        async (t) => {
          const { warTabsTestUtils } = await import('@warlockcode/warui');
          return (await warTabsTestUtils.press(t, 'End')).value;
        },
      ],
    ],
  },
);

add(
  'A11-F01',
  'Rendering cost and frame budget',
  'The last update time is measured.',
  {
    props: { renderBudget: 16, items: many(50) },
    actions: [['Timing', (t) => `${t.lastRenderMs.toFixed(1)} ms`]],
  },
);
add('A11-F02', 'Large data sets', 'Only a window of 2000 tabs is rendered.', {
  props: { items: many(2000), maxRendered: 25 },
  actions: [['Jump to 1000', (t) => t.select('s999')]],
});
add(
  'A11-F03',
  'Incremental updates and animation',
  'Updates reuse elements and can be paused.',
  {
    props: { animateChanges: true },
    actions: [
      ['Pause', (t) => t.pause()],
      ['Update', (t) => t.updateTab('billing', { badge: 7 })],
      ['Resume', (t) => t.resume()],
    ],
  },
);
add(
  'A11-F04',
  'Memory and cleanup',
  'Removing the element releases its listeners.',
  {
    actions: [
      [
        'Reattach 100 times',
        (t) => {
          const parent = t.parentElement!;
          const next = t.nextSibling;
          for (let i = 0; i < 100; i++) {
            t.remove();
            parent.insertBefore(t, next);
          }
          return t.diagnostics().warnings.length;
        },
      ],
    ],
  },
);
add(
  'A11-F05',
  'Many instances on one page',
  'Instances share styles and one resize observer.',
  {
    actions: [
      [
        'Add 50 more',
        (t) => {
          const box = t.ownerDocument.createElement('div');
          for (let i = 0; i < 50; i++) {
            const copy = t.ownerDocument.createElement('war-tabs');
            copy.items = basic();
            copy.lazy = true;
            box.append(copy);
          }
          t.after(box);
          return box.childElementCount;
        },
      ],
    ],
  },
);
add(
  'A11-F06',
  'Lazy loading of features',
  'The print module loads on first use.',
  {
    actions: [
      ['Load print view', async (t) => (await t.printView()).childElementCount],
    ],
  },
);
add(
  'A11-F07',
  'Error boundaries and recovery',
  'A failing template is reported and replaced by the default.',
  {
    props: {
      tabTemplate: () => {
        throw new Error('Template failed');
      },
    },
    actions: [
      ['Warnings', (t) => t.diagnostics().warnings.join(', ')],
      [
        'Fix and retry',
        (t) => {
          t.tabTemplate = undefined;
          t.retry();
        },
      ],
    ],
  },
);
add(
  'A11-F08',
  'Empty, loading and invalid data states',
  'Each state says what to do.',
  {
    props: { addable: true },
    actions: [
      set('Loading', 'loading', true),
      set('Loaded', 'loading', false),
      [
        'No tabs',
        (t) => {
          for (const { value } of t.getState().tabs) t.removeTab(value);
        },
      ],
    ],
  },
);
add(
  'A11-F09',
  'Resize and container responsiveness',
  'The component reacts to its container width.',
  {
    props: { responsive: true, breakpoints: { accordion: 420 } },
    actions: [
      ['Narrow', (t) => t.style.setProperty('width', '18rem')],
      ['Wide', (t) => t.style.setProperty('width', '100%')],
    ],
  },
);
add(
  'A11-F10',
  'Test hooks and stable selectors',
  'Test ids, a snapshot and an event log.',
  {
    props: { testIds: true },
    actions: [
      ['Select team', (t) => t.select('team')],
      [
        'Event log',
        (t) =>
          t
            .getEventLog()
            .map((e) => e.name)
            .join(', '),
      ],
    ],
  },
);
add(
  'A11-F11',
  'Deterministic output and fake time',
  'A fixed clock and locale repeat the same output.',
  {
    props: {
      locale: 'en',
      relativeDates: true,
      clock: () => Date.UTC(2026, 0, 1),
      items: [tab('a', 'Release', { date: Date.UTC(2026, 0, 4) })],
    },
  },
);
add(
  'A11-F12',
  'Visual regression and diagnostics',
  'Reference states and local diagnostics.',
  {
    actions: [
      [
        'Cycle states',
        async (t) => {
          const { warTabsReferenceStates } = await import('@warlockcode/warui');
          Object.assign(t, warTabsReferenceStates.error);
          return Object.keys(warTabsReferenceStates).join(', ');
        },
      ],
      ['Diagnostics', (t) => JSON.stringify(t.diagnostics())],
    ],
  },
);

export const tabsMoreFeatureIds = Object.keys(specs);

const events = [
  'change',
  'close',
  'add',
  'reorder',
  'rename',
  'navigate',
  'submit',
  'retry',
  'empty-action',
  'detach',
  'attach',
  'link',
  'preload',
  'save-all',
  'discard-all',
];

export function tabsFeatureExample(featureId: string) {
  const spec = specs[featureId];
  if (!spec) throw new Error(`Unknown tabs feature ${featureId}`);
  return example(
    {
      featureId,
      title: spec.title,
      description: spec.behavior,
      expectedBehavior: spec.behavior,
      controls: [],
      render(target) {
        const doc = target.ownerDocument;
        const status = doc.createElement('output');
        status.style.display = 'block';
        const tabs = doc.createElement('war-tabs');
        if (spec.content) tabs.innerHTML = spec.content;
        Object.assign(
          tabs,
          { label: spec.title },
          spec.content ? {} : { items: basic() },
          spec.props,
        );
        for (const name of events)
          tabs.addEventListener(`war-${name}`, (event) => {
            if (event.target !== tabs) return;
            status.textContent = `${name}: ${JSON.stringify((event as CustomEvent).detail)}`;
          });
        const bar = doc.createElement('div');
        for (const [text, run] of spec.actions ?? []) {
          const button = doc.createElement('button');
          button.type = 'button';
          button.textContent = text;
          button.addEventListener('click', () => {
            void Promise.resolve(run(tabs)).then((result) => {
              if (typeof result === 'string' || typeof result === 'number')
                status.textContent = String(result);
            });
          });
          bar.append(button);
        }
        const box = doc.createElement('div');
        if (spec.width) box.style.maxWidth = spec.width;
        box.append(tabs);
        target.replaceChildren(bar, box, status);
      },
    },
    (frame) =>
      source(frame, '<div slot="profile" data-label="Profile">…</div>', [
        ['label', spec.title],
      ]),
  );
}
