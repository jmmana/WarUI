import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A02-F01',
  'Overlay with spotlight cut-out',
  'The page is dimmed with a hole around the target; padding is adjustable and the overlay can be off.',
  {
    setup: ({ s, log, button, show }) => {
      show();
      button('Padding 24', () => {
        s.spotlightPadding = 24;
        s.updateComplete.then(() => log(s.getGeometry().holes[0]));
      });
      button('Toggle overlay', () => {
        s.overlay = !s.overlay;
        log(`overlay ${s.overlay}`);
      });
    },
    code: "show();\nbutton('Padding 24', () => { s.spotlightPadding = 24; s.updateComplete.then(() => log(s.getGeometry().holes[0])); });\nbutton('Toggle overlay', () => { s.overlay = !s.overlay; log(`overlay ${s.overlay}`); });",
  },
);
