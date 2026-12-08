import { warContextMenuExample } from '../../lib/context-menu-example.js';

export default warContextMenuExample(
  'CONT-A09-F01',
  'RTL alignment and submenu arrows',
  'The chevron and submenus mirror.',
  {
    setup: ({ menu, area, button }) => {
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
      for (const dir of ['ltr', 'rtl'])
        button(dir, () => {
          menu.setAttribute('dir', dir);
          void menu.openForElement(area);
        });
    },
    code: "menu.items = [\n  { id: 'new', label: 'New', children: [{ id: 'doc', label: 'Document' }, { id: 'sheet', label: 'Sheet' }, { id: 'more', label: 'More', children: [{ id: 'form', label: 'Form' }] }] },\n  { id: 'share', label: 'Share', children: [{ id: 'link', label: 'Copy link' }, { id: 'mail', label: 'Email' }] },\n  { id: 'props', label: 'Properties' },\n];\nfor (const dir of ['ltr', 'rtl']) button(dir, () => { menu.setAttribute('dir', dir); void menu.openForElement(area); });",
  },
);
