import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A06-F05',
  'Exposed parts',
  'The list and links are exposed as ::part().',
  {
    setup: ({ d, stage, button, el }) => {
      stage.append(
        el(
          'style',
          '.parts::part(list){border-inline-start-style:dashed}.parts::part(link){text-transform:uppercase}',
        ),
      );
      button('Toggle part styles', () => d.classList.toggle('parts'));
    },
    code: "stage.append(el('style', '.parts::part(list){border-inline-start-style:dashed}.parts::part(link){text-transform:uppercase}'));\nbutton('Toggle part styles', () => d.classList.toggle('parts'));",
  },
);
