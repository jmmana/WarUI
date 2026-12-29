import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
  settings,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F17',
  title: 'Refresh without losing the view',
  description: 'Read again what outside code changed.',
  expectedBehavior: 'Values update while open rows, scroll and focus stay.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'mode',
      type: 'select',
      default: 'values',
      options: ['values', 'full'],
    },
  ],
  sources: apiSources(
    "shape.width = 300;\nconst { changed } = await api.refresh({ mode: 'values', paths: ['width'] });",
  ),
  async render(target, values) {
    const shape = settings() as { width: number; height?: number };
    const { api, log } = await renderApiGrid(
      target,
      {},
      { value: shape, descriptors: {} },
    );
    addButton(target, 'Mutate externally', () => (shape.width += 10));
    addButton(target, 'Add property externally', () => (shape.height = 40));
    addButton(target, 'Refresh', async () => {
      const mode = values['mode'] === 'full' ? 'full' : 'values';
      log(JSON.stringify(await api.refresh({ mode })));
    });
  },
};

export default example;
