import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A01-F15',
  'Nested masonry support',
  'A masonry item may itself contain another WarMasonry instance. The parent packing algorithm treats the nested masonry as a single variable-height block while the inner instance packs independently.',
  {
    attributes: [['columns', '2']],
    setup: async (demo) => {
      const { s, log, button, el, make } = demo;
      await s.updateComplete;
      const inner = make({ columns: '2', gap: '6' });
      inner.replaceChildren(
        ...[40, 70, 30, 55].map((h, i) => {
          const c = el('div', `inner ${i + 1}`);
          c.style.minBlockSize = `${h}px`;
          return c;
        }),
      );
      const host = el('article', 'Outer card with its own masonry');
      host.append(inner);
      s.append(host);
      s.layout();
      button('Make the inner one taller', () => {
        inner.append(el('div', 'more', { style: 'min-block-size:120px' }));
        inner.layout();
        log('outer re-packs when the inner item height changes');
      });
    },
    code: "await s.updateComplete;\nconst inner = make({ columns: '2', gap: '6' });\ninner.replaceChildren(...[40, 70, 30, 55].map((h, i) => { const c = el('div', `inner ${i + 1}`); c.style.minBlockSize = `${h}px`; return c; }));\nconst host = el('article', 'Outer card with its own masonry');\nhost.append(inner);\ns.append(host);\ns.layout();\nbutton('Make the inner one taller', () => { inner.append(el('div', 'more', { style: 'min-block-size:120px' })); inner.layout(); log('outer re-packs when the inner item height changes'); });",
  },
);
