import type { Example } from '../../lib/examples.js';
import { mindMapSources, renderMindMap } from '../../lib/mind-map-example.js';

const example: Example = {
  featureId: 'MIND-A09-F01',
  title: 'Fold branches',
  description:
    'A branch folds with its round button or Space, and shows how many topics it hides.',
  expectedBehavior:
    'Folded topics leave the layout and the accessibility tree; the state is kept in the data.',
  element: 'war-mind-map',
  status: 'stable',
  controls: [],
  sources: mindMapSources(),
  async render(target, values) {
    await renderMindMap(target);
  },
};

export default example;
