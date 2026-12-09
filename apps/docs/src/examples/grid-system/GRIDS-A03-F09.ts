import { warGridSystemExample } from '../../lib/grid-system-example.js';

export default warGridSystemExample(
  'GRIDS-A03-F09',
  'Spacer and divider cells',
  'Adds empty cells or lines for rhythm without empty markup. Behaviour is documented.',
  {
    setup: async (demo) => {
      const { s, log } = demo;
      await s.updateComplete;
      s.replaceChildren();
      s.items = [
        { id: 1, text: 'One', span: 4 },
        { id: 'sp', text: '', span: 4, spacer: true },
        { id: 2, text: 'Two', span: 4 },
        { id: 'dv', text: '', span: 12, divider: true },
        { id: 3, text: 'Three', span: 6 },
        { id: 4, text: 'Four', span: 6 },
      ];
      log(
        'spacer keeps a gap, divider draws a line, both are hidden from screen readers',
      );
    },
    code: "await s.updateComplete;\ns.replaceChildren();\ns.items = [{ id: 1, text: 'One', span: 4 }, { id: 'sp', text: '', span: 4, spacer: true }, { id: 2, text: 'Two', span: 4 }, { id: 'dv', text: '', span: 12, divider: true }, { id: 3, text: 'Three', span: 6 }, { id: 4, text: 'Four', span: 6 }];\nlog('spacer keeps a gap, divider draws a line, both are hidden from screen readers');",
  },
);
