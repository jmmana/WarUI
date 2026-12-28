import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A15-F16',
  title: 'Inline diff',
  description:
    'inlineDiff shows the old value of a changed row in a tooltip, struck through or on a second line.',
  expectedBehavior:
    'Each mode shows the old value as described. Clean rows show nothing.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'inlineDiff',
      type: 'select',
      options: [
        { value: 'tooltip', label: 'tooltip' },
        { value: 'strikethrough', label: 'strikethrough' },
        { value: 'secondLine', label: 'secondLine' },
        { value: 'off', label: 'off' },
      ],
      default: 'tooltip',
    },
    {
      name: 'against',
      label: 'diffAgainst',
      type: 'select',
      options: [
        { value: 'original', label: 'original' },
        { value: 'default', label: 'default' },
      ],
      default: 'original',
    },
  ],
  sources: propertyGridSources(
    "grid.inlineDiff = 'strikethrough';\ngrid.diffAgainst = 'original';",
  ),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      inlineDiff: values['mode'] as 'tooltip',
      diffAgainst: values['against'] as 'original',
      value: { timeout: 30, retries: 3, host: 'localhost', secure: true },
      descriptors: {
        timeout: { defaultValue: 10 },
        retries: { defaultValue: 1 },
      },
    });
    for (const [path, value] of [
      ['timeout', 60],
      ['retries', 5],
      ['host', 'example.org'],
      ['secure', false],
    ] as const)
      await grid.setValue(path, value);
  },
};

export default example;
