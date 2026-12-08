import { warLightboxExample } from '../../lib/lightbox-example.js';

export default warLightboxExample(
  'LIGH-A08-F05',
  'Exposed parts',
  'Style the exposed parts from outside.',
  {
    setup: ({ s, stage, button, el }) => {
      stage.append(
        el(
          'style',
          '.lb-parts::part(stage){border-block:3px dashed}.lb-parts::part(toolbar){text-transform:uppercase}',
        ),
      );
      button('Toggle part styles', () => {
        s.classList.toggle('lb-parts');
        s.open();
      });
    },
    code: "stage.append(el('style', '.lb-parts::part(stage){border-block:3px dashed}.lb-parts::part(toolbar){text-transform:uppercase}'));\nbutton('Toggle part styles', () => { s.classList.toggle('lb-parts'); s.open(); });",
  },
);
