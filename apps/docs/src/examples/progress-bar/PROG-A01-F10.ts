import {
  button,
  output,
  progressBarExample,
} from '../../lib/progress-bar-example.js';

export default progressBarExample({
  featureId: 'PROG-A01-F10',
  title: 'Smoothing and throttling',
  expectedBehavior:
    'Start a short burst of noisy updates. Small changes are dropped. Adjust the minimum time between updates and see the number of applied changes.',
  attributes: [
    ['value', '0'],
    ['smoothing', '3'],
    ['throttle', '120'],
  ],
  controls: [
    {
      name: 'throttle',
      label: 'Minimum update interval in ms',
      type: 'number',
      default: 120,
      min: 0,
      max: 1000,
    },
  ],
  api: [
    {
      kind: 'Properties',
      name: 'smoothing, throttle',
      type: 'number',
      description:
        'Minimum value delta in range units and minimum update interval in milliseconds.',
    },
  ],
  setup(bar, target, values) {
    bar.throttle = Number(values.throttle ?? 120);
    const result = output(target);
    let handle: ReturnType<typeof setInterval> | undefined;
    let applied = 0;
    bar.addEventListener('war-progress-change', () => {
      result.value = `Applied changes: ${++applied}`;
    });
    button(target, 'Start update burst', () => {
      clearInterval(handle);
      applied = 0;
      void bar.reset();
      let tick = 0;
      handle = setInterval(() => {
        if (!bar.isConnected || tick === 40) {
          clearInterval(handle);
          return;
        }
        bar.value = ++tick * 2;
      }, 12);
    });
  },
  code: 'bar.smoothing = 3;\nbar.throttle = 120;\nstream.onprogress = (value) => { bar.value = value; };',
});
