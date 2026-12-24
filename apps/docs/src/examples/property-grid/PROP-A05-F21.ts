import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
  addButton,
  addPanel,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F21',
  title: 'Selection that stays with its row',
  description:
    'selectedProperty is the row the user focused; it keeps the selection and the focus however the rows are ordered.',
  expectedBehavior:
    'After a new order the same row is selected and focused, and no war-selection-change follows. With scrollSelected it comes into view.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'sortMode',
      type: 'select',
      default: 'declaration',
      options: [
        { value: 'declaration', label: 'declaration' },
        { value: 'alphabetical', label: 'alphabetical' },
      ],
    },
    {
      name: 'scroll',
      label: 'sorting.scrollSelected',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.selectedProperty = 'width';\\ngrid.sorting = { scrollSelected: true };\\ngrid.addEventListener('war-selection-change', (e) => console.log(e.detail));",
  ),
  async render(target, values) {
    const keys = [
      'width',
      ...Array.from({ length: 30 }, (_, i) => `field${i + 1}`),
      'alpha',
    ];
    let show: (text: string) => void = () => {};
    const grid = await renderPropertyGrid(
      target,
      {
        sortMode: values['mode'] as 'declaration' | 'alphabetical',
        sorting: { scrollSelected: Boolean(values['scroll']) },
        value: Object.fromEntries(keys.map((key, i) => [key, i])),
      },
      {
        'war-selection-change': (event) =>
          show((event as CustomEvent).detail.selectedProperty),
      },
    );
    grid.style.blockSize = '16rem';
    show = addPanel(target, 'Selected', true);
    addButton(target, 'Toggle alphabetical', () => {
      grid.sortMode =
        grid.sortMode === 'alphabetical' ? 'declaration' : 'alphabetical';
    });
  },
};

export default example;
