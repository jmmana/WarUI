import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
  addButton,
  addPanel,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F02',
  title: 'Alphabetical by label',
  description:
    'setSortMode("alphabetical") sorts the rows by the label they show, whatever its case, and fires one war-sort-mode-change.',
  expectedBehavior:
    'Rows go A to Z without headings; declaration brings the first order back. The event says the old and the new mode.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'mode',
      type: 'select',
      default: 'alphabetical',
      options: [
        { value: 'alphabetical', label: 'alphabetical' },
        { value: 'declaration', label: 'declaration' },
      ],
    },
  ],
  sources: propertyGridSources(
    "await grid.setSortMode('alphabetical');\ngrid.addEventListener('war-sort-mode-change', (e) => console.log(e.detail));",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    const grid = await renderPropertyGrid(
      target,
      {
        value: { zoom: 1, apple: 2, x: 3, mango: 4 },
        descriptors: { x: { label: 'Banana' } },
      },
      {
        'war-sort-mode-change': (event) => {
          const { oldMode, newMode } = (event as CustomEvent).detail;
          show(`${oldMode} > ${newMode}`);
        },
      },
    );
    show = addPanel(target, 'Events', true);
    addButton(target, 'Apply mode', () =>
      grid.setSortMode(values['mode'] as 'alphabetical' | 'declaration'),
    );
  },
};

export default example;
