import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A02-F07',
  'Fixed and sticky targets',
  'A target inside a fixed or sticky area stays highlighted while the page scrolls.',
  {
    setup: ({ s, stage, log, button, el, show }) => {
      const pinned = el('div', 'Sticky toolbar');
      pinned.style.cssText =
        'position:sticky;top:0;border:2px solid;padding:.5rem';
      stage.prepend(pinned);
      s.steps = [
        { title: 'Sticky target', target: pinned, placement: 'bottom' },
      ];
      show();
      button('Measure', () => {
        s.position();
        log(s.getGeometry().holes[0]);
      });
    },
    code: "const pinned = el('div', 'Sticky toolbar');\npinned.style.cssText = 'position:sticky;top:0;border:2px solid;padding:.5rem';\nstage.prepend(pinned);\ns.steps = [{ title: 'Sticky target', target: pinned, placement: 'bottom' }];\nshow();\nbutton('Measure', () => { s.position(); log(s.getGeometry().holes[0]); });",
  },
);
