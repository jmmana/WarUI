import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F24',
  title: 'Selection',
  description: 'Follow the selected row, or set it.',
  expectedBehavior:
    'The help line follows the selection; the same row again says nothing.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'path', label: 'Path', type: 'text', default: 'color' },
    {
      name: 'silent',
      label: 'silent for api selection',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: apiSources(
    "api.on('selectionChange', ({ previousPath, path, descriptor }) => {});\napi.getSelection();\nawait api.setSelection('color', { silent: true });",
  ),
  async render(target, values) {
    const { api, log } = await renderApiGrid(target);
    api.on('selectionChange', ({ path, descriptor }) =>
      log(`${path}: ${descriptor?.displayName ?? 'nothing'}`),
    );
    addButton(target, 'setSelection', () =>
      api.setSelection(String(values['path']), {
        silent: Boolean(values['silent']),
      }),
    );
  },
};

export default example;
