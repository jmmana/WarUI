import type { Example } from '../../lib/examples.js';
import {
  renderPropertyGrid,
  propertyGridSources,
  addPanel,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F09',
  title: 'Sort direction',
  description:
    'sorting.direction turns order and alphabetical sorting round; the toolbar has a button for it.',
  expectedBehavior:
    'Descending reverses the comparison. Rows that tie keep their order. The button is disabled in declaration mode.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'sortMode',
      type: 'select',
      default: 'alphabetical',
      options: [
        { value: 'alphabetical', label: 'alphabetical' },
        { value: 'order', label: 'order' },
        { value: 'declaration', label: 'declaration' },
      ],
    },
    {
      name: 'direction',
      label: 'sorting.direction',
      type: 'select',
      default: 'asc',
      options: [
        { value: 'asc', label: 'asc' },
        { value: 'desc', label: 'desc' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.toolbar = true;\ngrid.sortMode = 'alphabetical';\ngrid.sorting = { direction: 'desc' };\ngrid.addEventListener('war-sort-mode-change', (e) => console.log(e.detail));",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    await renderPropertyGrid(
      target,
      {
        toolbar: true,
        sortMode: values['mode'] as 'alphabetical' | 'order' | 'declaration',
        sorting: { direction: values['direction'] as 'asc' | 'desc' },
        descriptors: [
          { key: 'delta', order: 2 },
          { key: 'alpha', order: 1 },
          { key: 'charlie', order: 2 },
          { key: 'bravo' },
        ],
        value: { delta: 4, alpha: 1, charlie: 3, bravo: 2 },
      },
      {
        'war-sort-mode-change': (event) =>
          show(JSON.stringify((event as CustomEvent).detail)),
      },
    );
    show = addPanel(target, 'Events', true);
  },
};

export default example;
