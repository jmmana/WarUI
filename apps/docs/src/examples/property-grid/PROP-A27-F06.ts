import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F06',
  title: 'Persist scroll position',
  description: 'The first property in view is saved, not only the pixels.',
  expectedBehavior:
    'In anchor mode the same property is on top after a reload.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'mode',
      label: 'scrollMode',
      type: 'select',
      default: 'anchor',
      options: ['anchor', 'pixel'],
    },
  ],
  sources: apiSources(
    "createPropertyGridApi(grid, {\n  persistState: true,\n  stateKey: 'demo-scroll',\n  scrollMode: 'anchor',\n});",
  ),
  async render(target, values) {
    const value = Object.fromEntries(
      Array.from({ length: 300 }, (_, i) => [`property${i}`, i]),
    );
    const build = async () => {
      const { api } = await renderApiGrid(
        target,
        {
          persistState: true,
          stateStorage: 'memory',
          stateKey: 'demo-scroll',
          scrollMode: values['mode'] === 'pixel' ? 'pixel' : 'anchor',
        },
        { value, descriptors: {}, virtualization: true },
      );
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
