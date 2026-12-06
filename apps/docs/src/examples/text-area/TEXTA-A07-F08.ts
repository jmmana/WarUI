import {
  choice,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A07-F08',
    title: 'Tooltips and hover content',
    description:
      'Makes tooltip details available on focus, hover, and `F1`/`Alt+H`, persistent while hovered, and dismissible with `Escape`.',
    expectedBehavior:
      'Details appear on focus and hover, persist when moving the pointer over the tooltip, and close cleanly on Escape.',
    controls: [
      choice('trigger', 'Trigger', 'both', ['both', 'focus', 'hover']),
    ],
    render(target, { trigger }) {
      const doc = target.ownerDocument;
      const showOnFocus = trigger === 'both' || trigger === 'focus';
      const showOnHover = trigger === 'both' || trigger === 'hover';
      const el = textArea(doc, '', [
        ['label', 'Commit message'],
        ['tooltip', 'Start with an imperative verb; press Esc to dismiss.'],
        ['show-on-focus', showOnFocus],
        ['show-on-hover', showOnHover],
        ['tooltip-delay', 100],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Commit message'],
      ['tooltip', 'Start with an imperative verb; press Esc to dismiss.'],
      ['show-on-focus', true],
      ['show-on-hover', true],
    ]),
);
