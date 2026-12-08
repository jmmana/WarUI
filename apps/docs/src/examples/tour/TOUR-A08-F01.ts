import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A08-F01',
  'Design tokens',
  'Named tokens restyle the element from the page, with no extra specificity.',
  {
    setup: ({ stage, button, show }) => {
      stage.style.setProperty('--war-color-primary', 'rebeccapurple');
      stage.style.setProperty('--war-radius-md', '1rem');
      stage.style.setProperty('--war-tour-width', '24rem');
      show();
      button('Reset tokens', () => stage.removeAttribute('style'));
    },
    code: "stage.style.setProperty('--war-color-primary', 'rebeccapurple');\nstage.style.setProperty('--war-radius-md', '1rem');\nstage.style.setProperty('--war-tour-width', '24rem');\nshow();\nbutton('Reset tokens', () => stage.removeAttribute('style'));",
  },
);
