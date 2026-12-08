import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A01-F07',
  'Right-click and long-press trigger',
  'Right click or hold the area.',
  {
    attributes: [['trigger', 'contextmenu longpress']],
    setup: ({ drop, el }) => {
      drop.append(
        el('div', 'Right click or press and hold here', {
          slot: 'trigger',
          tabindex: '0',
          style: 'padding:2rem;border:1px dashed',
        }),
      );
    },
    code: "drop.append(el('div', 'Right click or press and hold here', { slot: 'trigger', tabindex: '0', style: 'padding:2rem;border:1px dashed' }));",
  },
);
