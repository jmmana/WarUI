import { warMegaMenuExample } from '../../lib/mega-menu-example.js';

export default warMegaMenuExample(
  'MEGA-A05-F08',
  'Localised menus and content',
  'Takes labels, descriptions and links per language with fallback to a default, switching without reloading and keeping the open state. Missing texts are reported.',
  {
    setup: async (demo) => {
      const { s, log, button } = demo;
      s.items = [
        {
          id: 'p',
          label: { en: 'Products', es: 'Productos' },
          sections: [
            {
              heading: { en: 'Cloud', es: 'Nube' },
              links: [
                { label: { en: 'Servers', es: 'Servidores' }, href: '/s' },
              ],
            },
          ],
        },
        { id: 'h', label: { en: 'Help', es: 'Ayuda', fr: 'Aide' }, href: '/h' },
      ];
      for (const l of ['en', 'es', 'fr', 'de'])
        button(l, async () => {
          s.locale = l;
          await s.updateComplete;
          log(
            `${l}: ${[...s.shadowRoot!.querySelectorAll('.items .item')].map((i) => i.textContent?.trim().replace(/\s*▾/, '')).join(', ')}`,
          );
        });
    },
    code: "s.items = [{ id: 'p', label: { en: 'Products', es: 'Productos' }, sections: [{ heading: { en: 'Cloud', es: 'Nube' }, links: [{ label: { en: 'Servers', es: 'Servidores' }, href: '/s' }] }] }, { id: 'h', label: { en: 'Help', es: 'Ayuda', fr: 'Aide' }, href: '/h' }];\nfor (const l of ['en', 'es', 'fr', 'de']) button(l, async () => { s.locale = l; await s.updateComplete; log(`${l}: ${[...s.shadowRoot!.querySelectorAll('.items .item')].map((i) => i.textContent?.trim().replace(/\\s*\u25be/, '')).join(', ')}`); });",
  },
);
