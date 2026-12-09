import { warCarouselExample } from '../../lib/carousel-example.js';

export default warCarouselExample(
  'CARO-A09-F10',
  'Multi-language caption & alt-text resolver (localizedContent)',
  'A caption may hold one string per language; resolveText() picks it for alt text in renderItem. There is no separate localizedContent property.',
  {
    setup: async ({ s, log, button, el }) => {
      const { picture } = await import('../../lib/lightbox-example.js');
      s.replaceChildren();
      s.renderItem = (item) => {
        const figure = el('figure');
        figure.append(
          el('img', '', {
            src: picture('', 20, 480),
            alt: s.resolveText(item.caption),
          }),
          el('figcaption', s.resolveText(item.caption)),
        );
        return figure;
      };
      s.items = [
        {
          id: 'a',
          caption: { en: 'Red dunes', es: 'Dunas rojas', fr: 'Dunes rouges' },
        },
      ];
      for (const lang of ['en', 'es', 'fr'])
        button(lang, async () => {
          s.locale = lang;
          s.requestUpdate();
          await new Promise((done) => setTimeout(done, 100));
          log(`alt: ${s.shadowRoot!.querySelector('img')!.alt}`);
        });
    },
    code: "const { picture } = await import('../../lib/lightbox-example.js');\ns.replaceChildren();\ns.renderItem = (item) => {\n  const figure = el('figure');\n  figure.append(el('img', '', { src: picture('', 20, 480), alt: s.resolveText(item.caption) }), el('figcaption', s.resolveText(item.caption)));\n  return figure;\n};\ns.items = [{ id: 'a', caption: { en: 'Red dunes', es: 'Dunas rojas', fr: 'Dunes rouges' } }];\nfor (const lang of ['en', 'es', 'fr']) button(lang, async () => { s.locale = lang; s.requestUpdate(); await new Promise((done) => setTimeout(done, 100)); log(`alt: ${s.shadowRoot!.querySelector('img')!.alt}`); });",
  },
);
