import type { Example } from '../../lib/examples.js';
import {
  addMapButtons,
  mindMapSources,
  renderMindMap,
} from '../../lib/mind-map-example.js';

const example: Example = {
  featureId: 'MIND-A02-F13',
  title: 'Markdown outline',
  description:
    'The map reads and writes a Markdown list or plain indented text.',
  expectedBehavior:
    'Show the outline, or replace the map with one; the import can be undone.',
  element: 'war-mind-map',
  status: 'stable',
  controls: [],
  sources: mindMapSources(
    '',
    "map.value = topics;\n  await map.importOutline('# Plan\\n- Scope\\n- Dates');\n  console.log(await map.exportOutline());",
  ),
  async render(target, values) {
    const { map, output } = await renderMindMap(target);
    addMapButtons(map, [
      [
        'Show outline',
        async () => (output.textContent = await map.exportOutline()),
      ],
      [
        'Import outline',
        () => map.importOutline('# Plan\n- Scope\n  - Goals\n- Dates'),
      ],
    ]);
  },
};

export default example;
