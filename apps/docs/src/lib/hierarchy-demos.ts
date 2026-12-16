/**
 * Live examples shared by the treemap and the sunburst. They are keyed by
 * feature title, so one demo serves the same feature of both charts.
 */
import {
  check,
  choice,
  q,
  watch,
  type ChartDemo,
  type ChartElement,
} from './chart-demo.js';

const leaf = (
  label: string,
  value: number,
  growth: number,
  category: string,
) => ({ label, value, growth, category, owner: `${label} team` });

export const tree = [
  {
    label: 'Cloud',
    children: [
      {
        label: 'Compute',
        children: [
          leaf('VMs', 320, 4, 'fixed'),
          leaf('Batch', 140, 22, 'variable'),
        ],
      },
      leaf('Storage', 210, -6, 'fixed'),
      leaf('Network', 90, 11, 'variable'),
    ],
  },
  {
    label: 'People',
    children: [
      leaf('Salaries', 540, 3, 'fixed'),
      leaf('Training', 60, -18, 'variable'),
      leaf('Travel', 120, 35, 'variable'),
    ],
  },
  {
    label: 'Office',
    children: [
      leaf('Rent', 260, 0, 'fixed'),
      leaf('Supplies', 40, -9, 'variable'),
      leaf('Coffee', 15, 50, 'variable'),
      leaf('Plants', 8, 2, 'variable'),
    ],
  },
];

type Tree = { label: string; value?: number; children?: Tree[] };
const scale = (list: Tree[], by: (i: number) => number): Tree[] =>
  list.map((n, i) => ({
    ...n,
    ...(n.children
      ? { children: scale(n.children, by) }
      : { value: Math.round(n.value! * by(i)) }),
  }));
export const nextTree = scale(tree, (i) => [1.35, 0.7, 1.1, 0.9][i % 4]!);
const before = scale(tree, (i) => [0.8, 1.2, 0.95, 1.05][i % 4]!);

const flat = [
  { id: 'all', name: 'Company' },
  { id: 'eng', parent: 'all', name: 'Engineering' },
  { id: 'web', parent: 'eng', name: 'Web', value: 12 },
  { id: 'data', parent: 'eng', name: 'Data', value: 8 },
  { id: 'sales', parent: 'all', name: 'Sales', value: 9 },
];
const table = [
  ['Europe', 'Spain', 'Pro', 30],
  ['Europe', 'Spain', 'Free', 12],
  ['Europe', 'France', 'Pro', 22],
  ['America', 'Peru', 'Pro', 18],
  ['America', 'Chile', 'Free', 25],
].map(([region, country, plan, value]) => ({ region, country, plan, value }));

const select = { selectionMode: 'multiple' };
type Setup = NonNullable<ChartDemo['setup']>;

const update: Setup = ({ element, button }) => {
  let flip = false;
  button('Update values', () => {
    flip = !flip;
    element.data = flip ? nextTree : tree;
  });
};
const show =
  (label: string, value: (e: ChartElement) => unknown): Setup =>
  ({ element, panel }) =>
    void watch(element, panel(label), () => value(element), [
      'war-selection-change',
      'war-drill',
      'war-legend-toggle',
    ]);
const buttons =
  (list: Record<string, (e: ChartElement) => unknown>): Setup =>
  ({ element, button }) => {
    for (const [label, run] of Object.entries(list))
      button(label, () => run(element));
  };
const pointer = (
  element: ChartElement,
  type: string,
  pointerId: number,
  clientX: number,
) =>
  element.shadowRoot!.querySelector('svg')!.dispatchEvent(
    new (element.ownerDocument.defaultView!.PointerEvent ?? MouseEvent)(type, {
      bubbles: true,
      pointerId,
      clientX,
      clientY: 100,
    } as PointerEventInit),
  );

const tooltips: ChartDemo = {
  expected:
    'The tooltip gives the path, the value and the share of parent and total.',
  props: { pinTooltip: true },
  setup: buttons({
    'Show for VMs': (e) => e.showTooltip('Cloud/Compute/VMs', true),
  }),
};
const touch: ChartDemo = {
  expected:
    'Two fingers pinch to zoom and one finger drags; the buttons send the same pointer events.',
  props: { zoomable: true },
  setup(context) {
    context.element.style.touchAction = 'none';
    buttons({
      'Pinch outwards': (e) => {
        pointer(e, 'pointerdown', 1, 120);
        pointer(e, 'pointerdown', 2, 160);
        pointer(e, 'pointermove', 2, 220);
        pointer(e, 'pointerup', 1, 120);
        pointer(e, 'pointerup', 2, 220);
      },
      Drag: (e) => {
        pointer(e, 'pointerdown', 3, 200);
        pointer(e, 'pointermove', 3, 160);
        pointer(e, 'pointerup', 3, 160);
      },
      Reset: (e) => e.zoomBy(0),
    })(context);
    show('Zoom', (e) => `zoom ${e.zoom.toFixed(2)}`)(context);
  },
};

export const hierarchyDemos: Record<string, ChartDemo> = {
  'Tree from nested data': {
    expected: 'Records with children become nested levels.',
    controls: [choice('depth', 'Levels', '0', ['0', '1', '2'])],
    from: (v) => ({ maxDepth: Number(v.depth) }),
  },
  'Tree from flat rows': {
    expected: 'Rows with id and parent are nested into a tree.',
    props: { data: flat, labelField: 'name' },
    setup: show('Rows', () => JSON.stringify(flat[2])),
  },
  'Grouping from a table by columns': {
    expected: 'Plain table rows are grouped by the chosen columns.',
    controls: [
      choice('by', 'Group by', 'region,country', [
        'region,country',
        'plan,region',
        'country',
      ]),
    ],
    from: (v) => ({
      data: table,
      labelField: 'plan',
      groupBy: String(v.by).split(','),
    }),
  },
  'Leaf and branch values': {
    expected:
      'A branch is the sum of its children, or keeps its own value when that is larger.',
    controls: [choice('mode', 'Branch value', 'sum', ['sum', 'own'])],
    from: (v) => ({
      branchValue: v.mode,
      data: [
        { label: 'Team', value: 20, children: tree[2]!.children!.slice(2) },
        { label: 'Other', value: 10 },
      ],
    }),
    setup: show('Team', (e) => e.getNode('Team')!.value),
  },
  'Separate size and colour measures': {
    expected: 'Size follows spend and colour follows growth.',
    props: { colorMode: 'scale', measureField: 'growth', midpoint: 0 },
  },
  'Multiple measures': {
    expected: 'Switch which field sizes the arcs.',
    controls: [choice('measure', 'Measure', 'value', ['value', 'headcount'])],
    from: (v) => ({
      valueField: v.measure,
      data: tree[1]!.children!.map((c, i) => ({ ...c, headcount: 9 - i * 3 })),
    }),
  },
  'Depth limits and root choice': {
    expected: 'Choose the root node and how many levels are drawn under it.',
    controls: [
      choice('root', 'Root', 'Cloud', ['', 'Cloud', 'People', 'Office']),
      choice('depth', 'Levels', '2', ['1', '2', '3']),
    ],
    from: (v) => ({ rootKey: v.root, maxDepth: Number(v.depth) }),
  },
  'Sorting of siblings': {
    expected: 'Siblings are ordered by value, by name or as given.',
    controls: [
      choice('sort', 'Order', 'label', ['desc', 'asc', 'label', 'none']),
    ],
    from: (v) => ({ sort: v.sort }),
  },
  'Sorting and ordering of siblings': {
    expected: 'Siblings are ordered by value, by name or as given.',
    controls: [
      choice('sort', 'Order', 'label', ['desc', 'asc', 'label', 'none']),
    ],
    from: (v) => ({ sort: v.sort }),
  },
  'Small tiles and the other group': {
    expected: 'Items under the chosen share are merged into one Other node.',
    controls: [choice('below', 'Group below %', '15', ['0', '5', '15'])],
    from: (v) => ({ otherBelow: Number(v.below) }),
  },
  'Small slices and the other group': {
    expected: 'Items under the chosen share are merged into one Other node.',
    controls: [choice('below', 'Group below %', '15', ['0', '5', '15'])],
    from: (v) => ({ otherBelow: Number(v.below) }),
  },
  'Validation and data warnings': {
    expected:
      'Negative, missing and duplicate entries are reported and never drawn as numbers.',
    props: {
      data: [
        { id: 'a', value: 5 },
        { id: 'a', value: 4 },
        { id: 'b', value: -2 },
        { id: 'c', value: 'n/a' },
        { id: 'd', parent: 'zz', value: 3 },
      ],
      labelField: 'id',
    },
    setup: show('Warnings', (e) => e.getWarnings().join('\n')),
  },
  'Empty and loading states': {
    expected: 'Loading, empty and error each have their own message.',
    controls: [
      choice('state', 'State', 'loading', [
        'loading',
        'empty',
        'error',
        'data',
      ]),
    ],
    from: (v) => ({
      loading: v.state === 'loading',
      error: v.state === 'error' ? 'The report service is down.' : '',
      data: v.state === 'empty' ? [] : tree,
    }),
  },
  'Node metadata and custom fields': {
    expected: 'Extra fields of the selected node are listed under the chart.',
    props: {
      details: true,
      selectionMode: 'single',
      selected: ['Cloud/Storage'],
    },
  },
  'Programmatic data updates': {
    expected: 'New data and single values are applied without remounting.',
    setup(context) {
      update(context);
      buttons({
        'setValue(Rent, 600)': (e) => e.setValue('Office/Rent', 600),
        'resetValues()': (e) => e.resetValues(),
      })(context);
    },
  },
  'Units, rounding and formatting': {
    expected: 'Values use the chosen number format and unit everywhere.',
    props: { labels: 'value' },
    controls: [
      choice('format', 'Format', 'currency', ['currency', 'compact', 'unit']),
    ],
    from: (v) => ({
      valueFormat:
        v.format === 'currency'
          ? { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }
          : v.format === 'compact'
            ? { notation: 'compact' }
            : { maximumFractionDigits: 1 },
      unit: v.format === 'unit' ? 'kh' : '',
    }),
  },
  'Squarified layout': {
    expected: 'Tiles stay close to squares.',
    props: { tile: 'squarify' },
  },
  'Slice, dice and slice-dice layouts': {
    expected: 'Strips run one way, the other, or alternate by level.',
    controls: [
      choice('tile', 'Layout', 'slice-dice', ['slice', 'dice', 'slice-dice']),
    ],
    from: (v) => ({ tile: v.tile }),
  },
  'Binary and custom layout functions': {
    expected: 'Binary splitting, or your own function returning rectangles.',
    controls: [choice('tile', 'Layout', 'custom', ['binary', 'custom'])],
    from: (v) => ({
      tile: 'binary',
      layout:
        v.tile === 'custom'
          ? (
              values: number[],
              box: { x: number; y: number; width: number; height: number },
            ) =>
              values.map((_, i) => ({
                ...box,
                width: box.width / values.length,
                x: box.x + (box.width / values.length) * i,
              }))
          : undefined,
    }),
  },
  'Aspect ratio target': {
    expected: 'Squarified tiles aim at the chosen width to height ratio.',
    controls: [choice('ratio', 'Ratio', '3', ['0.4', '1', '3'])],
    from: (v) => ({ ratio: Number(v.ratio) }),
  },
  'Padding, gaps and borders': {
    expected: 'Space inside branches, between tiles and border width change.',
    controls: [
      choice('padding', 'Padding', '8', ['0', '2', '8']),
      choice('gap', 'Gap', '4', ['0', '1', '4']),
      choice('border', 'Border', '2', ['0', '1', '2']),
    ],
    from: (v) => ({
      padding: Number(v.padding),
      gap: Number(v.gap),
      borderWidth: Number(v.border),
    }),
  },
  'Group headers and title bars': {
    expected: 'Each branch has a title bar naming it.',
    controls: [
      check('headers', 'Headers', true),
      choice('size', 'Header height', '24', ['16', '18', '24']),
    ],
    from: (v) => ({ headers: v.headers, headerSize: Number(v.size) }),
  },
  'Rounded tiles and shapes': {
    expected: 'Corners round, or tiles become ellipses.',
    controls: [
      choice('radius', 'Radius', '10', ['0', '4', '10']),
      choice('shape', 'Shape', 'rect', ['rect', 'ellipse']),
    ],
    from: (v) => ({ radius: Number(v.radius), shape: v.shape, gap: 3 }),
  },
  'Responsive sizing': {
    expected: 'The drawing follows the width of its container.',
    controls: [
      choice('width', 'Container', '20rem', ['20rem', '32rem', '100%']),
    ],
    setup({ element, values }) {
      element.style.inlineSize = String(values['width']);
    },
  },
  'Minimum tile size and hiding': {
    expected: 'Tiles with a side under the limit are not drawn.',
    controls: [choice('min', 'Minimum side', '30', ['2', '30', '60'])],
    from: (v) => ({ minTile: Number(v.min) }),
    setup: show('Drawn', (e) => `${q(e, '.mark').length} marks`),
  },
  'Stable layout across updates': {
    expected: 'With stable on, tiles keep their order when values change.',
    controls: [check('stable', 'Stable order', true)],
    from: (v) => ({ stable: v.stable }),
    setup: update,
  },
  'Animated layout transitions': {
    expected: 'Tiles move and resize from the old values to the new.',
    props: { duration: 900 },
    setup: update,
  },
  'Radial and circular packing alternative': {
    expected: 'The same tree as packed circles with area by value.',
    controls: [choice('tile', 'Layout', 'pack', ['pack', 'squarify'])],
    from: (v) => ({ tile: v.tile }),
  },
  'Radius and ring thickness': {
    expected: 'Set the hole, the overall radius and each ring weight.',
    controls: [
      choice('inner', 'Hole', '0.4', ['0', '0.25', '0.4', '0.6']),
      choice('outer', 'Radius', '1', ['0.7', '1']),
      choice('rings', 'Ring weights', '3,1,1', ['1,1,1', '3,1,1', '1,1,3']),
    ],
    from: (v) => ({
      innerRadius: Number(v.inner),
      outerRadius: Number(v.outer),
      ringWeights: String(v.rings).split(',').map(Number),
    }),
  },
  'Start angle and direction': {
    expected: 'Arcs begin at the chosen angle and run either way.',
    controls: [
      choice('start', 'Start', '90', ['0', '90', '180']),
      check('ccw', 'Counter-clockwise', true),
    ],
    from: (v) => ({
      startAngle: Number(v.start),
      counterClockwise: v.ccw,
    }),
  },
  'Arc padding and rounding': {
    expected: 'Arcs are separated and their corners rounded.',
    controls: [
      choice('pad', 'Padding degrees', '2', ['0', '1', '2']),
      choice('corner', 'Corner radius', '6', ['0', '3', '6']),
    ],
    from: (v) => ({
      padAngle: Number(v.pad),
      cornerRadius: Number(v.corner),
    }),
  },
  'Centre content and summary': {
    expected: 'The middle shows the total, or your own slotted content.',
    props: { innerRadius: 0.5 },
    controls: [check('own', 'Own content', false)],
    from: (v) => ({ centerText: !v.own }),
    setup({ element, doc, values }) {
      if (!values['own']) return;
      const own = doc.createElement('strong');
      own.slot = 'center';
      own.textContent = 'Budget 2026';
      element.append(own);
    },
  },
  'Level spacing and radial scales': {
    expected:
      'Rings can be spaced apart; the area scale keeps equal values equal in area.',
    controls: [
      choice('gap', 'Ring gap', '6', ['0', '3', '6']),
      choice('radial', 'Radial scale', 'area', ['linear', 'area']),
    ],
    from: (v) => ({ ringGap: Number(v.gap), radialScale: v.radial }),
  },
  'Partial and semi-circle layouts': {
    expected: 'The rings cover only the chosen sweep.',
    controls: [choice('sweep', 'Sweep', '180', ['90', '180', '270', '360'])],
    from: (v) => ({ sweep: Number(v.sweep), startAngle: -90 }),
  },
  'Rectangular icicle alternative': {
    expected: 'The same tree as horizontal bands.',
    controls: [choice('variant', 'Variant', 'icicle', ['icicle', 'sunburst'])],
    from: (v) => ({ variant: v.variant }),
  },
  'Zoomable root and breadcrumbs': {
    expected:
      'Click a branch to make it the root; the breadcrumb or the centre goes back.',
    props: { zoomOnClick: true },
    setup: buttons({ 'Zoom to Cloud': (e) => e.zoomTo('Cloud') }),
  },
  'Drill-down with minimum angle': {
    expected:
      'Slivers under the minimum angle are left out until their branch is opened.',
    props: { zoomOnClick: true },
    controls: [choice('min', 'Minimum degrees', '8', ['0', '8', '20'])],
    from: (v) => ({ minAngle: Number(v.min) }),
    setup: buttons({
      'Open Office': (e) => e.zoomTo('Office'),
      Back: (e) => e.drillUp(),
    }),
  },
  'Inner and outer labels placement': {
    expected: 'Leaf labels sit inside the arcs or around the chart.',
    props: { height: 380 },
    controls: [choice('placement', 'Labels', 'outside', ['inside', 'outside'])],
    from: (v) => ({ labelPlacement: v.placement }),
  },
  'Rotation and orientation control': {
    expected: 'Turn the whole chart and choose how labels are oriented.',
    controls: [
      choice('start', 'Rotation', '45', ['0', '45', '135']),
      choice('text', 'Labels', 'tangential', ['radial', 'tangential', 'none']),
    ],
    from: (v) => ({
      startAngle: Number(v.start),
      labelRotation: v.text,
    }),
  },
  'Tile labels and truncation': {
    expected: 'Labels that do not fit are cut with an ellipsis or left out.',
    props: {
      data: [
        { label: 'International wholesale distribution', value: 60 },
        { label: 'Consumer electronics returns', value: 25 },
        { label: 'Miscellaneous adjustments', value: 6 },
      ],
    },
  },
  'Arc labels and truncation': {
    expected: 'Labels that do not fit are cut with an ellipsis or left out.',
    props: {
      data: [
        { label: 'International wholesale distribution', value: 60 },
        { label: 'Consumer electronics returns', value: 25 },
        { label: 'Miscellaneous adjustments', value: 6 },
      ],
    },
  },
  'Label placement and alignment': {
    expected: 'Tile labels align to the start, centre or end.',
    controls: [choice('align', 'Align', 'center', ['start', 'center', 'end'])],
    from: (v) => ({ labelAlign: v.align }),
  },
  'Colour by branch or category': {
    expected: 'Colour follows the top branch or the category field.',
    controls: [choice('mode', 'Colour by', 'category', ['branch', 'category'])],
    from: (v) => ({ colorMode: v.mode }),
  },
  'Colour by branch or level': {
    expected: 'Colour follows the top branch or the depth.',
    controls: [choice('mode', 'Colour by', 'level', ['branch', 'level'])],
    from: (v) => ({ colorMode: v.mode }),
  },
  'Sequential and diverging colour scales': {
    expected: 'One ramp for amounts, two around zero for growth.',
    controls: [
      choice('scale', 'Scale', 'diverging', ['sequential', 'diverging']),
    ],
    from: (v) => ({
      colorMode: 'scale',
      measureField: v.scale === 'diverging' ? 'growth' : '',
      midpoint: v.scale === 'diverging' ? 0 : undefined,
    }),
  },
  'Palettes and colour-blind safety': {
    expected:
      'A palette that avoids red against green, with patterns as a second cue.',
    controls: [
      choice('palette', 'Palette', 'safe', ['safe', 'default']),
      check('patterns', 'Patterns', true),
    ],
    from: (v) => ({
      colors:
        v.palette === 'safe' ? ['#0072b2', '#e69f00', '#56b4e9'] : undefined,
      patterns: v.patterns,
    }),
  },
  'Patterns and textures': {
    expected: 'Each node gets a texture besides its colour.',
    controls: [check('patterns', 'Patterns', true)],
    from: (v) => ({ patterns: v.patterns }),
  },
  'Value and percent labels': {
    expected: 'Labels show the name, value, share or all of them.',
    controls: [
      choice('labels', 'Labels', 'percent', [
        'name',
        'value',
        'percent',
        'all',
        'none',
      ]),
    ],
    from: (v) => ({ labels: v.labels }),
  },
  'Highlight and fade': {
    expected: 'Chosen nodes stay bright and the rest fade.',
    controls: [
      choice('key', 'Highlight', 'Cloud/Storage', [
        'Cloud/Storage',
        'People/Salaries',
        'Office/Rent',
      ]),
    ],
    from: (v) => ({ highlightKeys: [v.key] }),
  },
  'Borders and outlines': {
    expected: 'Border width and an outline around emphasised nodes.',
    props: { emphasis: ['Cloud/Storage'] },
    controls: [choice('border', 'Border', '3', ['0', '1', '3'])],
    from: (v) => ({ borderWidth: Number(v.border) }),
  },
  'Borders, gaps and outlines': {
    expected: 'Border width, arc gaps and an outline for emphasis.',
    props: { emphasis: ['Cloud/Storage'] },
    controls: [
      choice('border', 'Border', '2', ['0', '1', '2']),
      choice('gap', 'Gap degrees', '2', ['0', '2']),
    ],
    from: (v) => ({
      borderWidth: Number(v.border),
      padAngle: Number(v.gap),
    }),
  },
  'Themes and dark mode': {
    expected: 'light, dark, auto and high contrast restyle the whole chart.',
    controls: [
      choice('theme', 'Theme', 'dark', [
        'light',
        'dark',
        'auto',
        'high-contrast',
      ]),
    ],
    from: (v) => ({ theme: v.theme }),
  },
  'Legend and key': {
    expected: 'The legend names the branches and hides or shows them.',
    props: { legend: 'bottom', legendValues: true },
  },
  'Tile images and icons': {
    expected: 'A picture from the record is drawn in its tile.',
    props: {
      imageField: 'icon',
      data: ['circle', 'square', 'diamond'].map((shape, i) => ({
        label: shape,
        value: 30 - i * 8,
        icon: `data:image/svg+xml,${encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">${
            [
              '<circle cx="8" cy="8" r="7"/>',
              '<path d="M2 2h12v12H2z"/>',
              '<path d="M8 1l7 7-7 7-7-7z"/>',
            ][i]
          }</svg>`,
        )}`,
      })),
    },
  },
  'Gradients, shadows and emphasis': {
    expected: 'Gradient fill, drop shadow and a strong outline.',
    controls: [
      check('gradient', 'Gradient', true),
      check('shadow', 'Shadow', true),
    ],
    from: (v) => ({
      gradient: v.gradient,
      shadow: v.shadow,
      emphasis: ['People/Salaries'],
      gap: 5,
    }),
  },
  'Gradient and shadow effects': {
    expected: 'Gradient fill and a drop shadow on the arcs.',
    controls: [
      check('gradient', 'Gradient', true),
      check('shadow', 'Shadow', true),
    ],
    from: (v) => ({ gradient: v.gradient, shadow: v.shadow }),
  },
  'Fonts and text scaling': {
    expected: 'Labels follow the font and size set on the element.',
    controls: [
      choice('size', 'Font size', '1.1rem', ['0.7rem', '0.9rem', '1.1rem']),
      choice('family', 'Family', 'serif', ['serif', 'sans-serif', 'monospace']),
    ],
    setup({ element, values }) {
      element.style.fontSize = String(values['size']);
      element.style.fontFamily = String(values['family']);
    },
  },
  'Emphasis on important nodes': {
    expected: 'Chosen nodes get a heavy outline.',
    controls: [
      choice('key', 'Important', 'People/Salaries', [
        'People/Salaries',
        'Cloud/Compute',
        'Office/Rent',
      ]),
    ],
    from: (v) => ({ emphasis: [v.key] }),
  },
  'Tooltips with path and share': tooltips,
  'Click to drill down': {
    expected: 'Clicking or Enter on a branch opens it.',
    props: { zoomOnClick: true },
    setup: buttons({ 'Open Cloud': (e) => e.drillDown('Cloud') }),
  },
  'Click to zoom and back': {
    expected: 'Click a branch to zoom in; click the centre to go back.',
    props: { zoomOnClick: true },
    setup: buttons({
      'Zoom to People': (e) => e.zoomTo('People'),
      Back: (e) => e.drillUp(),
    }),
  },
  'Breadcrumb and back navigation': {
    expected: 'The breadcrumb walks back up level by level.',
    props: { zoomOnClick: true, rootKey: 'Cloud/Compute' },
  },
  'Selection of tiles': {
    expected: 'Click or Enter toggles tiles; the keys are listed.',
    props: select,
    setup: show('Selected', (e) => e.selected.join(', ') || 'none'),
  },
  'Selection of nodes': {
    expected: 'Click or Enter toggles arcs; the keys are listed.',
    props: select,
    setup: show('Selected', (e) => e.selected.join(', ') || 'none'),
  },
  'Keyboard navigation': {
    expected:
      'Left and right move between siblings, down opens children, up goes to the parent, + collapses, Enter selects.',
    props: select,
    setup: buttons({ 'Focus the first node': (e) => e.focusItem('People') }),
  },
  'Zoom and pan': {
    expected: 'Wheel or buttons zoom; drag pans.',
    props: { zoomable: true },
    setup: buttons({
      'Zoom in': (e) => e.zoomBy(1.5),
      'Zoom out': (e) => e.zoomBy(1 / 1.5),
      'Pan left': (e) => (e.panX -= 40),
    }),
  },
  'Search and find a node': {
    expected: 'Matches stay bright and are listed.',
    controls: [choice('search', 'Search', 'co', ['co', 'rent', 'sal', ''])],
    from: (v) => ({ search: v.search }),
    setup: show('find()', (e) => e.find(e.search).join('\n') || 'nothing'),
  },
  'Filter by value or category': {
    expected: 'Only leaves that pass the filter remain; branches add up again.',
    controls: [
      choice('min', 'Minimum value', '0', ['0', '100', '250']),
      choice('category', 'Category', 'variable', ['all', 'fixed', 'variable']),
    ],
    from: (v) => ({
      minValue: Number(v.min),
      categories: v.category === 'all' ? undefined : [v.category],
    }),
  },
  'Expand and collapse levels': {
    expected: 'Collapse a branch with + or the button, and open it again.',
    props: { collapsedKeys: ['Cloud'] },
    setup: buttons({
      'Toggle Cloud': (e) => e.toggleCollapse('Cloud'),
      'Toggle People': (e) => e.toggleCollapse('People'),
    }),
  },
  'Context menu and actions': {
    expected: 'Right click or Shift+F10 asks the page for actions.',
    setup({ element, panel, button }) {
      const out = panel('Menu');
      element.addEventListener('war-item-menu', (e) => {
        e.preventDefault();
        const { key } = (e as CustomEvent).detail;
        out.textContent = `Actions for ${key}: open, export, hide`;
      });
      button('Menu of People', () =>
        element
          .shadowRoot!.querySelector('[data-key="People"]')!
          .dispatchEvent(
            new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
          ),
      );
    },
  },
  'Details panel for a node': {
    expected: 'Selecting a node fills a panel with its fields.',
    props: { details: true, selectionMode: 'single' },
    setup: buttons({ 'Select Travel': (e) => e.select('People/Travel') }),
  },
  'Touch gestures': touch,
  'Pinch zoom and touch gestures': touch,
  'Hover preview of ancestors': {
    expected: 'Hovering or focusing a node shows the chain above it.',
    props: { lineage: true },
    setup: buttons({
      'Preview VMs': (e) => e.showTooltip('Cloud/Compute/VMs'),
    }),
  },
  'Animated transitions': {
    expected: 'Arcs sweep from the old values to the new.',
    props: { duration: 900 },
    setup: update,
  },
  'Share of parent and total': {
    expected: 'Names, tooltip and table give both shares.',
    props: { table: 'visible', labels: 'percent' },
  },
  'Change against a baseline': {
    expected: 'Colour shows growth or decline against the earlier tree.',
    props: { compareData: before, colorMode: 'change', table: 'visible' },
  },
  'Growth and change colouring': {
    expected: 'Colour shows growth or decline against the earlier tree.',
    props: { compareData: before, colorMode: 'change' },
  },
  'Top contributors list': {
    expected: 'The largest leaves are listed under the chart.',
    controls: [choice('top', 'How many', '3', ['3', '5'])],
    from: (v) => ({ topList: Number(v.top) }),
  },
  'Targets and thresholds': {
    expected:
      'Nodes under their target get a dashed outline; thresholds colour by value.',
    props: {
      data: [
        { label: 'North', value: 80, target: 60 },
        { label: 'South', value: 40, target: 70 },
        { label: 'East', value: 55, target: 50 },
      ],
      thresholds: [
        { from: 0, color: 'var(--war-color-warning)' },
        { from: 50, color: 'var(--war-color-success)' },
      ],
    },
  },
  'Concentration and long tail': {
    expected: 'How few items make up most of the total.',
    props: { insights: true },
    setup: show('concentration()', (e) => e.concentration()),
  },
  'What-if value edits': {
    expected: 'Change one value and every total and share follows.',
    props: { topList: 3 },
    setup: buttons({
      'Salaries +20%': (e) => e.setValue('People/Salaries', 648),
      'Cut travel': (e) => e.setValue('People/Travel', 20),
      Reset: (e) => e.resetValues(),
    }),
  },
  'Compare two periods': {
    expected: 'Names and table give the previous value and the change.',
    props: { compareData: before, table: 'visible' },
  },
  'Comparing two periods': {
    expected: 'Names and table give the previous value and the change.',
    props: { compareData: before, table: 'visible' },
  },
  'Time slider and animation': {
    expected: 'Play or drag through the periods.',
    props: {
      duration: 600,
      frames: [
        { label: 'Q1', data: before },
        { label: 'Q2', data: tree },
        { label: 'Q3', data: nextTree },
      ],
    },
  },
  'Anomaly highlighting': {
    expected:
      'A leaf far from its siblings is outlined, marked and named unusual.',
    props: {
      anomaly: 3,
      data: [30, 33, 29, 31, 140, 32].map((value, i) => ({
        label: `Store ${i + 1}`,
        value,
      })),
    },
  },
  'Group by another attribute': {
    expected: 'The same rows are regrouped by another column.',
    controls: [choice('by', 'Group by', 'plan', ['region', 'plan'])],
    from: (v) => ({
      data: table,
      labelField: 'country',
      groupBy: [String(v.by)],
    }),
  },
  'Group by attribute': {
    expected: 'The same rows are regrouped by another column.',
    controls: [choice('by', 'Group by', 'plan', ['region', 'plan'])],
    from: (v) => ({
      data: table,
      labelField: 'country',
      groupBy: [String(v.by)],
    }),
  },
  'Insights summary text': {
    expected: 'Plain sentences describe totals and leaders.',
    props: { insights: true },
    setup: update,
  },
  'Notes and bookmarks of views': {
    expected: 'Notes mark nodes; a saved view can be restored.',
    props: { notes: [{ key: 'People/Travel', text: 'Conference season' }] },
    setup({ element, button }) {
      let saved: unknown;
      button('Bookmark this view', () => (saved = element.getState()));
      button('Go to Cloud', () => element.zoomTo('Cloud'));
      button('Restore bookmark', () => saved && element.setState(saved));
    },
  },
  'Notes and annotations': {
    expected: 'Noted nodes carry a mark and the note is read with them.',
    props: {
      notes: [{ key: 'People/Travel', text: 'Conference season' }],
      pinTooltip: true,
    },
    setup: buttons({
      'Read the note': (e) => e.showTooltip('People/Travel', true),
    }),
  },
  'Bookmarks of views': {
    expected: 'Save the root, zoom and selection, then restore them.',
    setup({ element, button, panel }) {
      const out = panel('Bookmark');
      let saved = '';
      button('Zoom to Cloud', () => element.zoomTo('Cloud'));
      button(
        'Save',
        () => (out.textContent = saved = JSON.stringify(element.getState())),
      );
      button('Top', () => element.zoomTo(''));
      button('Restore', () => saved && element.setState(JSON.parse(saved)));
    },
  },
  'Path and lineage view': {
    expected: 'The full chain of the hovered node is written out.',
    props: { lineage: true },
    setup: buttons({
      'Trace Batch': (e) => e.showTooltip('Cloud/Compute/Batch'),
    }),
  },
  'Metric switching and units': {
    expected: 'Switch between money and hours with their units.',
    controls: [choice('metric', 'Metric', 'hours', ['value', 'hours'])],
    from: (v) => ({
      valueField: v.metric,
      unit: v.metric === 'hours' ? 'h' : 'k€',
      labels: 'value',
      data: tree[1]!.children!.map((c, i) => ({ ...c, hours: 900 - i * 300 })),
    }),
  },
  'Data table and text alternative': {
    expected: 'A real table lists every node with its path and shares.',
    props: { table: 'toggle' },
  },
  'Image and vector export': {
    expected: 'Download the chart as SVG or PNG.',
    props: { heading: 'Spend' },
    setup({ element, button, panel }) {
      const out = panel('Export');
      button('Download SVG', () => element.download('svg'));
      button('Download PNG', () =>
        element
          .download('png')
          .catch(() => (out.textContent = 'PNG needs a browser canvas')),
      );
    },
  },
  'Data export to CSV and JSON': {
    expected: 'The same rows leave as CSV or JSON.',
    setup({ element, button, panel }) {
      const out = panel('Data');
      button(
        'Show CSV',
        async () =>
          (out.textContent = (await element.toCSV())
            .split('\n')
            .slice(0, 6)
            .join('\n')),
      );
      button(
        'Show JSON',
        () =>
          (out.textContent = JSON.stringify(element.getItems().slice(0, 2))),
      );
      button('Download CSV', () => element.download('csv'));
    },
  },
  'Large data handling': {
    expected: 'Six hundred leaves, grouped when small.',
    props: {
      labels: 'none',
      otherBelow: 0.5,
      data: Array.from({ length: 20 }, (_, g) => ({
        label: `Group ${g + 1}`,
        children: Array.from({ length: 30 }, (_, i) => ({
          label: `Item ${i + 1}`,
          value: 1 + ((g * 7 + i * 13) % 40),
        })),
      })),
    },
    setup: show('Drawn', (e) => `${q(e, '.mark').length} marks`),
  },
  'Large data performance': {
    expected: 'The panel times a re-render of six hundred leaves.',
    props: {
      labels: 'none',
      data: Array.from({ length: 20 }, (_, g) => ({
        label: `Group ${g + 1}`,
        children: Array.from({ length: 30 }, (_, i) => ({
          label: `Item ${i + 1}`,
          value: 1 + ((g * 7 + i * 13) % 40),
        })),
      })),
    },
    setup({ element, button, panel }) {
      const out = panel('Cost');
      button('Re-render', async () => {
        const start = performance.now();
        element.sort = element.sort === 'desc' ? 'asc' : 'desc';
        await element.updateComplete;
        out.textContent = `${q(element, '.mark').length} marks in ${(performance.now() - start).toFixed(0)} ms`;
      });
    },
  },
  'Events and imperative API': {
    expected: 'Methods drive the chart; events report back in the log.',
    props: select,
    setup: buttons({
      'select()': (e) => e.select('Office/Rent'),
      'zoomTo()': (e) => e.zoomTo('Cloud'),
      'drillUp()': (e) => e.drillUp(),
    }),
  },
  'Analytics-free usage hooks': {
    expected:
      'The component sends nothing; the page counts the DOM events itself.',
    props: { ...select, zoomOnClick: true },
    setup({ element, panel }) {
      const out = panel('Local counters');
      const counts: Record<string, number> = {};
      out.textContent = 'Click a node';
      for (const name of [
        'war-item-click',
        'war-drill',
        'war-selection-change',
      ])
        element.addEventListener(name, () => {
          counts[name] = (counts[name] ?? 0) + 1;
          out.textContent = JSON.stringify(counts);
        });
    },
  },
  'Sharing views and links': {
    expected: 'The view is written as a query string and read back.',
    setup({ element, button, panel }) {
      const out = panel('Link');
      let query = '';
      button('Zoom to People', () => element.zoomTo('People'));
      button('Make link', () => (out.textContent = query = element.toQuery()));
      button('Reset', () => element.zoomTo(''));
      button('Open link', () => element.fromQuery(query));
    },
  },
  'Embedding in dashboards and reports': {
    expected: 'The chart sits in a grid card with a title and caption.',
    props: { heading: 'Spend', caption: 'Source: ledger, Q2', height: 220 },
    setup({ element, target, add }) {
      target.style.display = 'grid';
      target.style.gridTemplateColumns = 'repeat(auto-fit, minmax(18rem, 1fr))';
      add({
        data: nextTree,
        heading: 'Forecast',
        caption: 'Next quarter',
        height: 220,
      });
      element.style.minInlineSize = '0';
    },
  },
  'Linked charts and tables': {
    expected: 'Selecting in the first chart highlights the second and a table.',
    props: { selectionMode: 'single', table: 'visible' },
    setup({ element, add }) {
      element.style.inlineSize = '20rem';
      const other = add({ data: nextTree });
      other.style.inlineSize = '20rem';
      element.addEventListener(
        'war-selection-change',
        () => (other.highlightKeys = [...element.selected]),
      );
    },
  },
  'Live data streaming': {
    expected: 'Values arrive on a timer and the layout follows.',
    setup({ element, button }) {
      let timer: ReturnType<typeof setInterval> | undefined;
      let tick = 0;
      const push = () => {
        if (!element.isConnected) return clearInterval(timer);
        tick++;
        element.setValue('Office/Rent', 200 + ((tick * 97) % 500));
      };
      button('One tick', push);
      button('Start or stop', () => {
        if (timer) clearInterval(timer);
        timer = timer ? undefined : setInterval(push, 800);
      });
    },
  },
  'Print layout': {
    expected: 'High contrast with patterns, then print.',
    setup({ element, button }) {
      button('Print layout', () => {
        element.theme = 'high-contrast';
        element.patterns = true;
      });
      button('Print', () => {
        try {
          element.print();
        } catch {
          element.caption = 'Printing needs a browser window';
        }
      });
    },
  },
  'Testing and debugging helpers': {
    expected: 'Nodes, warnings and test ids can be read from code.',
    setup: show('Helpers', (e) =>
      [
        `getNode('Cloud').value = ${e.getNode('Cloud')!.value}`,
        `[data-testid="mark"]: ${q(e, '[data-testid="mark"]').length}`,
        `getWarnings(): ${e.getWarnings().length}`,
      ].join('\n'),
    ),
  },
};

export const hierarchyShared: Record<string, ChartDemo> = {
  'A08-F05': {
    expected: 'Page CSS reaches the title and legend through ::part().',
    props: { heading: 'Styled through parts', legend: 'bottom' },
    setup({ element, doc, target }) {
      element.classList.add('war-parts-demo');
      const style = doc.createElement('style');
      style.textContent =
        '.war-parts-demo::part(title){text-transform:uppercase}.war-parts-demo::part(legend){border:2px solid var(--war-color-primary);padding:4px}';
      target.append(style);
    },
  },
  'A08-F10': {
    expected:
      'header and footer slots take your own markup; tooltip and legend text take functions.',
    props: {
      legend: 'bottom',
      tooltipFormat: (m: { label: string; value: number }) =>
        `${m.label} → ${m.value}`,
      legendFormat: (label: string, i: number) => `${i + 1}. ${label}`,
    },
    markup:
      '<strong slot="header">Custom header</strong><small slot="footer">Source: ledger</small>',
  },
};
