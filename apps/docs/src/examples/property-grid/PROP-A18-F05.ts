import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A18-F05',
  title: 'Collapsible description panel',
  description: 'A bar closes the panel and opens it again at the size it had.',
  expectedBehavior:
    'Press the bar. Collapsed, it can name the focused property. With collapsed set by the app, only the app changes it.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'collapsible',
      label: 'descriptionPanel.collapsible',
      type: 'checkbox',
      default: true,
    },
    { name: 'collapsed', label: 'collapsed', type: 'checkbox', default: false },
    {
      name: 'title',
      label: 'showTitleWhenCollapsed',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    'grid.descriptionPanel = { collapsible: true, showTitleWhenCollapsed: true };\ngrid.toggleDescriptionPanel();',
  ),
  async render(target, values) {
    const options = {
      collapsible: values['collapsible'] !== false,
      showTitleWhenCollapsed: values['title'] !== false,
      resizable: true,
    };
    const grid = await renderPropertyGrid(target, {
      descriptionPanel: {
        ...options,
        collapsed: values['collapsed'] === true,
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
    const show = addPanel(target, 'collapsed-change', true);
    grid.addEventListener('war-description-panel-collapsed-change', (event) => {
      const { collapsed } = (event as CustomEvent<{ collapsed: boolean }>)
        .detail;
      // The app decides: it keeps what the user asked for.
      grid.descriptionPanel = { ...options, collapsed };
      show(String(collapsed));
    });
    await grid.focusProperty('width');
  },
};

export default example;
