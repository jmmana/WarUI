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
    featureId: 'SLID-A05-F06',
    title: 'Dirty, touched and pristine flags',
    description:
      'Tracks whether the slider value has changed or been visited so forms can display feedback at the right time.',
    expectedBehavior:
      'Blurring marks touched, changing marks dirty and clears pristine, and reset restores all flags.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Input gain'],
        ['min', '0'],
        ['max', '100'],
        ['default-value', '35'],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(doc);
      const sync = () => {
        out.textContent = `dirty=${el.dirty}, touched=${el.touched}, pristine=${el.pristine}`;
      };
      sync();

      for (const name of [
        'war-slider-input',
        'war-slider-change',
        'war-slider-blur',
      ]) {
        el.addEventListener(name, sync);
      }

      const touchBtn = actionButton(doc, 'Mark touched', () => {
        el.markTouched();
        sync();
      });
      const resetBtn = actionButton(doc, 'Reset', () => {
        el.reset();
        sync();
      });

      target.append(stack(doc, el, row(doc, touchBtn, resetBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Input gain'],
      ['min', '0'],
      ['max', '100'],
      ['default-value', '35'],
      ['show-value', true],
    ]),
);
