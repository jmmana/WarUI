import type { Example } from '../../lib/examples.js';
import {
  apiSources,
  renderApiGrid,
} from '../../lib/property-grid-api-example.js';
import { addButton } from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A27-F11',
  title: 'stateChange event',
  description: 'One event for every change of the view, with who made it.',
  expectedBehavior:
    'Each interaction logs one stateChange with its parts; calls show source api.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [],
  sources: apiSources(
    "api.on('stateChange', ({ changedParts, state, source }) => {\n  store.update({ changedParts, state, source });\n});",
  ),
  async render(target) {
    const { api, log } = await renderApiGrid(target);
    api.on('stateChange', ({ changedParts, source }) =>
      log(`${source}: ${changedParts.join()}`),
    );
    addButton(target, 'setState', () =>
      api.setState({ version: 1, splitterWidth: 55 }),
    );
  },
};

export default example;
