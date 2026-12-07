import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A07-F12',
    title: 'Vertical and complex scripts',
    description:
      'writing-mode rotates the label for vertical scripts and line-height adds room for tall scripts so text is never clipped.',
    expectedBehavior: 'Labels adapt and are not clipped.',
    controls: [
      choice('mode', 'Writing mode', 'vertical-rl', [
        'horizontal-tb',
        'vertical-rl',
        'vertical-lr',
      ]),
      number('lineHeight', 'Line height', 1.6, 0.8, 4),
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      void readout;
      const doc = target.ownerDocument;
      const btn = iconButton(
        doc,
        '\u65e5\u672c\u8a9e\u306e\u30e9\u30d9\u30eb',
        [
          ['icon', 'file'],
          ['show-label', true],
          ['writing-mode', String(v.mode)],
          ['line-height', Number(v.lineHeight)],
        ],
      );
      target.append(row(doc, btn));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Label'],
      ['icon', 'file'],
      ['show-label', true],
      ['writing-mode', 'vertical-rl'],
      ['line-height', 1.6],
    ]),
);
