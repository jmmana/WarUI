import {
  button,
  output,
  progressBarExample,
} from '../../lib/progress-bar-example.js';

export default progressBarExample({
  featureId: 'PROG-A01-F07',
  title: 'Error and failed state',
  expectedBehavior:
    'Fail an upload at 42%. Error text and an icon appear while its fill remains. Retry returns to active progress and notifies the host.',
  attributes: [
    ['value', '42'],
    ['error-message', 'Upload interrupted'],
  ],
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'status',
      description: 'Use error to show failure without losing the value.',
    },
    {
      kind: 'Method',
      name: 'retry()',
      description:
        'Emits a cancelable retry request and returns to active progress.',
    },
  ],
  setup(bar, target) {
    const result = output(target);
    bar.addEventListener('war-progress-retry', () => {
      result.value = 'Retry requested';
    });
    button(target, 'Fail upload', () => {
      void bar.fail();
    });
  },
  code: 'await bar.fail("Upload interrupted");\nbar.addEventListener("war-progress-retry", restartUpload);',
});
