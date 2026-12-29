import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F21',
  title: 'change with source and undo data',
  description: 'Old and new typed values, enough for your own undo stack.',
  expectedBehavior:
    'Undo writes the old value back with source undo, which is not stacked.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'ignore',
      label: 'ignore api changes',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: apiSources(
    "api.on('change', ({ path, oldValue, source }) => {\n  if (source !== 'undo') stack.push({ path, oldValue });\n});\nawait api.setValue(path, oldValue, { source: 'undo' });",
  ),
  async render(target, values) {
    const { api, log } = await renderApiGrid(target);
    const stack: { path: string; oldValue: unknown }[] = [];
    api.on('change', ({ path, oldValue, newValue, source }) => {
      log(`${source}: ${path} ${String(oldValue)} -> ${String(newValue)}`);
      if (source === 'undo') return;
      if (source === 'api' && values['ignore']) return;
      stack.push({ path, oldValue });
    });
    addButton(target, 'Undo', () => {
      const last = stack.pop();
      if (last) void api.setValue(last.path, last.oldValue, { source: 'undo' });
    });
  },
};

export default example;
