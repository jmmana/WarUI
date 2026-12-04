import { demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A03-F06',
  title: 'Interactive tips',
  description:
    'Interactive tips use a nonmodal dialog role, keep the pointer path open, and return focus on Escape.',
  expectedBehavior:
    'Open the tip and follow its link by keyboard or pointer; Escape closes it and returns focus.',
  controls: [],
  render(target) {
    const { button, tip, doc } = demo(target);
    const tooltip = tip(button('Learn about exports'), {
      interactive: true,
      trigger: 'hover focus click',
      closeDelay: 250,
    });
    const link = doc.createElement('a');
    link.href = '#export-guide';
    link.slot = 'content';
    link.textContent = 'Read the export guide';
    tooltip.append(link);
  },
  source:
    '<button>Learn about exports</button><a slot="content" href="/guide">Read the export guide</a>',
  attributes: [['interactive', true]],
  api: [
    {
      kind: 'attribute',
      name: 'interactive',
      type: 'boolean',
      description:
        'Uses a nonmodal dialog and allows focusable slotted content.',
    },
  ],
});
