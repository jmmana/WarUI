import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A07-F07',
  title: 'Plural messages',
  expectedBehavior: 'Attempt texts use plural forms.',
  controls: [],
  attributes: () => [
    ['attempts', '3'],
    ['locale', 'en'],
  ],
  setup: (el, { button }) => {
    el.messages = {
      pinAttemptsLeft: {
        type: 'plural',
        argument: 'n',
        variants: { one: '# try left', other: '# tries left' },
      },
    };
    button('Fail', () => {
      el.state = 'idle';
      setTimeout(() => (el.state = 'error'));
    });
  },
});
