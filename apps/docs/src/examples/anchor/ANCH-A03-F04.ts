import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A03-F04',
  'Scroll margin and snap alignment',
  'block lands the section at the start, centre or end of the view.',
  {
    setup: ({ d, button }) => {
      for (const block of ['start', 'center', 'end'] as const)
        button(block, () => {
          d.block = block;
          d.scrollTo('usage');
        });
    },
    code: "for (const block of ['start', 'center', 'end'] as const)\n  button(block, () => { d.block = block; d.scrollTo('usage'); });",
  },
);
