import type { WarSlider } from '@warlockcode/warui';
import {
  choice,
  readout,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A09-F12',
    title: 'Vertical and complex scripts',
    description:
      'Adapts label writing modes (vertical-rl, vertical-lr, sideways-rl, sideways-lr) and generous line heights so tall diacritics and joined scripts never clip.',
    expectedBehavior:
      'Selecting a writing mode rotates labels and adjusts line spacing without clipping.',
    controls: [
      choice('writingMode', 'Writing mode', 'vertical-rl', [
        'horizontal-tb',
        'vertical-rl',
        'vertical-lr',
        'sideways-rl',
        'sideways-lr',
      ]),
      choice('lineHeight', 'Line height', '1.8', ['default', '1.6', '1.8', '2.1']),
    ],
    render(target, { writingMode, lineHeight }) {
      const doc = target.ownerDocument;
      const attrs: Array<[string, string | boolean]> = [
        ['label', '音量設定 / مستوًى'],
        ['min', '0'],
        ['max', '100'],
        ['value', '65'],
        ['writing-mode', String(writingMode)],
        ['show-value', true],
        ['end-labels', true],
        ['ticks', '4'],
      ];
      if (lineHeight !== 'default') {
        attrs.push(['line-height', String(lineHeight)]);
      }

      const el = slider(doc, '', attrs) as WarSlider;
      const out = readout(doc);
      void el.updateComplete.then(() => {
        out.textContent = `writingMode="${writingMode}" · --war-slider-line-height="${el.style.getPropertyValue('--war-slider-line-height') || 'auto'}"`;
      });

      target.append(stack(doc, el, out));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', '音量設定'],
      ['min', '0'],
      ['max', '100'],
      ['value', '65'],
      ['writing-mode', 'vertical-rl'],
      ['line-height', '1.8'],
      ['show-value', true],
    ]),
);
