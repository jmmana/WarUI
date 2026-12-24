import type { Example } from '../../lib/examples.js';
import {
  renderPropertyGrid,
  propertyGridSources,
  addPanel,
  addButton,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F26',
  title: 'Sorting thousands of properties',
  description:
    'virtualization draws only the rows in view; labels are collated once per parent and locale. A comparator that takes over 200 ms warns in dev mode. The budget (under 100 ms to sort and paint 5,000 rows) is for virtualization on; 10,000 rows without it are outside the budget.',
  expectedBehavior:
    'With virtualization, a new sort mode shows in well under a second; the line under the grid says how long it took.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'count',
      label: 'properties',
      type: 'select',
      default: '5000',
      options: [
        { value: '100', label: '100' },
        { value: '1000', label: '1,000' },
        { value: '5000', label: '5,000' },
        { value: '10000', label: '10,000' },
      ],
    },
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
      name: 'virtual',
      label: 'virtualization',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.virtualization = true;\ngrid.sortMode = 'alphabetical';",
  ),
  async render(target, values) {
    const count = Number(values['count']);
    const keys = Array.from(
      { length: count },
      (_, i) => `field${(i * 7) % count}`,
    );
    const start = performance.now();
    const grid = await renderPropertyGrid(target, {
      virtualization: Boolean(values['virtual']),
      sortMode: values['mode'] as 'declaration' | 'alphabetical',
      descriptors: Object.fromEntries(
        keys.map((key, i) => [key, { category: `Group ${i % 50}` }]),
      ),
      value: Object.fromEntries(keys.map((key, i) => [key, i])),
    });
    const show = addPanel(target, 'Timing');
    show(`first draw ${Math.round(performance.now() - start)} ms`);
    for (const mode of ['alphabetical', 'declaration'] as const)
      addButton(target, mode, async () => {
        const from = performance.now();
        await grid.setSortMode(mode);
        await grid.updateComplete;
        const height = grid.offsetHeight;
        const time = Math.round(performance.now() - from);
        show(`${mode}: sort and layout ${time} ms (${height}px)`);
      });
  },
};

export default example;
