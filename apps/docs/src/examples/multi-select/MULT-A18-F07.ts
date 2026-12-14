import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A18-F07',
  'Localized live-region announcements',
  'messages overrides the spoken text and announcePoliteness sets the live-region level.',
  [['announce-politeness', 'assertive']],
  {
    setup: (f) => {
      f.options = ['Apple', 'Banana', 'Cherry', 'Date', 'Elderberry'];
      f.messages = { announceSelected: '{label} sélectionné' };
    },
    actions: [
      [
        'Announce',
        (f) => {
          f.announceText(
            f.message('announceSelected', '{label} selected', {
              label: 'Pomme',
            }),
          );
          return {
            said: f.shadowRoot
              ?.querySelector('[part=status]')
              ?.getAttribute('aria-live'),
          };
        },
      ],
    ],
  },
);
