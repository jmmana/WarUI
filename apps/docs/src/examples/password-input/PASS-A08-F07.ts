import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A08-F07',
  'Server-side rendering and hydration',
  'Server markup upgrades in place and keeps its attributes.',
  {
    setup: ({ field, target }) => {
      const server = target.ownerDocument.createElement('div');
      server.innerHTML =
        '<war-password-input label="From server markup" strength-meter revealable></war-password-input>';
      field.replaceWith(server);
    },
  },
);
