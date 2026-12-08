import { warDropdownExample } from '../../lib/dropdown-example.js';

export default warDropdownExample(
  'DROP-A07-F09',
  'Submenu accessibility',
  'Right arrow opens and focuses the child, left arrow returns.',
  {
    setup: ({ drop, log }) => {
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
      drop.addEventListener('war-highlight', (e) =>
        log(`focus ${(e as CustomEvent<{ id: string }>).detail.id}`),
      );
    },
    code: "drop.items = [\n  { id: 'new', label: 'New', children: [{ id: 'doc', label: 'Document' }, { id: 'sheet', label: 'Sheet' }, { id: 'more', label: 'More', children: [{ id: 'form', label: 'Form' }] }] },\n  { id: 'share', label: 'Share', children: [{ id: 'link', label: 'Copy link' }, { id: 'mail', label: 'Email' }] },\n  { id: 'quit', label: 'Close' },\n];\ndrop.addEventListener('war-highlight', (e) => log(`focus ${(e as CustomEvent<{ id: string }>).detail.id}`));",
  },
);
