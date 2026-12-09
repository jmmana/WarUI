import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A08-F05',
  'Exposed parts',
  'Named parts can be styled from the page.',
  {
    setup: ({ stage, button, el, show }) => {
      const style = el(
        'style',
        `.${stage.className} war-tour::part(popover) { border: 3px dashed rebeccapurple; }`,
      );
      stage.append(style);
      show();
      button('Remove page styles', () => style.remove());
    },
    code: "const style = el('style', `.${stage.className} war-tour::part(popover) { border: 3px dashed rebeccapurple; }`);\nstage.append(style);\nshow();\nbutton('Remove page styles', () => style.remove());",
  },
);
