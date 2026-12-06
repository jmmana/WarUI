import { choice, demo } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A09-F01',
  title: 'Right-to-left mirroring',
  description:
    'Placement, arrow, text alignment and arrow-key movement mirror in right-to-left languages; the direction comes from the page, an ancestor or `dir`.',
  expectedBehavior:
    'Switch the direction: the tooltip moves to the other side of the trigger and the arrow follows.',
  controls: [choice('dir', 'Direction', 'rtl', ['ltr', 'rtl', 'auto'])],
  render(target, { dir }) {
    const { button, tip } = demo(target);
    const tooltip = tip(button('تفاصيل'), {
      content: 'مرحبا بكم في Warui',
      placement: 'inline-end',
      arrow: true,
      open: true,
    });
    tooltip.setAttribute('dir', String(dir));
  },
  source: '<button>تفاصيل</button>',
  attributes: [
    ['dir', 'rtl'],
    ['placement', 'inline-end'],
    ['arrow', true],
    ['content', 'مرحبا بكم في Warui'],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'dir',
      type: 'ltr | rtl | auto',
      description:
        'Direction of the tooltip; without it the direction is inherited.',
    },
  ],
});
