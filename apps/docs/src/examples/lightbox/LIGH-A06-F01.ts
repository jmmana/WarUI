import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A06-F01',
  'Items from markup and data',
  'The set comes from data or from the links in your page.',
  {
    setup: ({ s, stage, log, button, el }) => {
      const gallery = el('div');
      for (const item of s.items.slice(0, 2)) {
        const link = el('a', '', {
          href: item.src!,
          'data-title': `Link: ${item.title}`,
        });
        link.append(
          el('img', '', { src: item.src!, alt: item.alt!, width: '90' }),
        );
        gallery.append(link);
      }
      stage.append(gallery);
      button('fromLinks()', () => {
        log(`${s.fromLinks(gallery).length} items from links`);
        s.open(0);
      });
    },
    code: "const gallery = el('div');\nfor (const item of s.items.slice(0, 2)) { const link = el('a', '', { href: item.src!, 'data-title': `Link: ${item.title}` }); link.append(el('img', '', { src: item.src!, alt: item.alt!, width: '90' })); gallery.append(link); }\nstage.append(gallery);\nbutton('fromLinks()', () => { log(`${s.fromLinks(gallery).length} items from links`); s.open(0); });",
  },
);
