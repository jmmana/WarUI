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
    featureId: 'SLID-A07-F12',
    title: 'Descriptions of change over time',
    description:
      'Summarises what changed since the last baseline in concise natural language via changeSummary and describeChanges(), speaking the summary through a polite live region.',
    expectedBehavior:
      'Updating the value and clicking Describe changes outputs and speaks the net delta summary.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Brightness'],
        ['min', '0'],
        ['max', '100'],
        ['value', '35'],
        ['show-value', true],
      ]) as WarSlider;

      const out = readout(doc, el.changeSummary);
      const refresh = () => {
        out.textContent = el.changeSummary;
      };
      el.addEventListener('war-slider-input', refresh);
      el.addEventListener('war-slider-change', refresh);

      const bumpBtn = actionButton(doc, 'Update +15', () => {
        el.setValue(Math.min(100, el.getRawValue() + 15));
        refresh();
      });
      const describeBtn = actionButton(doc, 'Describe & speak changes', () => {
        out.textContent = el.describeChanges(true, true);
      });

      target.append(stack(doc, el, row(doc, bumpBtn, describeBtn), out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Brightness'],
      ['min', '0'],
      ['max', '100'],
      ['value', '35'],
      ['show-value', true],
    ]),
);
