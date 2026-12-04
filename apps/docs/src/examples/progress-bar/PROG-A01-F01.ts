import { output, progressBarExample } from '../../lib/progress-bar-example.js';

export default progressBarExample({
  featureId: 'PROG-A01-F01',
  title: 'Determinate value',
  expectedBehavior:
    'Change the upload value. The fill follows it. Values below zero or above 100 are clamped and reported.',
  attributes: [
    ['value', '70'],
    ['label', 'Upload progress'],
  ],
  controls: [
    { name: 'value', label: 'Upload value', type: 'number', default: 70 },
  ],
  api: [
    {
      kind: 'Properties',
      name: 'value, min, max',
      type: 'number',
      description: 'The input and accepted range.',
    },
    {
      kind: 'Event',
      name: 'war-progress-invalid',
      description: 'Reports an invalid or clamped input.',
    },
  ],
  setup(bar, target, values) {
    const result = output(target);
    bar.addEventListener('war-progress-invalid', ({ detail }) => {
      result.value = `Received ${detail.input}. Applied ${detail.value ?? 'unknown'}.`;
    });
    bar.value = Number(values.value ?? 70);
  },
  code: 'bar.addEventListener("war-progress-invalid", ({ detail }) => console.log(detail));\nbar.value = 120;',
});
