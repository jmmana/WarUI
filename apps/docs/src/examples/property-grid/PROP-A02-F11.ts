import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A02-F11',
  title: 'Nested objects',
  description:
    'An object declares its children, which open as rows one level down. The closed row shows a summary, and a missing object offers to create it.',
  expectedBehavior:
    'Opening margin shows its four sides and editing one updates the summary. Create fills shadow with its defaults.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'open', label: 'Start expanded', type: 'checkbox', default: false },
    {
      name: 'summary',
      label: 'Summary of margin',
      type: 'text',
      default: '{top} {right} {bottom} {left}',
    },
  ],
  sources: propertyGridSources(
    "const side = { type: 'number' };\ngrid.descriptors = {\n  margin: {\n    type: 'object',\n    summary: '{top} {right} {bottom} {left}',\n    children: { top: side, right: side, bottom: side, left: side },\n  },\n};\ngrid.addEventListener('war-row-expanded', ({ detail }) => console.log(detail.key));\ngrid.value = { margin: { top: 4, right: 8, bottom: 4, left: 8 } };",
  ),
  async render(target, values) {
    const side = { type: 'number' } as const;
    const expanded = Boolean(values['open']);
    await renderPropertyGrid(target, {
      descriptors: {
        margin: {
          type: 'object',
          expanded,
          summary: String(values['summary']),
          children: { top: side, right: side, bottom: side, left: side },
        },
        font: {
          type: 'object',
          expanded,
          summary: '{family} {size}',
          children: {
            family: { type: 'string' },
            size: side,
            weight: side,
          },
        },
        shadow: {
          type: 'object',
          children: { blur: { type: 'number', defaultValue: 2 } },
        },
      },
      value: {
        margin: { top: 4, right: 8, bottom: 4, left: 8 },
        font: { family: 'Serif', size: 14, weight: 400 },
        shadow: null,
      },
    });
  },
};

export default example;
