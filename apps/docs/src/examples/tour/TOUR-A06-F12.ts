import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A06-F12',
  'Dynamic text and variables',
  'Variables fill step text, with fallbacks.',
  {
    setup: ({ s, button }) => {
      s.steps = [
        { title: 'Hello {name|there}', text: 'You have {count} new messages.' },
      ];
      button('With values', () => {
        s.variables = { name: 'Ana', count: 1200 };
        s.start();
      });
      button('Without name', () => {
        s.variables = { count: 0 };
        s.start();
      });
    },
    code: "s.steps = [{ title: 'Hello {name|there}', text: 'You have {count} new messages.' }];\nbutton('With values', () => { s.variables = { name: 'Ana', count: 1200 }; s.start(); });\nbutton('Without name', () => { s.variables = { count: 0 }; s.start(); });",
  },
);
