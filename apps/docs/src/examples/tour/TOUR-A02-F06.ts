import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A02-F06',
  'Scroll into view',
  'The target is scrolled into view before the step, without animation under reduced motion.',
  {
    setup: ({ s, stage, log, button, el }) => {
      const box = el('div');
      box.style.cssText = 'block-size:6rem;overflow:auto;border:1px solid';
      const far = el('p', 'Deep target');
      box.append(
        el('p', 'Scroll area'),
        el('div', '', { style: 'block-size:20rem' }),
        far,
      );
      stage.append(box);
      s.scrollIntoViewOnStep = true;
      s.steps = [{ title: 'Deep in a scroll box', target: far }];
      button('Show step', () => {
        s.start();
        setTimeout(() => log(`scrollTop ${box.scrollTop}`), 600);
      });
      button('Reduced motion', () => (s.motion = 'reduce'));
    },
    code: "const box = el('div');\nbox.style.cssText = 'block-size:6rem;overflow:auto;border:1px solid';\nconst far = el('p', 'Deep target');\nbox.append(el('p', 'Scroll area'), el('div', '', { style: 'block-size:20rem' }), far);\nstage.append(box);\ns.scrollIntoViewOnStep = true;\ns.steps = [{ title: 'Deep in a scroll box', target: far }];\nbutton('Show step', () => { s.start(); setTimeout(() => log(`scrollTop ${box.scrollTop}`), 600); });\nbutton('Reduced motion', () => (s.motion = 'reduce'));",
  },
);
