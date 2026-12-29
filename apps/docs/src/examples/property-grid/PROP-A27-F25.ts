import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F25',
  title: 'on, off and once',
  description: 'Listeners with priority and AbortSignal.',
  expectedBehavior: 'once removes itself; aborting removes the whole group.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'once', label: 'once', type: 'checkbox', default: false },
    { name: 'priority', label: 'priority', type: 'number', default: 0 },
  ],
  sources: apiSources(
    "const stop = api.on('change', handler, { signal, priority: 1 });\napi.once('change', handler);\napi.off('change', handler);\nstop();",
  ),
  async render(target, values) {
    const { api, log } = await renderApiGrid(target);
    let group = new AbortController();
    let added = 0;
    addButton(target, 'Add change listener', () => {
      const id = ++added;
      api.on('change', ({ path }) => log(`listener ${id}: ${path}`), {
        once: Boolean(values['once']),
        priority: Number(values['priority']),
        signal: group.signal,
      });
    });
    addButton(target, 'Abort group', () => {
      group.abort();
      group = new AbortController();
    });
  },
};

export default example;
