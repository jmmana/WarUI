import type { Example } from '../../lib/examples.js';
import { mindMapSources, renderMindMap } from '../../lib/mind-map-example.js';

const example: Example = {
  featureId: 'MIND-A03-F02',
  title: 'Layouts',
  description:
    'Branches grow to both sides, to one side or downwards, with one colour per main branch.',
  expectedBehavior:
    'Changing the layout places the same topics again without any overlap; right-to-left pages mirror the picture.',
  element: 'war-mind-map',
  status: 'stable',
  controls: [
    {
      name: 'layout',
      label: 'Layout',
      type: 'select',
      default: 'both',
      options: ['both', 'right', 'left', 'down'].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  sources: mindMapSources(' layout="both"'),
  async render(target, values) {
    await renderMindMap(target, {
      layout: values.layout as 'both' | 'right' | 'left' | 'down',
    });
  },
};

export default example;
