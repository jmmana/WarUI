import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';

const example: Example = {
  featureId: 'PROP-A27-F19',
  title: 'Typed event model',
  description:
    'Every event of the API with the same base: type, path, source, time.',
  expectedBehavior:
    'Editing logs selectionChange, editStart, beforeChange, change, editEnd.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'payload',
      label: 'show full payload',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: apiSources(
    "const api = createPropertyGridApi(grid);\napi.on('change', (event) => {\n  event.type; event.path; event.source; event.timestamp; event.grid;\n});",
  ),
  async render(target, values) {
    const { api, log } = await renderApiGrid(target);
    for (const type of [
      'selectionChange',
      'editStart',
      'beforeChange',
      'change',
      'editEnd',
      'expand',
    ] as const)
      api.on(type, ({ grid: _, ...event }) =>
        log(
          values['payload']
            ? JSON.stringify(event)
            : `${event.type} ${event.path} (${event.source})`,
        ),
      );
  },
};

export default example;
