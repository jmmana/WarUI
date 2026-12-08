import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A05-F10',
  'Reduced motion',
  'motion="reduce" removes scroll animation.',
  {
    setup: ({ d, button }) => {
      d.duration = 1000;
      button('reduce', () => {
        d.motion = 'reduce';
        d.scrollTo('reference');
      });
      button('full', () => {
        d.motion = 'full';
        d.scrollTo('introduction');
      });
    },
    code: "d.duration = 1000;\nbutton('reduce', () => { d.motion = 'reduce'; d.scrollTo('reference'); });\nbutton('full', () => { d.motion = 'full'; d.scrollTo('introduction'); });",
  },
);
