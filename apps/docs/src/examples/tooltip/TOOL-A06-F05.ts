import { appearanceExample } from '../../lib/tooltip-appearance-example.js';
import { check, choice, demo, numeric } from '../../lib/tooltip-example.js';

export default appearanceExample(
  {
    featureId: 'TOOL-A06-F05',
    title: 'Arrow and tail styling',
    description:
      'Change the decorative tail’s geometry and outline independently.',
    expectedBehavior:
      'Switch between triangle and diamond or remove the tail. The trigger description stays the same.',
    controls: [
      choice('shape', 'Shape', 'triangle', ['triangle', 'diamond']),
      numeric('size', 'Arrow size in pixels', 12, 4, 24),
      check('arrow', 'Show arrow', true),
    ],
    render(target, { shape, size, arrow }) {
      const { button, tip } = demo(target);
      const tooltip = tip(button('Table history'), {
        arrow: arrow === true,
        arrowShape: shape === 'diamond' ? 'diamond' : 'triangle',
        arrowSize: Number(size),
        arrowOffset: 10,
        content: 'Open recent changes.',
        open: true,
      });
      tooltip.style.setProperty(
        '--war-tooltip-border-color',
        'var(--war-color-primary)',
      );
    },
  },
  '<button type="button">Table history</button>',
  [
    ['arrow', true],
    ['arrow-shape', 'diamond'],
    ['arrow-size', '12'],
    ['content', 'Open recent changes.'],
  ],
);
