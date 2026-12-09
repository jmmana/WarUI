import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A01-F06',
  'Nested submenus',
  'An entry with children opens a submenu.',
  {
    setup: ({ d }) => {
      d.items = [
        {
          id: 'share',
          label: 'Share',
          children: [
            { id: 'mail', label: 'Email' },
            { id: 'link', label: 'Copy link' },
          ],
        },
        { id: 'print', label: 'Print' },
      ];
    },
    code: "d.items = [{ id: 'share', label: 'Share', children: [{ id: 'mail', label: 'Email' }, { id: 'link', label: 'Copy link' }] }, { id: 'print', label: 'Print' }];",
  },
);
