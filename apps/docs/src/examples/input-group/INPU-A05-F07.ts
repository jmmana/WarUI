import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A05-F07',
  'Date and time input',
  'Typed and picked dates stay in sync.',
  {
    attributes: [
      ['label', 'Due date'],
      ['pattern', 'date'],
    ],
    setup: ({ g, log, button }) => {
      g.addEventListener('war-change', () => log(g.values));
      button('Set 2026-03-09', () => {
        g.setValue('text', '2026-03-09');
      });
    },
    code: "g.addEventListener('war-change', () => log(g.values));\nbutton('Set 2026-03-09', () => { g.setValue('text', '2026-03-09'); });",
  },
);
