import type { Example } from '../../lib/examples.js';
import {
  renderPropertyGrid,
  propertyGridSources,
  addButton,
  addPanel,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F07',
  title: 'Stable order',
  description:
    'Rows that compare as equal keep the order in which they were declared, in every sort mode.',
  expectedBehavior: 'The 50 redraws give the same order.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'sortMode',
      type: 'select',
      default: 'order',
      options: [
        { value: 'order', label: 'order' },
        { value: 'alphabetical', label: 'alphabetical' },
        { value: 'custom', label: 'custom' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.sortMode = 'custom';\ngrid.sorting = { comparator: () => 0 };",
  ),
  async render(target, values) {
    const keys = Array.from({ length: 12 }, (_, i) => `field${i + 1}`);
    const grid = await renderPropertyGrid(target, {
      sortMode: values['mode'] as 'order' | 'alphabetical' | 'custom',
      sorting: { comparator: () => 0 },
      descriptors: keys.map((key, i) => ({
        key,
        label: i % 2 ? `Value (declared ${i + 1})` : 'Value',
        ...(i % 3 ? {} : { order: 1 }),
      })),
      value: Object.fromEntries(keys.map((key, i) => [key, i + 1])),
    });
    const show = addPanel(target, 'Result');
    const read = () =>
      [...grid.shadowRoot!.querySelectorAll<HTMLElement>('[data-row]')]
        .map((row) => row.dataset['row'])
        .join();
    addButton(target, 'Redraw 50 times', async () => {
      const first = read();
      let same = 0;
      for (let i = 0; i < 50; i++) {
        grid.requestUpdate();
        await grid.updateComplete;
        if (read() === first) same++;
      }
      show(`${same}/50 identical`);
    });
  },
};

export default example;
