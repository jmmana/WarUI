import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A01-F05',
  'Step ids and stable keys',
  'Events carry stable step ids, so reordering does not lose the place; duplicates are reported.',
  {
    setup: ({ s, log, button, show }) => {
      show();
      button('Next', () => s.next());
      button('Reorder and go to "save"', () => {
        s.steps = [...s.steps].reverse();
        log(`goTo save: ${s.goTo('save')}`);
      });
      button('Add duplicate id', () => {
        s.steps = [...s.steps, { id: 'save', title: 'Copy' }];
        log(s.validate());
      });
    },
    code: "show();\nbutton('Next', () => s.next());\nbutton('Reorder and go to \"save\"', () => { s.steps = [...s.steps].reverse(); log(`goTo save: ${s.goTo('save')}`); });\nbutton('Add duplicate id', () => { s.steps = [...s.steps, { id: 'save', title: 'Copy' }]; log(s.validate()); });",
  },
);
