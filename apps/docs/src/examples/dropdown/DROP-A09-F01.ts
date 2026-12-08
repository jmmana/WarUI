import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A09-F01',
  'Right-to-left mirroring',
  'Icons, hints and submenus mirror.',
  {
    setup: ({ drop, button }) => {
      drop.items = [
        {
          id: 'new',
          label: 'New',
          children: [
            { id: 'doc', label: 'Document' },
            { id: 'sheet', label: 'Sheet' },
            {
              id: 'more',
              label: 'More',
              children: [{ id: 'form', label: 'Form' }],
            },
          ],
        },
        {
          id: 'share',
          label: 'Share',
          children: [
            { id: 'link', label: 'Copy link' },
            { id: 'mail', label: 'Email' },
          ],
        },
        { id: 'quit', label: 'Close' },
      ];
      for (const dir of ['ltr', 'rtl'])
        button(dir, () => {
          drop.setAttribute('dir', dir);
          void drop.show();
        });
    },
    code: "drop.items = [\n  { id: 'new', label: 'New', children: [{ id: 'doc', label: 'Document' }, { id: 'sheet', label: 'Sheet' }, { id: 'more', label: 'More', children: [{ id: 'form', label: 'Form' }] }] },\n  { id: 'share', label: 'Share', children: [{ id: 'link', label: 'Copy link' }, { id: 'mail', label: 'Email' }] },\n  { id: 'quit', label: 'Close' },\n];\nfor (const dir of ['ltr', 'rtl']) button(dir, () => { drop.setAttribute('dir', dir); void drop.show(); });",
  },
);
