import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A04-F08',
  'Dirty tracking and reset',
  'Dirty state shows and reset restores the initial value.',
  {
    attributes: [
      ['label', 'Name'],
      ['default-value', 'Ada'],
    ],
    setup: ({ g, log, button }) => {
      g.addEventListener('war-input', () => log(`dirty ${g.dirty}`));
      button('reset()', () => {
        g.reset();
        log(`value ${g.value}`);
      });
    },
    code: "g.addEventListener('war-input', () => log(`dirty ${g.dirty}`));\nbutton('reset()', () => { g.reset(); log(`value ${g.value}`); });",
  },
);
