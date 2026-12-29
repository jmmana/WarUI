import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A18-F21',
  title: 'Keyboard shortcuts for help',
  description:
    'Keys that go to the help panel, close it and open the documentation.',
  expectedBehavior:
    'On a row: F1 goes to the panel and Escape comes back, Ctrl or Cmd with Shift and H collapses it, Shift+F1 opens the documentation.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'on',
      label: 'keyboard.helpShortcuts',
      type: 'checkbox',
      default: true,
    },
    { name: 'focus', label: 'focus keys', type: 'text', default: 'F1' },
    {
      name: 'back',
      label: 'keyboard.returnFocusOnEscape',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    'grid.keyboard = { helpShortcuts: true };\ngrid.focusDescriptionPanel();',
  ),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      keyboard: {
        ...(values['on'] !== false && {
          helpShortcuts: { focus: String(values['focus'] ?? 'F1') },
        }),
        returnFocusOnEscape: values['back'] !== false,
      },
      descriptionPanel: { collapsible: true },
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
    const show = addPanel(target, 'Documentation link', true);
    grid.addEventListener('war-help-link-click', (event) => {
      event.preventDefault();
      show((event as CustomEvent<{ url: string }>).detail.url);
    });
  },
};

export default example;
