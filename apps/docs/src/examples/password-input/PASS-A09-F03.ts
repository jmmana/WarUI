import { passwordDemo } from '../../lib/password-input-demo.js';

export default passwordDemo(
  'PASS-A09-F03',
  'Incremental updates and animation',
  'Typing keeps the same input and meter nodes; only segments change.',
  {
    attributes: [['strength-meter', true]],
    sample: 'abc',
    setup: ({ field, button, log }) => {
      button('Update and compare nodes', () => {
        const before = field.shadowRoot?.querySelector('.meter');
        field.value = 'T7#kq!Vz9m@Lp2xR';
        void field.updateComplete.then(() =>
          log(
            `Same meter node: ${before === field.shadowRoot?.querySelector('.meter')}`,
          ),
        );
      });
    },
  },
);
