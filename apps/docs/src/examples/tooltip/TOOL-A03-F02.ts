import { check, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A03-F02',
  title: 'Title and body',
  description: 'An optional heading and body render as separate readable text.',
  expectedBehavior:
    'Toggle the heading. The body remains available either way.',
  controls: [check('heading', 'Show title', true)],
  render(target, { heading }) {
    const { button, tip } = demo(target);
    tip(button('Feature'), {
      ...(heading ? { title: 'Export report' } : {}),
      content: 'Create a PDF or CSV copy of the current report.',
      trigger: 'hover focus',
      openDelay: 0,
    });
  },
  source: '<button>Feature</button>',
  attributes: [
    ['title', 'Export report'],
    ['content', 'Create a PDF or CSV copy of the current report.'],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'title',
      type: 'string',
      description: 'Optional heading above the body text.',
    },
    {
      kind: 'attribute',
      name: 'content',
      type: 'string',
      description: 'Optional body text.',
    },
  ],
});
