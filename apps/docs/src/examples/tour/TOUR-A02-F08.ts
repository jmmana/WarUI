import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A02-F08',
  'Overlay interaction and dismissal',
  'Clicking the overlay can do nothing, advance or close; Escape can be disabled.',
  {
    setup: ({ s, log, button, show }) => {
      show();
      for (const choice of ['none', 'next', 'close'] as const)
        button(`Overlay click: ${choice}`, () => (s.overlayClick = choice));
      button('Toggle Escape', () => {
        s.closeOnEsc = !s.closeOnEsc;
        log(`closeOnEsc ${s.closeOnEsc}`);
      });
    },
    code: "show();\nfor (const choice of ['none', 'next', 'close'] as const) button(`Overlay click: ${choice}`, () => (s.overlayClick = choice));\nbutton('Toggle Escape', () => { s.closeOnEsc = !s.closeOnEsc; log(`closeOnEsc ${s.closeOnEsc}`); });",
  },
);
