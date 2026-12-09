import { warTourExample } from '../../lib/tour-example.js';

export default warTourExample(
  'TOUR-A08-F10',
  'Custom templates and slots',
  'Named slots replace default content while keeping behaviour.',
  {
    setup: ({ s, button, el, show }) => {
      s.steps = [];
      s.append(
        el('p', 'Custom empty message', { slot: 'empty' }),
        el('small', 'Custom help text', { slot: 'tooltip' }),
      );
      show();
      button('Give it steps', () => {
        s.steps = [{ title: 'Now with steps' }];
        s.stop();
        show();
      });
    },
    code: "s.steps = [];\ns.append(el('p', 'Custom empty message', { slot: 'empty' }), el('small', 'Custom help text', { slot: 'tooltip' }));\nshow();\nbutton('Give it steps', () => { s.steps = [{ title: 'Now with steps' }]; s.stop(); show(); });",
  },
);
