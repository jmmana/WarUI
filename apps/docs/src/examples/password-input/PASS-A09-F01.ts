import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A09-F01',
  'Rendering cost and frame budget',
  'Times 50 updates of a field with meter and rules.',
  {
    attributes: [
      ['strength-meter', true],
      ['show-rules', true],
      ['policy', 'strict'],
    ],
    setup: ({ field, button, log }) => {
      button('Measure 50 updates', () => {
        void (async () => {
          const start = performance.now();
          for (let step = 0; step < 50; step++) {
            field.value = `sample-${step}`;
            await field.updateComplete;
          }
          log(`50 updates in ${Math.round(performance.now() - start)} ms`);
        })();
      });
    },
  },
);
