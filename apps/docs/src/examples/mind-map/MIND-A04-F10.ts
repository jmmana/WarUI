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
    'A topic can carry an icon, a note, a web or mail link and its own colour, edited in the Details panel (Shift+F2).',
  expectedBehavior:
    'Each change in the panel can be undone; a link that is not http, https or mailto is refused. A read-only map has no panel. Images keep the note and link marks and the fold counts.',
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
