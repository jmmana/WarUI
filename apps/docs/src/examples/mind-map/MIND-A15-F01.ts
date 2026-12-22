import type { Example } from '../../lib/examples.js';
import { mindMapSources, renderMindMap } from '../../lib/mind-map-example.js';

const example: Example = {
  featureId: 'MIND-A15-F01',
  title: 'Read-only tree',
  description:
    'A read-only map keeps the keyboard, the tree semantics, folding and zoom, and changes nothing.',
  expectedBehavior:
    'One Tab stop; arrows follow the picture, letters jump to a topic, and screen readers hear level and position.',
  element: 'war-mind-map',
  status: 'stable',
  controls: [
    { name: 'readonly', label: 'Read only', type: 'checkbox', default: true },
  ],
  sources: mindMapSources(' readonly'),
  async render(target, values) {
    await renderMindMap(target, { readOnly: Boolean(values.readonly) });
  },
};

export default example;
