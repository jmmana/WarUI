import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A07-F12',
    title: 'Vertical and complex scripts',
    description:
      'Supports horizontal-tb, vertical-rl and vertical-lr writing modes along with line-height / --war-copy-button-line-height so CJK, Devanagari and Arabic scripts render without clipping.',
    expectedBehavior:
      'Switch writing-mode to compare vertical Japanese labels alongside tall Devanagari text.',
    controls: [
      choice('writingMode', 'Writing mode', 'vertical-rl', [
        'horizontal-tb',
        'vertical-rl',
        'vertical-lr',
      ]),
    ],
    render(target, { writingMode }) {
      copyButton(target, '', [
        ['label', '縦書きコピー'],
        ['value', '縦書きコピー'],
        ['writing-mode', String(writingMode)],
      ]);
      copyButton(target, '', [
        ['label', 'अंतर्राष्ट्रीयकरण'],
        ['value', 'अंतर्राष्ट्रीयकरण'],
        ['writing-mode', 'horizontal-tb'],
        ['line-height', '1.6'],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, '', [
      ['label', '縦書きコピー'],
      ['value', '縦書きコピー'],
      ['writing-mode', 'vertical-rl'],
    ]),
);
