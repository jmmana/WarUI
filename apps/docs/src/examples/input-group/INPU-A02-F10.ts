import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A02-F10',
  'Alignment with labels and rows',
  'Parts align by stretch, centre or baseline and share one size.',
  {
    attributes: [
      ['label', 'Note'],
      ['prefix', 'Re:'],
    ],
    setup: ({ g, button }) => {
      for (const align of ['stretch', 'center', 'baseline'] as const)
        button(align, () => (g.alignItems = align));
      button('Large', () => (g.size = 'lg'));
    },
    code: "for (const align of ['stretch', 'center', 'baseline'] as const) button(align, () => (g.alignItems = align));\nbutton('Large', () => (g.size = 'lg'));",
  },
);
