import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A08-F05',
  'Exposed parts',
  'Style exposed parts from outside with ::part().',
  {
    setup: ({ s, stage, button, el }) => {
      stage.append(
        el(
          'style',
          '.parts::part(list){border-width:3px}.parts::part(option){letter-spacing:.05em}.parts::part(label){text-transform:uppercase}',
        ),
      );
      button('Toggle part styles', () => {
        s.classList.toggle('parts');
      });
    },
    code: "stage.append(el('style', '.parts::part(list){border-width:3px}.parts::part(option){letter-spacing:.05em}.parts::part(label){text-transform:uppercase}'));\nbutton('Toggle part styles', () => { s.classList.toggle('parts'); });",
  },
);
