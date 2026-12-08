import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A04-F10',
  'Events and change details',
  'Events report state, never the password.',
  {
    attributes: [
      ['revealable', true],
      ['strength-meter', true],
    ],
    setup: ({ field, log }) => {
      for (const name of [
        'war-change',
        'war-strength-change',
        'war-visibility-change',
      ])
        field.addEventListener(name, (event) =>
          log(
            `${name} ${JSON.stringify((event as CustomEvent<unknown>).detail)}`,
          ),
        );
    },
  },
);
