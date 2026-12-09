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
    featureId: 'SLID-A10-F03',
    title: 'Angular integration',
    description:
      'Provides a standalone Angular wrapper with signal inputs/outputs, zoneless compatibility, template slots, disabled state, and reactive form validation.',
    expectedBehavior:
      'Angular bound state updates on slider changes and reflects disabled/reset state cleanly.',
    controls: [
      choice('binding', 'Binding style', 'ngModel', [
        'ngModel',
        'signal-input',
        'reactive-form',
      ]),
    ],
    render(target, { binding }) {
      const doc = target.ownerDocument;
      let modelValue = 50;
      const el = slider(doc, '', [
        ['label', 'Allocation (%)'],
        ['min', '0'],
        ['max', '100'],
        ['default-value', '50'],
        ['value', '50'],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(
        doc,
        `Angular (${binding}): value=${modelValue} · dirty=${el.dirty} · disabled=${el.disabled}`,
      );
      const refresh = () => {
        out.textContent = `Angular (${binding}): value=${modelValue} · dirty=${el.dirty} · touched=${el.touched} · disabled=${el.disabled}`;
      };
      el.addEventListener('war-slider-change', (e) => {
        modelValue = (e as CustomEvent<{ rawValue: number }>).detail.rawValue;
        refresh();
      });
      el.addEventListener('war-slider-blur', refresh);

      const toggleDisabled = actionButton(doc, 'Toggle disabled', () => {
        el.disabled = !el.disabled;
        refresh();
      });
      const resetBtn = actionButton(doc, 'Reset form control', () => {
        el.reset();
        modelValue = el.getRawValue();
        refresh();
      });

      target.append(stack(doc, el, row(doc, toggleDisabled, resetBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Allocation (%)'],
      ['min', '0'],
      ['max', '100'],
      ['value', '50'],
      ['show-value', true],
    ]),
);
