import type { Example } from '../../lib/examples.js';
import { mindMapSources, renderMindMap } from '../../lib/mind-map-example.js';

const example: Example = {
  featureId: 'MIND-A06-F03',
  title: 'Add and rename topics',
  description:
    'Tab adds a subtopic, Enter a sibling and F2 renames in place; the toolbar does the same by pointer. Tabbing onto the map never changes it: Tab moves on until you work in the map.',
  expectedBehavior:
    'Tab onto the map and Tab again: the focus moves on. Press an arrow, Enter or F2, or click a topic, and Tab adds a subtopic with its text selected. Escape lets Tab move on again; Shift+Tab always does.',
  element: 'war-mind-map',
  status: 'stable',
  controls: [],
  sources: mindMapSources(),
  async render(target, values) {
    await renderMindMap(target);
  },
};

export default example;
