import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A01-F01',
  'Steps from data',
  'An ordered array of steps drives the tour; assigning a new array takes effect on the next step.',
  {
    setup: ({ s, log, button, show }) => {
      show();
      button('Next', () => s.next());
      button('Replace steps', () => {
        s.steps = [
          ...s.steps,
          { id: 'extra', title: 'Extra step', text: 'Added while running.' },
        ];
        log(`${s.getState().count} steps`);
      });
    },
    code: "show();\nbutton('Next', () => s.next());\nbutton('Replace steps', () => { s.steps = [...s.steps, { id: 'extra', title: 'Extra step', text: 'Added while running.' }]; log(`${s.getState().count} steps`); });",
  },
);
