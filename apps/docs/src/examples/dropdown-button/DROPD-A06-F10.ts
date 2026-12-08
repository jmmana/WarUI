import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A06-F10',
  'Custom templates and slots',
  'Slots add content before and after the label, as chevron and around the menu.',
  {
    setup: ({ d, el }) => {
      d.append(
        el('span', '★', { slot: 'prefix' }),
        el('span', '⌄', { slot: 'trigger-icon' }),
        el('p', 'Signed in as Ana', { slot: 'menu-header' }),
        el('p', 'Version 2.1', { slot: 'menu-footer' }),
      );
    },
    code: "d.append(el('span', '★', { slot: 'prefix' }), el('span', '⌄', { slot: 'trigger-icon' }), el('p', 'Signed in as Ana', { slot: 'menu-header' }), el('p', 'Version 2.1', { slot: 'menu-footer' }));",
  },
);
