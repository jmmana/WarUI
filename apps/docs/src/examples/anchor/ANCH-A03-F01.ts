import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A03-F01',
  'Smooth scrolling',
  'Scrolling glides with a chosen duration and easing.',
  {
    setup: ({ d, button }) => {
      d.duration = 900;
      for (const easing of ['linear', 'ease-out', 'ease-in-out'] as const)
        button(easing, () => {
          d.easing = easing;
          (d.container as HTMLElement).scrollTop = 0;
          d.scrollTo('reference');
        });
      button('instant', () => {
        d.behavior = 'instant';
        d.scrollTo('usage');
      });
    },
    code: "d.duration = 900;\nfor (const easing of ['linear', 'ease-out', 'ease-in-out'] as const)\n  button(easing, () => { d.easing = easing; (d.container as HTMLElement).scrollTop = 0; d.scrollTo('reference'); });\nbutton('instant', () => { d.behavior = 'instant'; d.scrollTo('usage'); });",
  },
);
