import type { Example } from '../../lib/examples.js';
import { mindMapSources, renderMindMap } from '../../lib/mind-map-example.js';

const example: Example = {
  featureId: 'MIND-A06-F03',
  title: 'Add and rename topics',
  description:
    'Tab adds a subtopic, Enter a sibling and F2 renames in place; the toolbar does the same by pointer.',
  expectedBehavior:
    'The new topic opens with its text selected. Enter keeps it, Escape discards the typing. Escape then Tab leaves the map.',
  element: 'war-mind-map',
  status: 'stable',
  controls: [],
  sources: mindMapSources(),
  async render(target, values) {
    await renderMindMap(target);
  },
};

export default example;
