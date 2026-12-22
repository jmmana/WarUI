import type { Example } from '../../lib/examples.js';
import {
  MIND_MAP,
  mindMapSources,
  renderMindMap,
} from '../../lib/mind-map-example.js';

const example: Example = {
  featureId: 'MIND-A04-F10',
  title: 'Icons, notes, links and colours',
  description:
    'A topic can carry an icon, a note, a web or mail link and its own colour.',
  expectedBehavior:
    'The note of the selected topic shows below the map; links open in a new tab with Ctrl or Command+Enter. Other link schemes are ignored.',
  element: 'war-mind-map',
  status: 'stable',
  controls: [],
  sources: mindMapSources(),
  async render(target, values) {
    const value = structuredClone(MIND_MAP);
    value.children![1]!.color = 'var(--war-color-info)';
    await renderMindMap(target, { value, selectedIds: ['interviews'] });
  },
};

export default example;
