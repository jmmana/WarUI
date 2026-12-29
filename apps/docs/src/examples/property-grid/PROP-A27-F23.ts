import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';

const example: Example = {
  featureId: 'PROP-A27-F23',
  title: 'expand events',
  description: 'Who opened a node, and a way to block or delay it.',
  expectedBehavior:
    'Only user and keyboard expansions are counted; Look waits for its data.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'users',
      label: 'count only user and keyboard',
      type: 'checkbox',
      default: true,
    },
    { name: 'delay', label: 'load delay (ms)', type: 'number', default: 800 },
  ],
  sources: apiSources(
    "api.on('beforeExpand', (event) => {\n  if (event.expanded && event.path === 'font') event.waitUntil(loadFont());\n});\napi.on('expand', ({ path, expanded, trigger, persistent }) => {});",
  ),
  async render(target, values) {
    const { api, log } = await renderApiGrid(target);
    let count = 0;
    api.on('beforeExpand', (event) => {
      const delay = Number(values['delay']);
      if (event.expanded && event.path === 'font' && delay)
        event.waitUntil(new Promise((done) => setTimeout(done, delay)));
    });
    api.on('expand', ({ path, expanded, trigger }) => {
      const byUser = trigger === 'user' || trigger === 'keyboard';
      if (expanded && (byUser || !values['users'])) count++;
      log(`${path} ${expanded} by ${trigger}; counted: ${count}`);
    });
  },
};

export default example;
