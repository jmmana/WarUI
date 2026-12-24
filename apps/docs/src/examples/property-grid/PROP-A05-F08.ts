import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
  addButton,
  addPanel,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F08',
  title: 'Toolbar buttons for the sort modes',
  description:
    'sorting.toolbarModes puts one button per mode in the toolbar; the pressed one is what getSortMode() answers.',
  expectedBehavior:
    'One button is pressed at a time, also after setSortMode(). Arrows move between the buttons. Hiding the toolbar keeps the mode.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'toolbar', label: 'toolbar', type: 'checkbox', default: true },
    {
      name: 'set',
      label: 'sorting.toolbarModes',
      type: 'select',
      default: 'two',
      options: [
        { value: 'two', label: 'two' },
        { value: 'all', label: 'all' },
        { value: 'one', label: 'one' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.toolbar = true;\ngrid.sorting = { toolbarModes: ['categorized', 'alphabetical'] };",
  ),
  async render(target, values) {
    const sets = {
      two: ['categorized', 'alphabetical'],
      all: [
        'declaration',
        'alphabetical',
        'categorized',
        'categorizedAlphabetical',
        'ordered',
      ],
      one: ['categorized'],
    } as const;
    let show: (text: string) => void = () => {};
    const grid = await renderPropertyGrid(
      target,
      {
        toolbar: Boolean(values['toolbar']),
        sorting: {
          toolbarModes: sets[String(values['set']) as keyof typeof sets],
        },
        descriptors: [
          { key: 'width', category: 'Size' },
          { key: 'color', category: 'Look' },
          { key: 'border', category: 'Look' },
        ],
        value: { width: 1, color: 'red', border: 2 },
      },
      {
        'war-sort-mode-change': (event) => {
          const { newMode, source } = (event as CustomEvent).detail;
          show(`${newMode} from ${source}`);
        },
      },
    );
    show = addPanel(target, 'Events', true);
    addButton(target, "setSortMode('declaration')", () =>
      grid.setSortMode('declaration'),
    );
  },
};

export default example;
