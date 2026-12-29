import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F04',
  title: 'Persist sort mode',
  description:
    'The sort mode is stored as a name, also for your own comparators.',
  expectedBehavior:
    'The order survives a reload; an unknown comparator falls back to categorized.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'registered',
      label: 'register byUsage',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: apiSources(
    "const api = createPropertyGridApi(grid, { persistState: true, stateKey: 'demo-sort' });\napi.registerSortComparator('byUsage', (a, b) => a.key.length - b.key.length);\napi.setSortMode('byUsage');",
  ),
  async render(target, values) {
    const byUsage = (a: { key: string }, b: { key: string }) =>
      a.key.length - b.key.length;
    const build = async () => {
      const { api } = await renderApiGrid(target, {
        persistState: true,
        stateStorage: 'memory',
        stateKey: 'demo-sort',
        sortComparators: values['registered'] === false ? {} : { byUsage },
      });
      for (const mode of ['categorized', 'alphabetical', 'byUsage'])
        addButton(target, mode, () => api.setSortMode(mode));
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
