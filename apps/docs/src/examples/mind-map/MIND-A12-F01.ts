import type { Example } from '../../lib/examples.js';
import {
  addMapButtons,
  mindMapSources,
  renderMindMap,
} from '../../lib/mind-map-example.js';

const example: Example = {
  featureId: 'MIND-A12-F01',
  title: 'Undo and redo',
  description:
    'Every change can be taken back with the toolbar, Ctrl or Command+Z, or undo() and redo().',
  expectedBehavior:
    'Deleting a branch and undoing brings it back with all its subtopics; the change is announced.',
  element: 'war-mind-map',
  status: 'stable',
  controls: [],
  sources: mindMapSources(),
  async render(target, values) {
    const { map } = await renderMindMap(target);
    addMapButtons(map, [
      ['Delete Research', () => map.removeTopic('research')],
    ]);
  },
};

export default example;
