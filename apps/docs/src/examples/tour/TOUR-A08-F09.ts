import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A08-F09',
  'Typography and number styling',
  'Font scale, line height and tabular figures are set by property and token.',
  {
    setup: ({ s, stage, button, show }) => {
      show();
      button('Bigger text', () => (s.fontScale = 1.4));
      button('Tall lines', () => (s.lineHeight = 2));
      button('Serif', () =>
        stage.style.setProperty('--war-font-family', 'serif'),
      );
    },
    code: "show();\nbutton('Bigger text', () => (s.fontScale = 1.4));\nbutton('Tall lines', () => (s.lineHeight = 2));\nbutton('Serif', () => stage.style.setProperty('--war-font-family', 'serif'));",
  },
);
