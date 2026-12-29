import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F02',
  title: 'Persist expanded categories',
  description: 'Open headings and objects come back by name and path.',
  expectedBehavior: 'After a reload the same headings and objects are open.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: apiSources(
    "createPropertyGridApi(grid, { persistState: true, stateKey: 'demo-expand' });",
  ),
  async render(target) {
    const build = async () => {
      const { api } = await renderApiGrid(target, {
        persistState: true,
        stateStorage: 'memory',
        stateKey: 'demo-expand',
      });
      addButton(target, 'Simulate reload', async () => {
        await api.saveState();
        api.destroy();
        await build();
      });
    };
    await build();
  },
};

export default example;
