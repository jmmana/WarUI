import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A03-F10',
  'Scrolling inside nested layouts',
  'A section inside its own scrolling panel is revealed as well.',
  {
    setup: ({ d, button, el }) => {
      const panel = el('div', '', {
        style: 'block-size:6rem;overflow:auto;border:1px dashed',
      });
      panel.append(
        el('div', 'panel text', { style: 'block-size:10rem' }),
        el('h3', 'Inside a panel', { id: 'nested' }),
        el('div', '', { style: 'block-size:8rem' }),
      );
      (d.container as HTMLElement).append(panel);
      d.items = [...(d.items ?? []), { id: 'nested', label: 'Inside a panel' }];
      button('Go to the nested section', () => d.scrollTo('nested'));
    },
    code: "const panel = el('div', '', { style: 'block-size:6rem;overflow:auto;border:1px dashed' });\npanel.append(el('div', 'panel text', { style: 'block-size:10rem' }), el('h3', 'Inside a panel', { id: 'nested' }), el('div', '', { style: 'block-size:8rem' }));\n(d.container as HTMLElement).append(panel);\nd.items = [...(d.items ?? []), { id: 'nested', label: 'Inside a panel' }];\nbutton('Go to the nested section', () => d.scrollTo('nested'));",
  },
);
