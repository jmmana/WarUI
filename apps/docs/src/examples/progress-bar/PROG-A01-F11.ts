import { progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample(
  'PROG-A01-F11',
  'Monotonic and reversible values',
  'Monotonic mode refuses a backward programmatic update with a warning; disabling it permits a reversal.',
  [
    { name: 'monotonic', label: 'Monotonic', type: 'checkbox', default: true },
  ],
  [['value', '70'], ['monotonic', true]],
  {
    attributes: () => [['value', '70']],
    props: (values) => ({ monotonic: Boolean(values.monotonic) }),
    wire: (element, output) => {
      const button = element.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = 'Set value to 30';
      button.addEventListener('click', () => {
        void element.setValue(30);
        output.textContent = 'Backward update requested.';
      });
      element.after(button);
    },
  },
);
