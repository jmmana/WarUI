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
    featureId: 'SLID-A05-F03',
    title: 'Custom validation rules',
    description:
      'Runs synchronous and asynchronous custom validators with severity levels and combines them with built-in constraints.',
    expectedBehavior:
      'Exceeding the budget limit triggers custom error messages; async rules resolve without blocking interaction.',
    controls: [
      choice('limit', 'Budget limit', '60', ['40', '60', '80']),
    ],
    render(target, { limit }) {
      const doc = target.ownerDocument;
      const cap = Number(limit);
      const el = slider(doc, '', [
        ['label', 'Monthly allocation'],
        ['min', '0'],
        ['max', '100'],
        ['value', '50'],
        ['validate-on', 'change'],
        ['show-value', true],
      ]) as WarSlider;

      el.validators = [
        (_val, raw) =>
          raw > cap ? `Cannot exceed budget cap of ${cap}.` : true,
        async (_val, raw) => {
          await new Promise((r) => setTimeout(r, 80));
          return raw >= cap - 10 && raw <= cap
            ? {
                valid: false,
                message: 'Approaching budget limit.',
                severity: 'warning',
              }
            : true;
        },
      ];

      const out = readout(doc, `Budget cap: ${cap}`);
      const validateBtn = actionButton(doc, 'Validate now', () => {
        void el.validate({ show: true }).then((ok) => {
          out.textContent = ok
            ? 'Valid allocation.'
            : `Invalid: ${el.validationErrors.join(' ')}`;
        });
      });

      target.append(stack(doc, el, row(doc, validateBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Monthly allocation'],
      ['min', '0'],
      ['max', '100'],
      ['value', '50'],
      ['validate-on', 'change'],
      ['show-value', true],
    ]),
);
