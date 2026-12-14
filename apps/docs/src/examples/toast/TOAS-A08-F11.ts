import { choice, text, toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F11',
  title: 'Progress bar and countdown mirroring',
  description: 'The countdown follows the reading direction.',
  expectedBehavior:
    'In RTL the bar anchors on the right and shrinks leftward; physical-ltr forces left-to-right.',
  controls: [
    choice('dir', 'dir', 'rtl', ['ltr', 'rtl']),
    choice('direction', 'progressDirection', 'drain', ['drain', 'fill']),
    choice('axis', 'progressAxis', 'inline', ['inline', 'physical-ltr']),
    text('duration', 'Duration (ms)', '6000'),
  ],
  code: '<war-toaster progress="bar" progress-direction="drain" progress-axis="inline"></war-toaster>',
  run({ toast, button, region, values }) {
    region.setAttribute('dir', String(values.dir));
    region.setAttribute('progress', 'bar');
    region.setAttribute('progress-direction', String(values.direction));
    region.setAttribute('progress-axis', String(values.axis));
    button('Show toast', () =>
      toast('Countdown', { duration: Number(values.duration) }),
    );
  },
});
