import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F03',
  title: 'Persist splitter width',
  description:
    'The name column is saved as a ratio or in pixels, between its limits.',
  expectedBehavior: 'After a reload the splitter is where you left it.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'unit',
      label: 'unit',
      type: 'select',
      default: 'ratio',
      options: ['ratio', 'px'],
    },
  ],
  sources: apiSources(
    "createPropertyGridApi(grid, {\n  persistState: true,\n  stateKey: 'demo-width',\n  splitterUnit: 'px',\n  minSplitterWidth: 80,\n});",
  ),
  async render(target, values) {
    const build = async () => {
      const { api } = await renderApiGrid(target, {
        persistState: true,
        stateStorage: 'memory',
        stateKey: `demo-width-${String(values['unit'])}`,
        splitterUnit: values['unit'] === 'px' ? 'px' : 'ratio',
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
