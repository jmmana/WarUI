import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A18-F06',
  title: 'Info buttons on rows',
  description:
    'A button beside the name opens a short help, also when the panel is hidden.',
  expectedBehavior:
    'Only rows with help have a button. Hover it or focus it; Escape closes the tooltip.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'enabled',
      label: 'infoTooltip.enabled',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'source',
      label: 'infoTooltip.source',
      type: 'select',
      options: ['default', 'tooltip', 'firstSentence', 'description'],
      default: 'default',
    },
    { name: 'panel', label: 'showHelpPanel', type: 'checkbox', default: false },
  ],
  sources: propertyGridSources(
    "grid.infoTooltip = { enabled: true, source: 'firstSentence' };\ngrid.descriptors = { easing: { tooltip: 'How the motion speeds up.' } };",
  ),
  async render(target, values) {
    const source = values['source'];
    const grid = await renderPropertyGrid(target, {
      infoTooltip: {
        enabled: values['enabled'] !== false,
        ...((source === 'tooltip' ||
          source === 'firstSentence' ||
          source === 'description') && { source }),
      },
      showHelpPanel: values['panel'] === true,
      descriptors: {
        easing: {
          description:
            'How the motion speeds up and slows down. Linear keeps one speed.',
          tooltip: 'The pace of the motion.',
        },
        duration: { description: 'How long it takes. In milliseconds.' },
      },
      value: { easing: 'ease', duration: 200, delay: 0 },
    });
    const show = addPanel(target, 'Tooltip events', true);
    for (const name of ['open', 'close'])
      grid.addEventListener(`war-tooltip-${name}`, (event) =>
        show(`${name} ${(event as CustomEvent<{ path: string }>).detail.path}`),
      );
  },
};

export default example;
