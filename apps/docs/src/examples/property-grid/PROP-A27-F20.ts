import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';

const example: Example = {
  featureId: 'PROP-A27-F20',
  title: 'beforeChange: cancel and transform',
  description: 'Stop a change, replace its value or ask first.',
  expectedBehavior:
    'A cancelled edit goes back; colors are stored in lowercase.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'cancel',
      label: 'cancel all changes',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'confirm',
      label: 'async confirm',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'lower',
      label: 'lowercase colors',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: apiSources(
    "api.on('beforeChange', (event) => {\n  if (event.path === 'color')\n    event.setValue(String(event.newValue).toLowerCase());\n  if (event.path === 'title') event.waitUntil(confirmWithUser());\n});",
  ),
  async render(target, values) {
    const { api } = await renderApiGrid(target);
    api.on('beforeChange', (event) => {
      if (values['cancel']) return event.preventDefault();
      if (values['lower'] && event.path === 'color')
        event.setValue(String(event.newValue).toLowerCase());
      if (values['confirm'])
        event.waitUntil(
          new Promise((done) => setTimeout(() => done(true), 1000)),
        );
    });
  },
};

export default example;
