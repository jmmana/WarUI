import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A06-F10',
  'Custom templates and slots',
  'Slots replace the empty state and add content around the list.',
  {
    setup: ({ d, button, el }) => {
      d.append(
        el('em', 'Nothing here yet: write the first section.', {
          slot: 'empty',
        }),
        el('strong', 'Handbook', { slot: 'header' }),
      );
      button('Empty', () => {
        d.items = [];
      });
      button('Restore', () => {
        d.items = [{ id: 'usage', label: 'Usage' }];
      });
    },
    code: "d.append(el('em', 'Nothing here yet: write the first section.', { slot: 'empty' }), el('strong', 'Handbook', { slot: 'header' }));\nbutton('Empty', () => { d.items = []; });\nbutton('Restore', () => { d.items = [{ id: 'usage', label: 'Usage' }]; });",
  },
);
