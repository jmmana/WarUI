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
    featureId: 'SLID-A05-F12',
    title: 'Analytics-free usage hooks',
    description:
      'Emits plain local interaction events and exposes in-memory statistics via getStats() without sending data anywhere.',
    expectedBehavior:
      'Adjusting the slider updates local interaction counters; clicking Reset stats clears them to zero.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Zoom level'],
        ['min', '25'],
        ['max', '200'],
        ['value', '100'],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(doc, 'Stats: interactions=0, changes=0');
      const refresh = () => {
        const s = el.getStats();
        out.textContent = `Stats: interactions=${s.interactions}, changes=${s.changes}, min=${s.minValue ?? '-'}, max=${s.maxValue ?? '-'}`;
      };

      el.addEventListener('war-slider-interaction', refresh);

      const resetBtn = actionButton(doc, 'Reset stats', () => {
        el.resetStats();
        refresh();
      });

      target.append(stack(doc, el, row(doc, resetBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Zoom level'],
      ['min', '25'],
      ['max', '200'],
      ['value', '100'],
      ['show-value', true],
    ]),
);
