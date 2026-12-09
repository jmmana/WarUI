import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A04-F11',
  'Imperative API',
  'focus, select, show, hide, generate and clear.',
  {
    sample: 'demo-only-value',
    setup: ({ field, button }) => {
      button('Focus', () => field.focus());
      button('Select', () => field.select());
      button('Show', () => field.show());
      button('Hide', () => field.hide());
      button('Generate', () => field.generate());
      button('Clear', () => field.clear());
    },
  },
);
