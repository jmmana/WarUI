import { pinInputDemo } from '../../lib/pin-input-demo.js';

export default pinInputDemo({
  featureId: 'PINI-A05-F02',
  title: 'Keyboard map',
  expectedBehavior: 'Every key and its action is listed.',
  controls: [],
  attributes: () => [
    ['label', 'Verification code'],
    ['value', '123'],
  ],
  setup: (el, { say, button }) => {
    button('Show keys', () =>
      say(
        el.keymap
          .map(
            (k: { keys: string; action: string }) => `${k.keys}: ${k.action}`,
          )
          .join('\n'),
      ),
    );
  },
});
