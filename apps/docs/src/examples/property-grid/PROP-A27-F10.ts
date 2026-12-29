import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F10',
  title: 'Reset and clear state',
  description:
    'Back to the configured defaults; clear also forgets what was saved.',
  expectedBehavior:
    'Reset restores the defaults; clear removes the stored key and keeps the view.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: apiSources(
    "const api = createPropertyGridApi(grid, {\n  persistState: true,\n  stateKey: 'demo-reset',\n  defaultState: { version: 1, splitterWidth: 50 },\n});\nawait api.resetState();\nawait api.resetState(['splitterWidth']);\nawait api.clearState();",
  ),
  async render(target) {
    const { api, log } = await renderApiGrid(target, {
      persistState: true,
      stateStorage: 'memory',
      stateKey: 'demo-reset',
    });
    api.on('stateReset', (event) => log(`reset: ${event.parts.join()}`));
    addButton(target, 'Reset all', () => api.resetState());
    addButton(target, 'Reset splitter only', () =>
      api.resetState(['splitterWidth']),
    );
    addButton(target, 'Clear stored state', api.clearState);
  },
};

export default example;
