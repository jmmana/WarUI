import {
  buttonGroupExample,
  choice,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['縦書き', [['value', 'vertical']]],
  ['日本語', [['value', 'ja']]],
  ['अंतर्राष्ट्रीय', [['value', 'hi']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A07-F12',
    title: 'Vertical and complex scripts',
    description:
      'The writing-mode and line-height attributes support horizontal-tb, vertical-rl and vertical-lr layouts alongside taller line heights so CJK, Devanagari and joined scripts render without clipping.',
    expectedBehavior:
      'Switch writing-mode and line-height to compare vertical and complex-script rendering.',
    controls: [
      choice('writingMode', 'Writing mode', 'vertical-rl', [
        'horizontal-tb',
        'vertical-rl',
        'vertical-lr',
      ]),
      choice('lineHeight', 'Line height', '1.6', ['1.2', '1.6', '2.0']),
    ],
    render(target, { writingMode, lineHeight }) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', '縦書きグループ'],
        ['writing-mode', String(writingMode)],
        ['line-height', String(lineHeight)],
      ]);
      target.append(group);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', '縦書きグループ'],
      ['writing-mode', 'vertical-rl'],
      ['line-height', '1.6'],
    ]),
);
