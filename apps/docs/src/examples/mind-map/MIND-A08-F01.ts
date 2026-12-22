import type { Example } from '../../lib/examples.js';
import { mindMapSources, renderMindMap } from '../../lib/mind-map-example.js';

const example: Example = {
  featureId: 'MIND-A08-F01',
  title: 'Drag to reorganise',
  description:
    'Drag a topic onto another one to move it with its subtopics; Alt and the arrow keys do the same. On touch, one finger pans and a long press picks a topic up.',
  expectedBehavior:
    'The middle of a topic makes a subtopic; its edges place before or after it. A topic cannot move under itself.',
  element: 'war-mind-map',
  status: 'stable',
  controls: [],
  sources: mindMapSources(),
  async render(target, values) {
    await renderMindMap(target);
  },
};

export default example;
