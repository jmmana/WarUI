import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A18-F04',
  title: 'Resizable description panel',
  description:
    'A splitter between the rows and the panel, for the pointer and the keyboard.',
  expectedBehavior:
    'Drag the splitter, or focus it and use the arrows (Shift for larger steps), Home and End. Double click goes back to the configured size.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'resizable',
      label: 'descriptionPanel.resizable',
      type: 'checkbox',
      default: true,
    },
    { name: 'min', label: 'minSize', type: 'number', default: 40 },
    { name: 'max', label: 'maxSize', type: 'number', default: 240 },
  ],
  sources: propertyGridSources(
    'grid.descriptionPanel = { resizable: true, size: 96, minSize: 40, maxSize: 240 };',
  ),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      descriptionPanel: {
        resizable: values['resizable'] !== false,
        size: 96,
        minSize: Number(values['min'] ?? 40),
        maxSize: Number(values['max'] ?? 240),
      },
      descriptors: {
        width: {
          description:
            'How wide the stroke is, in pixels. A width of zero draws no line at all, whatever the colour and the style are. Very wide strokes cover the shapes under them.',
          docUrl: '/docs/width',
        },
        color: { description: 'The colour of the line.' },
      },
      value: { width: 2, color: 'red' },
    });
    const show = addPanel(target, 'Size from the resize events', true);
    for (const name of ['resize', 'resize-end'])
      grid.addEventListener(`war-description-panel-${name}`, (event) =>
        show(`${name} ${(event as CustomEvent<{ size: number }>).detail.size}`),
      );
    await grid.focusProperty('width');
  },
};

export default example;
