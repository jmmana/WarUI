import type { WarSlider } from '@warlockcode/warui';
import {
  actionButton,
  choice,
  readout,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A05-F01',
    title: 'Native form participation',
    description:
      'Participates in native forms with name, reset, disabled exclusion, and configurable submission serialization.',
    expectedBehavior:
      'Submitting the form shows the posted name/value pair in the chosen format; reset restores the default value.',
    controls: [
      choice('submitAs', 'Submit as', 'string', [
        'string',
        'number',
        'percentage',
        'json',
      ]),
    ],
    render(target, { submitAs }) {
      const doc = target.ownerDocument;
      const form = doc.createElement('form');
      const el = slider(doc, '', [
        ['name', 'level'],
        ['label', 'Output level'],
        ['min', '0'],
        ['max', '200'],
        ['default-value', '60'],
        ['submit-as', String(submitAs)],
        ['show-value', true],
      ]) as WarSlider;
      const out = readout(doc, 'Posted value: submit the form to inspect.');

      const submitBtn = doc.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.textContent = 'Submit form';

      const resetBtn = actionButton(doc, 'Reset form', () => {
        form.reset();
        el.formResetCallback();
        out.textContent = `Reset to ${el.getFormValue()}`;
      });

      form.addEventListener('submit', (event) => {
        event.preventDefault();
        out.textContent = `Posted level=${el.getFormValue()}`;
      });

      form.append(stack(doc, el, row(doc, submitBtn, resetBtn), out));
      target.append(form);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['name', 'level'],
      ['label', 'Output level'],
      ['min', '0'],
      ['max', '200'],
      ['default-value', '60'],
      ['submit-as', 'percentage'],
      ['show-value', true],
    ]),
);
