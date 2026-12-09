import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A09-F01',
  'Right-to-left mirroring',
  'Right-to-left mirrors the whole group.',
  {
    attributes: [
      ['label', '\u0627\u0644\u0633\u0639\u0631'],
      ['prefix', '$'],
      ['suffix', '.00'],
      ['action-label', '\u0634\u0631\u0627\u0621'],
    ],
    setup: ({ g, button }) => {
      for (const dir of ['ltr', 'rtl', 'auto'])
        button(dir, () => (g.dir = dir));
    },
    code: "for (const dir of ['ltr', 'rtl', 'auto']) button(dir, () => (g.dir = dir));",
  },
);
