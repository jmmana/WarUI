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
    featureId: 'SLID-A07-F07',
    title: 'Pointer-free alternatives',
    description:
      'Provides labelled keyboard and button alternatives for every pointer interaction such as dragging, jumping, holding, and inspecting tooltips.',
    expectedBehavior:
      'Enabling pointerDisabled blocks pointer dragging while all keyboard keys and alternative buttons remain fully usable.',
    controls: [check('pointerDisabled', 'Disable pointer dragging', true)],
    render(target, { pointerDisabled }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Pointer-free slider'],
        ['min', '0'],
        ['max', '100'],
        ['value', '50'],
        ['buttons', true],
        ['keyboard-alternatives', true],
        ['pointer-disabled', Boolean(pointerDisabled)],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(
        doc,
        `pointerDisabled=${Boolean(pointerDisabled)} | value=50`,
      );
      const refresh = () => {
        out.textContent = `pointerDisabled=${el.pointerDisabled} | value=${el.getRawValue()}`;
      };
      el.addEventListener('war-slider-input', refresh);
      el.addEventListener('war-slider-change', refresh);

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Pointer-free slider'],
      ['min', '0'],
      ['max', '100'],
      ['value', '50'],
      ['buttons', true],
      ['keyboard-alternatives', true],
      ['pointer-disabled', true],
      ['show-value', true],
    ]),
);
