import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A05-F03',
  'Progress rewards and celebration',
  'Finishing shows a short celebration, still under reduced motion.',
  {
    setup: ({ s, button }) => {
      s.celebrate = true;
      button('Finish a tour', () => {
        s.start();
        s.goTo(2);
        s.next();
      });
      button('Reduced motion', () => (s.motion = 'reduce'));
    },
    code: "s.celebrate = true;\nbutton('Finish a tour', () => { s.start(); s.goTo(2); s.next(); });\nbutton('Reduced motion', () => (s.motion = 'reduce'));",
  },
);
