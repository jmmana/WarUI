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
    featureId: 'SLID-A05-F02',
    title: 'Required and error states',
    description:
      'Enforces required selection and displays linked, translatable error messages with configurable validation timing.',
    expectedBehavior:
      'Triggering validation or blurring without a value reveals an announced, linked error message; picking a value clears it.',
    controls: [
      check('required', 'Required', true),
      choice('validateOn', 'Validate on', 'blur', [
        'blur',
        'change',
        'submit',
        'always',
      ]),
    ],
    render(target, { required, validateOn }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Required priority'],
        ['min', '0'],
        ['max', '100'],
        ['required', Boolean(required)],
        ['validate-on', String(validateOn)],
        ['show-value', true],
      ]) as WarSlider;

      const checkBtn = actionButton(doc, 'Report validity', () => {
        el.reportValidity();
      });
      const resetBtn = actionButton(doc, 'Reset', () => {
        el.reset();
      });

      target.append(stack(doc, el, row(doc, checkBtn, resetBtn)));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Required priority'],
      ['min', '0'],
      ['max', '100'],
      ['required', true],
      ['validate-on', 'blur'],
      ['show-value', true],
    ]),
);
