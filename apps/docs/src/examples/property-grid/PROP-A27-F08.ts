import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F08',
  title: 'Selective persistence',
  description: 'Choose which parts are stored.',
  expectedBehavior: 'Parts left unchecked are not stored.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'expandedCategories',
      label: 'expandedCategories',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'splitterWidth',
      label: 'splitterWidth',
      type: 'checkbox',
      default: true,
    },
    { name: 'sortMode', label: 'sortMode', type: 'checkbox', default: true },
    {
      name: 'searchText',
      label: 'searchText',
      type: 'checkbox',
      default: true,
    },
    { name: 'scroll', label: 'scroll', type: 'checkbox', default: true },
  ],
  sources: apiSources(
    "createPropertyGridApi(grid, {\n  persistState: true,\n  stateKey: 'demo-parts',\n  stateExclude: ['searchText'],\n});\ngrid.getState();\napi.getState({ include: ['splitterWidth'] });",
  ),
  async render(target, values) {
    const parts = (
      [
        'expandedCategories',
        'splitterWidth',
        'sortMode',
        'searchText',
        'scroll',
      ] as const
    ).filter((part) => values[part] !== false);
    const { api, log } = await renderApiGrid(target, {
      stateInclude: parts,
      persistSearch: true,
    });
    addButton(target, 'Preview stored parts', () =>
      log(JSON.stringify(api.getState({ include: parts }))),
    );
  },
};

export default example;
