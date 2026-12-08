import type { WarSlider } from '@warlockcode/warui';
import {
  check,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A07-F01',
    title: 'Role and accessible name',
    description:
      'Gives the slider thumb role="slider", computes its accessible name from label, aria-label, aria-labelledby, or title, and links value, marks, and tooltip in aria-describedby.',
    expectedBehavior:
      'Toggling label options updates the computed accessible name and linked description readout immediately.',
    controls: [
      check('hasLabel', 'Show visible label', true),
      check('useAriaLabel', 'Set aria-label override', false),
    ],
    render(target, { hasLabel, useAriaLabel }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', hasLabel ? 'Output level' : ''],
        ['min', '0'],
        ['max', '100'],
        ['value', '50'],
        ['tooltip', 'always'],
        ['tooltip-format', 'Output {value}%'],
        ['show-value', true],
      ]) as WarSlider;
      if (useAriaLabel) {
        el.ariaLabel = 'Master output gain';
      } else if (!hasLabel) {
        el.title = 'Fallback slider title';
      }
      el.marks = [
        { value: 0, label: 'Min' },
        { value: 50, label: 'Nominal' },
        { value: 100, label: 'Max' },
      ];

      const out = readout(doc);
      const refresh = () => {
        out.textContent = `Name: "${el.getAccessibleName()}" | Description: "${el.getAccessibleDescription()}"`;
      };
      el.addEventListener('war-slider-input', refresh);
      el.addEventListener('war-slider-change', refresh);
      void el.updateComplete.then(refresh);

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Output level'],
      ['aria-label', 'Master output gain'],
      ['min', '0'],
      ['max', '100'],
      ['value', '50'],
      ['tooltip', 'always'],
      ['show-value', true],
    ]),
);
