import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A07-F03',
  'Locale-aware item ordering',
  'When sorting is enabled, the component can use locale-specific collation rules so that alphabetical order respects the user\u2019s language.',
  {
    setup: async (demo) => {
      const { s, log, button, el } = demo;
      await s.updateComplete;
      s.replaceChildren(
        ...['Zebra', 'Árbol', 'Ñandú', 'Casa', 'Oso', 'Ala'].map((t) =>
          el('article', t, { 'data-key': t }),
        ),
      );
      s.sortBy = 'title';
      button('Spanish order', () => {
        s.locale = 'es';
        s.layout();
        log(s.asText().join(', '));
      });
      button('Swedish order', () => {
        s.locale = 'sv';
        s.layout();
        log(s.asText().join(', '));
      });
    },
    code: "await s.updateComplete;\ns.replaceChildren(...['Zebra', '\u00c1rbol', '\u00d1and\u00fa', 'Casa', 'Oso', 'Ala'].map((t) => el('article', t, { 'data-key': t })));\ns.sortBy = 'title';\nbutton('Spanish order', () => { s.locale = 'es'; s.layout(); log(s.asText().join(', ')); });\nbutton('Swedish order', () => { s.locale = 'sv'; s.layout(); log(s.asText().join(', ')); });",
  },
);
