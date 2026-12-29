import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F12',
  title: 'Get and set single values by path',
  description: 'Values written from code go through the same rules as edits.',
  expectedBehavior:
    'Get shows the typed value; Set writes it; Set silently fires nothing.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'path', label: 'Path', type: 'text', default: 'font.size' },
    { name: 'value', label: 'Value (JSON)', type: 'text', default: '18' },
  ],
  sources: apiSources(
    "api.getValue('font.size');\nconst result = await api.setValue('font.size', 18);\nawait api.setValue('font.size', 20, { silent: true });",
  ),
  async render(target, values) {
    const { api, log } = await renderApiGrid(target);
    const path = String(values['path']);
    const value = () => JSON.parse(String(values['value'])) as unknown;
    addButton(target, 'Get', () =>
      log(JSON.stringify(api.getValue(path, { strict: false }))),
    );
    addButton(target, 'Set', async () =>
      log(JSON.stringify(await api.setValue(path, value()))),
    );
    addButton(target, 'Set silently', () =>
      api.setValue(path, value(), { silent: true }),
    );
  },
};

export default example;
