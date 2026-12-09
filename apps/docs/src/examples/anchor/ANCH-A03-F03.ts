import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A03-F03',
  'Sticky and affix positioning',
  'affix keeps the list in view while its container scrolls.',
  {
    setup: ({ d, stage, el }) => {
      const box = el('div', '', {
        style:
          'block-size:16rem;overflow:auto;order:3;inline-size:14rem;border:1px dashed',
      });
      stage.append(box);
      box.append(
        d,
        el('div', 'scroll this box: the list stays at the top', {
          style: 'block-size:40rem',
        }),
      );
      d.affix = true;
      d.offsetTop = 8;
    },
    code: "const box = el('div', '', { style: 'block-size:16rem;overflow:auto;order:3;inline-size:14rem;border:1px dashed' });\nstage.append(box);\nbox.append(d, el('div', 'scroll this box: the list stays at the top', { style: 'block-size:40rem' }));\nd.affix = true;\nd.offsetTop = 8;",
  },
);
