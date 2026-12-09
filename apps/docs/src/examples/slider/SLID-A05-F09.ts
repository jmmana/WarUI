import type { WarSlider } from '@warlockcode/warui';
import {
  actionButton,
  check,
  choice,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A05-F09',
    title: 'Submission and busy state',
    description:
      'Hooks into async submission with a locked busy state, success/failure feedback, cancel, and retry.',
    expectedBehavior:
      'Saving locks the slider with a busy indicator; failures show an alert with a Retry button that re-runs submission.',
    controls: [
      choice('delay', 'Save delay (ms)', '400', ['200', '400', '800']),
      check('failFirst', 'Simulate failure once', false),
    ],
    render(target, { delay, failFirst }) {
      const doc = target.ownerDocument;
      const ms = Number(delay);
      let remainingFailures = failFirst ? 1 : 0;

      const el = slider(doc, '', [
        ['label', 'Target temperature'],
        ['min', '16'],
        ['max', '30'],
        ['value', '22'],
        ['show-value', true],
      ]) as WarSlider;

      el.onSubmit = async () => {
        await new Promise((r) => setTimeout(r, ms));
        if (remainingFailures > 0) {
          remainingFailures -= 1;
          throw new Error('Server temporarily unavailable.');
        }
      };

      const saveBtn = actionButton(doc, 'Save', () => {
        void el.submit();
      });
      const cancelBtn = actionButton(doc, 'Cancel', () => {
        el.cancelSubmit();
      });

      target.append(stack(doc, el, row(doc, saveBtn, cancelBtn)));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Target temperature'],
      ['min', '16'],
      ['max', '30'],
      ['value', '22'],
      ['busy', false],
      ['show-value', true],
    ]),
);
