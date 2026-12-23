import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A02-F12',
  title: 'Arrays with item descriptors',
  description:
    'An array describes its items and its limits. Items are numbered rows, named by itemLabel, with buttons to add, remove and move them; Alt with an arrow key moves one too.',
  expectedBehavior:
    'Add stops at maxItems and remove at minItems, with the reason on the button. A repeated tag is marked. Every change is listed.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'max',
      label: 'maxItems',
      type: 'number',
      default: 4,
      min: 1,
      max: 8,
    },
    { name: 'unique', label: 'uniqueItems', type: 'checkbox', default: true },
  ],
  sources: propertyGridSources(
    "grid.descriptors = {\n  series: {\n    type: 'array',\n    itemLabel: '{name}',\n    constraints: { minItems: 1, maxItems: 4 },\n    itemDescriptor: {\n      type: 'object',\n      children: { name: { type: 'string', defaultValue: 'New series' } },\n    },\n  },\n};\ngrid.addEventListener('war-item-moved', ({ detail }) => console.log(detail));\ngrid.value = { series: [{ name: 'Revenue' }] };",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => undefined;
    const list = (event: Event) =>
      show(`${event.type} ${JSON.stringify((event as CustomEvent).detail)}`);
    await renderPropertyGrid(
      target,
      {
        descriptors: {
          series: {
            type: 'array',
            expanded: true,
            itemLabel: '{name}',
            constraints: { minItems: 1, maxItems: Number(values['max']) },
            itemDescriptor: {
              type: 'object',
              children: {
                name: { type: 'string', defaultValue: 'New series' },
                weight: { type: 'number', defaultValue: 1 },
              },
            },
          },
          tags: {
            type: 'array',
            expanded: true,
            constraints: { uniqueItems: Boolean(values['unique']) },
          },
        },
        value: {
          series: [
            { name: 'Revenue', weight: 2 },
            { name: 'Cost', weight: 1 },
            { name: 'Margin', weight: 3 },
          ],
          tags: ['north', 'north'],
        },
      },
      {
        'war-item-added': list,
        'war-item-removed': list,
        'war-item-moved': list,
      },
    );
    show = addPanel(target, 'Array events', true);
  },
};

export default example;
