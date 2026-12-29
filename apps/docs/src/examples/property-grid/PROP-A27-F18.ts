import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F18',
  title: 'Validate',
  description: 'Every rule, also slow ones, with one structured answer.',
  expectedBehavior:
    'Invalid rows are marked and listed; a warning keeps the grid valid.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'focus',
      label: 'focusFirstInvalid',
      type: 'checkbox',
      default: true,
    },
    { name: 'path', label: 'Path', type: 'text', default: 'width' },
  ],
  sources: apiSources(
    "const api = createPropertyGridApi(grid, {\n  validators: {\n    title: async (value, object, { signal }) => checkOnServer(value, signal),\n  },\n});\nconst { valid, errors } = await api.validate({ focusFirstInvalid: true });\nawait api.validateProperty('width');\napi.isValid();\napi.getErrors();",
  ),
  async render(target, values) {
    const { api, log } = await renderApiGrid(target, {
      validators: {
        title: () =>
          new Promise((done) =>
            setTimeout(() => done('This title is taken'), 300),
          ),
        width: (value) => (Number(value) < 200 ? 'At least 200' : ''),
        color: () => ({ message: 'Low contrast', severity: 'warning' }),
      },
    });
    addButton(target, 'Validate all', async () => {
      log('checking...');
      const focusFirstInvalid = values['focus'] !== false;
      log(JSON.stringify(await api.validate({ focusFirstInvalid })));
    });
    addButton(target, 'Validate one', async () =>
      log(JSON.stringify(await api.validateProperty(String(values['path'])))),
    );
    addButton(target, 'Focus first error', () => {
      const [first] = api.getErrors();
      if (first) void api.focusProperty(first.path);
    });
  },
};

export default example;
