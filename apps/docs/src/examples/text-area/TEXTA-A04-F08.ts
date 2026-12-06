import {
  choice,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A04-F08',
    title: 'Scrollbars and overflow styling',
    description:
      'Applies subtle pointer-fine scrollbar styling and top/bottom overflow fade cues while preserving native touch scrolling.',
    expectedBehavior:
      'Scrolling through long text reveals top and bottom overflow fade cues unless scrollbar="native" or "hidden".',
    controls: [
      choice('scrollbar', 'Scrollbar mode', 'styled', [
        'styled',
        'auto',
        'native',
        'hidden',
      ]),
    ],
    render(target, { scrollbar }) {
      const doc = target.ownerDocument;
      const longText = Array.from(
        { length: 14 },
        (_, i) => `Log entry #${i + 1}: Service heartbeat verified.`,
      ).join('\n');
      const el = textArea(doc, '', [
        ['label', 'Activity log'],
        ['rows', '4'],
        ['scrollbar', String(scrollbar)],
        ['value', longText],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Activity log'],
      ['rows', '4'],
      ['scrollbar', 'styled'],
    ]),
);
