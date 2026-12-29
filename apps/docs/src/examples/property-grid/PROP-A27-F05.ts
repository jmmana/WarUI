import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F05',
  title: 'Persist search text',
  description: 'Opt in to keep the filter and how it matches.',
  expectedBehavior:
    'With persistSearch on, a reload filters again; off, it does not.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'persist',
      label: 'persistSearch',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'descriptions',
      label: 'match descriptions',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: apiSources(
    "const api = createPropertyGridApi(grid, {\n  persistState: true,\n  stateKey: 'demo-search',\n  persistSearch: true,\n});\ngrid.searchOptions = { descriptions: false };\napi.clearSearch();",
  ),
  async render(target, values) {
    const build = async () => {
      const { api } = await renderApiGrid(target, {
        persistState: true,
        stateStorage: 'memory',
        stateKey: 'demo-search',
        persistSearch: values['persist'] !== false,
      });
      addButton(target, 'Simulate reload', async () => {
        await api.saveState();
        api.destroy();
        await build();
      });
      await api.setState({
        version: 1,
        searchOptions: { descriptions: values['descriptions'] !== false },
      });
      addButton(target, 'Clear search', api.clearSearch);
    };
    await build();
  },
};

export default example;
