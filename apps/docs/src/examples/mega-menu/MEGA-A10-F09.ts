import { warMegaMenuExample } from '../../lib/mega-menu-example.js';
import {
  megaFromRows,
  megaToRows,
} from '@warlockcode/warui/components/mega-menu/mega-menu-extras.js';

export default warMegaMenuExample(
  'MEGA-A10-F09',
  'Data adapters',
  'Flat rows with parent ids (CMS or database shape) convert to menu items and back without loss.',
  {
    attributes: [],
    setup: (demo) => {
      const { s, log, button, el, stage } = demo;
      void [s, log, button, el, stage];
      const rows = [
        { id: 'docs', parentId: null, label: 'Docs', href: '/docs' },
        { id: 'guide', parentId: 'docs', label: 'Guide', href: '/docs/guide' },
        { id: 'api', parentId: 'docs', label: 'API', href: '/docs/api' },
      ];
      button('Load rows', async () => {
        s.setItems(megaFromRows(rows));
        await s.updateComplete;
        log(`items: ${s.items.length}`);
      });
      button('Export rows', () =>
        log(
          megaToRows(s.items)
            .map((r) => r.label)
            .join(', '),
        ),
      );
    },
    code: "const rows = [\n        { id: 'docs', parentId: null, label: 'Docs', href: '/docs' },\n        { id: 'guide', parentId: 'docs', label: 'Guide', href: '/docs/guide' },\n        { id: 'api', parentId: 'docs', label: 'API', href: '/docs/api' },\n      ];\n      button('Load rows', async () => { s.setItems(megaFromRows(rows)); await s.updateComplete; log(`items: ${s.items.length}`); });\n      button('Export rows', () => log(megaToRows(s.items).map((r) => r.label).join(', ')));",
  },
);
