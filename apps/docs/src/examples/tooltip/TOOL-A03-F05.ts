import { choice, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A03-F05',
  title: 'Rich content and templates',
  description:
    'The content slot accepts author-owned rich markup; interactive children require interactive mode.',
  expectedBehavior:
    'Choose a template to see slotted emphasis or a compact preview card.',
  controls: [
    choice('template', 'Template', 'emphasis', ['emphasis', 'preview card']),
  ],
  render(target, { template }) {
    const { button, tip, doc } = demo(target);
    const tooltip = tip(button('Project details'), {
      interactive: true,
      trigger: 'hover focus click',
      openDelay: 0,
    });
    const content = doc.createElement('span');
    content.slot = 'content';
    if (template === 'preview card') {
      const strong = doc.createElement('strong');
      strong.textContent = 'Release 2.4';
      content.append(
        strong,
        doc.createElement('br'),
        doc.createTextNode('Ready for review'),
      );
    } else {
      content.append(doc.createTextNode('Status: '));
      const strong = doc.createElement('strong');
      strong.textContent = 'on track';
      content.append(strong);
    }
    tooltip.append(content);
  },
  source:
    '<button>Project details</button><span slot="content"><strong>on track</strong></span>',
  attributes: [['interactive', true]],
  api: [
    {
      kind: 'slot',
      name: 'content',
      description:
        'Author-provided rich content; use interactive mode for links or controls.',
    },
  ],
});
