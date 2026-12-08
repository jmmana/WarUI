import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A04-F04',
  'Dynamic content and mutations',
  'observe-mutations follows content that loads later.',
  {
    setup: ({ d, button, el }) => {
      d.observeMutations = true;
      let n = 0;
      button('Load more content', () => {
        const id = `more-${++n}`;
        d.items = [...(d.items ?? []), { id, label: `More ${n}` }];
        (d.container as HTMLElement).append(
          el('h2', `More ${n}`, { id }),
          el('div', '', { style: 'block-size:12rem' }),
        );
      });
    },
    code: "d.observeMutations = true;\nlet n = 0;\nbutton('Load more content', () => {\n  const id = `more-${++n}`;\n  d.items = [...(d.items ?? []), { id, label: `More ${n}` }];\n  (d.container as HTMLElement).append(el('h2', `More ${n}`, { id }), el('div', '', { style: 'block-size:12rem' }));\n});",
  },
);
