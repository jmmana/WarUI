import { warDropdownButtonExample } from '../../lib/dropdown-button-example.js';

export default warDropdownButtonExample(
  'DROPD-A06-F05',
  'Exposed parts',
  'The button, panel and entries are exposed as ::part().',
  {
    setup: ({ d, stage, button, el }) => {
      stage.append(
        el(
          'style',
          '.parts::part(trigger-button){text-transform:uppercase}.parts::part(item){letter-spacing:.08em}',
        ),
      );
      button('Toggle part styles', () => d.classList.toggle('parts'));
    },
    code: "stage.append(el('style', '.parts::part(trigger-button){text-transform:uppercase}.parts::part(item){letter-spacing:.08em}'));\nbutton('Toggle part styles', () => d.classList.toggle('parts'));",
  },
);
