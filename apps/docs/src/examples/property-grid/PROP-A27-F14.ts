import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F14',
  title: 'Focus a property',
  description: 'Jump to a row by path, opening what hides it.',
  expectedBehavior:
    'The category opens, the row is focused and, with edit, its editor.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'path', label: 'Path', type: 'text', default: 'font.size' },
    { name: 'edit', label: 'edit', type: 'checkbox', default: true },
    {
      name: 'expand',
      label: 'expandAncestors',
      type: 'checkbox',
      default: true,
    },
    { name: 'clear', label: 'clearFilter', type: 'checkbox', default: true },
  ],
  sources: apiSources(
    "const found = await api.focusProperty('font.size', {\n  edit: true,\n  expandAncestors: true,\n  clearFilter: true,\n});",
  ),
  async render(target, values) {
    const { api, log } = await renderApiGrid(target);
    await api.collapseAll();
    addButton(target, 'Focus', async () =>
      log(
        String(
          await api.focusProperty(String(values['path']), {
            edit: values['edit'] !== false,
            expandAncestors: values['expand'] !== false,
            clearFilter: values['clear'] !== false,
          }),
        ),
      ),
    );
  },
};

export default example;
