import { warPopoverExample } from '../../lib/popover-example.js';

export default warPopoverExample(
  'POPO-A04-F04',
  'Non-modal tab flow',
  'Press Tab on the open anchor to enter the panel; tab past the end to return.',
  {
    attributes: [['tab-into', true]],
    setup: ({ pop, button, el }) => {
      pop.append(
        el('a', 'First link', { href: '#a' }),
        el('span', ' '),
        el('a', 'Second link', { href: '#b' }),
      );
      button('Next in page', () => {});
    },
    code: "pop.append(el('a', 'First link', { href: '#a' }), el('span', ' '), el('a', 'Second link', { href: '#b' }));\nbutton('Next in page', () => {});",
  },
);
