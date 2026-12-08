import type { WarSlider } from '@warlockcode/warui';
import {
  actionButton,
  readout,
  row,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A05-F04',
    title: 'Presets and quick values',
    description:
      'Provides data-driven quick preset buttons that set the slider value in one action and highlight the active preset.',
    expectedBehavior:
      'Clicking Low, Medium, or High sets the slider immediately and marks the active button; dragging to a custom value clears the highlight.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Performance profile'],
        ['min', '0'],
        ['max', '100'],
        ['default-value', '50'],
        ['show-value', true],
      ]) as WarSlider;

      el.presets = [
        { label: 'Low', value: 20, description: 'Battery saver' },
        { label: 'Medium', value: 50, description: 'Balanced' },
        { label: 'High', value: 90, description: 'Maximum throughput' },
      ];

      const out = readout(doc, 'Active value: 50');
      el.addEventListener('war-slider-change', () => {
        out.textContent = `Active value: ${el.getValue()}`;
      });

      const resetBtn = actionButton(doc, 'Reset', () => {
        el.reset();
      });

      target.append(stack(doc, el, row(doc, resetBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Performance profile'],
      ['min', '0'],
      ['max', '100'],
      ['default-value', '50'],
      ['show-value', true],
    ]),
);
