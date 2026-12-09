import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A01-F10',
  'Duplicate and ambiguous targets',
  'When two sections share an id, duplicatePolicy picks the first or the last.',
  {
    setup: ({ d, button, el }) => {
      (d.container as HTMLElement).append(
        el('h2', 'Usage (second copy)', { id: 'usage' }),
        el('div', '', { style: 'block-size:16rem' }),
      );
      for (const policy of ['first', 'last'] as const)
        button(policy, () => {
          d.duplicatePolicy = policy;
          d.scrollTo('usage');
        });
    },
    code: "(d.container as HTMLElement).append(el('h2', 'Usage (second copy)', { id: 'usage' }), el('div', '', { style: 'block-size:16rem' }));\nfor (const policy of ['first', 'last'] as const)\n  button(policy, () => { d.duplicatePolicy = policy; d.scrollTo('usage'); });",
  },
);
