import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F22',
  title: 'Batched transactions',
  description:
    'transaction() groups writes: one change event, one undo step, and nothing at all when one of them fails.',
  expectedBehavior:
    'With a transaction the event count grows by 1 and lists 12 records; with step 7 failing nothing changes.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'fail',
      label: 'Make step 7 fail',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: propertyGridSources(
    "await grid.transaction(() => {\n  grid.setProperty('color1', 'navy');\n  grid.setProperty('color2', 'teal');\n});",
  ),
  async render(target, values) {
    const theme = Object.fromEntries(
      Array.from({ length: 12 }, (_, i) => [`step${i + 1}`, i]),
    );
    let events = 0;
    let records = 0;
    let show = (_: string) => {};
    const grid = await renderPropertyGrid(target, {
      value: theme,
      beforeChange: ({ path }) =>
        values['fail'] && path[0] === 'step7' ? 'reject' : 'accept',
    });
    grid.addEventListener('war-value-change', (event) => {
      records = (event as CustomEvent<{ records: unknown[] }>).detail.records
        .length;
      events += 1;
      show(`events: ${events}, records in the last one: ${records}`);
    });
    const write = () => {
      for (const key of Object.keys(theme))
        void grid.setProperty(key, Number(grid.getProperty(key)) + 100);
    };
    addButton(target, 'Apply preset in a transaction', () =>
      grid.transaction(write),
    );
    addButton(target, 'Apply preset without a transaction', write);
    show = addPanel(target, 'Events');
    show('events: 0');
  },
};

export default example;
