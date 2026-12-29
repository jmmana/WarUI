import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F22',
  title: 'editStart and editEnd',
  description: 'Know when an editor opens and why it closes.',
  expectedBehavior:
    'Shortcuts are off while editing; the log gives the reason.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'block',
      label: 'block editing of title',
      type: 'checkbox',
      default: false,
    },
    { name: 'path', label: 'Path', type: 'text', default: 'title' },
  ],
  sources: apiSources(
    "api.on('editStart', (event) => {\n  if (event.path === 'title') event.preventDefault();\n});\napi.on('editEnd', ({ reason, committed }) => {});\nawait api.beginEdit('width');\napi.endEdit(false);\napi.isEditing();",
  ),
  async render(target, values) {
    const { api, log } = await renderApiGrid(target);
    api.on('editStart', (event) => {
      if (values['block'] && event.path === 'title')
        return event.preventDefault();
      log('shortcuts disabled');
    });
    api.on('editEnd', ({ reason, committed }) =>
      log(`shortcuts enabled (${reason}, committed: ${committed})`),
    );
    addButton(target, 'beginEdit', () => api.beginEdit(String(values['path'])));
    addButton(target, 'endEdit commit', () => api.endEdit(true));
    addButton(target, 'endEdit cancel', () => api.endEdit(false));
  },
};

export default example;
