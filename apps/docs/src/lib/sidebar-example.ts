import {
  fromRoutes,
  fromRows,
  type WarSidebar,
  type WarSidebarItem,
} from '@warlockcode/warui';
import { defineElementExample, type Attribute } from './element-example.js';
import type { Example } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-sidebar',
  names: {
    html: 'war-sidebar',
    react: 'WarSidebar',
    angular: 'war-sidebar-angular',
    vue: 'WarSidebar',
    blazor: 'WarSidebar',
  },
});

const items: readonly WarSidebarItem[] = [
  { id: 'home', label: 'Home', href: '#home', icon: '⌂' },
  { id: 'courses', label: 'Courses', href: '#courses', icon: '▤' },
  { id: 'users', label: 'Users', href: '#users', group: 'Admin', icon: '☺' },
  {
    id: 'reports',
    label: 'Reports',
    group: 'Admin',
    badge: 'soon',
    disabled: true,
  },
];

interface Feature {
  title: string;
  text: string;
  attributes?: readonly Attribute[];
  content?: string;
  setup?(element: WarSidebar, target: HTMLElement): void;
}

function button(target: HTMLElement, label: string, action: () => void) {
  const node = target.ownerDocument.createElement('war-button');
  node.type = 'button';
  node.textContent = label;
  node.addEventListener('click', action);
  target.append(node);
}

const opener = (element: WarSidebar, target: HTMLElement) =>
  button(target, 'Open menu', () => {
    element.open = true;
  });

const tree: readonly WarSidebarItem[] = [
  { id: 'home', label: 'Home', href: '#home', icon: '⌂', tags: ['core'] },
  {
    id: 'courses',
    label: 'Courses',
    href: '#courses',
    icon: '▤',
    badge: 128,
    description: 'All your classes',
    tooltip: 'Browse every course',
    tags: ['core'],
    children: [
      { id: 'math', label: 'Maths', href: '#math', dot: 'success' },
      { id: 'art', label: 'Art', href: '#art', dot: 'warning', color: 3 },
      {
        id: 'lab',
        label: 'Laboratory',
        children: [{ id: 'chem', label: 'Chemistry', href: '#chem' }],
      },
    ],
  },
  { id: 'div', label: '', type: 'divider' },
  {
    id: 'users',
    label: 'Users',
    href: '#users',
    icon: '☺',
    requires: 'admin',
    tags: ['admin'],
    labels: { es: 'Usuarios', de: 'Benutzer' },
    value: 12500,
    date: 0,
  },
  { id: 'gap', label: '', type: 'spacer' },
  {
    id: 'settings',
    label: 'Settings',
    href: '#settings',
    icon: '⚙',
    loading: true,
    progress: 40,
  },
];

const acts = [
  { id: 'rename', label: 'Rename' },
  { id: 'delete', label: 'Delete' },
];
const many = Array.from({ length: 2000 }, (_, i) => ({
  id: `n${i}`,
  label: `Entry ${i}`,
}));
const two = (
  title: string,
  text: string,
  props: Partial<WarSidebar>,
): Feature => ({ title, text, menu: tree, props });

const live = (element: WarSidebar, target: HTMLElement) => {
  button(target, 'Expand Courses', () => element.expandItem('courses'));
  button(target, 'Activate Users', () => element.setActive('users'));
  button(target, 'Add item', () => {
    element.items = [
      ...(element.items ?? []),
      { id: `new${Date.now()}`, label: 'New item', badge: 1 },
    ];
  });
};

const features: Record<string, Feature> = {
  'A01-F03': two(
    'Nested items and submenus',
    'Courses expands inline; the chevron toggles it and the parent is also a link.',
    {},
  ),
  'A01-F07': two(
    'Badges, counters and status dots',
    'Counts cap at the maximum; collapsed they become a dot.',
    { collapsible: true, maxBadge: 99 },
  ),
  'A01-F08': two(
    'Dividers and spacing items',
    'A divider separates and a spacer pushes Settings to the bottom.',
    {},
  ),
  'A01-F10': two(
    'Item descriptions and tooltips',
    'Secondary text under the label and a tooltip on focus.',
    {},
  ),
  'A01-F11': two(
    'Custom item templates',
    'itemTemplate renders rich content; keyboard and active state stay intact.',
    {
      itemTemplate: (item: WarSidebarItem) => `★ ${item.label} · ${item.id}`,
    },
  ),
  'A01-F12': two(
    'Programmatic control of items',
    'Typed methods expand, activate and focus items; events say programmatic.',
    {},
  ),
  'A02-F02': two(
    'Hidden and fully closed state',
    'Close hides the panel; the reopen button restores it and focus.',
    { closable: true },
  ),
  'A02-F04': two(
    'Push and persistent modes',
    'Width changes push the layout instead of overlaying it.',
    { collapsible: true },
  ),
  'A02-F05': two(
    'Hover to expand',
    'The icon rail expands while hovered or focused, overlaying content.',
    { collapsed: true, hoverExpand: true },
  ),
  'A02-F06': two(
    'Pin and unpin',
    'Unpinned, the sidebar rests as a rail and peeks; pinning keeps it open.',
    { pinnable: true, persistKey: 'demo-pin' },
  ),
  'A02-F07': two(
    'Resizable width',
    'Drag or use arrow keys on the edge; double click resets.',
    { resizable: true, collapsible: true, persistKey: 'demo-width' },
  ),
  'A02-F08': two(
    'Right-side and dual sidebars',
    'The sidebar can sit at the end edge.',
    { side: 'end', collapsible: true },
  ),
  'A02-F09': two(
    'Animations and reduced motion',
    'Width animates for the set duration and is instant under reduced motion.',
    { collapsible: true, duration: 400 },
  ),
  'A02-F10': two(
    'Keyboard shortcut to toggle',
    'Press Control or Command plus B; ignored while typing.',
    { collapsible: true, shortcut: 'mod+b' },
  ),
  'A02-F11': two(
    'Auto collapse by width',
    "Below the width the sidebar collapses; above it the user's choice returns.",
    { autoCollapse: 900, collapsible: true },
  ),
  'A02-F12': two(
    'Remembering state across visits',
    'Collapsed state and open parents are saved under persist-key.',
    { collapsible: true, persistKey: 'demo-state' },
  ),
  'A03-F03': two(
    'Expand and collapse groups',
    'Group headings collapse; accordion keeps one parent open.',
    { collapsibleGroups: true, accordion: true },
  ),
  'A03-F04': two(
    'Keyboard navigation',
    'Arrows move, Left and Right close and open parents, type to jump.',
    {},
  ),
  'A03-F05': two(
    'Breadcrumb and path sync',
    'activePath gives the trail for a breadcrumb.',
    { active: 'chem' },
  ),
  'A03-F06': two(
    'Scroll active item into view',
    'The active item scrolls into view when it changes.',
    { active: 'chem' },
  ),
  'A03-F07': two(
    'Item actions and context menus',
    'A more button and the context menu offer actions.',
    { itemActions: acts },
  ),
  'A03-F08': two(
    'Favourites and pinned items',
    'Star items to collect them in a Favourites group.',
    { favorites: true },
  ),
  'A03-F09': two(
    'Recent items',
    'Visited items collect in Recent with a clear button.',
    { recentLimit: 3 },
  ),
  'A03-F10': two(
    'Drag and drop reordering',
    'Drag rows, or press Alt plus Up or Down.',
    { sortable: true },
  ),
  'A03-F11': two(
    'Unsaved changes guard',
    'With dirty set, navigation asks for confirmation.',
    { dirty: true },
  ),
  'A03-F12': two(
    'Loading and progress per item',
    'Settings shows a spinner and progress.',
    {},
  ),
  'A04-F01': two(
    'Fixed and sticky positioning',
    'position sticky keeps the sidebar in view with its own scroll.',
    { position: 'sticky' },
  ),
  'A04-F02': two(
    'Width, min and max sizes',
    'width and the CSS tokens set the expanded and collapsed sizes.',
    { width: 300, collapsible: true },
  ),
  'A04-F04': two(
    'Mobile bottom or drawer pattern',
    'Narrow screens get a bottom bar plus a drawer.',
    { breakpoint: 4000, mobileMode: 'bottom' },
  ),
  'A04-F05': two(
    'Density and spacing',
    'Compact, comfortable and spacious spacing.',
    { density: 'compact' },
  ),
  'A04-F06': two(
    'Scroll shadows and fades',
    'Edge shadows show that more items exist.',
    { scrollIndicators: true, virtual: false },
  ),
  'A04-F07': two(
    'Content area coordination',
    'The current width is shared as --war-sidebar-current-width.',
    { collapsible: true },
  ),
  'A04-F08': two(
    'Header offset and full-height',
    'offset-top keeps the sidebar under a top bar and honours safe areas.',
    { position: 'sticky' },
  ),
  'A04-F09': two(
    'Themes and variants',
    'Bordered, filled and transparent variants.',
    { variant: 'filled' },
  ),
  'A04-F10': two(
    'Print and static rendering',
    'Print hides controls and shows the full list.',
    {},
  ),
  'A04-F11': two(
    'Overflow and truncation',
    'Long labels truncate with a tooltip or wrap.',
    { wrap: false },
  ),
  'A04-F12': two(
    'Layout with multiple panels',
    'Panels collapse by priority when width is short.',
    { priority: 1, minContentWidth: 300 },
  ),
  'A05-F01': two(
    'Search in the sidebar',
    'Typing filters items and expands the matching path.',
    { searchable: true },
  ),
  'A05-F02': two(
    'Workspace or account switcher',
    'Pick a workspace; the menu follows the selection.',
    {
      workspaces: [
        { id: 'a', label: 'Acme' },
        { id: 'b', label: 'Beta' },
      ],
      workspace: 'a',
    },
  ),
  'A05-F03': two(
    'Role and permission aware items',
    'Users needs admin and is locked without it.',
    { permissions: [] },
  ),
  'A05-F04': two(
    'Quick actions and create button',
    'Prominent actions stay visible when collapsed.',
    {
      quickActions: [
        { id: 'new', label: 'New course', icon: '+', shortcut: 'N' },
      ],
      collapsible: true,
    },
  ),
  'A05-F05': two(
    'Sections that load on demand',
    'Children load on first expand with loading and error states.',
    {
      loadChildren: (item: WarSidebarItem) =>
        new Promise<WarSidebarItem[]>((resolve) =>
          setTimeout(
            () =>
              resolve([
                { id: `${item.id}-1`, label: 'Loaded child', href: '#loaded' },
              ]),
            600,
          ),
        ),
    },
  ),
  'A05-F06': two(
    'Announcements and promo slots',
    'A dismissible promo card remembers its dismissal.',
    { promoDismissible: true, persistKey: 'demo-promo' },
  ),
  'A05-F07': two(
    'Usage-based ordering',
    'Items you open most move to the top.',
    { adaptive: true, persistKey: 'demo-usage' },
  ),
  'A05-F08': two(
    'Notifications and activity feed',
    'A bell with a count opens a panel with mark as read.',
    {
      notifications: [
        { id: 'n1', text: 'New grade posted' },
        { id: 'n2', text: 'Class moved', read: true },
      ],
    },
  ),
  'A05-F09': two(
    'Help and onboarding hints',
    'A help link and a one-time tour of hints.',
    {
      helpHref: '#help',
      [({ item: 'home', text: 'Start here.' },
      { item: 'courses', text: 'Your classes live here.' })]: [
        { item: 'home', text: 'Start here.' },
        { item: 'courses', text: 'Your classes live here.' },
      ],
      persistKey: 'demo-tour',
    },
  ),
  'A05-F10': two(
    'Customisation by users',
    'Edit mode hides, renames and reorders; undo and reset are offered.',
    { customizable: true, persistKey: 'demo-custom' },
  ),
  'A05-F11': two(
    'Multi-language labels',
    'Labels switch with the language; Users is translated.',
    { lang: 'es' },
  ),
  'A05-F12': two(
    'Item tags and filters',
    'Tag buttons filter the menu and show counts.',
    { tagFilter: true },
  ),
  'A06-F06': {
    title: 'Micro-frontend and shadow DOM use',
    text: 'A second app keeps its sidebar in a shadow root; a shared channel keeps both in sync.',
    menu: items,
    setup(element, target) {
      const doc = target.ownerDocument;
      const host = doc.createElement('div');
      host.dataset['app'] = 'second';
      const root = host.attachShadow({ mode: 'open' });
      const other = doc.createElement('war-sidebar') as WarSidebar;
      other.label = 'Second app';
      other.items = items;
      root.append(other);
      const status = doc.createElement('output');
      status.textContent = 'Pick an item in either sidebar.';
      // The documented channel: a plain EventTarget both apps receive.
      const bridge = new EventTarget();
      const apps = [element, other];
      apps.forEach((app, index) => {
        app.addEventListener('war-active-change', (event) => {
          const detail = (event as CustomEvent<{ id: string }>).detail;
          bridge.dispatchEvent(
            new CustomEvent('sync', { detail: { from: index, id: detail.id } }),
          );
        });
      });
      bridge.addEventListener('sync', (event) => {
        const { from, id } = (
          event as CustomEvent<{ from: number; id: string }>
        ).detail;
        apps[1 - from]!.active = id;
        status.textContent = `App ${from + 1} chose ${id}; app ${2 - from} follows.`;
      });
      target.append(host, status);
    },
  },
  'A06-F01': two(
    'Events and imperative API',
    'Buttons call expandItem, setActive and focus; events carry programmatic.',
    {},
  ),
  'A06-F02': two(
    'Controlled and uncontrolled state',
    'With controlled set, the host owns active and expanded.',
    { controlled: true, active: 'home' },
  ),
  'A06-F03': two(
    'Menu from a route table',
    'fromRoutes builds the items from a route definition.',
    {
      items: fromRoutes([
        { path: 'home', icon: '⌂' },
        { path: 'courses', children: [{ path: 'maths' }] },
      ]),
    },
  ),
  'A06-F04': two(
    'Live updates to the menu',
    'Items change while open; focus and open state stay.',
    {},
  ),
  'A06-F07': two(
    'Analytics-free usage hooks',
    'Events report navigation to the host; nothing leaves the page.',
    {},
  ),
  'A06-F08': two(
    'Error and empty states',
    'Empty and error messages with retry.',
    { error: 'Could not load the menu' },
  ),
  'A06-F09': two(
    'Performance with large menus',
    'Two thousand items render through windowing.',
    { virtual: true, items: many },
  ),
  'A06-F10': two(
    'Undo for menu edits',
    'Edits can be stepped back with Undo.',
    { customizable: true, editing: true },
  ),
  'A06-F11': two(
    'Testing and debugging helpers',
    'getState and data-testid selectors.',
    {},
  ),
  'A06-F12': two(
    'Versioned menu configuration',
    'Saved choices merge safely when configVersion changes.',
    { configVersion: 2, persistKey: 'demo-version' },
  ),
  'A07-F04': two(
    'Screen-reader announcements',
    'Changes are announced in a polite live region.',
    { collapsible: true },
  ),
  'A07-F05': two(
    'Data as text alternative',
    'A hidden sentence describes the whole menu.',
    { textAlternative: true },
  ),
  'A07-F06': two(
    'Item-level semantics',
    'Each entry exposes position, set size and state.',
    {},
  ),
  'A07-F07': two(
    'Pointer-free alternatives',
    'Edit mode gives buttons for what drag does.',
    { customizable: true, editing: true, sortable: true },
  ),
  'A07-F08': two(
    'Tooltips and hover content',
    'Tooltips show on focus and close with Escape.',
    { collapsed: true },
  ),
  'A07-F09': two(
    'High contrast and forced colours',
    'Forced colours use system colours for markers and focus.',
    {},
  ),
  'A07-F10': two('Reduced motion', 'motion reduce disables transitions.', {
    motion: 'reduce',
    collapsible: true,
  }),
  'A07-F11': two(
    'Touch and magnification',
    'Targets keep their size on touch devices.',
    { density: 'spacious' },
  ),
  'A07-F12': two(
    'Descriptions of change over time',
    'describeChanges summarises the last update.',
    {},
  ),
  'A08-F01': two(
    'Design tokens',
    'Every detail reads a --war-sidebar-* token.',
    {},
  ),
  'A08-F03': two(
    'High-contrast theme',
    'theme high-contrast adds strong borders and focus rings.',
    { theme: 'high-contrast' },
  ),
  'A08-F04': two(
    'Density and size scales',
    'Density and size change spacing and type.',
    { density: 'compact', size: 'large' },
  ),
  'A08-F05': two(
    'Exposed parts',
    'panel, item, label, icon, badge and more are styleable parts.',
    {},
  ),
  'A08-F06': two(
    'State attributes for styling',
    'The host reflects data-state for styling.',
    { collapsible: true },
  ),
  'A08-F07': {
    ...two(
      'Brand theming kit',
      'A brand colour becomes sidebar tokens with contrast results.',
      {},
    ),
    setup(element, target) {
      const picker = target.ownerDocument.createElement('input');
      picker.type = 'color';
      picker.setAttribute('aria-label', 'Brand colour');
      const result = target.ownerDocument.createElement('output');
      picker.addEventListener('input', () => {
        void import('@warlockcode/warui').then(({ createSidebarTheme }) => {
          const theme = createSidebarTheme({ brand: picker.value });
          element.style.cssText = theme.css;
          result.value = `Active contrast ${theme.contrast.active.toFixed(1)}. ${theme.css}`;
        });
      });
      target.append(picker, result);
    },
  },
  'A08-F08': two(
    'Colour scales and categorical palettes',
    'Items take category colours from tokens.',
    {},
  ),
  'A08-F09': two(
    'Typography and number styling',
    'Tabular figures and font tokens.',
    {},
  ),
  'A08-F10': two(
    'Custom templates and slots',
    'empty, error, loading and promo slots.',
    { items: [] },
  ),
  'A08-F11': two(
    'Scoped theming and inheritance',
    'Tokens set on any ancestor reach the sidebar.',
    {},
  ),
  'A09-F01': two(
    'Right-to-left mirroring',
    'dir rtl mirrors layout and arrow keys.',
    { dir: 'rtl', collapsible: true },
  ),
  'A09-F02': two('Translatable strings', 'messages replaces built-in texts.', {
    collapsible: true,
    messages: {
      sidebarCollapse: 'Shrink the menu',
      sidebarExpand: 'Grow the menu',
    },
  }),
  'A09-F03': two(
    'Locale number formatting',
    'Badges and values follow the locale.',
    { lang: 'de' },
  ),
  'A09-F04': two(
    'Dates, times and calendars',
    'dateFormat, timeZone and calendar format dates.',
    { dateFormat: 'relative' },
  ),
  'A09-F05': two(
    'Bidirectional text',
    'Labels are isolated so mixed text does not reorder.',
    {},
  ),
  'A09-F06': two(
    'Numbering systems and digits',
    'numbering-system shows Arabic-Indic digits.',
    { numberingSystem: 'arab' },
  ),
  'A09-F07': two(
    'Plural-aware messages',
    'Counts read correctly in each language.',
    { textAlternative: true },
  ),
  'A09-F08': two(
    'Locale switching at run time',
    'Changing lang re-renders without losing state.',
    {},
  ),
  'A09-F09': two(
    'Currency and unit localisation',
    'currency and unit shown in the locale form.',
    {},
  ),
  'A09-F10': two(
    'Locale-aware sorting and labels',
    'sort-labels and max-label use locale rules.',
    { sortLabels: true, maxLabel: 8 },
  ),
  'A09-F11': two(
    'Pseudo-locale and layout testing',
    'pseudo-locale lengthens text to expose clipping.',
    { pseudoLocale: true },
  ),
  'A09-F12': two(
    'Vertical and complex scripts',
    'writing vertical adjusts line height.',
    { writing: 'vertical' },
  ),
  'A10-F01': two(
    'Plain JavaScript usage',
    'A standard custom element with properties and events.',
    {},
  ),
  'A10-F03': two(
    'Angular integration',
    'The Angular wrapper takes items and outputs navigate.',
    {},
  ),
  'A10-F04': two(
    'Vue integration',
    'The Vue wrapper takes items and emits navigate.',
    {},
  ),
  'A10-F05': two(
    'Blazor integration',
    'The Blazor component takes Items and OnNavigate.',
    {},
  ),
  'A10-F06': two(
    'Forms and state integration',
    'Controlled mode keeps state in the host store.',
    { controlled: true },
  ),
  'A10-F08': two(
    'Typed API and events',
    'Typed items, events, methods and parts.',
    {},
  ),
  'A10-F10': {
    title: 'Portals and micro-frontends',
    text: 'A copy under another tag works next to the first.',
    menu: items,
    setup(element, target) {
      const doc = target.ownerDocument;
      const view = doc.defaultView!;
      const Base = element.constructor as CustomElementConstructor;
      if (!view.customElements.get('acme-sidebar'))
        view.customElements.define('acme-sidebar', class extends Base {});
      const copy = doc.createElement('acme-sidebar') as WarSidebar;
      copy.label = 'Second copy';
      copy.items = items;
      target.append(copy);
    },
  },
  'A10-F09': two('Data adapters', 'An adapter maps flat rows to the tree.', {
    adapter: (data: unknown) =>
      fromRows(data as { id: string; name: string; up?: string }[], (row) => ({
        id: row.id,
        label: row.name,
        parentId: row.up,
      })),
  }),
  'A11-F01': two(
    'Rendering cost and frame budget',
    'diagnostics reports renders and rows.',
    {},
  ),
  'A11-F02': two(
    'Large data sets',
    'Windowing keeps thousands of rows cheap.',
    { virtual: true, items: many },
  ),
  'A11-F03': two(
    'Incremental updates and animation',
    'Updates reuse elements; animation can be turned off.',
    { motion: 'reduce' },
  ),
  'A11-F04': two(
    'Memory and cleanup',
    'Listeners and observers are released on removal.',
    {},
  ),
  'A11-F05': two(
    'Many instances on one page',
    'Several sidebars share styles and stay light.',
    {},
  ),
  'A11-F07': two(
    'Error boundaries and recovery',
    'Template and callback errors become war-error events.',
    {
      itemTemplate: () => {
        throw new Error('boom');
      },
    },
  ),
  'A11-F08': two(
    'Empty, loading and invalid data states',
    'Designed states, and invalid items are skipped.',
    { loading: true },
  ),
  'A11-F09': two(
    'Resize and container responsiveness',
    'resize-mode container reacts to the parent width.',
    { breakpoint: 500, resizeMode: 'container' },
  ),
  'A11-F10': two(
    'Test hooks and stable selectors',
    'data-testid, getState and an event log.',
    {},
  ),
  'A11-F11': two(
    'Deterministic output and fake time',
    'A clock and fixed locale make output repeatable.',
    { dateFormat: 'relative' },
  ),
  'A11-F12': two(
    'Visual regression and diagnostics',
    'diagnostics lists warnings and events locally.',
    {},
  ),
  'A01-F01': {
    title: 'Items from markup and data',
    text: 'Child links become items; the items property replaces them.',
    content:
      '<a href="#one" data-id="one">One</a><a href="#two" data-id="two">Two</a>',
  },
  'A01-F02': {
    title: 'Groups and section headings',
    text: 'Items with the same group sit under one heading.',
  },
  'A01-F04': {
    title: 'Header and brand area',
    text: 'The header slot sits above the items.',
    content: '<strong slot="header">Acme Academy</strong>',
  },
  'A01-F05': {
    title: 'Footer and user area',
    text: 'The footer slot sits below the items.',
    content: '<span slot="footer">Signed in as Ada</span>',
  },
  'A01-F06': {
    title: 'Icons, images and avatars',
    text: 'Items take a glyph, an image or a rounded avatar.',
  },
  'A01-F09': {
    title: 'Disabled and hidden items',
    text: 'Reports is disabled and marked as coming soon.',
  },
  'A02-F01': {
    title: 'Collapse to icons',
    text: 'Collapsed items keep their name and show it as a tooltip.',
    attributes: [['collapsible', true]],
  },
  'A02-F03': {
    title: 'Overlay mode with backdrop',
    text: 'The sidebar floats over the page; the backdrop or Escape closes it.',
    attributes: [['overlay', true]],
    setup: opener,
  },
  'A03-F01': {
    title: 'Active item highlighting',
    text: 'The current item is highlighted and marked as the current page.',
    attributes: [['active', 'courses']],
  },
  'A03-F02': {
    title: 'Links and router integration',
    text: 'Cancel war-navigate to route inside the application.',
    setup(element) {
      element.addEventListener('war-navigate', (event) => {
        event.preventDefault();
        element.active = (event as CustomEvent<{ id: string }>).detail.id;
      });
    },
  },
  'A04-F03': {
    title: 'Responsive breakpoints',
    text: 'Below the breakpoint the sidebar becomes an overlay.',
    attributes: [['breakpoint', '768']],
    setup: opener,
  },
  'A07-F01': {
    title: 'Role and accessible name',
    text: 'The sidebar is a navigation landmark named by its label.',
  },
  'A07-F02': {
    title: 'Keyboard map',
    text: 'Tab, arrows, Home and End move between items; Enter activates.',
  },
  'A07-F03': {
    title: 'Focus management',
    text: 'Opening the overlay traps focus; closing returns it to the opener.',
    attributes: [['overlay', true]],
    setup: opener,
  },
  'A08-F02': {
    title: 'Light, dark and auto themes',
    text: 'Colors follow the theme of the surrounding region.',
    attributes: [['active', 'home']],
    setup(_element, target) {
      for (const theme of ['light', 'dark', 'auto'])
        button(target, theme, () => {
          target.dataset.theme = theme;
        });
    },
  },
  'A10-F02': {
    title: 'React integration',
    text: 'The React wrapper takes items and reports onNavigate.',
  },
};

for (const id of ['A01-F12', 'A06-F01', 'A06-F04'])
  Object.assign(features[id] as Feature, { setup: live });
Object.assign(features['A09-F08'] as Feature, {
  setup(element: WarSidebar, target: HTMLElement) {
    for (const lang of ['en', 'es'])
      button(target, lang, () => {
        element.lang = lang;
      });
  },
});

export function sidebarExample(featureId: string): Example {
  const feature = features[featureId.replace('SIDE-', '')];
  if (!feature) throw new Error(`Unknown feature ${featureId}`);
  const attributes: readonly Attribute[] = [
    ['label', 'Main'],
    ...(feature.attributes ?? []),
  ];
  return example(
    {
      featureId,
      title: feature.title,
      description: feature.text,
      expectedBehavior: feature.text,
      controls: [],
      render(target) {
        const element = create(
          target.ownerDocument,
          '',
          attributes,
        ) as WarSidebar;
        element.innerHTML = feature.content ?? '';
        if (featureId !== 'SIDE-A01-F01')
          element.items = feature.menu
            ? feature.menu
            : featureId === 'SIDE-A01-F06'
              ? [
                  ...items,
                  {
                    id: 'me',
                    label: 'Ada',
                    image: 'https://i.pravatar.cc/48?u=ada',
                    avatar: true,
                  },
                ]
              : items;
        const { dir, lang, ...rest } = feature.props ?? {};
        if (dir) element.dir = dir;
        if (lang) element.lang = lang;
        Object.assign(element, rest);
        if (feature.props && 'adapter' in feature.props)
          element.data = [
            { id: 'a', name: 'Parent' },
            { id: 'b', name: 'Child', up: 'a' },
          ];
        target.append(element);
        feature.setup?.(element, target);
      },
    },
    (frame) =>
      featureId === 'SIDE-A10-F02' && frame === 'react'
        ? '<WarSidebar items={items} currentPath={pathname} onNavigate={(event) => { event.preventDefault(); navigate(event.detail.href); }} />'
        : source(frame, feature.content ?? '', attributes),
  );
}
