import type { Example } from '../../lib/examples.js';
import {
  addMapButtons,
  mindMapSources,
  renderMindMap,
} from '../../lib/mind-map-example.js';

const example: Example = {
  featureId: 'MIND-A02-F11',
  title: 'JSON value and forms',
  description:
    'The map is plain nested data; inside a form it is submitted as JSON under its name.',
  expectedBehavior:
    'Show the JSON after editing; a canceled war-change keeps the map as it was.',
  element: 'war-mind-map',
  status: 'stable',
  controls: [],
  sources: mindMapSources(' name="plan"'),
  async render(target, values) {
    const { map, output } = await renderMindMap(target, { name: 'plan' });
    addMapButtons(map, [
      ['Show JSON', async () => (output.textContent = await map.exportJson())],
    ]);
  },
};

export default example;
