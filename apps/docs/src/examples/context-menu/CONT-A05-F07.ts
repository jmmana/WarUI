import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A05-F07',
  'Safe triangle for submenu hover',
  'A grace delay keeps the submenu while you move diagonally.',
  {
    attributes: [['safe-delay', '400']],
    setup: ({ menu }) => {
      menu.items = [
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
        { id: 'props', label: 'Properties' },
      ];
    },
    code: "menu.items = [\n  { id: 'new', label: 'New', children: [{ id: 'doc', label: 'Document' }, { id: 'sheet', label: 'Sheet' }, { id: 'more', label: 'More', children: [{ id: 'form', label: 'Form' }] }] },\n  { id: 'share', label: 'Share', children: [{ id: 'link', label: 'Copy link' }, { id: 'mail', label: 'Email' }] },\n  { id: 'props', label: 'Properties' },\n];",
  },
);
