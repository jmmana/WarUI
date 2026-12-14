// What each server rendering example renders. The server and the browser read
// the same record, so a hydration mismatch can only come from the component.
export interface SsrFixture {
  tag: `war-${string}`;
  /** Key of `ssrModules`. */
  component: string;
  attributes: Record<string, string>;
  properties?: Record<string, unknown>;
  /** Light DOM content of the element. */
  children?: string;
  /** Server markup after the element, such as a no-script control. */
  after?: string;
}

/** Lazy so that the hydration support can load before any Lit element. */
export const ssrModules: Record<string, () => Promise<unknown>> = {
  'combo-box': () =>
    import('@warlockcode/warui/components/combo-box/war-combo-box'),
  'grid-system': () =>
    import('@warlockcode/warui/components/grid-system/war-grid-system'),
  'bottom-sheet': () =>
    import('@warlockcode/warui/components/bottom-sheet/war-bottom-sheet'),
  'alert-dialog': () =>
    import('@warlockcode/warui/components/alert-dialog/war-alert-dialog'),
  carousel: () => import('@warlockcode/warui/components/carousel/war-carousel'),
  gauge: () => import('@warlockcode/warui/components/gauge/war-gauge'),
  'masked-input': () =>
    import('@warlockcode/warui/components/masked-input/war-masked-input'),
  'numeric-text-box': () =>
    import('@warlockcode/warui/components/numeric-text-box/war-numeric-text-box'),
  splitter: () =>
    import('@warlockcode/warui/components/splitter/war-splitter'),
  'scroll-area': () =>
    import('@warlockcode/warui/components/scroll-area/war-scroll-area'),
  'search-box': () =>
    import('@warlockcode/warui/components/search-box/war-search-box'),
  sidebar: () => import('@warlockcode/warui/components/sidebar/war-sidebar'),
  'split-button': () =>
    import('@warlockcode/warui/components/split-button/war-split-button'),
  tabs: () => import('@warlockcode/warui/components/tabs/war-tabs'),
  'text-box': () =>
    import('@warlockcode/warui/components/text-box/war-text-box'),
  timeline: () => import('@warlockcode/warui/components/timeline/war-timeline'),
};

const links = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'orders', label: 'Orders', href: '#orders' },
  { id: 'reports', label: 'Reports', href: '#reports' },
];
const tabs = [
  { value: 'summary', label: 'Summary', content: 'Rendered on the server.' },
  { value: 'detail', label: 'Detail', content: 'Selected on the client.' },
];
const events = [
  { id: '1', start: '2026-03-02T00:00:00Z', title: 'Design approved' },
  { id: '2', start: '2026-05-18T00:00:00Z', title: 'First release' },
];
const long = Array.from(
  { length: 30 },
  (_, index) => `<p>Row ${index + 1}</p>`,
).join('');

const sheet = (open: boolean): SsrFixture => ({
  tag: 'war-bottom-sheet',
  component: 'bottom-sheet',
  attributes: { heading: 'Share', ...(open ? { open: '' } : {}) },
  children: '<p>Choose how to share this report.</p>',
});
const alert = (open: boolean): SsrFixture => ({
  tag: 'war-alert-dialog',
  component: 'alert-dialog',
  attributes: {
    heading: 'Delete the report?',
    description: 'This cannot be undone.',
    ...(open ? { open: '' } : {}),
  },
});

const colors = ['2563eb', '16a34a', 'ca8a04', 'dc2626', '9333ea', '0891b2'];
const products = colors.map((color, index) => ({
  id: `p${index + 1}`,
  alt: `Product ${index + 1}`,
  caption: `Product ${index + 1}`,
  src: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='240'%3E%3Crect width='320' height='240' fill='%23${color}'/%3E%3C/svg%3E`,
}));
const carousel = (attributes: Record<string, string>): SsrFixture => ({
  tag: 'war-carousel',
  component: 'carousel',
  attributes: { label: 'Products', 'aspect-ratio': '4/3', ...attributes },
  properties: { items: products, slidesPerView: 3 },
});

const sizes = ['Small', 'Medium', 'Large'];
const combo = (extra: Record<string, string> = {}): SsrFixture => ({
  tag: 'war-combo-box',
  component: 'combo-box',
  attributes: { label: 'Size', name: 'size', 'test-id': 'size', ...extra },
  properties: { options: sizes, value: 'Medium' },
});

const base = {
  'combo-box': combo(),
  'combo-box-open': combo({ 'default-open': '', 'ssr-render-popup': '' }),
  'grid-system': {
    tag: 'war-grid-system',
    component: 'grid-system',
    attributes: { label: 'Dashboard', columns: '3', lang: 'en' },
    properties: {
      items: [
        { id: 'sales', text: 'Sales' },
        { id: 'orders', text: 'Orders' },
        { id: 'stock', text: 'Stock' },
      ],
    },
  },
  'grid-system-es': {
    tag: 'war-grid-system',
    component: 'grid-system',
    attributes: { label: 'Panel', columns: '3', lang: 'es' },
    properties: {
      items: [
        { id: 'sales', text: 'Ventas' },
        { id: 'orders', text: 'Pedidos' },
        { id: 'stock', text: 'Inventario' },
      ],
    },
  },
  'bottom-sheet': sheet(false),
  'bottom-sheet-open': sheet(true),
  'alert-dialog': alert(false),
  'alert-dialog-open': alert(true),
  carousel: carousel({}),
  'carousel-active': carousel({ 'active-index': '2' }),
  gauge: {
    tag: 'war-gauge',
    component: 'gauge',
    attributes: { label: 'CPU load', value: '72' },
  },
  'masked-input': {
    tag: 'war-masked-input',
    component: 'masked-input',
    attributes: { label: 'Card code', mask: '9999-9999', name: 'code' },
    properties: { value: '12345678' },
  },
  'numeric-text-box': {
    tag: 'war-numeric-text-box',
    component: 'numeric-text-box',
    attributes: { label: 'Quantity', name: 'quantity' },
    properties: { value: 1250 },
  },
  splitter: {
    tag: 'war-splitter',
    component: 'splitter',
    attributes: { label: 'Workspace', style: 'block-size:12rem' },
    properties: {
      panes: [
        { id: 'files', title: 'Files', text: 'src, docs, tests', size: '30%' },
        { id: 'editor', title: 'Editor', text: 'index.ts' },
        { id: 'output', title: 'Output', text: 'Build succeeded', size: '25%' },
      ],
      defaultSizes: ['30%', '45%', '25%'],
    },
  },
  'scroll-area': {
    tag: 'war-scroll-area',
    component: 'scroll-area',
    attributes: { label: 'Activity', style: 'block-size:12rem' },
    children: long,
  },
  'search-box': {
    tag: 'war-search-box',
    component: 'search-box',
    attributes: { label: 'Search orders', name: 'q' },
    properties: { value: 'invoice' },
  },
  sidebar: {
    tag: 'war-sidebar',
    component: 'sidebar',
    attributes: { label: 'Main', active: 'orders' },
    properties: { items: links },
  },
  'split-button': {
    tag: 'war-split-button',
    component: 'split-button',
    attributes: { label: 'Publish', appearance: 'solid', 'control-size': 'md' },
    properties: {
      items: [
        { id: 'draft', label: 'Save as draft' },
        { id: 'schedule', label: 'Schedule' },
      ],
    },
  },
  tabs: {
    tag: 'war-tabs',
    component: 'tabs',
    attributes: { label: 'Report', value: 'summary' },
    properties: { items: tabs },
  },
  'text-box': {
    tag: 'war-text-box',
    component: 'text-box',
    attributes: {
      label: 'Email',
      name: 'email',
      'helper-text': 'We reply within a day.',
      'default-value': 'ada@example.com',
    },
    after:
      '<noscript><style>war-text-box[name="email"]{display:none}</style><label>Email <input type="email" name="email" value="ada@example.com"></label></noscript>',
  },
  timeline: {
    tag: 'war-timeline',
    component: 'timeline',
    attributes: { label: 'Milestones', 'time-zone': 'UTC' },
    properties: { events },
  },
} satisfies Record<string, SsrFixture>;

const localized = (key: keyof typeof base, lang: string): SsrFixture => {
  const fixture: SsrFixture = base[key];
  return { ...fixture, attributes: { ...fixture.attributes, lang } };
};

export const ssrFixtures = {
  ...base,
  'splitter-es': localized('splitter', 'es-CO'),
  'masked-input-de': localized('masked-input', 'de-DE'),
  'numeric-text-box-de': localized('numeric-text-box', 'de-DE'),
  'search-box-es': localized('search-box', 'es-CO'),
  'sidebar-es': localized('sidebar', 'es-CO'),
  'tabs-es': localized('tabs', 'es-CO'),
  'timeline-es': localized('timeline', 'es-CO'),
  'text-box-prefer-state': {
    ...base['text-box'],
    attributes: {
      ...base['text-box'].attributes,
      'hydration-policy': 'prefer-state',
    },
  } satisfies SsrFixture,
};

export type SsrFixtureKey = keyof typeof ssrFixtures;
