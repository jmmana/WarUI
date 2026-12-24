import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A02-F05',
  title: 'Description and help panel',
  description:
    'A description shows in a help panel for the focused row and, when asked, as a tooltip after 500 ms. Markdown is limited to bold, italic, code and links.',
  expectedBehavior:
    'Focusing a row shows its name and description in the panel; a row without one says so. Escape closes the tooltip.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'panel',
      label: 'showHelpPanel',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'position',
      label: 'helpPanelPosition',
      type: 'select',
      default: 'bottom',
      options: [
        { label: 'bottom', value: 'bottom' },
        { label: 'right', value: 'right' },
      ],
    },
    { name: 'tips', label: 'Tooltips', type: 'checkbox', default: true },
  ],
  sources: propertyGridSources(
    "grid.helpPanelPosition = 'bottom';\ngrid.showDescriptionTooltips = true;\ngrid.descriptors = {\n  debounce: {\n    description: '**Delay** before a search runs, in `ms`.',\n    descriptionFormat: 'markdown',\n  },\n};\ngrid.value = { debounce: 250 };",
  ),
  async render(target, values) {
    await renderPropertyGrid(target, {
      showHelpPanel: Boolean(values['panel']),
      helpPanelPosition: values['position'] as 'bottom' | 'right',
      showDescriptionTooltips: Boolean(values['tips']),
      descriptors: {
        debounce: {
          label: 'Debounce (ms)',
          description:
            '**Delay** before a search runs, in `ms`. See [timers](https://developer.mozilla.org/docs/Web/API/setTimeout).',
          descriptionFormat: 'markdown',
        },
        retries: { description: 'How many times a failed call is repeated.' },
        endpoint: { description: 'Plain text: <b>tags</b> show as written.' },
        verbose: {},
      },
      value: { debounce: 250, retries: 3, endpoint: '/api', verbose: false },
    });
  },
};

export default example;
