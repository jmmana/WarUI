import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A06-F03',
  'Granular CSS Shadow Parts (::part()) styling',
  'The buttons, divider and entries are exposed as ::part().',
  {
    setup: ({ d, stage, button, el }) => {
      stage.append(
        el(
          'style',
          '.parts::part(primary-button){text-transform:uppercase}.parts::part(divider){inline-size:4px}.parts::part(item){letter-spacing:.06em}',
        ),
      );
      button('Toggle part styles', () => d.classList.toggle('parts'));
    },
    code: "stage.append(el('style', '.parts::part(primary-button){text-transform:uppercase}.parts::part(divider){inline-size:4px}.parts::part(item){letter-spacing:.06em}'));\nbutton('Toggle part styles', () => d.classList.toggle('parts'));",
  },
);
