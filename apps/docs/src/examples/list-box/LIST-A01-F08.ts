import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A01-F08',
  'Highlighting and match emphasis',
  'Matching characters are emphasised in the chosen style.',
  {
    attributes: [
      ['label', 'Highlight'],
      ['highlight', 'an'],
    ],
    setup: ({ s, button }) => {
      for (const style of ['mark', 'bold', 'underline'] as const)
        button(style, () => {
          s.matchStyle = style;
        });
    },
    code: "for (const style of ['mark', 'bold', 'underline'] as const) button(style, () => { s.matchStyle = style; });",
  },
);
