import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A09-F12',
    title: 'Vertical and complex scripts',
    description:
      'Supports vertical writing modes (`horizontal-tb`, `vertical-rl`, `vertical-lr`) and increases line-height automatically for tall/joined scripts so glyphs are never clipped.',
    expectedBehavior:
      'Switching writing mode rotates and adapts labels cleanly without clipping tall or vertical scripts.',
    controls: [
      choice('writingMode', 'Writing mode', 'vertical-rl', [
        'horizontal-tb',
        'vertical-rl',
        'vertical-lr',
      ]),
    ],
    render(target, { writingMode }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', '縦書きラベル'],
        ['writing-mode', String(writingMode)],
        ['value', '日本語の縦書きレイアウトと अंतर्राष्ट्रीयकरण'],
      ]);
      const status = readout(doc, `writing-mode=${String(writingMode)}`);
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', '縦書きラベル'],
      ['writing-mode', 'vertical-rl'],
    ]),
);
