import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A15-F15',
  title: 'Change summary panel',
  description:
    'showChangeSummary lists every pending change with its old and new value and a way back.',
  expectedBehavior:
    'The list follows each edit. An entry focuses its row and its button undoes that one change.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'show',
      label: 'showChangeSummary',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'position',
      label: 'changeSummaryPosition',
      type: 'select',
      default: 'bottom',
      options: [
        { value: 'bottom', label: 'bottom' },
        { value: 'side', label: 'side' },
        { value: 'popover', label: 'popover' },
      ],
    },
    {
      name: 'against',
      label: 'diffAgainst',
      type: 'select',
      default: 'original',
      options: [
        { value: 'original', label: 'original' },
        { value: 'default', label: 'default' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.showChangeSummary = true;\ngrid.changeSummaryPosition = 'bottom';\nconsole.log(grid.getChangeSummary());",
  ),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      showChangeSummary: Boolean(values['show']),
      changeSummaryPosition: values['position'] as 'bottom',
      diffAgainst: values['against'] as 'original',
      value: { port: 8080, tls: false, timeout: 30, host: 'localhost' },
      descriptors: {
        port: { label: 'Port', defaultValue: 80 },
        tls: { label: 'TLS', defaultValue: false },
        timeout: { label: 'Timeout', defaultValue: 30 },
      },
    });
    await grid.setValue('port', 8443);
    await grid.setValue('tls', true);
    await grid.setValue('timeout', 60);
  },
};

export default example;
