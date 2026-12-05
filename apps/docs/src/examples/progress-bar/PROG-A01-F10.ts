import { progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample(
  'PROG-A01-F10',
  'Value smoothing and throttling',
  'Animated fill smooths accepted updates, small changes are ignored and programmatic updates are rate-limited.',
  [
    { name: 'throttle', label: 'Minimum update interval (ms)', type: 'number', default: 300, min: 0, max: 1000 },
    { name: 'min-change', label: 'Minimum change', type: 'number', default: 2, min: 0, max: 20 },
  ],
  [['value', '25'], ['smoothing', '180']],
  {
    attributes: (values) => [
      ['throttle', String(values.throttle ?? 300)],
      ['min-change', String(values['min-change'] ?? 2)],
    ],
    wire: (element, output) => {
      const button = element.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = 'Add a small update';
      button.addEventListener('click', () => {
        void element.increment(1);
        output.textContent = 'Update requested through increment().';
      });
      element.after(button);
    },
  },
);
