import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A05-F06',
  'Information panel and metadata',
  'A panel lists chosen details of the slide.',
  {
    attributes: [
      ['mode', 'dock'],
      ['info-panel', true],
    ],
    setup: ({ s }) => {
      s.items = s.items.map((item, i) => ({
        ...item,
        author: 'WarUI',
        date: `2026-0${i + 1}-15`,
      }));
      s.infoFields = ['title', 'author', 'date', 'caption'];
      s.toolbarItems = ['info'];
    },
    code: "s.items = s.items.map((item, i) => ({ ...item, author: 'WarUI', date: `2026-0${i + 1}-15` }));\ns.infoFields = ['title', 'author', 'date', 'caption'];\ns.toolbarItems = ['info'];",
  },
);
